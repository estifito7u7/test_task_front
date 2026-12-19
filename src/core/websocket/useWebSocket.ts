import { useEffect, useRef, useState } from "react";
import { webSocketManager, RealtimeMessage } from "./WebSocketManager";
import type { IWebSocketContext } from "@/core/context/WebSocketContext";
import Http from "@/core/api/Http";
import { isTokenExpired } from "@/core/auth/TokenUtils";
export function useWebSocket(
  path: string | null,
  token: string | null,
  onMessage: (data: RealtimeMessage) => void,
) {
  const callback = useRef(onMessage);
  callback.current = onMessage;
  const [state, setState] = useState<IWebSocketContext>({
    socket: null,
    status: "idle",
  });
  useEffect(() => {
    if (!path || !token) {
      setState({ socket: null, status: "idle" });
      return;
    }
    if (isTokenExpired(token, 0)) {
      void Http.refreshAccess().catch(() => undefined);
      return;
    }
    return webSocketManager.subscribe(path, token, {
      message: (data) => {
        if (data.type === "session_expired") {
          void Http.refreshAccess().catch(() => undefined);
          return;
        }
        callback.current(data);
      },
      state: (socket, status) => setState({ socket, status }),
    });
  }, [path, token]);
  return state;
}
