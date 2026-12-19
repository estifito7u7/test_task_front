import { createContext } from "react";

export type WebSocketStatus =
  | "idle"
  | "connecting"
  | "reconnecting"
  | "offline"
  | "open"
  | "closed"
  | "error";

export interface IWebSocketContext {
  socket: WebSocket | null;
  status: WebSocketStatus;
}

export const WebSocketContext = createContext<IWebSocketContext>({
  socket: null,
  status: "idle",
});
