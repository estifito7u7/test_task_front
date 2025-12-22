import { ChangeEvent } from "react";
import {
  Paper,
  Typography,
  TextField,
  Box,
  IconButton,
  useTheme,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";

interface Props {
  col: { id: string; name: string };
  editingId: string | null;
  editingValue: string;
  onDoubleClick: (id: string, name: string) => void;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onBlurOrEnter: () => void;
  onDelete: (id: string) => void;
  height: string;
}

const ColumnCard = ({
  col,
  editingId,
  editingValue,
  onDoubleClick,
  onChange,
  onBlurOrEnter,
  onDelete,
  height,
}: Props) => {
  const theme = useTheme();
  const isEditing = editingId === col.id;

  return (
    <Paper
      sx={{
        p: 2,
        width: 296,
        height: `calc(${height} - 32px)`,
        backgroundColor:
          theme.palette.mode === "dark" ? "#2c2c2c" : "#ffffff",
        border: `1px solid ${theme.palette.divider}`,
        boxShadow: theme.palette.mode === "dark" ? 2 : 4,
        borderRadius: 2,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        position: "relative",
        transition: "all 0.2s",
        ":hover": {
          boxShadow: 6,
          transform: "scale(1.02)",
        },
      }}
    >
      {isEditing ? (
        <TextField
          fullWidth
          variant="standard"
          value={editingValue}
          onChange={onChange}
          onBlur={onBlurOrEnter}
          onKeyDown={(e) => e.key === "Enter" && onBlurOrEnter()}
          autoFocus
        />
      ) : (
        <Typography variant="subtitle1" textAlign="center" fontWeight={600}>
          {col.name}
        </Typography>
      )}

      <Box sx={{ position: "absolute", top: 4, right: 4, display: "flex" }}>
        {isEditing ? (
          <>
            <IconButton size="small" onClick={onBlurOrEnter}>
              <CheckIcon fontSize="small" color="success" />
            </IconButton>
            <IconButton size="small" onClick={() => onDoubleClick(null!, col.name)}>
              <CloseIcon fontSize="small" color="error" />
            </IconButton>
          </>
        ) : (
          <IconButton size="small" onClick={() => onDoubleClick(col.id, col.name)}>
            <EditIcon fontSize="small" />
          </IconButton>
        )}
        <IconButton onClick={() => onDelete(col.id)} size="small">
          <DeleteIcon fontSize="small" color="error" />
        </IconButton>
      </Box>
    </Paper>
  );
};

export default ColumnCard;
