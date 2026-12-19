import { Box } from "@mui/material";
import { EvidenceFileCard } from "./EvidenceFileCard";
import { EvidenceFileItem, evidenceGallerySx } from "./evidenceFileTypes";
export const VideoViewer = ({ files }: { files: EvidenceFileItem[] }) => (
  <Box sx={evidenceGallerySx}>
    {files.map((file, index) => (
      <EvidenceFileCard key={`${file.fileUrl}-${index}`} file={file}>
        <Box
          component="video"
          controls
          preload="metadata"
          aria-label={file.filename}
          sx={{
            display: "block",
            width: "100%",
            height: "100%",
            objectFit: "contain",
            bgcolor: "#101522",
          }}
          src={file.fileUrl}
        >
          Tu navegador no soporta video.
        </Box>
      </EvidenceFileCard>
    ))}
  </Box>
);
