import  { useState } from "react";
import { Box, Typography, Button, Stack, Avatar } from "@mui/material";
import SwipeableViews from "react-swipeable-views";
import { UserModel } from "@/modules/authentification/domain/models/UserModel";

interface FileItem {
  fileUrl: string;
  filename?: string;
   user?:UserModel 
}

interface Props {
  files: FileItem[];
}

const PdfViewer = ({ files }: Props) => {
  const [index, setIndex] = useState(0);

  if (!files.length)
    return <Typography>No hay documentos para mostrar.</Typography>;

  const handleChangeIndex = (i: number) => {
    setIndex(i);
  };

  return (
    <Box sx={{ width: "100%" }}>
      {/* Botones arriba */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          gap: 2,
          mb: 2,
          flexWrap: "wrap",
        }}
      >
        <Button
          variant="contained"
          onClick={() => setIndex((i) => Math.max(i - 1, 0))}
          disabled={index === 0}
        >
          Anterior
        </Button>
        <Typography alignSelf="center">
          {index + 1} / {files.length}
        </Typography>
        <Button
          variant="contained"
          onClick={() => setIndex((i) => Math.min(i + 1, files.length - 1))}
          disabled={index === files.length - 1}
        >
          Siguiente
        </Button>
      </Box>

      {/* Título del documento */}
      <Typography variant="h6" mb={2} noWrap textAlign="center">
        {files[index]?.filename || `Documento ${index + 1}`}
      </Typography>


        <Stack direction="row" spacing={2} alignItems="center" justifyContent="center" mb={2}>
  <Avatar
    src={files[index]?.user?.photo} 
    alt={`${files[index]?.user?.first_name} ${files[index]?.user?.last_name}`}
    sx={{ width: 30, height: 30 }}
  >
  
    {`${files[index]?.user?.first_name?.[0] || ""}${files[index]?.user?.last_name?.[0] || ""}`}
  </Avatar>
  
  <Typography variant="subtitle1">
    {`${files[index]?.user?.first_name} ${files[index]?.user?.last_name}`}
  </Typography>
</Stack>

      {/* Vista deslizante de PDFs */}
      <SwipeableViews index={index} onChangeIndex={handleChangeIndex}>
        {files.map((file, i) => (
          <Box
            key={i}
            sx={{
              px: 1,
              mb: 4,
              borderRadius: 2,
              height: "100vh",
              width: "100%",
            }}
          >
            {file.fileUrl ? (
              <iframe
                src={file.fileUrl}
                width="100%"
                height="100%"
                 style={{ border: "none" }}
                title={file.filename || `pdf-viewer-${i}`}
                loading="lazy"
              />
            ) : (
              <Typography
                color="error"
                sx={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}
              >
                Archivo PDF no válido o sin URL
              </Typography>
            )}
          </Box>
        ))}
      </SwipeableViews>
    </Box>
  );
};

export default PdfViewer;
