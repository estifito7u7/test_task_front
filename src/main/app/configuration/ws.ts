const rawApiUrl = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

const toWsBase = (url: string) => {
  if (url.startsWith("https://")) return url.replace("https://", "wss://");
  if (url.startsWith("http://")) return url.replace("http://", "ws://");
  return url;
};

export const WS_BASE_URL = toWsBase(rawApiUrl).replace(/\/+$/, "");
