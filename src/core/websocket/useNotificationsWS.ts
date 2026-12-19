import { useRef } from "react";
import { useWebSocket } from "./useWebSocket";
import { notify } from "@/core/ui/components/NotifyToast";

export function useNotificationsWS(token: string | null) {
  const processed = useRef<Set<number>>(new Set());

  useWebSocket("/ws/notifications/", token, (data) => {
    if (data.type !== "new_notification") return;

    const n = data.notification;
    if (!n || processed.current.has(n.id)) return;

    processed.current.add(n.id);
    notify.info(n.verb);
  });
}
