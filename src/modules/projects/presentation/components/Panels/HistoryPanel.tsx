import {
  Box,
  Typography,
  Button,
  Popover,
  TextField,
  Stack,
  Card,
  useTheme,
  IconButton,
} from "@mui/material";
import React from "react";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";

interface ReviewHistoryModel {
  id: number;
  name: string;
  created_at: string;
}

interface Props {
  history: ReviewHistoryModel[];
  isHistoryReadonly: boolean;
  onOpenPopover: (e: React.MouseEvent<HTMLElement>) => void;
  onClosePopover: () => void;
  anchorEl: HTMLElement | null;
  reviewName: string;
  setReviewName: (val: string) => void;
  onSaveReview: () => void;
  onLoadHistory: (id: number) => void;
  onResetReadonly: () => void;

}

export default function HistoryPanel({
  history,
  isHistoryReadonly,
  onOpenPopover,
  onClosePopover,
  anchorEl,
  reviewName,
  setReviewName,
  onSaveReview,
  onLoadHistory,
  onResetReadonly,
 
}: Props) {
  const theme = useTheme();
  const [editId, setEditId] = React.useState<number | null>(null);
  const [editName, setEditName] = React.useState("");

  return (
    <Box
      sx={{
        width: 320,
        borderRight: `1px solid ${theme.palette.divider}`,
        p: 2,
        bgcolor: theme.palette.background.paper,
        overflowY: "auto",
        display: "flex",
        flexDirection: "column",
        gap: 2,
      }}
    >
      <Typography variant="h6" fontWeight={700}>
        Historial
      </Typography>

      <Box sx={{ mb: 1 }}>
        {!isHistoryReadonly ? (
          <Button variant="contained" fullWidth onClick={onOpenPopover}>
            Guardar revisión con nombre
          </Button>
        ) : (
          <Button variant="outlined" fullWidth onClick={onResetReadonly}>
            Volver a edición
          </Button>
        )}
      </Box>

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
            placeholder="Ej: Revisión inicial"
          />
          <Stack direction="row" spacing={1} justifyContent="flex-end" mt={2}>
            <Button size="small" onClick={onClosePopover}>
              Cancelar
            </Button>
            <Button variant="contained" size="small" onClick={onSaveReview}>
              Guardar
            </Button>
          </Stack>
        </Box>
      </Popover>

      {history.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          No hay revisiones guardadas en el historial
        </Typography>
      ) : (
        <Stack spacing={1}>
          {history.map((h) => (
            <Card
              key={h.id}
              sx={{
                p: 2,
                borderRadius: 2,
                backgroundColor: editId === h.id ? theme.palette.action.hover : theme.palette.background.paper,
                boxShadow: 1,
              }}
            >
              <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                <Box
                  flex={1}
                  onClick={() => editId !== h.id && onLoadHistory(h.id)}
                  sx={{ cursor: editId !== h.id ? "pointer" : "default" }}
                >
                  {editId === h.id ? (
                    <TextField
                      fullWidth
                      size="small"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      autoFocus
                    />
                  ) : (
                    <Typography variant="subtitle1" fontWeight={600} noWrap title={h.name}>
                      {h.name}
                    </Typography>
                  )}
                  <Typography variant="caption" color="text.secondary">
                    {new Date(h.created_at).toLocaleString()}
                  </Typography>
                </Box>

                <Stack direction="row" spacing={0.5} alignItems="center" ml={1}>
                  {editId === h.id ? (
                    <>
                      <IconButton
                        size="small"
                        color="success"
                        onClick={() => {
                        //   onEditHistory(h.id, editName);
                          setEditId(null);
                        }}
                      >
                        <CheckIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => setEditId(null)}
                      >
                        <CloseIcon fontSize="small" />
                      </IconButton>
                    </>
                  ) : (
                    <>
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditId(h.id);
                          setEditName(h.name);
                        }}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                        //   onDeleteHistory(h.id);
                        }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </>
                  )}
                </Stack>
              </Box>
            </Card>
          ))}
        </Stack>
      )}
    </Box>
  );
}
