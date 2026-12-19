import { ReactNode, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/main/store/store";
import { WebSocketContext } from "../context/WebSocketContext";
import { useWebSocket } from "./useWebSocket";
import {
  translateWSMessage,
  resetNotificationHistory,
} from "../notifications/WsTranslator";
import { setConnectionStatus } from "@/main/store/Slices/websocketSlice";
export function WebSocketProvider({ children }: { children: ReactNode }) {
  const { access, user } = useSelector((state: RootState) => state.auth);
  useEffect(() => resetNotificationHistory(), [user?.id]);
  const connection = useWebSocket(
    "/ws/notifications/",
    access,
    translateWSMessage,
  );
  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(setConnectionStatus(connection.status));
  }, [dispatch, connection.status]);
  return (
    <WebSocketContext.Provider value={connection}>
      {children}
    </WebSocketContext.Provider>
  );
}
