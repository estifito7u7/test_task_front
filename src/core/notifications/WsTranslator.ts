import { eventBus } from "@/core/events/EventBus";
import { EVENTS, GroupsUpdatedPayload } from "../types/EventsTypes";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

export function translateWSMessage(raw: string | unknown) {
  let data: unknown;

  try {
    data = typeof raw === "string" ? JSON.parse(raw) : raw;
  } catch {
    console.warn("Invalid WS message", raw);
    return;
  }

  if (!isRecord(data) || typeof data.type !== "string") return;

  switch (data.type) {
    case "group_invitation":
      if (isRecord(data.notification)) {
        eventBus.emit(EVENTS.GROUP_INVITATION, data.notification);
      }
      break;

    case "new_notification":
    case "notification_created":
      if (isRecord(data.notification)) {
        eventBus.emit(EVENTS.NOTIFICATION_RECEIVED, data.notification);
        eventBus.emit(EVENTS.GROUPS_UPDATED, {
          source: "ws",
          notification: data.notification,
        } satisfies GroupsUpdatedPayload);
      }
      break;

    case "groups_updated":
      eventBus.emit(EVENTS.GROUPS_UPDATED, {
        source: "ws",
        data: data.data,
      } satisfies GroupsUpdatedPayload);
      break;

    case "unread_notifications":
      if (Array.isArray(data.notifications)) {
        data.notifications.forEach((notification) => {
          if (isRecord(notification)) {
            eventBus.emit(EVENTS.NOTIFICATION_RECEIVED, notification);
          }
        });
      }
      break;

    default:
      console.warn("WS unknown event", data);
  }
}
