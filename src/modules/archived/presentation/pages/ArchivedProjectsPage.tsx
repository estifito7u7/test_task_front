import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Alert, Button, Pagination, Skeleton, Stack } from "@mui/material";
import archivedService from "../../composition/archivedService";
import type { ArchivedProjectModel } from "../../domain/models/ArchivedProjectModel";
import { notify } from "@/core/ui/components/NotifyToast";
import PageIntro from "@/core/ui/components/PageIntro";
import ArchivedProjectsTable from "../components/tables/ArchivedProjectsTable";
import ArchivedProjectsToolbar from "../components/filters/ArchivedProjectsToolbar";
const PAGE_SIZE = 8;
export default function ArchivedProjectsPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [projects, setProjects] = useState<ArchivedProjectModel[]>([]);
  const [count, setCount] = useState(0);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [priority, setPriority] = useState("");
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [restoringId, setRestoringId] = useState<number | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(1);
      setQuery(search.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let current = true;
    setLoading(true);
    setError(false);
    archivedService
      .getArchivesProjects(page, query, priority)
      .then((result) => {
        if (!current) return;
        setProjects(result.results ?? []);
        setCount(result.count ?? 0);
      })
      .catch((cause) => {
        if (!current) return;
        console.error("Error al cargar proyectos archivados:", cause);
        setError(true);
      })
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => {
      current = false;
    };
  }, [page, query, priority, reload]);

  const restore = async (id: number) => {
    if (restoringId !== null) return;
    setRestoringId(id);
    try {
      await archivedService.postRestoreProject(id);
      notify.success(t("archived.messages.restoreSuccess"));
      if (projects.length === 1 && page > 1) setPage(page - 1);
      else setReload((value) => value + 1);
    } catch (cause) {
      console.error("Error al restaurar proyecto:", cause);
      notify.error(t("archived.messages.restoreError"));
    } finally {
      setRestoringId(null);
    }
  };

  const selectPriority = (value: string) => {
    setPriority(value);
    setPage(1);
  };

  return (
    <Stack
      spacing={{ xs: 2.5, md: 3 }}
      sx={{ width: "100%", minWidth: 0, pb: 3 }}
    >
      <PageIntro
        eyebrow={t("archived.eyebrow")}
        title={t("archived.title")}
        description={t("archived.description")}
      />

      <ArchivedProjectsToolbar
        count={count}
        loading={loading}
        search={search}
        priority={priority}
        onSearch={setSearch}
        onPriority={selectPriority}
        onBack={() => navigate("/projects")}
      />
      {error ? (
        <Alert
          severity="error"
          action={
            <Button
              size="small"
              color="inherit"
              onClick={() => setReload((value) => value + 1)}
            >
              {t("archived.actions.retry")}
            </Button>
          }
        >
          {t("archived.errorLoading")}
        </Alert>
      ) : loading ? (
        <Stack spacing={1.25} role="status" aria-label={t("archived.loading")}>
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} variant="rounded" height={126} />
          ))}
        </Stack>
      ) : (
        <ArchivedProjectsTable
          rows={projects}
          restoringId={restoringId}
          onRestore={restore}
          emptyMessage={
            query || priority
              ? t("archived.emptyFiltered")
              : t("archived.emptyDefault")
          }
        />
      )}

      {!error && !loading && count > PAGE_SIZE && (
        <Pagination
          count={Math.ceil(count / PAGE_SIZE)}
          page={page}
          onChange={(_, value) => setPage(value)}
          sx={{ alignSelf: "center" }}
        />
      )}
    </Stack>
  );
}
