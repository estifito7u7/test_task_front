import { useEffect, useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import Http from "@/core/api/Http";
import ProtectedAvatar from "@/core/ui/components/ProtectedAvatar";
import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded";
import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import SwipeableViews from "react-swipeable-views";
import { UserModel } from "@/modules/authentification/domain/models/UserModel";
interface FileItem {
  fileUrl: string;
  filename?: string;
  user?: UserModel;
}
interface Props {
  files: FileItem[];
}
const PdfViewer = ({ files }: Props) => {
  const [index, setIndex] = useState(0);
  const activeIndex = Math.min(index, Math.max(files.length - 1, 0));
  const file = files[activeIndex];
  const [preview, setPreview] = useState<{
    fileUrl: string;
    objectUrl: string;
  } | null>(null);
  const [previewError, setPreviewError] = useState<{
    fileUrl: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!file?.fileUrl) return;

    let cancelled = false;
    let objectUrl: string | null = null;
    const fileUrl = file.fileUrl;
    setPreview(null);
    setPreviewError(null);

    Http.get<Blob>(fileUrl, { responseType: "blob" })
      .then((response) => {
        if (!(response.data instanceof Blob) || response.data.size === 0)
          throw new Error("El archivo PDF está vacío o no es válido.");
        const nextObjectUrl = URL.createObjectURL(
          new Blob([response.data], { type: "application/pdf" }),
        );
        if (cancelled) {
          URL.revokeObjectURL(nextObjectUrl);
          return;
        }
        objectUrl = nextObjectUrl;
        setPreview({ fileUrl, objectUrl });
      })
      .catch((error: unknown) => {
        console.error("No se pudo cargar la vista previa del PDF.", error);
        if (!cancelled)
          setPreviewError({
            fileUrl,
            message:
              "No se pudo cargar el PDF. Verifica tu sesión y los permisos del archivo.",
          });
      });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [file?.fileUrl]);

  const previewUrl =
    preview?.fileUrl === file?.fileUrl ? preview.objectUrl : null;
  const errorMessage =
    previewError?.fileUrl === file?.fileUrl ? previewError.message : null;
  const isLoading = Boolean(file?.fileUrl) && !previewUrl && !errorMessage;

  if (!files.length)
    return (
      <Typography color="text.secondary">
        No hay documentos para mostrar.
      </Typography>
    );
  const filename = file?.filename || `Documento ${activeIndex + 1}`;
  const author = [file?.user?.first_name, file?.user?.last_name]
    .filter(Boolean)
    .join(" ");
  return (
    <Box
      sx={{
        width: "100%",
        bgcolor: "background.paper",
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 3,
        overflow: "hidden",
        boxShadow: "0 3px 12px #00000005",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 2,
          px: { xs: 1.5, md: 2 },
          py: 1.5,
          borderBottom: "1px solid",
          borderColor: "divider",
          bgcolor: "background.paper",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.25,
            minWidth: 0,
            flex: "1 1 220px",
          }}
        >
          <Box
            sx={{
              width: 38,
              height: 42,
              display: "grid",
              placeItems: "center",
              borderRadius: 1.5,
              color: "primary.main",
              bgcolor: (theme) => alpha(theme.palette.primary.main, 0.07),
              flexShrink: 0,
            }}
          >
            <PictureAsPdfOutlinedIcon sx={{ fontSize: 22 }} />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Tooltip title={filename}>
              <Typography noWrap fontWeight={650} sx={{ fontSize: 14 }}>
                {filename}
              </Typography>
            </Tooltip>
            <Box
              sx={{ display: "flex", alignItems: "center", gap: 0.75, mt: 0.5 }}
            >
              {file.user && (
                <ProtectedAvatar
                  source={file.user.photo}
                  alt={author}
                  sx={{
                    width: 18,
                    height: 18,
                    fontSize: 8,
                    bgcolor: (theme) => alpha(theme.palette.primary.main, 0.12),
                    color: "primary.main",
                  }}
                >
                  {file.user.first_name?.[0]}
                </ProtectedAvatar>
              )}
              <Typography
                variant="caption"
                noWrap
                color="text.secondary"
                sx={{ fontSize: 10 }}
              >
                {author ? `${author} · PDF` : "Documento PDF"}
              </Typography>
            </Box>
          </Box>
        </Box>
        <Box
          sx={{
            display: "flex",
            gap: 1.5,
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <Box
            role="group"
            aria-label="Navegar entre documentos PDF"
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.75,
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 2,
              p: 0.25,
            }}
          >
            <Tooltip title="Documento anterior">
              <span>
                <IconButton
                  size="small"
                  aria-label="Documento anterior"
                  onClick={() => setIndex(Math.max(activeIndex - 1, 0))}
                  disabled={activeIndex === 0}
                >
                  <ChevronLeftRoundedIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
            <Typography
              aria-live="polite"
              variant="caption"
              sx={{
                minWidth: 42,
                textAlign: "center",
                fontVariantNumeric: "tabular-nums",
                fontSize: 11,
                color: "text.secondary",
              }}
            >
              <Box
                component="span"
                sx={{ color: "text.primary", fontWeight: 700 }}
              >
                {activeIndex + 1}
              </Box>{" "}
              / {files.length}
            </Typography>
            <Tooltip title="Documento siguiente">
              <span>
                <IconButton
                  size="small"
                  aria-label="Documento siguiente"
                  onClick={() =>
                    setIndex(Math.min(activeIndex + 1, files.length - 1))
                  }
                  disabled={activeIndex === files.length - 1}
                >
                  <ChevronRightRoundedIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            <Tooltip title="Abrir PDF en una pestaña">
              <IconButton
                component="a"
                href={previewUrl ?? undefined}
                target="_blank"
                rel="noopener noreferrer"
                size="small"
                disabled={!previewUrl}
                aria-label="Abrir PDF en una pestaña"
                sx={{ color: "text.secondary", borderRadius: 1.5 }}
              >
                <OpenInNewRoundedIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
            <Button
              component="a"
              href={previewUrl ?? undefined}
              download={filename}
              target="_blank"
              rel="noopener noreferrer"
              disabled={!previewUrl}
              size="small"
              startIcon={<DownloadOutlinedIcon sx={{ fontSize: 17 }} />}
              sx={{
                borderRadius: 1.5,
                fontSize: 11,
                px: 1.25,
                bgcolor: "transparent",
              }}
            >
              Descargar
            </Button>
          </Box>
        </Box>
      </Box>
      <Box
        sx={{
          p: { xs: 1, md: 1.5 },
          bgcolor: "background.paper",
          "& .react-swipeable-view-container": {
            bgcolor: "background.default",
          },
        }}
      >
        <SwipeableViews
          index={activeIndex}
          onChangeIndex={setIndex}
          style={{ background: "transparent" }}
        >
          {files.map((document, i) => (
            <Box
              key={`${document.fileUrl}-${i}`}
              sx={{
                height: "max(260px, calc(100dvh - 340px))",
                width: "100%",
                bgcolor: "background.default",
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 2,
                overflow: "hidden",
              }}
            >
              {i !== activeIndex ? null : isLoading ? (
                <Stack
                  role="status"
                  alignItems="center"
                  justifyContent="center"
                  spacing={1.5}
                  sx={{ height: "100%" }}
                >
                  <CircularProgress size={30} />
                  <Typography variant="body2" color="text.secondary">
                    Cargando PDF…
                  </Typography>
                </Stack>
              ) : errorMessage ? (
                <Box
                  role="alert"
                  sx={{
                    height: "100%",
                    display: "grid",
                    placeItems: "center",
                    p: 3,
                    textAlign: "center",
                  }}
                >
                  <Typography variant="body2" color="error">
                    {errorMessage}
                  </Typography>
                </Box>
              ) : previewUrl ? (
                <iframe
                  src={previewUrl}
                  width="100%"
                  height="100%"
                  title={document.filename || `Documento PDF ${i + 1}`}
                  loading="lazy"
                  style={{
                    border: "none",
                    display: "block",
                    background: "transparent",
                    colorScheme: "normal",
                  }}
                />
              ) : (
                <Box
                  sx={{ height: "100%", display: "grid", placeItems: "center" }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Archivo PDF sin URL. No se puede mostrar la vista previa.
                  </Typography>
                </Box>
              )}
            </Box>
          ))}
        </SwipeableViews>
      </Box>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1,
          px: 2,
          pt: 0.25,
          pb: 1.5,
        }}
      >
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ fontSize: 10 }}
        >
          Vista previa del documento
        </Typography>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ fontSize: 10 }}
        >
          PDF · {activeIndex + 1} de {files.length}
        </Typography>
      </Box>
    </Box>
  );
};
export default PdfViewer;
