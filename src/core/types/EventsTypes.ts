export const EVENTS = {
  GROUPS_UPDATED: "groups.updated",
  GROUP_INVITATION: "groups.invitation",
  NOTIFICATION_RECEIVED: "notification.received",
} as const;

export interface RealtimeNotification {
  id?: string | number;
  timestamp?: string | number;
  type?: string;
  verb?: string;
  data?: Record<string, unknown>;
  [key: string]: unknown;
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
}
