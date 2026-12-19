import type { ChangeEventHandler, RefObject } from "react";
import {
  Avatar,
  Box,
  Button,
  Chip,
  Divider,
  Paper,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import CameraAltOutlinedIcon from "@mui/icons-material/CameraAltOutlined";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";
import type { UserModel } from "../../../domain/models/UserModel";
import { useProtectedImage } from "@/core/ui/hooks/useProtectedImage";
import { IMAGE_FILE_ACCEPT } from "@/core/utils/imageUploadValidation";

type Props = {
  user: UserModel | null;
  displayName: string;
  initials: string;
  photoPreview: string;
  photoFile: File | null;
  isSaving: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  handlePhotoChange: ChangeEventHandler<HTMLInputElement>;
  onUndoPhoto: () => void;
};

export default function ProfilePreviewCard({
  user,
  displayName,
  initials,
  photoPreview,
  photoFile,
  isSaving,
  inputRef,
  handlePhotoChange,
  onUndoPhoto,
}: Props) {
  const theme = useTheme();
  const accent = theme.palette.secondary.main;
  const storedPhoto = useProtectedImage(user?.photo);
  return (
    <Paper
      variant="outlined"
      sx={{ borderRadius: "20px", overflow: "hidden", minWidth: 0 }}
    >
      <Box
        aria-hidden="true"
        sx={{
          height: 110,
          position: "relative",
          overflow: "hidden",
          bgcolor: alpha(theme.palette.primary.main, 0.16),
          backgroundImage: `linear-gradient(120deg, ${alpha(theme.palette.primary.main, 0.18)}, ${alpha(accent, 0.08)})`,
          "&::before, &::after": {
            content: '""',
            position: "absolute",
            width: 180,
            height: 180,
            borderRadius: "50%",
            border: `1px solid ${alpha(accent, 0.16)}`,
            top: -90,
            right: -25,
          },
          "&::after": { width: 230, height: 230, top: -70, right: -65 },
        }}
      />
      <Box sx={{ px: 3, pb: 3, textAlign: "center" }}>
        <Avatar
          src={photoPreview || storedPhoto || undefined}
          alt={displayName}
          sx={{
            width: 100,
            height: 100,
            mx: "auto",
            mt: -6,
            mb: 2,
            border: `5px solid ${theme.palette.background.paper}`,
            bgcolor: theme.palette.primary.light,
            color: accent,
            fontSize: 30,
            fontWeight: 600,
          }}
        >
          {initials || <PersonOutlineRoundedIcon fontSize="large" />}
        </Avatar>
        <Typography
          component="h2"
          sx={{
            fontSize: 21,
            fontWeight: 650,
            letterSpacing: "-.025em",
            overflowWrap: "anywhere",
          }}
        >
          {displayName}
        </Typography>
        <Typography
          color="text.secondary"
          sx={{ fontSize: 13, mt: 0.6, overflowWrap: "anywhere" }}
        >
          {user?.email}
        </Typography>
        <Chip
          size="small"
          label={
            photoFile ? "Nueva foto seleccionada" : "Vista previa del perfil"
          }
          sx={{
            mt: 2,
            fontSize: 11,
            bgcolor: alpha(accent, 0.07),
            color: accent,
          }}
        />
        <Divider sx={{ my: 3 }} />
        <Button
          fullWidth
          variant="outlined"
          color="secondary"
          startIcon={<CameraAltOutlinedIcon />}
          disabled={isSaving || !user}
          onClick={() => inputRef.current?.click()}
          sx={{ minHeight: 44 }}
        >
          Cambiar foto
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept={IMAGE_FILE_ACCEPT}
          hidden
          aria-label="Seleccionar foto de perfil"
          onChange={handlePhotoChange}
        />
        <Typography
          color="text.secondary"
          sx={{ fontSize: 11, lineHeight: 1.8, mt: 1.5 }}
        >
          JPG, PNG o WEBP · Máximo 5 MB
          <br />
          Una imagen cuadrada funciona mejor.
        </Typography>
        {photoFile && (
          <Button
            size="small"
            color="secondary"
            disabled={isSaving}
            onClick={() => {
              onUndoPhoto();
            }}
            sx={{ mt: 1 }}
          >
            Deshacer cambio de foto
          </Button>
        )}
      </Box>
    </Paper>
  );
}
