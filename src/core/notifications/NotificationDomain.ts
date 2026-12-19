import axios from "axios";
import { notify } from "@/core/ui/components/NotifyToast";
import { eventBus } from "@/core/events/EventBus";
import { EVENTS, RealtimeNotification } from "../types/EventsTypes";
import Config from "@/main/app/configuration/config";

const API_URL = Config.api_url 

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
      if (!notification?.data) return;

      notify.groupInvitation(
        String(notification.verb ?? "Invitacion de grupo"),
        notification.data,
        async () => {
          try {
            await axios.post(
              `${API_URL}api/groups/accept_invitation/`,
              { invitation_id: notification.data?.invitation_id },
              { headers: { Authorization: `Bearer ${accessToken}` } },
            );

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
            await axios.post(
              `${API_URL}api/groups/reject_invitation/`,
              { invitation_id: notification.data?.invitation_id },
              { headers: { Authorization: `Bearer ${accessToken}` } },
            );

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
