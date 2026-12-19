import {
  Box,
  Button,
  Chip,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useTranslation } from "react-i18next";

const priorities = [
  { value: "", key: "all" },
  { value: "High", key: "high" },
  { value: "Medium", key: "medium" },
  { value: "Low", key: "low" },
];

type Props = {
  count: number;
  loading: boolean;
  search: string;
  priority: string;
  onSearch: (value: string) => void;
  onPriority: (value: string) => void;
  onBack: () => void;
};

export default function ArchivedProjectsToolbar({
  count,
  loading,
  search,
  priority,
  onSearch,
  onPriority,
  onBack,
}: Props) {
  const { t } = useTranslation();
  return (
    <>
      <Paper
        variant="outlined"
        sx={{
          p: { xs: 1.75, md: 2 },
          borderRadius: 3,
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          alignItems: { xs: "stretch", md: "center" },
          justifyContent: "space-between",
          gap: 2,
        }}
      >
        <Stack direction="row" spacing={2} alignItems="center">
          <Box
            sx={{
              minWidth: 72,
              pr: 2,
              borderRight: "1px solid",
              borderColor: "divider",
            }}
          >
            <Typography variant="h5" fontWeight={750} sx={{ lineHeight: 1.1 }}>
              {loading ? "—" : count}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {t("archived.projectCount", { count })}
            </Typography>
          </Box>
          <Box>
            <Typography variant="subtitle2" fontWeight={700}>
              {t("archived.summaryTitle")}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {t("archived.summaryDescription")}
            </Typography>
          </Box>
        </Stack>
        <TextField
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          placeholder={t("archived.searchPlaceholder")}
          aria-label={t("archived.searchLabel")}
          size="small"
          sx={{ width: { xs: "100%", md: 350 } }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
        />
      </Paper>

      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "stretch", sm: "center" }}
        gap={1.5}
      >
        <Stack
          direction="row"
          spacing={1}
          sx={{ overflowX: "auto", pb: 0.5 }}
          aria-label={t("archived.priorityFilterLabel")}
        >
          {priorities.map((item) => (
            <Chip
              key={item.value}
              label={t(`archived.priority.${item.key}`)}
              clickable
              color={priority === item.value ? "primary" : "default"}
              variant={priority === item.value ? "filled" : "outlined"}
              onClick={() => onPriority(item.value)}
            />
          ))}
        </Stack>
        <Button
          size="small"
          startIcon={<ArrowBackIcon />}
          onClick={() => onBack()}
          sx={{
            alignSelf: { xs: "flex-start", sm: "center" },
            whiteSpace: "nowrap",
          }}
        >
          {t("archived.actions.back")}
        </Button>
      </Stack>
    </>
  );
}
