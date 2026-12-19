import { ReactNode, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/main/store/store";
import { WebSocketContext } from "../context/WebSocketContext";
import { WS_BASE_URL } from "@/main/app/configuration/ws";

const WS_URL = `${WS_BASE_URL}/ws/notifications/`;

interface Props {
  children: ReactNode;
}

export function WebSocketProvider({ children }: Props) {
  const access = useSelector((state: RootState) => state.auth.access);

  const socketRef = useRef<WebSocket | null>(null);
  const heartbeatRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const reconnectAttempts = useRef(0);

  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [status, setStatus] = useState<
    "idle" | "connecting" | "open" | "closed" | "error"
  >("idle");

  const MAX_ATTEMPTS = 10;

  useEffect(() => {
    if (!access) {
      setStatus("idle");
      socketRef.current?.close();
      socketRef.current = null;
      setSocket(null);
      return;
    }

    let isMounted = true;

    const connect = () => {
      if (!isMounted) return;
      if (socketRef.current?.readyState === WebSocket.OPEN) {
        return;
      }

      setStatus("connecting");

      const ws = new WebSocket(`${WS_URL}?token=${access}`);

      socketRef.current = ws;

      ws.onopen = () => {
        if (!isMounted) return;
        reconnectAttempts.current = 0;
        setSocket(ws);
        setStatus("open");

        heartbeatRef.current = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: "ping" }));
          }
        }, 30000);
      };

      ws.onclose = () => {
        if (!isMounted) return;
        setSocket(null);
        setStatus("closed");

        if (heartbeatRef.current) {
          clearInterval(heartbeatRef.current);
          heartbeatRef.current = null;
        }

        if (reconnectAttempts.current < MAX_ATTEMPTS) {
          const delay = Math.min(1000 * 2 ** reconnectAttempts.current, 30000);

          reconnectAttempts.current++;
          setTimeout(connect, delay);
        }
      };

      ws.onerror = () => {
        if (!isMounted) return;
        setStatus("error");
        ws.close();
      };
    };

    connect();

    return () => {
      isMounted = false;
      if (heartbeatRef.current) {
        clearInterval(heartbeatRef.current);
        heartbeatRef.current = null;
      }
      socketRef.current?.close();
    };
  }, [access]);

  return (
    <WebSocketContext.Provider value={{ socket, status }}>
      {children}
    </WebSocketContext.Provider>
  );
}
