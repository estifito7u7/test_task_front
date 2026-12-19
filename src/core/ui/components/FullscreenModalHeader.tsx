import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import { Box, IconButton } from "@mui/material";
import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
  onClose?: () => void;
  closeLabel: string;
  actions?: ReactNode;
}

export default function FullscreenModalHeader({
  children,
  onClose,
  closeLabel,
  actions,
}: Props) {
  return (
    <Box
      component="header"
      sx={{
        width: "100%",
        flexShrink: 0,
        bgcolor: "background.paper",
        color: "text.primary",
        borderBottom: "1px solid",
        borderColor: "divider",
      }}
    >
      <Box
        sx={{
          width: "100%",
          mx: "auto",
          px: { xs: 2, md: 4, xl: 6 },
          py: 2,
          display: "flex",
          alignItems: "center",
          gap: 1.5,
        }}
      >
        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            display: "flex",
            alignItems: "center",
            gap: 1.5,
          }}
        >
          {children}
        </Box>
        {actions}
        <IconButton
          onClick={onClose}
          aria-label={closeLabel}
          disabled={!onClose}
          sx={{
            width: 42,
            height: 42,
            flexShrink: 0,
            ml: 1,
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
          }}
        >
          <CloseRoundedIcon />
        </IconButton>
      </Box>
    </Box>
  );
}
