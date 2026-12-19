import { useEffect } from "react";
import { eventBus } from "@/core/events/EventBus";

import { notify } from "@/core/ui/components/NotifyToast";
import { EVENTS, type RealtimeNotification } from "../types/EventsTypes";

export function useNotificationUI() {
  useEffect(() => {
    const handler = (notification: RealtimeNotification) => {
      const verb = notification.verb ?? "";

      if (verb.includes("unido")) notify.success(verb);
      else if (verb.includes("removido")) notify.warning(verb);
      else notify.info(verb);
    };

    return eventBus.on(EVENTS.NOTIFICATION_RECEIVED, handler);
  }, []);
}
