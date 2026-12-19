import { Box, Typography } from "@mui/material";
import AssignmentTurnedInOutlinedIcon from "@mui/icons-material/AssignmentTurnedInOutlined";
import AutorenewOutlinedIcon from "@mui/icons-material/AutorenewOutlined";
import EventBusyOutlinedIcon from "@mui/icons-material/EventBusyOutlined";
import PlaylistAddCheckOutlinedIcon from "@mui/icons-material/PlaylistAddCheckOutlined";
import type { TaskModel } from "../../../domain/models/TaskModel";
import type { TaskSummaryModel } from "../../../domain/models/TaskPageModel";

type Props = { tasks: TaskModel[]; summary?: TaskSummaryModel };

export default function WorkspaceTaskMetrics({ tasks, summary }: Props) {
  const metrics = [
    {
      label: "Asignadas",
      value: summary?.total ?? tasks.length,
      icon: <AssignmentTurnedInOutlinedIcon />,
      tone: "primary.main",
    },
    {
      label: "En progreso",
      value:
        summary?.inProgress ??
        tasks.filter((task) => task.status === "In_Progress").length,
      icon: <AutorenewOutlinedIcon />,
      tone: "info.main",
    },
    {
      label: "Por hacer",
      value:
        summary?.pending ??
        tasks.filter((task) => task.status === "Created").length,
      icon: <PlaylistAddCheckOutlinedIcon />,
      tone: "warning.main",
    },
    {
      label: "Vencidas",
      value: summary?.overdue ?? tasks.filter((task) => task.isOverdue).length,
      icon: <EventBusyOutlinedIcon />,
      tone: "error.main",
    },
  ];

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "repeat(2, minmax(0, 1fr))",
          lg: "repeat(4, minmax(0, 1fr))",
        },
        gap: 1.5,
      }}
    >
      {metrics.map((item) => (
        <Box
          key={item.label}
          sx={{
            p: { xs: 1.75, md: 2.25 },
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 3,
            bgcolor: "background.paper",
            display: "flex",
            alignItems: "center",
            gap: 1.5,
          }}
        >
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2,
              display: "grid",
              placeItems: "center",
              color: item.tone,
              bgcolor: "action.hover",
              flexShrink: 0,
            }}
          >
            {item.icon}
          </Box>
          <Box>
            <Typography variant="h5" fontWeight={750} lineHeight={1.1}>
              {item.value}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {item.label}
            </Typography>
          </Box>
        </Box>
      ))}
    </Box>
  );
}
