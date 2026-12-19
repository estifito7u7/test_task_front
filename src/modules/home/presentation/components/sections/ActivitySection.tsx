import {
  Box,
  Button,
  Chip,
  IconButton,
  Paper,
  Typography,
  Skeleton,
} from "@mui/material";
import {
  ArrowUpward,
  CheckCircleOutline,
  PendingOutlined,
  Timeline,
  WorkOutline,
} from "@mui/icons-material";
import { alpha } from "@mui/material/styles";
import { useLanguage } from "../../../../../main/I18n/hooks/useLocalization";
import type { DashboardStatsProjects } from "../../../../projects/domain/models/DashboardStatsProjects";
import ActivityChart from "../charts/ActivityChart";

const COLORS = ["#22a681", "#e9ad47", "#e57179", "#EDB692"];
const surface = {
  bgcolor: "background.paper",
  border: "1px solid",
  borderColor: "divider",
  borderRadius: "18px",
  boxShadow: "none",
};

const kpiValueSx = {
  fontSize: "clamp(25px, 5cqh, 42px)",
  letterSpacing: "-.045em",
  lineHeight: 1.2,
  fontWeight: 600,
  margin: "8px 0 14px",
  "@container (max-width: 480px)": {
    fontSize: "25px",
    margin: "3px 0 8px",
  },
  "@container (max-height: 490px)": {
    fontSize: "25px",
    margin: "2px 0 6px",
  },
  "@container (max-width: 480px) and (max-height: 490px)": {
    fontSize: "20px",
  },
};

type Props = {
  stats: DashboardStatsProjects | null;
  failed: boolean;
  onBack: () => void;
  onRetry: () => void;
};

