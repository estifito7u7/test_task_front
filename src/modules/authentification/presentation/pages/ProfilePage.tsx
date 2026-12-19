import React from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";
import MailOutlineRoundedIcon from "@mui/icons-material/MailOutlineRounded";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/main/store/store";
import authentificationService from "../../composition/authentificationService";
import { setUser } from "../slices/authSlice";
import { notify } from "@/core/ui/components/NotifyToast";
import PageIntro from "@/core/ui/components/PageIntro";
import ProfilePreviewCard from "../components/cards/ProfilePreviewCard";
import { validateImageUpload } from "@/core/utils/imageUploadValidation";

const ProfilePage: React.FC = () => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.user);
  const [firstName, setFirstName] = React.useState("");
  const [lastName, setLastName] = React.useState("");
  const [photoFile, setPhotoFile] = React.useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = React.useState("");
  const [isSaving, setIsSaving] = React.useState(false);
  const [error, setError] = React.useState("");
  const [saved, setSaved] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const accent = theme.palette.secondary.main;

  React.useEffect(() => {
    setFirstName(user?.first_name || "");
    setLastName(user?.last_name || "");
    setPhotoFile(null);
  }, [user]);

  React.useEffect(() => {
    if (!photoFile) {
      setPhotoPreview("");
      return;
    }
    const url = URL.createObjectURL(photoFile);
    setPhotoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photoFile]);

  const dirty =
    firstName.trim() !== (user?.first_name || "") ||
    lastName.trim() !== (user?.last_name || "") ||
    !!photoFile;
  const valid = !!firstName.trim() && !!lastName.trim();
  const displayName =
    [firstName.trim(), lastName.trim()].filter(Boolean).join(" ") ||
    "Tu perfil";
  const initials =
    `${firstName.trim()[0] || ""}${lastName.trim()[0] || ""}`.toUpperCase();

  const reset = () => {
    setFirstName(user?.first_name || "");
    setLastName(user?.last_name || "");
    setPhotoFile(null);
    setError("");
    setSaved(false);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const validationError = validateImageUpload(file);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError("");
    setSaved(false);
    setPhotoFile(file);
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!user || !dirty || !valid || isSaving) return;
    setIsSaving(true);
    setError("");
    setSaved(false);
    try {
      const updatedUser = await authentificationService.patchUser({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        photo: photoFile ?? undefined,
      });
      dispatch(setUser(updatedUser));
      setPhotoFile(null);
      setSaved(true);
      notify.success("Tu perfil se actualizó correctamente.");
    } catch {
      setError(
        "No pudimos guardar los cambios. Tu información sigue aquí; vuelve a intentarlo.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const fieldSx = {
    "& .MuiOutlinedInput-root": {
      borderRadius: "12px",
      bgcolor: alpha(accent, 0.025),
      "& fieldset": { borderColor: theme.palette.divider },
    },
    "& .MuiInputBase-input": { fontSize: 15, py: 1.8 },
    "& .MuiFormHelperText-root": { mx: 0, mt: 1 },
  };

  return (
    <Box
      sx={{
        width: "100%",
        "& .MuiButton-root": {
          textTransform: "none",
          borderRadius: "10px",
          boxShadow: "none",
        },
      }}
    >
      <Box sx={{ mb: { xs: 3, md: 4 } }}>
        <PageIntro
          eyebrow="Tu espacio personal"
          title="Mi perfil"
          description="Dale un toque personal a tu cuenta. Así te verá tu equipo."
        />
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "300px minmax(0, 1fr)" },
          gap: 3,
          alignItems: "start",
        }}
      >
        <ProfilePreviewCard
          user={user}
          displayName={displayName}
          initials={initials}
          photoPreview={photoPreview}
          photoFile={photoFile}
          isSaving={isSaving}
          inputRef={inputRef}
          handlePhotoChange={handlePhotoChange}
          onUndoPhoto={() => {
            setPhotoFile(null);
            setSaved(false);
          }}
        />

        <Paper
          component="form"
          onSubmit={handleSave}
          variant="outlined"
          sx={{ borderRadius: "20px", overflow: "hidden", minWidth: 0 }}
          aria-busy={isSaving}
        >
          <Box sx={{ p: { xs: 2.5, sm: 4 } }}>
            <Stack
              direction="row"
              spacing={1.75}
              alignItems="center"
              sx={{ mb: 3.5 }}
            >
              <Box
                sx={{
                  display: "grid",
                  placeItems: "center",
                  width: 44,
                  height: 44,
                  flexShrink: 0,
                  borderRadius: "12px",
                  bgcolor: alpha(accent, 0.07),
                  color: accent,
                }}
              >
                <PersonOutlineRoundedIcon />
              </Box>
              <Box>
                <Typography
                  component="h2"
                  sx={{
                    fontSize: 19,
                    fontWeight: 600,
                    letterSpacing: "-.025em",
                  }}
                >
                  Información personal
                </Typography>
                <Typography
                  color="text.secondary"
                  sx={{ fontSize: 13, mt: 0.4 }}
                >
                  Los detalles que hacen tu perfil único.
                </Typography>
              </Box>
            </Stack>
            {error && (
              <Alert
                severity="error"
                sx={{ mb: 3, borderRadius: "10px" }}
                onClose={() => setError("")}
              >
                {error}
              </Alert>
            )}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                gap: 2.5,
              }}
            >
              <TextField
                id="profile-first-name"
                label="Nombre"
                value={firstName}
                onChange={(e) => {
                  setFirstName(e.target.value);
                  setSaved(false);
                }}
                required
                fullWidth
                disabled={isSaving || !user}
                autoComplete="given-name"
                slotProps={{ htmlInput: { maxLength: 50 } }}
                helperText="Tu nombre, como te gusta que te llamen."
                sx={fieldSx}
              />
              <TextField
                id="profile-last-name"
                label="Apellido"
                value={lastName}
                onChange={(e) => {
                  setLastName(e.target.value);
                  setSaved(false);
                }}
                required
                fullWidth
                disabled={isSaving || !user}
                autoComplete="family-name"
                slotProps={{ htmlInput: { maxLength: 50 } }}
                helperText="Para que tu equipo te identifique."
                sx={fieldSx}
              />
            </Box>
            <Divider sx={{ my: 3.5 }} />
            <Typography sx={{ fontSize: 13, fontWeight: 600, mb: 2.5 }}>
              Correo de la cuenta
            </Typography>
            <TextField
              id="profile-email"
              label="Correo electrónico"
              value={user?.email || ""}
              fullWidth
              autoComplete="email"
              slotProps={{
                input: {
                  readOnly: true,
                  startAdornment: (
                    <InputAdornment position="start">
                      <MailOutlineRoundedIcon
                        sx={{ fontSize: 20, color: "text.secondary" }}
                      />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <LockOutlinedIcon
                        sx={{ fontSize: 16, color: "text.secondary" }}
                      />
                    </InputAdornment>
                  ),
                },
              }}
              sx={fieldSx}
            />
            <Stack
              direction="row"
              spacing={1}
              sx={{
                mt: 1.5,
                color: "text.secondary",
                alignItems: "flex-start",
              }}
            >
              <LockOutlinedIcon
                sx={{ fontSize: 14, mt: "3px !important", flexShrink: 0 }}
              />
              <Typography sx={{ fontSize: 12, lineHeight: 1.7 }}>
                Este correo identifica tu cuenta y no se puede modificar desde
                el perfil.
              </Typography>
            </Stack>
          </Box>
          <Box
            sx={{
              px: { xs: 2.5, sm: 4 },
              py: 2.5,
              bgcolor: alpha(accent, 0.025),
              borderTop: "1px solid",
              borderColor: "divider",
              display: "flex",
              alignItems: { xs: "stretch", sm: "center" },
              justifyContent: "space-between",
              flexDirection: { xs: "column", sm: "row" },
              gap: 2,
            }}
          >
            <Stack
              direction="row"
              spacing={0.75}
              alignItems="center"
              role="status"
              aria-live="polite"
              sx={{
                color: dirty
                  ? "text.secondary"
                  : saved
                    ? "success.main"
                    : "text.secondary",
              }}
            >
              {!dirty && <CheckRoundedIcon sx={{ fontSize: 17 }} />}
              <Typography sx={{ fontSize: 12 }}>
                {isSaving
                  ? "Actualizando tu perfil…"
                  : dirty
                    ? "Tienes cambios sin guardar"
                    : saved
                      ? "Cambios guardados"
                      : "Todo está al día"}
              </Typography>
            </Stack>
            <Stack
              direction="row"
              spacing={1}
              sx={{
                "& .MuiButton-root": { minHeight: 44 },
                justifyContent: "flex-end",
              }}
            >
              <Button
                color="secondary"
                disabled={!dirty || isSaving}
                onClick={reset}
              >
                Descartar
              </Button>
              <Button
                type="submit"
                variant="contained"
                color="secondary"
                disabled={!dirty || !valid || isSaving || !user}
                endIcon={
                  isSaving ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : (
                    <ArrowForwardRoundedIcon sx={{ fontSize: 18 }} />
                  )
                }
                sx={{ px: 2.5 }}
              >
                {isSaving ? "Guardando…" : "Guardar cambios"}
              </Button>
            </Stack>
          </Box>
        </Paper>
      </Box>
      <Typography
        sx={{
          mt: 2.5,
          textAlign: { xs: "center", md: "right" },
          fontSize: 11,
          color: "text.secondary",
        }}
      >
        Tu nombre y tu foto se muestran en los proyectos que compartes.
      </Typography>
    </Box>
  );
};
export default ProfilePage;
