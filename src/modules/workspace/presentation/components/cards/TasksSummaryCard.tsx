import { Box, ButtonBase, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import type { TaskSummaryModel } from "../../../domain/models/TaskPageModel";

interface Props {
  summary?: TaskSummaryModel;
  selected: string;
  onSelect: (key: string) => void;
}
export default function TasksSummaryCard({
  summary,
  selected,
  onSelect,
}: Props) {
  const metrics = [
    {
      key: "",
      label: "Todas mis tareas",
      value: summary?.total,
      color: "primary.main",
    },
    {
      key: "Created",
      label: "Por hacer",
      value: summary?.pending,
      color: "text.secondary",
    },
    {
      key: "In_Progress",
      label: "En progreso",
      value: summary?.inProgress,
      color: "info.main",
    },
    {
      key: "Completed",
      label: "Completadas",
      value: summary?.completed,
      color: "success.main",
    },
    {
      key: "overdue",
      label: "Vencidas",
      value: summary?.overdue,
      color: "error.main",
    },
  ];
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "repeat(2, minmax(0, 1fr))",
          md: "repeat(5, minmax(0, 1fr))",
        },
        gap: 1.5,
      }}
    >
      {metrics.map((metric) => (
        <ButtonBase
          key={metric.key}
          onClick={() => onSelect(metric.key)}
          aria-pressed={selected === metric.key}
          sx={{
            p: 2.25,
            borderRadius: 3,
            border: "1px solid",
            borderColor: selected === metric.key ? "primary.main" : "divider",
            display: "block",
            textAlign: "left",
            bgcolor: (theme) =>
              selected === metric.key
                ? alpha(theme.palette.primary.main, 0.07)
                : theme.palette.background.paper,
            "&:hover": { bgcolor: "action.hover" },
            "&.Mui-focusVisible": {
              outline: "2px solid",
              outlineColor: "primary.main",
            },
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
            <Box
              sx={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                bgcolor: metric.color,
              }}
            />
            <Typography variant="body2" color="text.secondary">
              {metric.label}
            </Typography>
          </Box>
          <Typography
            sx={{
              fontSize: 30,
              fontWeight: 700,
              lineHeight: 1.2,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {metric.value ?? "—"}
          </Typography>
        </ButtonBase>
      ))}
    </Box>
  );
}
