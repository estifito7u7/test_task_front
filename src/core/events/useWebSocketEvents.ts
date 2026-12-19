import { useEffect, useRef } from "react";
import { useWebSocket } from "@/core/websocket/useWebSocket";
import { eventBus } from "@/core/events/EventBus";
import { EVENTS } from "../types/EventsTypes";


export function useWebSocketEvents() {
  const { socket } = useWebSocket();
  const processed = useRef(new Set<string>());

  useEffect(() => {
    if (!socket) return;

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      const id = data.notification?.id ?? data.notification?.timestamp;

      if (id && processed.current.has(id)) return;
      if (id) processed.current.add(id);

      eventBus.emit(EVENTS.NOTIFICATION_RECEIVED, data);

      if (data.type === "group_invitation") {
        eventBus.emit(EVENTS.GROUP_INVITATION, data.notification);
      }

      if (
        ["member_joined", "member_removed", "group_renamed"].includes(
          data.notification?.type
        )
      ) {
        eventBus.emit(EVENTS.GROUPS_UPDATED, data.notification);
      }
    };
  }, [socket]);
}
