import { useEffect } from "react";
import { eventBus } from "@/core/events/EventBus";

import { notify } from "@/core/ui/components/NotifyToast";
import { EVENTS } from "../types/EventsTypes";

export function useNotificationUI() {
  useEffect(() => {
    const handler = (data: any) => {
      const verb = data.notification?.verb ?? "";

      if (verb.includes("unido")) notify.success(verb);
      else if (verb.includes("removido")) notify.warning(verb);
      else notify.info(verb);
    };

    eventBus.on(EVENTS.NOTIFICATION_RECEIVED, handler);
    return () => eventBus.off(EVENTS.NOTIFICATION_RECEIVED, handler);
  }, []);
}
