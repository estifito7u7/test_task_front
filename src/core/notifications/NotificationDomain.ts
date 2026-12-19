import Http from "@/core/api/Http";
import { notify } from "@/core/ui/components/NotifyToast";
import { eventBus } from "@/core/events/EventBus";
import { EVENTS, RealtimeNotification } from "../types/EventsTypes";

let currentToken: string | null = null;
let currentCleanup: (() => void) | null = null;

const toVerb = (notification: RealtimeNotification) =>
  String(notification?.verb ?? "").toLowerCase();

export function registerNotificationDomain(accessToken: string) {
  if (currentToken === accessToken && currentCleanup) {
    return currentCleanup;
  }

  if (currentCleanup) {
    currentCleanup();
    currentCleanup = null;
  }

  currentToken = accessToken;

  const unsubscribeInvitation = eventBus.on(
    EVENTS.GROUP_INVITATION,
    async (notification) => {
      const data = notification?.data;
      if (
        !data ||
        typeof data.invitation_id !== "number" ||
        typeof data.group_id !== "number" ||
        typeof data.group_name !== "string" ||
        typeof data.code !== "string"
      )
        return;
      const invitation = {
        invitation_id: data.invitation_id,
        group_id: data.group_id,
        group_name: data.group_name,
        code: data.code,
      };

      notify.groupInvitation(
        String(notification.verb ?? "Invitacion de grupo"),
        invitation,
        async () => {
          try {
            await Http.post("api/groups/accept_invitation/", {
              invitation_id: notification.data?.invitation_id,
            });

            notify.success(`Te uniste a "${notification.data?.group_name}"`);
            eventBus.emit(EVENTS.GROUPS_UPDATED, {
              source: "domain",
              notification,
            });
          } catch {
            notify.error("No se pudo aceptar la invitacion");
          }
        },
        async () => {
          try {
            await Http.post("api/groups/reject_invitation/", {
              invitation_id: notification.data?.invitation_id,
            });

            notify.info("Invitacion rechazada");
            eventBus.emit(EVENTS.GROUPS_UPDATED, {
              source: "domain",
              notification,
            });
          } catch {
            notify.error("No se pudo rechazar la invitacion");
          }
        },
      );
    },
  );

  const unsubscribeNotification = eventBus.on(
    EVENTS.NOTIFICATION_RECEIVED,
    (notification) => {
      if (!notification) return;

      const verb = toVerb(notification);
      const message = String(notification.verb ?? "Nueva notificacion");

      if (verb.includes("unido") || notification.type === "member_joined") {
        notify.success(message);
        return;
      }

      if (
        verb.includes("removido") ||
        verb.includes("eliminado") ||
        notification.type === "member_removed"
      ) {
        notify.warning(message);
        return;
      }

      notify.info(message);
    },
  );

  currentCleanup = () => {
    unsubscribeInvitation();
    unsubscribeNotification();
    currentToken = null;
    currentCleanup = null;
  };

  return currentCleanup;
}
