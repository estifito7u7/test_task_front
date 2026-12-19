import { useEffect } from "react";
import { eventBus } from "@/core/events/EventBus";
import { EVENTS } from "../types/EventsTypes";


export function useGroupsListener(onRefresh: () => void) {
  useEffect(() => {
    eventBus.on(EVENTS.GROUPS_UPDATED, onRefresh);
    return () => {
      eventBus.off(EVENTS.GROUPS_UPDATED, onRefresh);
    };
  }, [onRefresh]);
}
