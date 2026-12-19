import type { ChangeEvent } from "react";
import { useTranslation } from "react-i18next";
import {
  Box,
  IconButton,
  Paper,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import EditIcon from "@mui/icons-material/Edit";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import { TemplateColumn } from "@/modules/templates/domain/models/TemplateModel";

interface Props {
  col: TemplateColumn;
  editingId: string | null;
  editingValue: string;
  onDoubleClick: (id: string | null, name: string) => void;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onBlurOrEnter: () => void;
  onDelete: (id: string) => void;
  height: string;
  compact?: boolean;
  position?: number;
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
  compact = false,
  position = 1,
}: Props) => {
  const { t } = useTranslation();
  const isEditing = editingId === col.id;
  return (
    <Paper
      elevation={0}
      sx={{
        width: "100%",
        height,
        boxSizing: "border-box",
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 2,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        boxShadow: "0 3px 10px #00000004",
        transition: "border-color .2s, box-shadow .2s",
        "&:hover": {
          borderColor: "primary.main",
          boxShadow: "0 5px 16px #00000009",
        },
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 0.75,
          p: 1.25,
          borderBottom: compact ? "none" : "1px solid",
          borderColor: "divider",
          bgcolor: (theme) => alpha(theme.palette.primary.main, 0.025),
        }}
      >
        <DragIndicatorIcon
          sx={{ fontSize: 17, color: "text.disabled", flexShrink: 0 }}
        />
        {isEditing ? (
          <TextField
            size="small"
            fullWidth
            variant="standard"
            value={editingValue}
            onChange={onChange}
            onBlur={onBlurOrEnter}
            onKeyDown={(event) => event.key === "Enter" && onBlurOrEnter()}
            autoFocus
            inputProps={{ "aria-label": t("templates.column.name") }}
            sx={{ minWidth: 0 }}
          />
        ) : (
          <Typography
            onDoubleClick={() => onDoubleClick(col.id, col.name)}
            variant="body2"
            fontWeight={650}
            sx={{ flex: 1, minWidth: 0, overflowWrap: "anywhere" }}
          >
            {col.name}
          </Typography>
        )}
        <Box sx={{ display: "flex", flexShrink: 0 }}>
          {isEditing ? (
            <>
              <Tooltip title={t("templates.column.confirmName")}>
                <IconButton
                  aria-label={t("templates.column.confirmName")}
                  size="small"
                  onClick={onBlurOrEnter}
                >
                  <CheckIcon sx={{ fontSize: 16 }} color="success" />
                </IconButton>
              </Tooltip>
              <Tooltip title={t("templates.column.closeEdit")}>
                <IconButton
                  aria-label={t("templates.column.closeEdit")}
                  size="small"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => onDoubleClick(null, col.name)}
                >
                  <CloseIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </Tooltip>
            </>
          ) : (
            <Tooltip title={t("templates.column.editName")}>
              <IconButton
                aria-label={t("templates.column.editNamed", { name: col.name })}
                size="small"
                onClick={() => onDoubleClick(col.id, col.name)}
              >
                <EditIcon sx={{ fontSize: 15 }} />
              </IconButton>
            </Tooltip>
          )}
          <Tooltip title={t("templates.column.delete")}>
            <IconButton
              aria-label={t("templates.column.deleteNamed", { name: col.name })}
              onClick={() => onDelete(col.id)}
              size="small"
              sx={{
                color: "text.secondary",
                "&:hover": {
                  color: "error.main",
                  bgcolor: (theme) => alpha(theme.palette.error.main, 0.07),
                },
              }}
            >
              <DeleteOutlineIcon sx={{ fontSize: 17 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
      {compact ? (
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{
            px: 2,
            flex: 1,
            display: "grid",
            placeItems: "center",
            textAlign: "center",
          }}
        >
          {t("templates.column.dragHint")}
        </Typography>
      ) : (
        <Box
          sx={{
            flex: 1,
            p: 2,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 1.25,
          }}
        >
          <Typography
            variant="overline"
            sx={{ fontSize: 9, color: "text.disabled", letterSpacing: ".12em" }}
          >
            {t("templates.column.stage", {
              number: String(position).padStart(2, "0"),
            })}
          </Typography>
          {[0, 1].map((row) => (
            <Box
              key={row}
              aria-hidden="true"
              sx={{
                border: "1px dashed",
                borderColor: "divider",
                borderRadius: 1.5,
                p: 1.5,
                opacity: 0.55,
              }}
            >
              <Box
                sx={{
                  height: 4,
                  width: row ? "60%" : "80%",
                  bgcolor: "divider",
                  borderRadius: 1,
                  mb: 1,
                }}
              />
              <Box
                sx={{
                  height: 3,
                  width: "45%",
                  bgcolor: "divider",
                  borderRadius: 1,
                }}
              />
            </Box>
          ))}
          <Typography
            variant="caption"
            color="text.disabled"
            sx={{ mt: 1, fontSize: 10, textAlign: "center" }}
          >
            {t("templates.column.tasksHint")}
          </Typography>
        </Box>
      )}
    </Paper>
  );
};
export default ColumnCard;
