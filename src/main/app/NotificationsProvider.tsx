import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";

import { RootState } from "../store/store";
import { closeWebSocket, setWebSocket } from "../store/Slices/websocketSlice";
import { notify } from "@/core/ui/components/NotifyToast";

const API_URL = "http://localhost:8000/api";
const WS_URL = "ws://localhost:8000/ws/notifications/";

const GROUPS_UPDATED_EVENT = "groups-updated";
const GROUPS_REFRESHED_EVENT = "groups-data-refreshed";

const NOTIFICATION_TYPES = {
  GROUP_INVITATION: "group_invitation",
  NEW_NOTIFICATION: "new_notification",
  NOTIFICATION_CREATED: "notification_created",
} as const;

// Anti-duplicados global
declare global {
  interface Window {
    processedMessages?: Set<string>;
  }
}
if (!window.processedMessages) {
  window.processedMessages = new Set();
}

const getProcessedMessages = () => window.processedMessages as Set<string>;

const dispatchGroupsUpdated = () => {
  window.dispatchEvent(new CustomEvent(GROUPS_UPDATED_EVENT));
};

const dispatchGroupsRefreshed = () => {
  window.dispatchEvent(new CustomEvent(GROUPS_REFRESHED_EVENT));
};

function useGlobalGroupListener(access: string | null) {
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!access) return;

    const handleGroupUpdate = () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
      debounceRef.current = setTimeout(() => {
        dispatchGroupsRefreshed();
      }, 300);
    };

    window.addEventListener(GROUPS_UPDATED_EVENT, handleGroupUpdate);
    return () => {
      window.removeEventListener(GROUPS_UPDATED_EVENT, handleGroupUpdate);
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [access]);
}

function useNotificationsSocket(access: string | null) {
  const dispatch = useDispatch();
  const currentWs = useSelector((state: RootState) => state.websocket.ws);

  useEffect(() => {
    const processedMessages = getProcessedMessages();

    const getNotificationId = (data: any) =>
      data.notification?.id ||
      data.notification?.data?.invitation_id ||
      data.notification?.timestamp;

    const shouldTriggerGroupUpdate = (verb: string, type?: string) => {
      return (
        verb.includes("unido") ||
        verb.includes("creado") ||
        verb.includes("removido") ||
        verb.includes("eliminado") ||
        verb.includes("cambió") ||
        verb.includes("invitó") ||
        verb.includes("rechazó") ||
        type === "member_joined" ||
        type === "member_removed" ||
        type === "group_renamed"
      );
    };

    const handleGroupInvitation = async (notification: any) => {
      notify.groupInvitation(
        notification.verb,
        notification.data,
        async () => {
          try {
            await axios.post(
              `${API_URL}/groups/accept_invitation/`,
              { invitation_id: notification.data.invitation_id },
              { headers: { Authorization: `Bearer ${access}` } }
            );
            notify.success(`¡Te uniste a "${notification.data.group_name}"!`);
            dispatchGroupsUpdated();
          } catch (err: any) {
            notify.error(err.response?.data?.error || "Error al aceptar");
          }
        },
        async () => {
          try {
            await axios.post(
              `${API_URL}/groups/reject_invitation/`,
              { invitation_id: notification.data.invitation_id },
              { headers: { Authorization: `Bearer ${access}` } }
            );
            notify.info("Invitación rechazada");
            dispatchGroupsUpdated();
          } catch {
            notify.error("Error al rechazar");
          }
        }
      );
    };

    if (!access) {
      if (
        currentWs?.readyState === WebSocket.OPEN ||
        currentWs?.readyState === WebSocket.CONNECTING
      ) {
        currentWs.close();
      }
      dispatch(closeWebSocket());
      return;
    }

    if (currentWs?.readyState === WebSocket.OPEN) return;
    if (currentWs) {
      currentWs.close();
      dispatch(closeWebSocket());
    }

    let socket: WebSocket;
    let reconnectAttempts = 0;
    const maxAttempts = 10;
    const baseDelay = 1000;

    const connect = () => {
      const wsUrl = `${WS_URL}?token=${access}`;
      console.log(`WebSocket → conectando (intento ${reconnectAttempts + 1})`);
      socket = new WebSocket(wsUrl);

      socket.onopen = () => {
        console.log("WEBSOCKET CONECTADO");
        reconnectAttempts = 0;
        dispatch(setWebSocket(socket));
      };

      socket.onmessage = async (event) => {
        try {
          const data = JSON.parse(event.data);

          const notifId = getNotificationId(data);
          if (notifId && processedMessages.has(String(notifId))) return;
          if (notifId) processedMessages.add(String(notifId));

          if (data.type === NOTIFICATION_TYPES.GROUP_INVITATION) {
            const n = data.notification;
            await handleGroupInvitation(n);
            return;
          }

          if (
            data.type === NOTIFICATION_TYPES.NEW_NOTIFICATION ||
            data.type === NOTIFICATION_TYPES.NOTIFICATION_CREATED
          ) {
            const n = data.notification || data;
            const verb = (n.verb || "").toLowerCase();

            if (verb.includes("unido") || verb.includes("creado") || n.type === "member_joined") {
              notify.success(n.verb);
            } else if (
              verb.includes("removido") ||
              verb.includes("eliminado") ||
              verb.includes("rechazado") ||
              n.type === "member_removed"
            ) {
              notify.warning(n.verb);
            } else if (verb.includes("cambió") || n.type === "group_renamed") {
              notify.info(n.verb);
            } else {
              notify.info(n.verb);
            }

            if (shouldTriggerGroupUpdate(verb, n.type)) {
              dispatchGroupsUpdated();
            }
          }
        } catch (err) {
          console.error("Error procesando mensaje WebSocket:", err);
        }
      };

      socket.onclose = () => {
        console.log("WebSocket cerrado → reconectando...");
        dispatch(closeWebSocket());
        if (reconnectAttempts < maxAttempts && access) {
          const delay = Math.min(baseDelay * 2 ** reconnectAttempts, 30000);
          reconnectAttempts++;
          setTimeout(connect, delay);
        }
      };

      socket.onerror = () => {
        console.error("WebSocket error");
        socket.close();
      };
    };

    connect();

    return () => {
      if (
        socket?.readyState === WebSocket.OPEN ||
        socket?.readyState === WebSocket.CONNECTING
      ) {
        socket.close();
      }
    };
  }, [access, dispatch, currentWs]);
}

export default function NotificationsProvider() {
  const access = useSelector((state: RootState) => state.auth.access);

  useGlobalGroupListener(access);
  useNotificationsSocket(access);

  return null;
}
