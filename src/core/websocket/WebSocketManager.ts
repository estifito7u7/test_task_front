type MessageHandler = (data: any) => void;

class WebSocketManager {
  private socket: WebSocket | null = null;

  connect(url: string, onMessage: MessageHandler) {
    if (this.socket) {
      this.socket.close();
    }

    this.socket = new WebSocket(url);

    this.socket.onopen = () => {
      console.log("✅ WebSocket conectado:", url);
    };

    this.socket.onmessage = (event) => {
      try {
        onMessage(JSON.parse(event.data));
      } catch (e) {
        console.error("❌ Error parseando mensaje WS", e);
      }
    };

    this.socket.onerror = (e) => {
      console.error("❌ WebSocket error", e);
    };

    this.socket.onclose = () => {
      console.log("🔌 WebSocket cerrado");
    };
  }

  disconnect() {
    this.socket?.close();
    this.socket = null;
  }
}

export const webSocketManager = new WebSocketManager();
