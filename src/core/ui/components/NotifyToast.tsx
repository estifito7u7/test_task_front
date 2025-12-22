// src/core/ui/components/NotifyToast.ts

import { toast, ToastOptions, Id } from "react-toastify";
import { CustomMsgBody } from "./CustomMsgBody";
import { Button, Stack, Typography, Box } from "@mui/material";


const TOAST_COLORS = {
  success: "#4caf50",
  error: "#da3b3a",
  warning: "#e67524",
  info: "#00507d",
};

const DEFAULT_OPTIONS: ToastOptions = {
  position: "top-center",
  autoClose: 5000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  progress: undefined,
  theme: "colored",
};

// ========================================
// NOTIFY OBJECT - TU NUEVA HERRAMIENTA PRO
// ========================================
export const notify = {
  // Toasts normales (como ya tenías)
  success: (msg: string) =>
    toast.success(msg, { ...DEFAULT_OPTIONS, toastId: `success-${Date.now()}` }),

  error: (msg: string) =>
    toast.error(msg, { ...DEFAULT_OPTIONS, toastId: `error-${Date.now()}` }),

  info: (msg: string) =>
    toast.info(msg, { ...DEFAULT_OPTIONS, toastId: `info-${Date.now()}` }),

  warning: (msg: string) =>
    toast.warning(msg, { ...DEFAULT_OPTIONS, toastId: `warning-${Date.now()}` }),

  // Toast personalizado con título y fondo
  custom: (msg: string, type: "success" | "error" | "warning" | "info" = "info", title?: string) => {
    toast(<CustomMsgBody type={type} title={title} message={msg} />, {
      ...DEFAULT_OPTIONS,
      toastId: `custom-${Date.now()}`,
      style: {
        backgroundColor: TOAST_COLORS[type],
        color: "white",
        borderRadius: "12px",
        width: "380px",
        padding: "16px",
        boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
      },
    });
  },

  // NUEVO: Toast COMPLETAMENTE PERSONALIZADO (botones, contenido, etc)
  customContent: (content: React.ReactNode, options?: ToastOptions) => {
    const toastId = `custom-content-${Date.now()}-${Math.random()}`;
    return toast(content, {
      ...DEFAULT_OPTIONS,
      toastId,
      autoClose: false,
      closeOnClick: false,
      draggable: false,
      style: {
        background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)",
        color: "white",
        borderRadius: "16px",
        padding: "16px",
        width: "400px",
        boxShadow: "0 10px 40px rgba(0,0,0,0.4)",
        border: "1px solid rgba(255,255,255,0.1)",
      },
      ...options,
    });
  },

  // NUEVO: Invitación de grupo con botones Aceptar/Rechazar
  groupInvitation: (
    verb: string,
    data: {
      invitation_id: number;
      group_id: number;
      group_name: string;
      code: string;
    },
    onAccept: () => void,
    onReject?: () => void
  ) => {
    const toastId: Id = `invitation-${data.invitation_id}`;

    notify.customContent(
      <Box sx={{ fontFamily: "inherit" }}>
        <Typography fontWeight={700} fontSize="1.1rem" sx={{ mb: 1 }}>
          Invitación a grupo
        </Typography>
        <Typography variant="body2" sx={{ opacity: 0.9, mb: 2 }}>
          {verb}
        </Typography>
        <Box
          sx={{
            bgcolor: "rgba(255,255,255,0.1)",
            borderRadius: 2,
            p: 2,
            mb: 2,
            textAlign: "center",
          }}
        >
          <Typography fontWeight={600} fontSize="1.1rem">
            {data.group_name}
          </Typography>
          <Typography variant="caption" sx={{ opacity: 0.8 }}>
            Código: {data.code}
          </Typography>
        </Box>

        <Stack direction="row" spacing={1} justifyContent="flex-end">
          <Button
            size="small"
            variant="contained"
            color="success"
            onClick={() => {
              onAccept();
              toast.dismiss(toastId);
            }}
            sx={{ borderRadius: 2 }}
          >
            Aceptar
          </Button>
          <Button
            size="small"
            variant="outlined"
            onClick={() => {
              if (onReject) onReject();
              toast.dismiss(toastId);
            }}
            sx={{
              borderRadius: 2,
              borderColor: "rgba(255,255,255,0.3)",
              color: "white",
              "&:hover": { borderColor: "white" },
            }}
          >
            Rechazar
          </Button>
        </Stack>
      </Box>,
      {
        toastId,
        autoClose: false,
        closeOnClick: false,
        draggable: false,
      }
    );
  },

  // Cerrar todos los toasts
  dismissAll: () => toast.dismiss(),
};

// MANTENEMOS TU FUNCIÓN ANTIGUA POR COMPATIBILIDAD (opcional)
export const customToast = notify.custom;