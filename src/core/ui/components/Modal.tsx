import React from "react";
import { Modal, Box, SxProps, Theme } from "@mui/material";
import { appFormStyles } from "./appFormStyles";

interface DynamicModalProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  sx?: SxProps<Theme>;
  widthModal: string;
}

const CustomModal: React.FC<DynamicModalProps> = ({
  open,
  onClose,
  children,
  widthModal,
  sx,
}) => {
  return (
    <Modal
      open={open}
      onClose={onClose}
      aria-labelledby="modal-title"
      aria-describedby="modal-description"
    >
      <Box
        sx={[
          appFormStyles,
          {
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: { xs: "calc(100vw - 24px)", sm: widthModal },
            maxWidth: { xs: "calc(100vw - 24px)", sm: "calc(100vw - 32px)" },
            maxHeight: { xs: "calc(100dvh - 24px)", sm: "calc(100dvh - 32px)" },
            overflowY: "auto",
            bgcolor: "background.paper",
            boxShadow: 24,
            p: { xs: 2, sm: 4 },
            borderRadius: 3,
            border: "1px solid",
            borderColor: "divider",
          },
          ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
        ]}
      >
        <>{children}</>
      </Box>
    </Modal>
  );
};

export default CustomModal;
