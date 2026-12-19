import { Box, Button, Paper, Typography, useTheme } from "@mui/material";
import {
  ArrowDownward,
  ArrowForward,
  ViewKanbanOutlined,
} from "@mui/icons-material";
import { alpha } from "@mui/material/styles";
import { useLanguage } from "../../../../../main/I18n/hooks/useLocalization";
import type { DashboardStatsProjects } from "../../../../projects/domain/models/DashboardStatsProjects";
import WorkspacePreviewCard from "../cards/WorkspacePreviewCard";

const surface = {
  bgcolor: "background.paper",
  border: "1px solid",
  borderColor: "divider",
  borderRadius: "18px",
  boxShadow: "none",
};

type Props = {
  stats: DashboardStatsProjects | null;
  onShowActivity: () => void;
  onOpenProjects: () => void;
};

export default function WelcomeSection({
  stats,
  onShowActivity,
  onOpenProjects,
}: Props) {
  const { t } = useLanguage();
  const theme = useTheme();
  return (
    <>
      <Paper
        elevation={0}
        sx={[
          {
            display: "grid",
            gridTemplateColumns: "1.1fr 1fr",
            gap: "5%",
            alignItems: "center",
            padding: "clamp(20px, 4cqw, 60px)",
            overflow: "hidden",
            minHeight: "0",
            position: "relative",
            isolation: "isolate",
            "@container (max-width: 700px)": {
              gap: "20px",
              padding: "24px",
            },
            "@container (max-width: 480px)": {
              gridTemplateColumns: "1fr",
              gridTemplateRows: "auto minmax(0, 1fr)",
              gap: "16px",
              padding: "20px",
            },
            "@container (max-width: 480px) and (max-height: 490px)": {
              gridTemplateRows: "1fr",
            },
            "&::before": {
              content: '""',
              position: "absolute",
              width: "55%",
              height: "80%",
              right: "-12%",
              top: "-25%",
              borderRadius: "50%",
              background:
                "radial-gradient(ellipse, color-mix(in srgb, var(--dashboard-accent) 12%, transparent), transparent 68%)",
              pointerEvents: "none",
              zIndex: "-1",
              animation: "dashboard-glow 12s ease-in-out infinite alternate",
            },
            "@media (max-width: 599.95px), (max-height: 600px)": {
              overflow: "visible",
              gridTemplateRows: "auto",
            },
            "@media (max-width: 599.95px)": {
              gridTemplateColumns: "minmax(0, 1fr)",
              padding: "16px",
            },
          },
          {
            ...surface,
            backgroundImage: `radial-gradient(ellipse at 90% 10%, ${alpha(theme.palette.primary.main, 0.09)}, transparent 65%)`,
          },
        ]}
      >
        <Box className="hero-copy">
          <Box
            sx={[
              {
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
              },
              { color: "primary.main" },
            ]}
          >
            <span /> {t("home.welcome.eyebrow")}
          </Box>
          <Typography
            component="h2"
            sx={{
              fontSize: "clamp(28px, 4.4cqw, 64px)",
              lineHeight: "1.08",
              letterSpacing: "-.055em",
              fontWeight: "600",
              margin: "24px 0 18px",
              "@container (max-width: 700px)": {
                fontSize: "32px",
              },
              "@container (max-width: 480px)": {
                fontSize: "clamp(26px, 8cqw, 36px)",
                margin: "12px 0",
              },
              "@container (max-height: 490px)": {
                fontSize: "clamp(24px, 7cqh, 40px)",
                margin: "12px 0",
              },
            }}
          >
            {t("home.welcome.headline.first")}
            <br />
            {t("home.welcome.headline.second")}
            <br />
            <Box component="span" sx={{ color: "primary.main" }}>
              {t("home.welcome.headline.highlight")}
            </Box>
          </Typography>
          <Typography
            color="text.secondary"
            sx={{
              maxWidth: "370px",
              fontSize: "clamp(12px, 1.3cqw, 16px)",
              lineHeight: "1.7",
              "@container (max-width: 480px)": {
                fontSize: "12px",
              },
            }}
          >
            {t("home.welcome.description")}
          </Typography>
          <Box
            sx={{
              display: "flex",
              gap: "12px",
              marginTop: "28px",
              flexWrap: "wrap",
              "& .MuiButton-root": {
                borderRadius: "9px",
                padding: "10px 18px",
                fontSize: "12px",
                boxShadow: "none",
                transition: "translate .2s ease, box-shadow .2s ease",
              },
              "@container (max-width: 700px)": {
                marginTop: "18px",
                gap: "4px",
                "& .MuiButton-root": {
                  padding: "8px 12px",
                  fontSize: "11px",
                },
              },
              "@container (max-height: 490px)": { marginTop: "14px" },
              "& .MuiButton-root:hover": {
                translate: "0 -2px",
                boxShadow:
                  "0 8px 20px color-mix(in srgb, var(--dashboard-accent) 15%, transparent)",
              },
              "& .MuiButton-endIcon": {
                transition: "transform .2s ease",
              },
              "& .MuiButton-root:hover .MuiButton-endIcon": {
                transform: "translateX(3px)",
              },
              "@media (max-width: 599.95px)": {
                "& .MuiButton-root": { minHeight: "44px" },
              },
            }}
          >
            <Button
              variant="contained"
              endIcon={<ArrowForward />}
              onClick={onOpenProjects}
            >
              {t("home.welcome.buttons.projects")}
            </Button>
            <Button onClick={onShowActivity} endIcon={<ArrowDownward />}>
              {t("home.welcome.buttons.activity")}
            </Button>
          </Box>
          <Box
            sx={[
              {
                display: "flex",
                gap: "8px",
                alignItems: "center",
                fontSize: "11px",
                marginTop: "32px",
                "@container (max-width: 480px)": { display: "none" },
                "@container (max-height: 490px)": { display: "none" },
              },
              { color: "text.secondary" },
            ]}
          >
            <ViewKanbanOutlined fontSize="small" /> {t("home.welcome.note")}
          </Box>
        </Box>
        <WorkspacePreviewCard stats={stats} />
      </Paper>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          padding: "0 4px",
          "& .MuiButton-root": { fontSize: "11px" },
          "@container (max-width: 480px)": {
            "& > .MuiTypography-root:first-child": {
              display: "none",
            },
          },
          "& .MuiButton-endIcon": {
            animation: "dashboard-scroll-cue 2.5s ease-in-out infinite",
          },
          "@media (max-width: 599.95px), (max-height: 600px)": {
            flexWrap: "wrap",
          },
        }}
      >
        <Typography variant="caption" color="text.secondary">
          {t("home.welcome.footer.workspace")}
        </Typography>
        <Button
          size="small"
          onClick={onShowActivity}
          endIcon={<ArrowDownward fontSize="small" />}
        >
          {t("home.welcome.buttons.exploreActivity")}
        </Button>
        <Typography variant="caption" color="text.secondary">
          01 / 02
        </Typography>
      </Box>
    </>
  );
}
