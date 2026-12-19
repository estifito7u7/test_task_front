import { Box, Paper, Skeleton, Typography, useTheme } from "@mui/material";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useLanguage } from "../../../../../main/I18n/hooks/useLocalization";
import type { DashboardStatsProjects } from "../../../../projects/domain/models/DashboardStatsProjects";

const COLORS = ["#22a681", "#e9ad47", "#e57179", "#EDB692"];
const surface = {
  bgcolor: "background.paper",
  border: "1px solid",
  borderColor: "divider",
  borderRadius: "18px",
  boxShadow: "none",
};

type Props = { stats: DashboardStatsProjects | null };

export default function ActivityChart({ stats }: Props) {
  const { t } = useLanguage();
  const theme = useTheme();
  const total = stats
    ? stats.pending_tasks + stats.completed_tasks + stats.in_progress_tasks
    : 0;
  const tooltipStyle = {
    backgroundColor: theme.palette.background.paper,
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: 12,
    color: theme.palette.text.primary,
    boxShadow: "0 8px 30px #00000012",
  };
  const pieData = stats
    ? [
        {
          name: t("home.activity.kpis.completed"),
          value: stats.completed_tasks,
        },
        {
          name: t("home.activity.kpis.inProgress"),
          value: stats.in_progress_tasks,
        },
        { name: t("home.activity.kpis.pending"), value: stats.pending_tasks },
      ]
    : [];
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "1fr 1.3fr",
        gap: "16px",
        minHeight: "0",
        "@container (max-width: 700px)": {
          gridTemplateColumns: "1fr 1fr",
          gap: "10px",
        },
        "@container (max-width: 480px)": {
          gridTemplateColumns: "1fr",
          gridTemplateRows: "1fr 1fr",
        },
        "@media (max-width: 599.95px), (max-height: 600px)": {
          gridTemplateRows: "auto",
        },
        "@media (max-width: 599.95px)": {
          gridTemplateColumns: "minmax(0, 1fr)",
        },
      }}
    >
      <Paper
        className="dashboard-chart"
        sx={[
          {
            padding: "clamp(12px, 2cqh, 24px)",
            display: "flex",
            flexDirection: "column",
            minWidth: "0",
            minHeight: "0",
            overflow: "hidden",
            "@container (max-height: 490px)": { padding: "10px" },
            "@media (max-width: 599.95px), (max-height: 600px)": {
              minHeight: "260px",
            },
          },
          surface,
        ]}
      >
        <Box
          sx={{
            flexShrink: "0",
            display: "grid",
            gap: "3px",
            marginBottom: "12px",
            "& > .MuiTypography-root:first-child": {
              fontSize: "14px",
            },
            "@container (max-width: 480px)": {
              marginBottom: "4px",
              gap: "0",
              "& > .MuiTypography-root:first-child": {
                fontSize: "12px",
              },
              "& > .MuiTypography-root:last-child": {
                fontSize: "10px",
              },
            },
            "@container (max-height: 490px)": {
              marginBottom: "4px",
            },
          }}
        >
          <Typography fontWeight={700}>
            {t("home.activity.charts.distribution.title")}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {t("home.activity.charts.distribution.description")}
          </Typography>
        </Box>
        <Box
          sx={{
            flex: "1",
            minHeight: "0",
            display: "flex",
            flexDirection: "column",
            "@container (max-width: 480px)": {
              flexDirection: "row",
            },
          }}
        >
          <Box
            sx={{
              position: "relative",
              flex: "1",
              minHeight: "0",
              "@container (max-width: 480px)": { flex: "1" },
              "@media (max-width: 599.95px), (max-height: 600px)": {
                minHeight: "170px",
              },
            }}
          >
            {stats ? (
              total > 0 ? (
                <>
                  <ResponsiveContainer
                    width="100%"
                    height="100%"
                    minWidth={0}
                    minHeight={0}
                  >
                    <PieChart>
                      <Pie
                        data={pieData}
                        dataKey="value"
                        innerRadius="68%"
                        outerRadius="88%"
                        paddingAngle={4}
                        stroke="none"
                      >
                        {pieData.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <ChartTooltip contentStyle={tooltipStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                  <Box
                    sx={{
                      position: "absolute",
                      inset: "0",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      flexDirection: "column",
                      pointerEvents: "none",
                      "& > .MuiTypography-root:first-child": {
                        fontSize: "clamp(20px, 4cqh, 36px)",
                        lineHeight: "1.2",
                      },
                    }}
                  >
                    <Typography fontWeight={700}>{total}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {t("home.activity.charts.distribution.tasks")}
                    </Typography>
                  </Box>
                </>
              ) : (
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexDirection: "column",
                    height: "100%",
                    gap: "8px",
                    textAlign: "center",
                  }}
                >
                  <Typography color="text.secondary">
                    {t("home.activity.charts.distribution.empty")}
                  </Typography>
                </Box>
              )
            ) : (
              <Skeleton
                variant="circular"
                sx={{
                  height: "90%",
                  aspectRatio: "1",
                  margin: "auto",
                  maxWidth: "90%",
                }}
              />
            )}
          </Box>
          <Box
            sx={{
              display: "grid",
              gap: "5px",
              marginTop: "6px",
              flexShrink: "0",
              "@container (max-width: 480px)": {
                flex: "1",
                justifyContent: "center",
                margin: "0",
              },
              "@container (max-height: 490px)": { gap: "1px" },
            }}
          >
            {pieData.map((item, index) => (
              <Box
                key={item.name}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  "& > span": {
                    width: "6px",
                    height: "6px",
                    borderRadius: "50%",
                  },
                  "& > .MuiTypography-root:last-child": {
                    marginLeft: "auto",
                  },
                }}
              >
                <span
                  style={{
                    background: COLORS[index % COLORS.length],
                  }}
                />
                <Typography variant="caption" color="text.secondary">
                  {item.name}
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                  {item.value}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Paper>
      <Paper
        className="dashboard-chart"
        sx={[
          {
            padding: "clamp(12px, 2cqh, 24px)",
            display: "flex",
            flexDirection: "column",
            minWidth: "0",
            minHeight: "0",
            overflow: "hidden",
            "@container (max-height: 490px)": { padding: "10px" },
            "@media (max-width: 599.95px), (max-height: 600px)": {
              minHeight: "260px",
            },
          },
          surface,
        ]}
      >
        <Box
          sx={{
            flexShrink: "0",
            display: "grid",
            gap: "3px",
            marginBottom: "12px",
            "& > .MuiTypography-root:first-child": {
              fontSize: "14px",
            },
            "@container (max-width: 480px)": {
              marginBottom: "4px",
              gap: "0",
              "& > .MuiTypography-root:first-child": {
                fontSize: "12px",
              },
              "& > .MuiTypography-root:last-child": {
                fontSize: "10px",
              },
            },
            "@container (max-height: 490px)": {
              marginBottom: "4px",
            },
          }}
        >
          <Typography fontWeight={700}>
            {t("home.activity.charts.weekly.title")}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {t("home.activity.charts.weekly.description")}
          </Typography>
        </Box>
        <Box
          sx={{
            flex: "1",
            minHeight: "0",
            minWidth: "0",
            "@media (max-width: 599.95px), (max-height: 600px)": {
              minHeight: "190px",
            },
          }}
        >
          {stats ? (
            stats.week_tasks.length ? (
              <ResponsiveContainer
                width="100%"
                height="100%"
                minWidth={0}
                minHeight={0}
              >
                <AreaChart
                  data={stats.week_tasks}
                  margin={{
                    top: 10,
                    right: 12,
                    left: -20,
                    bottom: 0,
                  }}
                >
                  <defs>
                    <linearGradient
                      id="dashboard-area-fill"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor={theme.palette.primary.main}
                        stopOpacity={0.18}
                      />
                      <stop
                        offset="100%"
                        stopColor={theme.palette.primary.main}
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    vertical={false}
                    stroke={theme.palette.divider}
                    strokeDasharray="4 4"
                  />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fontSize: 11,
                      fill: theme.palette.text.secondary,
                    }}
                    minTickGap={12}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                    tick={{
                      fontSize: 11,
                      fill: theme.palette.text.secondary,
                    }}
                  />
                  <ChartTooltip contentStyle={tooltipStyle} />
                  <Area
                    type="monotone"
                    dataKey="tareas"
                    name={t("home.activity.charts.weekly.series")}
                    stroke={theme.palette.primary.main}
                    strokeWidth={2.5}
                    fill="url(#dashboard-area-fill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexDirection: "column",
                  height: "100%",
                  gap: "8px",
                  textAlign: "center",
                }}
              >
                <Typography color="text.secondary">
                  {t("home.activity.charts.weekly.empty")}
                </Typography>
              </Box>
            )
          ) : (
            <Skeleton variant="rounded" width="100%" height="100%" />
          )}
        </Box>
      </Paper>
    </Box>
  );
}
