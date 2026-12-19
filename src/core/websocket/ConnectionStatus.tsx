import { useContext } from "react";
import { Box, Stack, Tooltip, Typography, alpha } from "@mui/material";
import { useTranslation } from "react-i18next";
import {
  WebSocketContext,
  type WebSocketStatus,
} from "../context/WebSocketContext";

const STATUS_META: Record<WebSocketStatus, { color: string }> = {
  idle: { color: "#B4A69D" },
  connecting: { color: "#9A670C" },
  reconnecting: { color: "#9A670C" },
  open: { color: "#427A63" },
  offline: { color: "#AD5954" },
  closed: { color: "#AD5954" },
  error: { color: "#AD5954" },
};

interface ConnectionStatusProps {
  /** Si es true, muestra también la etiqueta cuando está conectado. */
  showLabelWhenOnline?: boolean;
}

export function ConnectionStatus({
  showLabelWhenOnline = false,
}: ConnectionStatusProps) {
  const { status } = useContext(WebSocketContext);
  const { t } = useTranslation();
  const { color } = STATUS_META[status] ?? STATUS_META.idle;
  const label = t(`notifications.connection.${status}`);
  const online = status === "open";
  const showLabel = !online || showLabelWhenOnline;

  return (
    <Tooltip
      title={online ? t("notifications.connection.active") : label}
    >
      <Stack
        direction="row"
        spacing={0.75}
        alignItems="center"
        role="status"
        aria-live="polite"
        sx={{ width: "fit-content" }}
      >
        <Box
          sx={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            bgcolor: color,
            boxShadow: `0 0 0 3px ${alpha(color, 0.18)}`,
            flexShrink: 0,
          }}
        />
        {showLabel && (
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ lineHeight: 1 }}
          >
            {label}
          </Typography>
        )}
      </Stack>
    </Tooltip>
  );
}
