import { Box, Button, Chip, Paper, Stack, Typography } from "@mui/material";
import ArchiveOutlinedIcon from "@mui/icons-material/ArchiveOutlined";
import RestoreOutlinedIcon from "@mui/icons-material/RestoreOutlined";
import type { ArchivedProjectModel } from "../../../domain/models/ArchivedProjectModel";
import { useTranslation } from "react-i18next";
import ProtectedAvatar from "@/core/ui/components/ProtectedAvatar";
import { formatDateCR } from "@/core/utils/dateTime";

type Props = {
  rows: ArchivedProjectModel[];
  restoringId: number | null;
  onRestore: (id: number) => void;
  emptyMessage: string;
};

function dateLabel(
  value: string | null | undefined,
  locale: string,
  missing: string,
) {
  if (!value) return missing;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return missing;
  return formatDateCR(value, locale);
}

function priorityLabel(value?: string) {
  if (value === "High") return { key: "high", color: "error" as const };
  if (value === "Medium") return { key: "medium", color: "warning" as const };
  if (value === "Low") return { key: "low", color: "success" as const };
  return { key: "none", color: "default" as const };
}

export default function ArchivedProjectsTable({
  rows,
  restoringId,
  onRestore,
  emptyMessage,
}: Props) {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage === "en" ? "en-US" : "es-CR";
  if (!rows.length)
    return (
      <Paper
        variant="outlined"
        sx={{ p: { xs: 3, md: 5 }, textAlign: "center", borderRadius: 3 }}
      >
        <ArchiveOutlinedIcon color="disabled" sx={{ fontSize: 42, mb: 1 }} />
        <Typography fontWeight={700}>{t("archived.emptyTitle")}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          {emptyMessage}
        </Typography>
      </Paper>
    );

  return (
    <Stack spacing={1.25}>
      <Box
        sx={{
          display: { xs: "none", md: "grid" },
          gridTemplateColumns:
            "minmax(0, 1.5fr) minmax(140px, .65fr) minmax(160px, .7fr) 126px",
          gap: 2,
          px: 2.5,
        }}
      >
        {["project", "owner", "archived", "action"].map((key) => (
          <Typography
            key={key}
            variant="caption"
            color="text.secondary"
            fontWeight={700}
          >
            {t(`archived.columns.${key}`)}
          </Typography>
        ))}
      </Box>
      {rows.map((project) => {
        const priority = priorityLabel(project.priority);
        const owner = project.in_charge
          ? `${project.in_charge.first_name ?? ""} ${project.in_charge.last_name ?? ""}`.trim()
          : "";
        return (
          <Paper
            key={project.id}
            component="article"
            variant="outlined"
            sx={{
              p: { xs: 2, md: 2.5 },
              borderRadius: 3,
              borderLeft: "3px solid",
              borderLeftColor: "divider",
              transition: "background-color .18s",
              "&:hover": { bgcolor: "action.hover" },
            }}
          >
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  md: "minmax(0, 1.5fr) minmax(140px, .65fr) minmax(160px, .7fr) 126px",
                },
                gap: { xs: 1.75, md: 2 },
                alignItems: "center",
              }}
            >
              <Stack
                direction="row"
                spacing={1.5}
                alignItems="flex-start"
                sx={{ minWidth: 0 }}
              >
                <ProtectedAvatar
                  source={project.photo}
                  alt={project.name || t("archived.projectFallback")}
                  variant="rounded"
                  sx={{
                    width: 46,
                    height: 46,
                    bgcolor: "action.selected",
                    color: "secondary.main",
                    borderRadius: 2,
                    flexShrink: 0,
                  }}
                >
                  <ArchiveOutlinedIcon fontSize="small" />
                </ProtectedAvatar>
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    component="h2"
                    variant="subtitle1"
                    fontWeight={750}
                    sx={{ lineHeight: 1.3, overflowWrap: "anywhere" }}
                  >
                    {project.name || t("archived.unnamedProject")}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: "block", mt: 0.25 }}
                  >
                    {project.code
                      ? t("archived.code", { code: project.code })
                      : t("archived.noCode")}
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      mt: 0.75,
                      display: "-webkit-box",
                      WebkitBoxOrient: "vertical",
                      WebkitLineClamp: 2,
                      overflow: "hidden",
                      overflowWrap: "anywhere",
                    }}
                  >
                    {project.description || t("archived.noDescription")}
                  </Typography>
                </Box>
              </Stack>
              <Box>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: { xs: "block", md: "none" } }}
                >
                  {t("archived.columns.owner")}
                </Typography>
                <Typography
                  variant="body2"
                  fontWeight={600}
                  sx={{ overflowWrap: "anywhere" }}
                >
                  {owner || t("archived.noOwner")}
                </Typography>
              </Box>
              <Box>
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={0.75}
                  flexWrap="wrap"
                  useFlexGap
                >
                  <Typography variant="body2" fontWeight={600}>
                    {dateLabel(
                      project.archived_at,
                      locale,
                      t("archived.noDate"),
                    )}
                  </Typography>
                  <Chip
                    size="small"
                    label={t(`archived.priority.${priority.key}`)}
                    color={priority.color}
                    variant="outlined"
                    sx={{ height: 23, fontSize: 10 }}
                  />
                </Stack>
                <Typography variant="caption" color="text.secondary">
                  {t("archived.archiveDate")}
                </Typography>
              </Box>
              <Button
                size="small"
                variant="outlined"
                startIcon={<RestoreOutlinedIcon />}
                disabled={project.id == null || restoringId !== null}
                onClick={() => {
                  if (project.id != null) onRestore(project.id);
                }}
                sx={{
                  whiteSpace: "nowrap",
                  justifySelf: { xs: "start", md: "end" },
                }}
              >
                {restoringId === project.id
                  ? t("archived.actions.restoring")
                  : t("archived.actions.restore")}
              </Button>
            </Box>
          </Paper>
        );
      })}
    </Stack>
  );
}
