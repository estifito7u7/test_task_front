import { useContext } from "react";
import { Chip, Tooltip } from "@mui/material";
import { WebSocketContext } from "@/core/context/WebSocketContext";

export function RealtimeStatus() {
  const { status } = useContext(WebSocketContext);
  const labels = {
    idle: "Sin sesión",
    connecting: "Conectando",
    open: "En tiempo real",
    reconnecting: "Reconectando",
    offline: "Sin conexión",
    closed: "Desconectado",
    error: "Tiempo real no disponible",
  };
  return (
    <Tooltip
      title={
        status === "open"
          ? "Conexión de notificaciones activa"
          : "Los cambios pueden tardar en aparecer. Recarga los datos si la conexión no se recupera."
      }
    >
      <Chip
        size="small"
        variant="outlined"
        label={labels[status]}
        color={status === "open" ? "success" : "warning"}
        role="status"
        aria-live="polite"
      />
    </Tooltip>
  );
}
