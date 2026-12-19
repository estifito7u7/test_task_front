import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode, SyntheticEvent } from "react";
import { isAxiosError } from "axios";
import {
  Box,
  Button,
  CircularProgress,
  Grid,
  InputAdornment,
  Pagination,
  Paper,
  Tab,
  Tabs,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import ViewKanbanOutlinedIcon from "@mui/icons-material/ViewKanbanOutlined";
import { alpha } from "@mui/material/styles";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  collectionPage,
  readCollectionPage,
  useCollectionLayout,
} from "../../../../core/ui/hooks/useCollectionLayout";
import "../../../../core/ui/styles/collection.css";
import { notify } from "../../../../core/ui/components/NotifyToast";
import PageIntro from "../../../../core/ui/components/PageIntro";
import { useTranslation } from "react-i18next";
import { routes } from "../../../../main/router/constants/routes";
import type { RootState } from "../../../../main/store/store";
import templatesService from "../../composition/templatesService";
import type { TemplateModel } from "../../domain/models/TemplateModel";
import TemplateCard from "../components/cards/TemplateCard";

function a11yProps(index: number) {
  return {
    id: `template-tab-${index}`,
    "aria-controls": `template-tabpanel-${index}`,
  };
}

interface TabPanelProps {
  children?: ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`template-tabpanel-${index}`}
      aria-labelledby={`template-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 2 }}>{children}</Box>}
    </div>
  );
}

const ITEMS_PER_PAGE = 8;

const TemplatesPage = () => {
  const theme = useTheme();
  const { resultsRef, columns, rows } = useCollectionLayout();
  const requestId = useRef(0);
  const importInProgress = useRef(new Set<number>());
  const compact = useMediaQuery(theme.breakpoints.down("sm"));
  const { t } = useTranslation();
  const { user } = useSelector((state: RootState) => state.auth);
  const navigate = useNavigate();
  const [tabIndex, setTabIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [templates, setTemplates] = useState<TemplateModel[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [importedState, setImportedState] = useState<{
    userId?: number;
    ids: Set<number>;
  }>(() => ({
    userId: user?.id,
    ids: new Set<number>(),
  }));
  const [importingIds, setImportingIds] = useState<Set<number>>(new Set());
  const importedIds =
    importedState.userId === user?.id ? importedState.ids : new Set<number>();

  useEffect(() => {
    setImportedState({
      userId: user?.id,
      ids: new Set<number>(),
    });
    importInProgress.current.clear();
    setImportingIds(new Set());
  }, [user?.id]);

  const hasImported = (template: TemplateModel) =>
    template.has_imported === true ||
    (template.id !== undefined && importedIds.has(template.id));

  const handleTabChange = (_event: SyntheticEvent, newValue: number) => {
    setTabIndex(newValue);
    setSearch("");
    setPage(1);
  };

  const handleUpdate = (template: TemplateModel) => {
    navigate(`${routes.TEMPLATESCREATE.path}/${template.id}/`);
  };

  const handlePublish = async (template: TemplateModel) => {
    try {
      await templatesService.postPublishOrInpublish(template.id!, true);
      loadTemplates(page);
    } catch (e) {
      console.error(e);
    }
  };

  const handleUnpublish = async (template: TemplateModel) => {
    try {
      await templatesService.postPublishOrInpublish(template.id!, false);
      loadTemplates(page);
      notify.success(t("templates.messages.unpublishSuccess"));
    } catch (e) {
      console.error(e);
    }
  };

  const handleRatingChange = async (
    rating: number,
    template: TemplateModel,
  ): Promise<boolean> => {
    if (!hasImported(template)) {
      notify.info(t("templates.messages.ratingRequiresImport"));
      return false;
    }

    try {
      await templatesService.postRatingChange(rating, template.id!);
      return true;
    } catch (error: unknown) {
      if (
        isAxiosError(error) &&
        error.response?.status === 403 &&
        error.response.data?.code === "template_not_imported"
      ) {
        notify.info(t("templates.messages.ratingRequiresImport"));
        return false;
      }
      const detail = isAxiosError(error) ? error.response?.data?.detail : null;
      notify.error(
        typeof detail === "string"
          ? detail
          : t("templates.messages.ratingError"),
      );
      return false;
    }
  };

  const handleImport = async (template: TemplateModel) => {
    const templateId = template.id;
    const userId = user?.id;
    if (!templateId || !userId) return;
    if (hasImported(template)) {
      notify.info(t("templates.messages.alreadyImported"));
      return;
    }
    if (importInProgress.current.has(templateId)) return;

    importInProgress.current.add(templateId);
    setImportingIds(new Set(importInProgress.current));
    try {
      await templatesService.postImport(templateId);
      setImportedState((previous) => ({
        userId,
        ids: new Set([
          ...(previous.userId === userId ? previous.ids : []),
          templateId,
        ]),
      }));
      notify.success(t("templates.messages.importSuccess"));
    } catch (error: unknown) {
      if (
        isAxiosError(error) &&
        error.response?.status === 409 &&
        error.response.data?.code === "already_imported"
      ) {
        setImportedState((previous) => ({
          userId,
          ids: new Set([
            ...(previous.userId === userId ? previous.ids : []),
            templateId,
          ]),
        }));
        notify.info(t("templates.messages.alreadyImported"));
        return;
      }
      const detail = isAxiosError(error) ? error.response?.data?.detail : null;
      notify.error(
        typeof detail === "string"
          ? detail
          : t("templates.messages.importError"),
      );
    } finally {
      importInProgress.current.delete(templateId);
      setImportingIds(new Set(importInProgress.current));
    }
  };

  const handleDelete = async (template: TemplateModel) => {
    try {
      await templatesService.deleteTemplate(template.id!);
      loadTemplates(
        Math.max(1, Math.min(page, Math.ceil((count - 1) / ITEMS_PER_PAGE))),
      );
    } catch (e) {
      console.error(e);
    }
  };

  const loadTemplates = useCallback(
    async (pageNumber = 1) => {
      if (!user?.id) return;
      const id = ++requestId.current;
      const pageWindow = collectionPage(pageNumber, ITEMS_PER_PAGE);
      setLoading(true);
      setError(null);

      try {
        let res;
        if (tabIndex === 0) {
          res = await templatesService.getTemplates(
            user.id,
            pageWindow.serverPage,
            ITEMS_PER_PAGE,
            search,
          );
        } else {
          res = await templatesService.getTemplatesPublished(
            pageWindow.serverPage,
            ITEMS_PER_PAGE,
            search,
          );
        }

        if (id !== requestId.current) return;
        const data = readCollectionPage<TemplateModel>(res);
        setTemplates(data.results.slice(pageWindow.start, pageWindow.end));
        setPage(pageNumber);
        setCount(data.count);
        setTotalPages(Math.ceil(data.count / ITEMS_PER_PAGE));
      } catch {
        if (id !== requestId.current) return;
        setError(t("templates.errorLoading"));
      } finally {
        if (id === requestId.current) setLoading(false);
      }
    },
    [tabIndex, user?.id, search, t],
  );

  useEffect(() => {
    const activeRequest = requestId;
    const timer = window.setTimeout(() => {
      void loadTemplates(1);
    }, 300);
    return () => {
      window.clearTimeout(timer);
      activeRequest.current++;
    };
  }, [loadTemplates]);

  return (
    <Box
      className="collection-page"
      style={
        {
          "--collection-columns": columns,
          "--collection-rows": rows,
        } as CSSProperties
      }
      sx={{
        "& *": { boxSizing: "border-box" },
        "& .collection-results": { overflowY: "auto" },
        "& .collection-grid":
          columns * rows < ITEMS_PER_PAGE
            ? {
                height: "auto",
                minHeight: "100%",
                gridTemplateRows: "none",
                gridAutoRows: "minmax(280px, auto)",
              }
            : {},
      }}
    >
      <Paper
        className="collection-shell"
        sx={{
          background: "transparent !important",
          border: "none !important",
          boxShadow: "none !important",
        }}
      >
        <PageIntro
          className="collection-heading"
          eyebrow={t("templates.eyebrow")}
          title={t("templates.title")}
          description={t("templates.description")}
        />
        <Paper
          className="collection-toolbar"
          elevation={0}
          sx={{
            borderRadius: 3,
            mb: 3,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            p: 1,
            flexWrap: "wrap",
            gap: 1,
            border: "1px solid",
            borderColor: "divider",
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
              flexWrap: "wrap",
              flex: 1,
              minWidth: 0,
            }}
          >
            <Tabs
              value={tabIndex}
              onChange={handleTabChange}
              aria-label={t("templates.tabs.label")}
              variant="scrollable"
              scrollButtons="auto"
              textColor="primary"
              indicatorColor="primary"
              sx={{
                maxWidth: "100%",
                "& .MuiTab-root": {
                  textTransform: "none",
                  fontWeight: 600,
                  minHeight: 40,
                  minWidth: { xs: 100, sm: 120 },
                  fontSize: 13,
                },
                "& .MuiTabs-indicator": { height: 3, borderRadius: 3 },
              }}
            >
              <Tab label={t("templates.tabs.myTemplates")} {...a11yProps(0)} />
              <Tab
                label={t("templates.tabs.publicTemplates")}
                {...a11yProps(1)}
              />
            </Tabs>

            <TextField
              placeholder={t("templates.searchPlaceholder")}
              variant="outlined"
              size="small"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              sx={{
                width: { xs: "100%", sm: 250 },
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2,
                  fontSize: 13,
                  bgcolor: "background.default",
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" />
                  </InputAdornment>
                ),
              }}
            />
          </Box>

          <Button
            variant="contained"
            size="small"
            startIcon={<AddIcon />}
            sx={{ borderRadius: 2, px: 2, py: 1, boxShadow: "none" }}
            onClick={() => navigate(routes.TEMPLATESCREATE.path)}
          >
            {t("templates.actions.create")}
          </Button>
        </Paper>

        <Box className="collection-results" ref={resultsRef}>
          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", mt: 5 }}>
              <CircularProgress />
            </Box>
          ) : error ? (
            <Box sx={{ textAlign: "center", py: 3 }}>
              <Typography color="error">{error}</Typography>
              <Button onClick={() => void loadTemplates(page)} sx={{ mt: 1 }}>
                {t("templates.actions.retry")}
              </Button>
            </Box>
          ) : (
            <TabPanel value={tabIndex} index={tabIndex}>
              {templates.length === 0 ? (
                <Box
                  sx={{
                    py: 7,
                    px: 2,
                    border: "1px dashed",
                    borderColor: "divider",
                    borderRadius: 3,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 1.5,
                    bgcolor: (theme) => alpha(theme.palette.primary.main, 0.02),
                  }}
                >
                  <ViewKanbanOutlinedIcon
                    sx={{ fontSize: 40, color: "primary.main", opacity: 0.65 }}
                  />
                  <Typography
                    align="center"
                    color="text.secondary"
                    variant="body2"
                  >
                    {tabIndex === 0
                      ? t("templates.noTemplates")
                      : t("templates.noPublicTemplates")}
                  </Typography>
                  {tabIndex === 0 && !search && (
                    <Button
                      size="small"
                      startIcon={<AddIcon />}
                      onClick={() => navigate(routes.TEMPLATESCREATE.path)}
                    >
                      {t("templates.actions.createFirst")}
                    </Button>
                  )}
                </Box>
              ) : (
                <Grid className="collection-grid" container>
                  {templates.slice(0, ITEMS_PER_PAGE).map((template) => (
                    <Grid item xs={12} sm={6} md={4} lg={3} key={template.id}>
                      <TemplateCard
                        template={template}
                        handleDelete={handleDelete}
                        handleUpdate={handleUpdate}
                        handlePublish={handlePublish}
                        handleUnpublish={handleUnpublish}
                        handleRatingChange={handleRatingChange}
                        handleImport={handleImport}
                        hasImported={hasImported(template)}
                        isImporting={
                          template.id !== undefined &&
                          importingIds.has(template.id)
                        }
                        isMyTemplatesView={tabIndex === 0}
                      />
                    </Grid>
                  ))}
                </Grid>
              )}
            </TabPanel>
          )}
        </Box>
        {count > ITEMS_PER_PAGE && (
          <Box
            className="collection-pagination"
            sx={{
              position: "relative",
              mt: 0,
              left: 0,
              right: 0,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <Paper
              elevation={0}
              sx={{
                width: "100%",
                borderRadius: 3,
                p: 1,
                display: "flex",
                justifyContent: "center",
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <Pagination
                count={Math.max(1, totalPages)}
                page={page}
                onChange={(_e, value) => loadTemplates(value)}
                color="primary"
                variant="outlined"
                shape="rounded"
                siblingCount={compact ? 0 : 1}
                boundaryCount={1}
                size={compact ? "small" : "medium"}
              />
            </Paper>
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default TemplatesPage;
