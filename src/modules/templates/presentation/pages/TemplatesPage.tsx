import React, { useEffect, useState } from "react";
import {
  Box,
  Grid,
  TextField,
  Tabs,
  Tab,
  Typography,
  CircularProgress,
  InputAdornment,
  Paper,
  IconButton,
  Pagination,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import { useSelector } from "react-redux";
import { RootState } from "@/main/store/store";
import { useNavigate } from "react-router-dom";
import templatesService from "../../application/services/TemplatesService";
import { TemplateModel } from "../../domain/models/TemplateModel";
import TemplateCard from "../components/Cards/TemplateCard";
import { routes } from "@/main/router/constants/routes";
import { notify } from "@/core/ui/components/NotifyToast";
import { useLanguage } from "@/main/I18n/hooks/useLocalization";

function a11yProps(index: number) {
  return {
    id: `template-tab-${index}`,
    "aria-controls": `template-tabpanel-${index}`,
  };
}

interface TabPanelProps {
  children?: React.ReactNode;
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
  const { t } = useLanguage();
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

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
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
      notify.success(t("templates.messages.importSuccess"));
    } catch (e) {
      console.error(e);
    }
  };

  const handleRatingChange = async (
    rating: number,
    template: TemplateModel
  ) => {
    try {
      await templatesService.postRatingChange(rating, template.id!);
    } catch (error: any) {
      alert(
        error.response?.data?.detail || t("templates.messages.ratingError")
      );
    }
  };

  const handleImport = async (template: TemplateModel) => {
    try {
      await templatesService.postImport(template.id!);
      notify.success(t("templates.messages.importSuccess"));
    } catch (error: any) {
      alert(
        error.response?.data?.detail || t("templates.messages.importError")
      );
    }
  };

  const loadTemplates = async (pageNumber = 1) => {
    if (!user?.id) return;
    setLoading(true);
    setError(null);

    try {
      let res;
      if (tabIndex === 0) {
        // Mis templates
        res = await templatesService.getTemplates(
          user.id,
          pageNumber,
          ITEMS_PER_PAGE,
          search
        );
      } else {
        // Templates públicos
        res = await templatesService.getTemplatesPublished(
          pageNumber,
          ITEMS_PER_PAGE,
          search
        );
      }

      setTemplates(res.results);
      setPage(pageNumber);
      setCount(res.count)
      setTotalPages(Math.ceil(res.count / ITEMS_PER_PAGE));
    } catch (e) {
      setError(t("templates.messages.loadingError"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTemplates(1);
  }, [tabIndex, user?.id, search]);

  const handleDelete = async (template: TemplateModel) => {
    try {
      await templatesService.deleteTemplate(template.id!);
      loadTemplates(page);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <Box sx={{ width: "100%", p: { xs: 1, sm: 2, md: 3 } }}>
      <Paper
        sx={{
          background: "transparent !important",
          border: "none !important",
          boxShadow: "none !important",
        }}
      >
        <Typography variant="h4" fontWeight={700} gutterBottom>
          {t("templates.title")}
        </Typography>

        <Paper
          elevation={2}
          sx={{
            borderRadius: 3,
            mb: 3,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            p: 1,
            flexWrap: "wrap",
            gap: 1,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Tabs
              value={tabIndex}
              onChange={handleTabChange}
              aria-label="Templates tabs"
              textColor="primary"
              indicatorColor="primary"
              sx={{
                "& .MuiTab-root": {
                  textTransform: "none",
                  fontWeight: 600,
                  minHeight: 40,
                  minWidth: 120,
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
                "& .MuiOutlinedInput-root": { borderRadius: 8 },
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

          <IconButton
            color="primary"
            size="small"
            onClick={() => navigate(routes.TEMPLATESCREATE.path)}
          >
            <AddIcon />
          </IconButton>
        </Paper>

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", mt: 5 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Typography color="error" align="center">
            {error}
          </Typography>
        ) : (
          <TabPanel value={tabIndex} index={tabIndex}>
            {templates.length === 0 ? (
              <Typography align="center">
                {tabIndex === 0
                  ? t("templates.messages.noMyTemplates")
                  : t("templates.messages.noPublicTemplates")}
              </Typography>
            ) : (
              <Grid container spacing={2}>
                {templates
                  .filter((template: TemplateModel) => template.user != null)
                  .map((template) => (
                    <Grid item xs={12} sm={6} md={4} lg={3} key={template.id}>
                      <TemplateCard
                        template={template}
                        handleDelete={handleDelete}
                        handleUpdate={handleUpdate}
                        handlePublish={handlePublish}
                        handleUnpublish={handleUnpublish}
                        handleRatingChange={handleRatingChange}
                        handleImport={handleImport}
                        isMyTemplatesView={tabIndex === 0}
                      />
                    </Grid>
                  ))}
              </Grid>
            )}
          </TabPanel>
        )}

        {count >= 5  && (
          <Box
            sx={{
              position: "relative",
              bottom: -45,
              left: 0,
              right: 0,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <Paper
              elevation={2}
              sx={{
                width: "100%",
                borderRadius: 3,
                p: 1,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <Pagination
                count={totalPages}
                page={page}
                onChange={(_e, value) => loadTemplates(value)}
                color="primary"
                variant="outlined"
                shape="rounded"
                siblingCount={1}
                boundaryCount={1}
                size="large"
              />
            </Paper>
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default TemplatesPage;