export default function ActivitySection({
  stats,
  failed,
  onBack,
  onRetry,
}: Props) {
  const { t } = useLanguage();
  const kpis = [
    {
      title: t("home.activity.kpis.activeProjects"),
      value: stats?.active_projects,
      color: COLORS[3],
      icon: <WorkOutline />,
    },
    {
      title: t("home.activity.kpis.inProgress"),
      value: stats?.in_progress_tasks,
      color: COLORS[1],
      icon: <Timeline />,
    },
    {
      title: t("home.activity.kpis.completed"),
      value: stats?.completed_tasks,
      color: COLORS[0],
      icon: <CheckCircleOutline />,
    },
    {
      title: t("home.activity.kpis.pending"),
      value: stats?.pending_tasks,
      color: COLORS[2],
      icon: <PendingOutlined />,
    },
  ];
  return (
    <>
      <Box
        className="activity-heading"
        sx={{
          display: "flex",
          justifyContent: "space-between",
          gap: "12px",
          alignItems: "center",
          "@media (max-width: 599.95px), (max-height: 600px)": {
            alignItems: "flex-start",
            "& > :first-child": {
              minWidth: "0",
              overflowWrap: "anywhere",
            },
          },
        }}
      >
        <Box>
          <Typography
            color="primary.main"
            sx={{
              fontSize: "10px",
              fontWeight: "600",
              letterSpacing: ".16em",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              "& > span": {
                width: "6px",
                height: "6px",
                borderRadius: "50%",
                background: "currentColor",
              },
            }}
          >
            {t("home.activity.eyebrow")}
          </Typography>
          <Typography
            component="h2"
            sx={{
              fontSize: "clamp(20px, 2.5cqw, 32px)",
              fontWeight: "600",
              letterSpacing: "-.04em",
              marginTop: "5px",
              "@container (max-width: 480px)": {
                fontSize: "20px",
              },
            }}
          >
            {t("home.activity.title")}
          </Typography>
          <Typography
            color="text.secondary"
            sx={{
              fontSize: "12px",
              marginTop: "4px",
              "@container (max-width: 480px)": { display: "none" },
              "@container (max-height: 490px)": { display: "none" },
            }}
          >
            {t("home.activity.description")}
          </Typography>
        </Box>
        <Box
          sx={{
            display: "flex",
            gap: "10px",
            alignItems: "center",
            "@container (max-width: 700px)": {
              "& .MuiChip-root": { display: "none" },
            },
            "@media (max-width: 599.95px), (max-height: 600px)": {
              flexShrink: "0",
            },
          }}
        >
          {stats && (
            <Chip
              size="small"
              label={t("home.activity.progress").replace(
                "{progress}",
                stats.global_progress,
              )}
              sx={{
                bgcolor: alpha(COLORS[0], 0.1),
                color: COLORS[0],
                fontWeight: 600,
              }}
            />
          )}
          <IconButton
            aria-label={t("home.activity.backToWelcome")}
            onClick={onBack}
            sx={{
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 2,
            }}
          >
            <ArrowUpward fontSize="small" />
          </IconButton>
        </Box>
      </Box>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          gap: "14px",
          "@container (max-width: 700px)": { gap: "8px" },
          "@container (max-width: 480px)": {
            gridTemplateColumns: "1fr 1fr",
          },
          "@container (max-width: 480px) and (max-height: 490px)": {
            gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          },
          "@media (max-width: 599.95px)": {
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          },
        }}
      >
        {kpis.map((item) => (
          <Paper
            key={item.title}
            className="dashboard-kpi"
            sx={[
              {
                padding: "clamp(12px, 2cqh, 24px)",
                minWidth: "0",
                "@container (max-width: 480px)": { padding: "10px" },
                "@container (max-height: 490px)": { padding: "10px" },
                "@container (max-width: 480px) and (max-height: 490px)": {
                  padding: "6px",
                },
              },
              surface,
            ]}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "8px",
                "& .MuiTypography-root": { fontSize: "12px" },
                "@container (max-width: 700px)": {
                  "& .MuiTypography-root": { fontSize: "10px" },
                },
                "@container (max-width: 480px) and (max-height: 490px)": {
                  "& .MuiTypography-root": { fontSize: "8px" },
                },
                "@media (max-width: 599.95px)": {
                  "& .MuiTypography-root": { fontSize: "11px" },
                },
              }}
            >
              <Typography color="text.secondary">{item.title}</Typography>
              <Box
                sx={[
                  {
                    borderRadius: "10px",
                    display: "grid",
                    placeItems: "center",
                    width: "32px",
                    height: "32px",
                    flexShrink: "0",
                    "& svg": { fontSize: "18px" },
                    "@container (max-width: 700px)": {
                      width: "25px",
                      height: "25px",
                    },
                    "@container (max-width: 480px) and (max-height: 490px)": {
                      display: "none",
                    },
                  },
                  {
                    color: item.color,
                    bgcolor: alpha(item.color, 0.09),
                  },
                ]}
              >
                {item.icon}
              </Box>
            </Box>
            {stats || failed ? (
              <Typography sx={kpiValueSx}>
                {stats ? item.value : "—"}
              </Typography>
            ) : (
              <Skeleton width="45%" height={40} />
            )}
            <Box
              sx={[
                {
                  height: "3px",
                  borderRadius: "4px",
                  overflow: "hidden",
                  "& > span": {
                    display: "block",
                    width: "28px",
                    height: "100%",
                    borderRadius: "4px",
                  },
                  "@container (max-width: 480px) and (max-height: 490px)": {
                    display: "none",
                  },
                },
                { bgcolor: alpha(item.color, 0.12) },
              ]}
            >
              <span style={{ background: item.color }} />
            </Box>
          </Paper>
        ))}
      </Box>
      {failed ? (
        <Paper
          sx={[
            {
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "column",
              height: "100%",
              gap: "8px",
              textAlign: "center",
            },
            surface,
          ]}
        >
          <Typography fontWeight={600}>
            {t("home.activity.error.title")}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t("home.activity.error.description")}
          </Typography>
          <Button onClick={onRetry}>{t("home.activity.error.retry")}</Button>
        </Paper>
      ) : (
        <ActivityChart stats={stats} />
      )}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          padding: "0 4px",
          "@container (max-width: 480px)": {
            "& .MuiTypography-root": { fontSize: "10px" },
          },
        }}
      >
        <Typography variant="caption" color="text.secondary">
          {t("home.activity.footer")}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          02 / 02
        </Typography>
      </Box>
    </>
  );
}
