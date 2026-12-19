import { Box, Typography, useTheme } from "@mui/material";
import { CheckCircleOutline, ViewKanbanOutlined } from "@mui/icons-material";
import { alpha } from "@mui/material/styles";
import { useLanguage } from "../../../../../main/I18n/hooks/useLocalization";
import type { DashboardStatsProjects } from "../../../../projects/domain/models/DashboardStatsProjects";

const COLORS = ["#22a681", "#e9ad47", "#e57179", "#EDB692"];

type Props = { stats: DashboardStatsProjects | null };

export default function WorkspacePreviewCard({ stats }: Props) {
  const { t } = useLanguage();
  const theme = useTheme();
  return (
    <Box
      className="hero-preview"
      sx={[
        {
          border: "1px solid",
          borderRadius: "16px",
          padding: "22px",
          transform: "rotate(-2deg)",
          minWidth: "0",
          "@container (max-width: 700px)": { padding: "14px" },
          "@container (max-width: 480px)": {
            transform: "none",
            alignSelf: "center",
          },
          "@container (max-height: 490px)": { padding: "14px" },
          "@container (max-width: 480px) and (max-height: 490px)": {
            display: "none",
          },
          "@media (max-width: 599.95px)": { transform: "none" },
        },
        {
          bgcolor: alpha(theme.palette.primary.main, 0.035),
          borderColor: "divider",
        },
      ]}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "10px",
        }}
      >
        <Box>
          <Typography
            color="text.secondary"
            sx={{
              fontSize: "9px",
              mb: "6px",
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
            {t("home.welcome.preview.eyebrow")}
          </Typography>
          <Typography fontWeight={700}>
            {t("home.welcome.preview.title")}
          </Typography>
        </Box>
        <ViewKanbanOutlined sx={{ color: "primary.main" }} />
      </Box>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "18px",
          margin: "22px 0",
          "@container (max-width: 480px)": { margin: "12px 0 0" },
          "@container (max-height: 490px)": { margin: "12px 0" },
        }}
      >
        {[
          {
            label: t("home.welcome.preview.metrics.activeProjects"),
            value: stats?.active_projects,
          },
          {
            label: t("home.welcome.preview.metrics.completedTasks"),
            value: stats?.completed_tasks,
          },
        ].map((item) => (
          <Box key={item.label}>
            <Typography
              sx={{
                fontSize: "36px",
                fontWeight: "600",
                letterSpacing: "-.04em",
                lineHeight: "1.2",
                "@container (max-width: 480px)": {
                  fontSize: "28px",
                },
              }}
            >
              {item.value ?? "—"}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {item.label}
            </Typography>
          </Box>
        ))}
      </Box>
      <Box
        aria-hidden="true"
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          gap: "10px",
          "@container (max-width: 480px)": { display: "none" },
        }}
      >
        {[
          t("home.welcome.preview.workflow.todo"),
          t("home.welcome.preview.workflow.inProgress"),
          t("home.welcome.preview.workflow.done"),
        ].map((label, index) => (
          <Box key={label}>
            <Box
              sx={{
                fontSize: "9px",
                display: "flex",
                alignItems: "center",
                gap: "5px",
                marginBottom: "10px",
                whiteSpace: "nowrap",
                "& > span": {
                  width: "5px",
                  height: "5px",
                  borderRadius: "50%",
                },
              }}
            >
              <span style={{ background: COLORS[[2, 1, 0][index]] }} />
              {label}
            </Box>
            {[0, 1, 2].slice(0, index === 1 ? 2 : 3).map((row) => (
              <Box
                className="workflow-card"
                key={row}
                sx={[
                  {
                    border: "1px solid",
                    padding: "12px 9px",
                    marginBottom: "8px",
                    borderRadius: "8px",
                    boxShadow: "0 2px 4px #00000003",
                    "& > span": {
                      display: "block",
                      height: "5px",
                      borderRadius: "3px",
                      marginBottom: "12px",
                    },
                    "& > i": {
                      display: "block",
                      height: "3px",
                      background:
                        "color-mix(in srgb, var(--text-muted) 18%, transparent)",
                      width: "90%",
                      marginBottom: "5px",
                      borderRadius: "2px",
                    },
                    "@container (max-height: 490px)": {
                      padding: "8px",
                      "&:last-child": { display: "none" },
                    },
                  },
                  {
                    bgcolor: "background.paper",
                    borderColor: "divider",
                  },
                ]}
              >
                <span
                  style={{
                    background: alpha(COLORS[[2, 1, 0][index]], 0.3),
                    width: `${45 + row * 12}%`,
                  }}
                />
                <i />
                <i style={{ width: "55%" }} />
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginTop: "12px",
                    "& b": {
                      width: "20px",
                      height: "6px",
                      borderRadius: "4px",
                    },
                    "& em": {
                      width: "12px",
                      height: "12px",
                      borderRadius: "50%",
                      background:
                        "color-mix(in srgb, var(--text-muted) 18%, transparent)",
                    },
                  }}
                >
                  <b
                    style={{
                      background: alpha(COLORS[index], 0.18),
                    }}
                  />
                  <em />
                </Box>
              </Box>
            ))}
          </Box>
        ))}
      </Box>
      <Box
        sx={[
          {
            borderTop: "1px solid",
            paddingTop: "14px",
            marginTop: "12px",
            display: "flex",
            gap: "6px",
            alignItems: "center",
            fontSize: "10px",
            "@container (max-width: 480px)": { display: "none" },
            "@container (max-height: 490px)": {
              marginTop: "4px",
              paddingTop: "8px",
            },
          },
          { borderColor: "divider", color: "text.secondary" },
        ]}
      >
        <CheckCircleOutline sx={{ color: COLORS[0], fontSize: 16 }} />
        {t("home.welcome.preview.footer")}
      </Box>
    </Box>
  );
}
