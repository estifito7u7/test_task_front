import { Box, Typography } from "@mui/material";
import InsertDriveFileOutlinedIcon from "@mui/icons-material/InsertDriveFileOutlined";
import { EvidenceFileCard } from "./EvidenceFileCard";
import { EvidenceFileItem, evidenceGallerySx } from "./evidenceFileTypes";
export const DownloadViewer = ({ files }: { files: EvidenceFileItem[] }) => (
  <Box sx={evidenceGallerySx}>
    {files.map((file, index) => (
      <EvidenceFileCard key={`${file.fileUrl}-${index}`} file={file}>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 1.5,
            alignItems: "center",
            color: "text.secondary",
          }}
        >
          <InsertDriveFileOutlinedIcon sx={{ fontSize: 48, opacity: 0.5 }} />
          <Typography variant="caption" sx={{ letterSpacing: ".1em" }}>
            {file.extension?.replace(/^\./, "").toUpperCase() || "ARCHIVO"}
          </Typography>
        </Box>
      </EvidenceFileCard>
    ))}
  </Box>
);
