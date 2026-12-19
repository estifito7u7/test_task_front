import {
  Typography,
  Box,
  Tabs,
  Tab,
  Chip,
  Paper,
  Skeleton,
  Button,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import FolderOpenOutlinedIcon from "@mui/icons-material/FolderOpenOutlined";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import VideocamOutlinedIcon from "@mui/icons-material/VideocamOutlined";
import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import InsertDriveFileOutlinedIcon from "@mui/icons-material/InsertDriveFileOutlined";
import { useEffect, useState } from "react";
import { FilesModel } from "@/modules/projects/domain/models/FilesModel";
import { EvidenceModel } from "@/modules/projects/domain/models/EvidenceModel";
import filesService from "@/modules/projects/composition/filesService";
import { VideoViewer } from "../tabs/fileViewerTabs/VideoViewer";
import { DocxViewer } from "../tabs/fileViewerTabs/DocxViewer";
import { DownloadViewer } from "../tabs/fileViewerTabs/DownloadViewer";
import ImageViewer from "../tabs/fileViewerTabs/ImageViewer";
import PdfViewer from "../tabs/fileViewerTabs/PdfViewer";
import {
  EvidenceFileItem,
  evidenceGallerySx,
} from "../tabs/fileViewerTabs/evidenceFileTypes";
import FullscreenModalHeader from "@/core/ui/components/FullscreenModalHeader";
interface Props {
  evidence: EvidenceModel;
  onClose?: () => void;
  Mtfiles?: FilesModel[];
}
const TABS = [
  {
    label: "Imágenes",
    icon: <ImageOutlinedIcon />,
    extensions: ["jpg", "jpeg", "png", "gif", "bmp", "webp"],
  },
  {
    label: "Videos",
    icon: <VideocamOutlinedIcon />,
    extensions: ["mp4", "webm", "ogg", "avi", "mov"],
  },
  { label: "PDFs", icon: <PictureAsPdfOutlinedIcon />, extensions: ["pdf"] },
  {
    label: "Documentos",
    icon: <DescriptionOutlinedIcon />,
    extensions: ["doc", "docx"],
  },
  { label: "Otros", icon: <InsertDriveFileOutlinedIcon />, extensions: [] },
];
export default function ModalViewFiles({ evidence, onClose, Mtfiles }: Props) {
  const [files, setFiles] = useState<EvidenceFileItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [tabIndex, setTabIndex] = useState(0);
  useEffect(() => {
    let cancelled = false;
    const objectUrls: string[] = [];
    const load = async () => {
      setLoading(true);
      setError(false);
      try {
        const response = evidence?.id
          ? ((await filesService.getFiles(evidence.id)) as unknown as
              | FilesModel[]
              | { results: FilesModel[] })
          : (Mtfiles ?? []);
        const rawFiles = Array.isArray(response) ? response : response.results;
        if (cancelled) return;
        const normalized = rawFiles.map((file, index) => {
          const source = file.file as string | File | undefined;
          const fileUrl =
            source instanceof File
              ? URL.createObjectURL(source)
              : (source ?? "");
          if (source instanceof File) objectUrls.push(fileUrl);
          const filename =
            file.filename ||
            (source instanceof File ? source.name : `Archivo ${index + 1}`);
          return {
            fileUrl,
            filename,
            extension: (
              file.extension ||
              filename.split(".").slice(1).pop() ||
              ""
            )
              .replace(/^\./, "")
              .toLowerCase(),
            user: file.user,
          };
        });
        setFiles(normalized);
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
      objectUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [evidence?.id, Mtfiles, retry]);
  const groups = TABS.map((tab, index) =>
    files.filter((file) =>
      index === 4
        ? !TABS.slice(0, 4).some((category) =>
            category.extensions.includes(file.extension ?? ""),
          )
        : tab.extensions.includes(file.extension ?? ""),
    ),
  );
  const selected = groups[tabIndex];
  const renderViewer = () => {
    if (loading)
      return (
        <Box sx={evidenceGallerySx}>
          {[0, 1, 2, 3].map((index) => (
            <Skeleton
              key={index}
              variant="rounded"
              height={260}
              sx={{ borderRadius: 3 }}
            />
          ))}
        </Box>
      );
    if (error || !selected.length)
      return (
        <Paper
          elevation={0}
          sx={{
            border: "1px dashed",
            borderColor: "divider",
            borderRadius: 3,
            py: 8,
            px: 2,
            textAlign: "center",
            bgcolor: "background.paper",
          }}
        >
          <FolderOpenOutlinedIcon
            sx={{ fontSize: 42, color: "text.disabled", mb: 2 }}
          />
          <Typography fontWeight={600}>
            {error
              ? "No pudimos cargar los archivos"
              : `No hay ${TABS[tabIndex].label.toLowerCase()} para mostrar`}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {error
              ? "Vuelve a intentarlo para consultar esta evidencia."
              : "Los archivos de esta categoría aparecerán aquí."}
          </Typography>
          {error && (
            <Button
              onClick={() => setRetry((value) => value + 1)}
              sx={{ mt: 2 }}
            >
              Reintentar
            </Button>
          )}
        </Paper>
      );
    switch (tabIndex) {
      case 0:
        return <ImageViewer files={selected} />;
      case 1:
        return <VideoViewer files={selected} />;
      case 2:
        return <PdfViewer files={selected} />;
      case 3:
        return <DocxViewer files={selected} />;
      default:
        return <DownloadViewer files={selected} />;
    }
  };
  return (
    <Box
      sx={{
        height: "100dvh",
        display: "flex",
        flexDirection: "column",
        minHeight: 0,
        bgcolor: "background.default",
        "& *": { boxSizing: "border-box" },
      }}
    >
      <FullscreenModalHeader
        onClose={onClose}
        closeLabel="Cerrar archivos de evidencia"
        actions={
          !loading &&
          !error && (
            <Chip
              size="small"
              label={`${files.length} archivos`}
              sx={{
                bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08),
                color: "primary.main",
                fontSize: 11,
                fontWeight: 600,
              }}
            />
          )
        }
      >
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            component="h1"
            sx={{
              fontSize: { xs: 16, md: 19 },
              fontWeight: 700,
              letterSpacing: "-.025em",
            }}
          >
            Archivos de evidencia
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Todo el respaldo de tu trabajo, en un solo lugar.
          </Typography>
        </Box>
      </FullscreenModalHeader>
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          px: { xs: 2, md: 4 },
          pb: 4,
        }}
      >
        <Box sx={{ maxWidth: 1600, mx: "auto", width: "100%" }}>
          <Box sx={{ display: "flex", justifyContent: "center", py: 2.5 }}>
            <Tabs
              value={tabIndex}
              onChange={(_, value) => setTabIndex(value)}
              variant="scrollable"
              scrollButtons="auto"
              aria-label="Categorías de archivos"
              sx={{
                maxWidth: "100%",
                minHeight: 44,
                borderBottom: "1px solid",
                borderColor: "divider",
                "& .MuiTab-root": {
                  minHeight: 44,
                  textTransform: "none",
                  fontSize: 12,
                  fontWeight: 600,
                  px: 2,
                },
                "& .MuiTab-iconWrapper": { fontSize: 18 },
                "& .MuiTabs-indicator": { height: 2, borderRadius: 2 },
              }}
            >
              {TABS.map((tab, index) => (
                <Tab
                  key={tab.label}
                  id={`evidence-files-tab-${index}`}
                  aria-controls={`evidence-files-panel-${index}`}
                  icon={tab.icon}
                  iconPosition="start"
                  label={
                    <Box
                      sx={{ display: "flex", gap: 0.75, alignItems: "center" }}
                    >
                      {tab.label}
                      <Box
                        component="span"
                        sx={{
                          minWidth: 18,
                          px: 0.5,
                          borderRadius: 1,
                          bgcolor: "action.hover",
                          fontSize: 10,
                        }}
                      >
                        {loading ? "—" : groups[index].length}
                      </Box>
                    </Box>
                  }
                />
              ))}
            </Tabs>
          </Box>
          <Box
            role="tabpanel"
            id={`evidence-files-panel-${tabIndex}`}
            aria-labelledby={`evidence-files-tab-${tabIndex}`}
            aria-busy={loading}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 2,
              }}
            >
              <Typography component="h2" sx={{ fontSize: 14, fontWeight: 650 }}>
                {TABS[tabIndex].label}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {loading
                  ? "Cargando archivos…"
                  : `${selected.length} ${selected.length === 1 ? "archivo" : "archivos"}`}
              </Typography>
            </Box>
            {renderViewer()}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
