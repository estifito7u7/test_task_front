import { useRef } from "react";
import { useWebSocket } from "@/core/websocket/useWebSocket";
import { notify } from "@/core/ui/components/NotifyToast";

export function useNotificationListener(token: string | null) {
  const processed = useRef<Set<string | number>>(new Set());

  useWebSocket(
    "/ws/notifications/",
    token,
    (data) => {
      const notification = data.notification;
      if (!notification) return;

      const id = notification.id ?? notification.timestamp;
      if (id && processed.current.has(id)) return;
      if (id) processed.current.add(id);

      notify.info(notification.verb ?? "Nueva notificación");
    }
  );
}
