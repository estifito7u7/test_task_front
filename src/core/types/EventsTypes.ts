export const EVENTS = {
  GROUPS_UPDATED: "groups.updated",
  GROUP_INVITATION: "groups.invitation",
  NOTIFICATION_RECEIVED: "notification.received",
  NOTIFICATIONS_CHANGED: "notifications.changed",
} as const;

export interface RealtimeNotification {
  id?: string | number;
  timestamp?: string | number;
  type?: string;
  verb?: string;
  unread?: boolean;
  actor?: {
    id?: string | number;
    name?: string;
    first_name?: string;
    last_name?: string;
    email?: string;
    photo?: string | null;
  } | null;
  target?: {
    id?: string | number;
    name?: string;
    code?: string | null;
  } | null;
  data?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface NotificationsChangedPayload {
  reason: "snapshot" | "resync" | "read" | "read-all";
  notifications?: RealtimeNotification[];
  notificationId?: string | number;
  unreadCount?: number;
}

export interface GroupsUpdatedPayload {
  source: "ws" | "domain" | "manual";
  notification?: RealtimeNotification;
  data?: unknown;
}

export interface AppEventMap {
  [EVENTS.GROUPS_UPDATED]: GroupsUpdatedPayload | null;
  [EVENTS.GROUP_INVITATION]: RealtimeNotification;
  [EVENTS.NOTIFICATION_RECEIVED]: RealtimeNotification;
  [EVENTS.NOTIFICATIONS_CHANGED]: NotificationsChangedPayload;
}
