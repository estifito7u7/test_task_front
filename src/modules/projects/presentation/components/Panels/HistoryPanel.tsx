import {
  Box,
  Typography,
  Button,
  Popover,
  TextField,
  Stack,
  Card,
  Chip,
  Divider,
} from "@mui/material";
import React from "react";
import HistoryIcon from "@mui/icons-material/History";
import { formatDateTimeCR } from "@/core/utils/dateTime";

interface ReviewHistoryModel {
  id: number;
  name: string;
  created_at: string;
}

interface Props {
  history: ReviewHistoryModel[];
  onClosePopover: () => void;
  anchorEl: HTMLElement | null;
  reviewName: string;
  setReviewName: (val: string) => void;
  onSaveReview: () => void;
  onLoadHistory: (id: number) => void;
}

export default function HistoryPanel({
  history,
  onClosePopover,
  anchorEl,
  reviewName,
  setReviewName,
  onSaveReview,
  onLoadHistory,
}: Props) {
  const [selectedHistoryId, setSelectedHistoryId] = React.useState<
    number | null
  >(null);

  const handleLoadHistory = (id: number) => {
    setSelectedHistoryId(id);
    onLoadHistory(id);
  };

  return (
    <Box
      sx={{
        width: { xs: "100%", md: 320 },
        minWidth: { xs: "100%", md: 320 },
        maxHeight: "100%",
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 2.5,
        p: 1.5,
        bgcolor: "background.paper",
        overflowY: "auto",
        display: "flex",
        flexDirection: "column",
        gap: 1.2,
      }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="subtitle1" fontWeight={700}>
          Historial
        </Typography>
        <Chip
          size="small"
          icon={<HistoryIcon fontSize="small" />}
          label={history.length}
          variant="outlined"
        />
      </Stack>

      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={onClosePopover}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        transformOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Box sx={{ p: 2, width: 300 }}>
          <Typography variant="subtitle2" sx={{ mb: 1 }}>
            Nombre de la revisión
          </Typography>
          <TextField
            fullWidth
            size="small"
            value={reviewName}
            onChange={(e) => setReviewName(e.target.value)}
            placeholder="Ej: Sprint 12 - QA"
          />
          <Stack direction="row" spacing={1} justifyContent="flex-end" mt={2}>
            <Button
              size="small"
              onClick={onClosePopover}
              sx={{ textTransform: "none" }}
            >
              Cancelar
            </Button>
            <Button
              variant="contained"
              size="small"
              onClick={onSaveReview}
              sx={{ textTransform: "none" }}
            >
              Guardar
            </Button>
          </Stack>
        </Box>
      </Popover>

      <Divider />

      {history.length === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
          No hay revisiones guardadas.
        </Typography>
      ) : (
        <Stack spacing={1}>
          {history.map((item) => {
            const isSelected = selectedHistoryId === item.id;
            return (
              <Card
                key={item.id}
                sx={{
                  p: 1.2,
                  borderRadius: 2,
                  border: "1px solid",
                  borderColor: isSelected ? "primary.main" : "divider",
                  boxShadow: "none",
                }}
              >
                <Stack spacing={0.8}>
                  <Typography
                    variant="subtitle2"
                    fontWeight={700}
                    noWrap
                    title={item.name}
                  >
                    {item.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {formatDateTimeCR(item.created_at)}
                  </Typography>
                  <Button
                    fullWidth
                    variant={isSelected ? "contained" : "outlined"}
                    size="small"
                    onClick={() => handleLoadHistory(item.id)}
                    sx={{ textTransform: "none", borderRadius: 1.5 }}
                  >
                    Cargar revisión
                  </Button>
                </Stack>
              </Card>
            );
          })}
        </Stack>
      )}
    </Box>
  );
}
