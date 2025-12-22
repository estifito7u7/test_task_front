// components/DownloadViewer.tsx
import { Box, Typography } from "@mui/material";

interface Props {
  fileUrl: string;
  filename?: string;
}

export const DownloadViewer = ({ fileUrl, filename }: Props) => (
  <Box sx={{ mb: 4 }}>
    <Typography variant="subtitle1" mb={1}>{filename}</Typography>
    <a href={fileUrl} target="_blank" rel="noopener noreferrer" download>
      Descargar archivo
    </a>
  </Box>
);
