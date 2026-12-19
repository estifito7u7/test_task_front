import { eventBus } from "@/core/events/EventBus";
import {
  EVENTS,
  GroupsUpdatedPayload,
  type NotificationsChangedPayload,
  type RealtimeNotification,
} from "../types/EventsTypes";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const seen = new Set<string>();
export function resetNotificationHistory() {
  seen.clear();
}

const asNotification = (value: unknown): RealtimeNotification | null =>
  isRecord(value) ? value : null;

const isGroupInvitation = (notification: RealtimeNotification) =>
  notification.type === "group_invitation" ||
  (isRecord(notification.data) && notification.data.invitation_id != null);

const finiteNumber = (value: unknown) =>
  typeof value === "number" && Number.isFinite(value) && value >= 0
    ? value
    : undefined;

const notificationId = (data: Record<string, unknown>) => {
  const value = data.notification_id ?? data.id;
  return typeof value === "number" || typeof value === "string"
    ? value
    : undefined;
};

const emitNotificationsChanged = (payload: NotificationsChangedPayload) => {
  eventBus.emit(EVENTS.NOTIFICATIONS_CHANGED, payload);
};

export function translateWSMessage(raw: string | unknown) {
  let data: unknown;

  try {
    data = typeof raw === "string" ? JSON.parse(raw) : raw;
  } catch {
    return;
  }

  if (!isRecord(data) || typeof data.type !== "string") return;

  if (isRecord(data.notification) && data.notification.id != null) {
    const key = String(data.notification.id);
    if (seen.has(key)) return;
    seen.add(key);
    if (seen.size > 500) seen.delete(seen.values().next().value!);
  }

  switch (data.type) {
    case "group_invitation":
      {
        const notification = asNotification(data.notification);
        if (notification) {
          eventBus.emit(EVENTS.GROUP_INVITATION, notification);
        }
      }
      break;

    case "new_notification":
    case "notification_created":
      {
        const notification = asNotification(data.notification);
        if (notification) {
          eventBus.emit(
            isGroupInvitation(notification)
              ? EVENTS.GROUP_INVITATION
              : EVENTS.NOTIFICATION_RECEIVED,
            notification,
          );
          eventBus.emit(EVENTS.GROUPS_UPDATED, {
            source: "ws",
            notification,
          } satisfies GroupsUpdatedPayload);
        }
      }
      break;

    case "groups_updated":
      eventBus.emit(EVENTS.GROUPS_UPDATED, {
        source: "ws",
        data: data.data,
      } satisfies GroupsUpdatedPayload);
      break;

    case "unread_notifications":
      emitNotificationsChanged({
        reason: "snapshot",
        notifications: Array.isArray(data.notifications)
          ? data.notifications.filter(isRecord)
          : [],
        unreadCount: finiteNumber(data.unread_count),
      });
      break;

    case "reconnected":
    case "resync":
      emitNotificationsChanged({ reason: "resync" });
      eventBus.emit(EVENTS.GROUPS_UPDATED, { source: "ws" });
      break;

    // Optional read events keep multiple tabs synchronized without changing
    // the established REST and WebSocket notification contract.
    case "notification_read":
      emitNotificationsChanged({
        reason: "read",
        notificationId: notificationId(data),
        unreadCount: finiteNumber(data.unread_count),
      });
      break;

    case "notifications_read":
    case "all_notifications_read":
    case "notifications_read_all":
      emitNotificationsChanged({
        reason: "read-all",
        unreadCount: finiteNumber(data.unread_count) ?? 0,
      });
      break;
    case "pong":
    case "connected":
      break;

    default:
      break;
  }
}
