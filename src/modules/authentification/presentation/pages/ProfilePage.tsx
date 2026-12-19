import React from "react";
import {
  Avatar,
  Box,
  Button,
  Divider,
  Paper,
  Stack,
  TextField,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/main/store/store";
import authentificationService from "../../application/services/AuthentificationService";
import { setUser } from "../slices/authSlice";
import { notify } from "@/core/ui/components/NotifyToast";

const getUserPhoto = (photo?: string | null) => {
  if (!photo) return "";
  if (/^https?:\/\//i.test(photo)) return photo;
  return `http://127.0.0.1:8000${photo.startsWith("/") ? photo : `/${photo}`}`;
};

const ProfilePage: React.FC = () => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.user);
  const [firstName, setFirstName] = React.useState("");
  const [lastName, setLastName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [photoPreview, setPhotoPreview] = React.useState("");
  const [photoFile, setPhotoFile] = React.useState<File | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);
  const objectUrlRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    if (!user) return;
    setFirstName(user.first_name || "");
    setLastName(user.last_name || "");
    setEmail(user.email || "");
    setPhotoPreview(getUserPhoto(user.photo));
  }, [user]);

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
    }
    const preview = URL.createObjectURL(file);
    objectUrlRef.current = preview;
    setPhotoPreview(preview);
    setPhotoFile(file);
  };

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);

    try {
      await authentificationService.getCsrfToken();
      const formData = new FormData();
      formData.append("first_name", firstName.trim());
      formData.append("last_name", lastName.trim());
      if (photoFile) formData.append("photo", photoFile);

      const updatedUser = await authentificationService.patchUser(formData);
      dispatch(setUser(updatedUser));
      notify.success("Información actualizada correctamente.");
    } catch (error) {
      console.error(error);
      notify.error("No se pudo actualizar la información del usuario.");
    } finally {
      setIsSaving(false);
    }
  };

  React.useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  return (
    <Box sx={{ width: "100%", p: { xs: 1, sm: 2, md: 3 } }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Modificar información
      </Typography>
      <Paper
        elevation={2}
        sx={{
          overflow: "hidden",
          borderRadius: 3,
        }}
      >
        <Box
          sx={{
            px: { xs: 2, sm: 3 },
            py: 2.5,
            background: `linear-gradient(180deg, ${alpha(theme.palette.primary.main, 0.16)} 0%, ${alpha(theme.palette.primary.main, 0.05)} 100%)`,
            borderBottom: `1px solid ${alpha(theme.palette.primary.main, 0.14)}`,
          }}
        >
          <Typography variant="h5" fontWeight={700}>
            Mi perfil
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Administra tu información personal y foto de cuenta.
          </Typography>
        </Box>
        <Box sx={{ p: { xs: 2, sm: 3 } }}>
          <Stack spacing={3}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={3}
              alignItems={{ xs: "flex-start", sm: "center" }}
              sx={{
                p: 2,
                borderRadius: 2.5,
                bgcolor: alpha(theme.palette.primary.main, 0.035),
                border: `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
              }}
            >
              <Avatar
                src={photoPreview || undefined}
                sx={{
                  width: 96,
                  height: 96,
                  border: `3px solid ${alpha(theme.palette.primary.main, 0.22)}`,
                }}
              />
              <Stack spacing={1.25}>
                <Typography variant="subtitle1" fontWeight={700}>
                  Foto de perfil
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Sube una imagen clara para identificar tu cuenta.
                </Typography>
                <Box>
                  <Button variant="outlined" component="label">
                    Cambiar foto
                    <input hidden type="file" accept="image/*" onChange={handlePhotoChange} />
                  </Button>
                </Box>
              </Stack>
            </Stack>

            <Divider />

            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField
                label="Nombre"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                fullWidth
              />
              <TextField
                label="Apellido"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                fullWidth
              />
            </Stack>

            <TextField label="Email" value={email} fullWidth disabled />

            <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
              <Button
                variant="contained"
                onClick={handleSave}
                disabled={isSaving}
                sx={{ minWidth: 170 }}
              >
                {isSaving ? "Guardando..." : "Guardar cambios"}
              </Button>
            </Box>
          </Stack>
        </Box>
      </Paper>
    </Box>
  );
};

export default ProfilePage;
