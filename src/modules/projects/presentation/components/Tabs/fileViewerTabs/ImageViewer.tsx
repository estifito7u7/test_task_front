import { Box } from "@mui/material";
import { EvidenceFileCard } from "./EvidenceFileCard";
import { EvidenceFileItem, evidenceGallerySx } from "./evidenceFileTypes";
const ImageViewer = ({ files }: { files: EvidenceFileItem[] }) => (
  <Box sx={evidenceGallerySx}>
    {files.map((file, index) => (
      <EvidenceFileCard key={`${file.fileUrl}-${index}`} file={file}>
        <Box
          component="a"
          href={file.fileUrl}
          download={file.filename}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Abrir ${file.filename}`}
          sx={{ display: "block", width: "100%", height: "100%", minHeight: 0 }}
        >
          <Box
            component="img"
            src={file.fileUrl}
            alt={file.filename}
            loading="lazy"
            sx={{
              display: "block",
              width: "100%",
              height: "100%",
              objectFit: "contain",
            }}
          />
        </Box>
      </EvidenceFileCard>
    ))}
  </Box>
);
export default ImageViewer;
