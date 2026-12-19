import { useContext, useEffect } from "react";
import { useSelector } from "react-redux";
import { registerNotificationDomain } from "./NotificationDomain";
import { RootState } from "@/main/store/store";
import { translateWSMessage } from "./WsTranslator";
import { WebSocketContext } from "@/core/context/WebSocketContext";

export function useNotificationListener() {
  const access = useSelector((state: RootState) => state.auth.access);
  const { socket } = useContext(WebSocketContext);

  useEffect(() => {
    if (!socket) return;

    const handleMessage = (event: MessageEvent<string>) => {
      translateWSMessage(event.data);
    };

    socket.addEventListener("message", handleMessage);
    return () => socket.removeEventListener("message", handleMessage);
  }, [socket]);

  useEffect(() => {
    if (!access) return;
    const cleanup = registerNotificationDomain(access);
    return cleanup;
  }, [access]);
}
