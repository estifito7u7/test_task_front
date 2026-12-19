import { buildWebSocketUrl } from "@/main/app/configuration/ws";
import type { WebSocketStatus } from "@/core/context/WebSocketContext";
// Domain subscribers validate payload fields after the envelope is validated here.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type RealtimeMessage = { type: string; [key: string]: any };
type Listener = {
  message: (data: RealtimeMessage) => void;
  state: (socket: WebSocket | null, status: WebSocketStatus) => void;
};
class Connection {
  listeners = new Set<Listener>();
  socket: WebSocket | null = null;
  status: WebSocketStatus = "idle";
  private stopped = false;
  private attempts = 0;
  private retry?: ReturnType<typeof setTimeout>;
  private heartbeat?: ReturnType<typeof setInterval>;
  private deadline?: ReturnType<typeof setTimeout>;
  private lastPong = 0;
  constructor(
    private path: string,
    private token: string,
  ) {
    window.addEventListener("online", this.resume);
    window.addEventListener("offline", this.offline);
    window.addEventListener("focus", this.resume);
  }
  private publish(status: WebSocketStatus) {
    this.status = status;
    this.listeners.forEach((l) =>
      l.state(
        this.socket?.readyState === WebSocket.OPEN ? this.socket : null,
        status,
      ),
    );
  }
  private emit(data: RealtimeMessage) {
    this.listeners.forEach((l) => {
      try {
        l.message(data);
      } catch {
        console.error("Error procesando evento en tiempo real", data.type);
      }
    });
  }
  private clearTimers() {
    clearTimeout(this.retry);
    clearTimeout(this.deadline);
    clearInterval(this.heartbeat);
  }
  private offline = () => {
    this.clearTimers();
    this.socket?.close(1000, "offline");
    this.publish("offline");
  };
  private resume = () => {
    if (this.stopped || navigator.onLine === false || this.socket) return;
    this.attempts = 0;
    clearTimeout(this.retry);
    this.connect();
  };
  connect() {
    if (this.stopped || this.socket) return;
    if (navigator.onLine === false) {
      this.publish("offline");
      return;
    }
    this.publish("connecting");
    let ws: WebSocket;
    try {
      // Never put the credential in URLs or ordinary access logs.
      ws = new WebSocket(buildWebSocketUrl(this.path), [
        "task.v1",
        `bearer.${this.token}`,
      ]);
    } catch {
      this.schedule();
      return;
    }
    this.socket = ws;
    this.deadline = setTimeout(
      () => ws.close(4000, "connection timeout"),
      10000,
    );
    ws.onopen = () => {
      if (this.stopped || this.socket !== ws) return;
      clearTimeout(this.deadline);
      this.lastPong = Date.now();
      this.publish("open");
      // Refresh snapshots on every handshake, including token rotation and a remount.
      this.emit({ type: "resync" });
      this.heartbeat = setInterval(() => {
        if (Date.now() - this.lastPong > 45000) {
          ws.close(4000, "heartbeat timeout");
          return;
        }
        if (ws.readyState === WebSocket.OPEN)
          ws.send(JSON.stringify({ type: "ping" }));
      }, 20000);
    };
    ws.onmessage = (event) => {
      if (this.stopped || this.socket !== ws || typeof event.data !== "string")
        return;
      let data: unknown;
      try {
        data = JSON.parse(event.data);
      } catch {
        return;
      }
      if (
        !data ||
        typeof data !== "object" ||
        !("type" in data) ||
        typeof data.type !== "string"
      )
        return;
      if (data.type === "pong") {
        this.lastPong = Date.now();
        this.attempts = 0;
        return;
      }
      this.emit(data as RealtimeMessage);
    };
    ws.onerror = () => ws.close();
    ws.onclose = (event) => {
      if (this.stopped || this.socket !== ws) return;
      this.socket = null;
      this.clearTimers();
      if ([4401, 4403, 1008].includes(event.code)) {
        this.publish("error");
        if (event.code === 4401) this.emit({ type: "session_expired" });
        return;
      }
      this.schedule();
    };
  }
  private schedule() {
    if (this.stopped) return;
    if (navigator.onLine === false) {
      this.publish("offline");
      return;
    }
    if (this.attempts >= 10) {
      this.publish("error");
      return;
    }
    const delay =
      Math.min(1000 * 2 ** this.attempts++, 30000) *
      (0.75 + Math.random() * 0.25);
    this.publish("reconnecting");
    this.retry = setTimeout(() => this.connect(), delay);
  }
  stop() {
    this.stopped = true;
    this.clearTimers();
    window.removeEventListener("online", this.resume);
    window.removeEventListener("offline", this.offline);
    window.removeEventListener("focus", this.resume);
    if (this.socket) {
      this.socket.onopen =
        this.socket.onmessage =
        this.socket.onclose =
        this.socket.onerror =
          null;
      this.socket.close(1000, "unsubscribe");
      this.socket = null;
    }
    this.listeners.clear();
  }
}
export class WebSocketManager {
  private connections = new Map<string, Connection>();
  subscribe(path: string, token: string, listener: Listener) {
    const key = `${path}:${token}`;
    let connection = this.connections.get(key);
    if (!connection) {
      connection = new Connection(path, token);
      this.connections.set(key, connection);
    }
    connection.listeners.add(listener);
    listener.state(
      connection.socket?.readyState === WebSocket.OPEN
        ? connection.socket
        : null,
      connection.status,
    );
    connection.connect();
    return () => {
      connection.listeners.delete(listener);
      if (!connection.listeners.size) {
        connection.stop();
        this.connections.delete(key);
      }
    };
  }
}
export const webSocketManager = new WebSocketManager();
