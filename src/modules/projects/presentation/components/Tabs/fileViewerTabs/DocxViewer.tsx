import { useEffect, useRef, useState } from "react";
import { Box, Typography, Button, Stack } from "@mui/material";
import ProtectedAvatar from "@/core/ui/components/ProtectedAvatar";
import SwipeableViews from "react-swipeable-views";
import { renderAsync } from "docx-preview";
import { UserModel } from "@/modules/authentification/domain/models/UserModel";

interface FileProps {
  fileUrl: string;
  filename?: string;
  user?: UserModel;
}

interface Props {
  files: FileProps[];
}

const DocxSlide = ({ file }: { file: FileProps }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(false);

    const controller = new AbortController();

    async function renderDoc() {
      try {
        const res = await fetch(file.fileUrl, { signal: controller.signal });
        if (!res.ok) throw new Error("Error al descargar el archivo");

        const arrayBuffer = await res.arrayBuffer();

        if (containerRef.current) {
          containerRef.current.innerHTML = "";
          await renderAsync(arrayBuffer, containerRef.current);
          setLoading(false);
        }
      } catch (err: any) {
        if (err.name !== "AbortError") {
          setError(true);
          setLoading(false);
        }
      }
    }

    renderDoc();

    return () => {
      controller.abort();
      if (containerRef.current) {
        containerRef.current.innerHTML = "";
      }
    };
  }, [file.fileUrl]);

  return (
    <Box sx={{ padding: 2, minHeight: 400, position: "relative" }}>
      {loading && !error && (
        <Typography
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            color: "gray",
          }}
        >
          Cargando documento...
        </Typography>
      )}
      {error && (
        <Typography
          color="error"
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
          }}
        >
          No se pudo cargar el documento.
        </Typography>
      )}

      <Box
        sx={(theme) => ({
          "& .docx-wrapper": {
            backgroundColor: `transparent !important`,
          },
        })}
      >
        <div
          ref={containerRef}
          style={{
            borderRadius: 8,
            maxHeight: "100vh",
            overflowY: "auto",
            minHeight: 150,
          }}
        />
      </Box>
    </Box>
  );
};

export const DocxViewer = ({ files }: Props) => {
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

      <Stack
        direction="row"
        spacing={2}
        alignItems="center"
        justifyContent="center"
        mb={2}
      >
        <ProtectedAvatar
          source={files[index]?.user?.photo}
          alt={`${files[index]?.user?.first_name} ${files[index]?.user?.last_name}`}
          sx={{ width: 30, height: 30 }}
        >
          {`${files[index]?.user?.first_name?.[0] || ""}${files[index]?.user?.last_name?.[0] || ""}`}
        </ProtectedAvatar>

        <Typography variant="subtitle1">
          {`${files[index]?.user?.first_name} ${files[index]?.user?.last_name}`}
        </Typography>
      </Stack>
      <SwipeableViews index={index} onChangeIndex={handleChangeIndex}>
        {files.map((file, i) => (
          <Box key={i} sx={{ px: 1 }}>
            <DocxSlide file={file} />
          </Box>
        ))}
      </SwipeableViews>
    </Box>
  );
};
