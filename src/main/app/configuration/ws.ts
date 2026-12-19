import Config from "./config";
const api = new URL(
  Config.api_url || "http://127.0.0.1:8000/",
  window.location.origin,
);
api.protocol = api.protocol === "https:" ? "wss:" : "ws:";
export const WS_BASE_URL = api.origin;
export function buildWebSocketUrl(path: string) {
  const url = new URL(path, `${WS_BASE_URL}/`);
  if (url.origin !== WS_BASE_URL || !url.pathname.startsWith("/ws/"))
    throw new Error("Invalid WebSocket endpoint");
  url.search = "";
  url.hash = "";
  return url.href;
}
