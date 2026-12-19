import { ReactNode } from "react";
import { Box, IconButton, Paper, Tooltip, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import { EvidenceFileItem } from "./evidenceFileTypes";
import ProtectedAvatar from "@/core/ui/components/ProtectedAvatar";

export function EvidenceFileCard({
  file,
  children,
}: {
  file: EvidenceFileItem;
  children: ReactNode;
}) {
  const author = [file.user?.first_name, file.user?.last_name]
    .filter(Boolean)
    .join(" ");
  return (
    <Paper
      elevation={0}
      sx={{
        minWidth: 0,
        overflow: "hidden",
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 3,
        bgcolor: "background.paper",
        transition: "border-color .2s, box-shadow .2s",
        "&:hover": {
          borderColor: (theme) => alpha(theme.palette.primary.main, 0.35),
          boxShadow: "0 8px 24px #00000010",
        },
      }}
    >
      <Box
        sx={{
          aspectRatio: "16 / 10",
          minHeight: 0,
          overflow: "hidden",
          bgcolor: (theme) => alpha(theme.palette.text.primary, 0.035),
          display: "grid",
          placeItems: "center",
        }}
      >
        {children}
      </Box>
      <Box
        sx={{
          p: 1.75,
          borderTop: "1px solid",
          borderColor: "divider",
          display: "flex",
          alignItems: "center",
          gap: 1.25,
        }}
      >
        {file.user && (
          <Tooltip title={author || "Autor del archivo"}>
            <ProtectedAvatar
              source={file.user.photo}
              alt={author}
              sx={{
                width: 30,
                height: 30,
                fontSize: 11,
                bgcolor: (theme) => alpha(theme.palette.primary.main, 0.12),
                color: "primary.main",
              }}
            >
              {file.user.first_name?.[0]}
              {file.user.last_name?.[0]}
            </ProtectedAvatar>
          </Tooltip>
        )}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Tooltip title={file.filename}>
            <Typography
              variant="body2"
              noWrap
              fontWeight={600}
              sx={{ fontSize: 12 }}
            >
              {file.filename}
            </Typography>
          </Tooltip>
          <Typography
            variant="caption"
            color="text.secondary"
            noWrap
            sx={{ display: "block", fontSize: 10, mt: 0.25 }}
          >
            {author || "Archivo de evidencia"}
            {file.extension
              ? ` · ${file.extension.replace(/^\./, "").toUpperCase()}`
              : ""}
          </Typography>
        </Box>
        <Tooltip title="Descargar archivo">
          <IconButton
            href={file.fileUrl}
            download={file.filename}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Descargar ${file.filename}`}
            size="small"
            sx={{
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 1.5,
              color: "text.secondary",
              "&:hover": {
                color: "primary.main",
                bgcolor: (theme) => alpha(theme.palette.primary.main, 0.06),
              },
            }}
          >
            <DownloadOutlinedIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </Tooltip>
      </Box>
    </Paper>
  );
}
