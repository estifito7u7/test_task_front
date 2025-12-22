import {
  Typography,
  Box,
  AppBar,
  Toolbar,
  IconButton,
  Tabs,
  Tab,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useEffect, useState } from "react";
import { FilesModel } from "@/modules/projects/domain/models/FIlesModel";
import { EvidenceModel } from "@/modules/projects/domain/models/EvidenceModel";
import filesService from "@/modules/projects/application/services/FilesService";

import { VideoViewer } from "../Tabs/FilesViewerTabs/VideoViewer";


import { DocxViewer } from "../Tabs/FilesViewerTabs/DocxViewer";
import { DownloadViewer } from "../Tabs/FilesViewerTabs/DownloadViewer";
import ImageViewer from "../Tabs/FilesViewerTabs/ImageViewer";
import PdfViewer from "../Tabs/FilesViewerTabs/PdfViewer";

interface Props {
  evidence: EvidenceModel;
  onClose?: () => void;
  Mtfiles?: FilesModel[]
}

const TABS = ["Imágenes", "Videos", "PDFs", "Documentos", "Otros"];

const EXTENSIONS = {
  images: ["jpg", "jpeg", "png", "gif", "bmp", "webp"],
  videos: ["mp4", "webm", "ogg", "avi", "mov"],
  pdfs: ["pdf"],
  docs: ["doc", "docx"],
};

export default function ModalViewFiles({ evidence, onClose ,Mtfiles }: Props) {
  const [files, setFiles] = useState<FilesModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [tabIndex, setTabIndex] = useState(0);

 useEffect(() => {
  const load = async () => {
    if (!evidence?.id) {
      console.log(Mtfiles)
      setFiles(Mtfiles!);
      setLoading(false);
    } else {
      try {
        const files = await filesService.getFiles(evidence.id!); 
        setFiles(files.results);
      } catch (error) {
        console.error("Error loading files:", error);
      } finally {
        setLoading(false);
      }
    }
  };

  load();
}, [evidence?.id ]);


  const filterFiles = (extensions: string[]) =>
    files
      .filter((f) =>
        extensions.includes(f.extension?.replace(".", "").toLowerCase() || "")
      )
      .map((f, idx) => ({
        fileUrl: f.file,
        filename: f.filename || `Archivo ${idx + 1}`,
        extension: f.extension,
        user:f.user
      }));

  const images = filterFiles(EXTENSIONS.images);
  const videos = filterFiles(EXTENSIONS.videos);
  const pdfs = filterFiles(EXTENSIONS.pdfs);
  const docs = filterFiles(EXTENSIONS.docs);
  const others = files
    .filter((f) => {
      const ext = f.extension?.replace(".", "").toLowerCase() || "";
      return ![
        ...EXTENSIONS.images,
        ...EXTENSIONS.videos,
        ...EXTENSIONS.pdfs,
        ...EXTENSIONS.docs,
      ].includes(ext);
    })
    .map((f, idx) => ({
      fileUrl: f.file,
      filename: f.filename || `Archivo ${idx + 1}`,
      extension: f.extension,
      user:f.user!,
    }));

  const renderViewer = () => {
    if (loading) return <Typography mt={3}>Cargando archivos...</Typography>;

    switch (tabIndex) {
      case 0:
        return images.length ? <ImageViewer  files={images} /> : <Typography mt={3}>No hay imágenes.</Typography>;
      case 1:
        return videos.length ? <VideoViewer files={videos} /> : <Typography mt={3}>No hay videos.</Typography>;
      case 2:
        return pdfs.length ? <PdfViewer files={pdfs} /> : <Typography mt={3}>No hay PDFs.</Typography>;
      case 3:
        return docs.length ? <DocxViewer files={docs} /> : <Typography mt={3}>No hay documentos.</Typography>;
      case 4:
        return others.length ? <DownloadViewer files={others} /> : <Typography mt={3}>No hay otros archivos.</Typography>;
      default:
        return null;
    }
  };

  return (
    <>
      <AppBar sx={{ position: "fixed" }}>
        <Toolbar>
          <IconButton edge="start" color="inherit" onClick={onClose} aria-label="close">
            <CloseIcon />
          </IconButton>
          <Typography sx={{ ml: 2, flex: 1 }} variant="h6">
            Archivos de Evidencia
          </Typography>
        </Toolbar>
      </AppBar>

      <Box sx={{ p: 3 }}>
        <Typography
          variant="h4"
          sx={{
            textAlign: "center",
            fontWeight: "bold",
            color: "primary.main",
            mb: 3,
          }}
        >
          Información General del Proyecto
        </Typography>

        <Box sx={{ width: "100%", display: "flex", justifyContent: "center" }} p={2}>
          <Tabs
            value={tabIndex}
            onChange={(_, v) => setTabIndex(v)}
            variant="scrollable"
            scrollButtons="auto"
          >
            {TABS.map((label, index) => (
              <Tab key={index} label={label} />
            ))}
          </Tabs>
        </Box>

        <Box>{renderViewer()}</Box>
      </Box>
    </>
  );
}
