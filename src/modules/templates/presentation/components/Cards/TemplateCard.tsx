import { useEffect, useMemo, useState } from "react";
import type { MouseEvent } from "react";
import { useProtectedImage } from "@/core/ui/hooks/useProtectedImage";
import ProtectedAvatar from "@/core/ui/components/ProtectedAvatar";
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  CardMedia,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Rating,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import ViewKanbanOutlinedIcon from "@mui/icons-material/ViewKanbanOutlined";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import PublishIcon from "@mui/icons-material/Publish";
import UnpublishedIcon from "@mui/icons-material/Unpublished";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import { useTranslation } from "react-i18next";
import type { TemplateModel } from "../../../domain/models/TemplateModel";

interface Props {
  template: TemplateModel;
  handleDelete: (template: TemplateModel) => void;
  handleUpdate: (template: TemplateModel) => void;
  handlePublish?: (template: TemplateModel) => void;
  handleUnpublish?: (template: TemplateModel) => void;
  handleRatingChange: (
    rating: number,
    template: TemplateModel,
  ) => Promise<boolean>;
  handleImport: (template: TemplateModel) => void;
  hasImported: boolean;
  isImporting: boolean;
  isMyTemplatesView: boolean;
}

const TemplateCard = ({
  template,
  handleDelete,
  handleUpdate,
  handlePublish,
  handleUnpublish,
  handleRatingChange,
  handleImport,
  hasImported,
  isImporting,
  isMyTemplatesView,
}: Props) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [hover, setHover] = useState(false);
  const [ratingPending, setRatingPending] = useState(false);
  const protectedImage = useProtectedImage(
    typeof template.image === "string" ? template.image : null,
  );
  const localImage = useMemo(
    () =>
      template.image instanceof File
        ? URL.createObjectURL(template.image)
        : null,
    [template.image],
  );
  useEffect(
    () => () => {
      if (localImage) URL.revokeObjectURL(localImage);
    },
    [localImage],
  );
  const imageSource = localImage ?? protectedImage;
  const [userRating, setUserRating] = useState<number>(
    template.average_rating || 0,
  );

  const openMenu = Boolean(anchorEl);
  const publisherName =
    template.user?.get_full_name?.trim() ||
    [template.user?.first_name, template.user?.last_name]
      .filter(Boolean)
      .join(" ") ||
    template.user?.email ||
    t("templates.card.unknownPublisher");
  const handleMenuOpen = (event: MouseEvent<HTMLButtonElement>) =>
    setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const onEdit = () => {
    handleUpdate(template);
    handleMenuClose();
  };

  const onDelete = () => {
    handleDelete(template);
    handleMenuClose();
  };

  const onPublish = () => {
    handlePublish?.(template);
    handleMenuClose();
  };

  const onUnpublish = () => {
    handleUnpublish?.(template);
    handleMenuClose();
  };

  const onRatingChange = async (rating: number) => {
    if (!rating || !template.published || isMyTemplatesView || ratingPending)
      return;
    setRatingPending(true);
    try {
      if (await handleRatingChange(rating, template)) setUserRating(rating);
    } finally {
      setRatingPending(false);
    }
  };

  const onImport = () => {
    handleImport(template);
    handleMenuClose();
  };

  return (
    <Card
      className="collection-card"
      sx={{
        position: "relative",
        height: "100%",
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 3,
        boxShadow: "0 3px 12px rgba(15,23,42,.03)",
        transition: "transform 0.2s, box-shadow 0.2s",
        "&:hover": {
          transform: "translateY(-3px)",
          boxShadow: "0 10px 26px rgba(15,23,42,.08)",
          borderColor: alpha(theme.palette.primary.main, 0.3),
        },
        "@media (prefers-reduced-motion: reduce)": {
          transition: "none",
          "&:hover": { transform: "none" },
        },
      }}
    >
      <CardHeader
        sx={{
          p: 2,
          "& .MuiCardHeader-content": { minWidth: 0 },
          "& .MuiCardHeader-title": {
            fontSize: 14,
            fontWeight: 650,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          },
        }}
        avatar={
          <ProtectedAvatar
            alt={publisherName}
            source={template.user?.photo}
            sx={{
              width: 34,
              height: 34,
              fontSize: 13,
              color: "primary.main",
              bgcolor: alpha(theme.palette.primary.main, 0.08),
            }}
          >
            {publisherName.charAt(0).toUpperCase()}
          </ProtectedAvatar>
        }
        title={template.name}
        subheader={
          template.published && !isMyTemplatesView ? (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
              <Typography variant="caption" color="text.secondary">
                {t("templates.card.publishedBy", { name: publisherName })}
              </Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Rating
                  name={`rating-${template.id}`}
                  value={userRating}
                  precision={0.5}
                  disabled={ratingPending}
                  onChange={(_event, newValue) =>
                    void onRatingChange(newValue!)
                  }
                  size="small"
                />
                <Typography variant="body2" color="text.secondary">
                  {userRating.toFixed(1)}
                </Typography>
              </Box>
            </Box>
          ) : null
        }
        action={
          <>
            {isMyTemplatesView && (
              <>
                <IconButton
                  aria-label={t("templates.menu.settings")}
                  aria-controls={
                    openMenu ? `template-menu-${template.id}` : undefined
                  }
                  aria-haspopup="true"
                  aria-expanded={openMenu ? "true" : undefined}
                  onClick={handleMenuOpen}
                >
                  <MoreVertIcon />
                </IconButton>
                <Menu
                  id={`template-menu-${template.id}`}
                  anchorEl={anchorEl}
                  open={openMenu}
                  onClose={handleMenuClose}
                  anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                  transformOrigin={{ vertical: "top", horizontal: "right" }}
                >
                  <MenuItem onClick={onEdit}>
                    <EditIcon sx={{ mr: 1 }} fontSize="small" />
                    {t("templates.menu.edit")}
                  </MenuItem>
                  <MenuItem onClick={onDelete}>
                    <DeleteIcon sx={{ mr: 1 }} fontSize="small" />
                    {t("templates.menu.delete")}
                  </MenuItem>
                  {template.published ? (
                    <MenuItem onClick={onUnpublish}>
                      <UnpublishedIcon sx={{ mr: 1 }} fontSize="small" />
                      {t("templates.menu.unpublish")}
                    </MenuItem>
                  ) : (
                    <MenuItem onClick={onPublish}>
                      <PublishIcon sx={{ mr: 1 }} fontSize="small" />
                      {t("templates.menu.publish")}
                    </MenuItem>
                  )}
                </Menu>
              </>
            )}

            {!isMyTemplatesView && template.published && (
              <Tooltip
                title={t(
                  hasImported
                    ? "templates.messages.alreadyImported"
                    : "templates.menu.import",
                )}
              >
                <span>
                  <IconButton
                    color="primary"
                    onClick={onImport}
                    disabled={hasImported || isImporting}
                    aria-label={t(
                      hasImported
                        ? "templates.messages.alreadyImported"
                        : "templates.menu.import",
                    )}
                  >
                    <FileDownloadIcon />
                  </IconButton>
                </span>
              </Tooltip>
            )}
          </>
        }
      />

      <Box
        className="template-card-body"
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        sx={{ position: "relative" }}
      >
        {imageSource ? (
          <CardMedia
            className="collection-media"
            sx={{ borderRadius: "0px" }}
            component="img"
            height="180"
            image={imageSource}
            alt={template.name}
          />
        ) : (
          <Box
            className="collection-media"
            sx={{
              height: 180,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              bgcolor: alpha(theme.palette.primary.main, 0.035),
              backgroundImage: `radial-gradient(${alpha(theme.palette.primary.main, 0.16)} 1px, transparent 1px)`,
              backgroundSize: "16px 16px",
            }}
          >
            <ViewKanbanOutlinedIcon
              sx={{ fontSize: 54, color: "primary.main", opacity: 0.45 }}
            />
          </Box>
        )}

        <CardContent sx={{ p: 2 }}>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              height: 60,
              fontSize: 12,
              lineHeight: 1.65,
              overflow: "hidden",
              display: "-webkit-box",
              WebkitLineClamp: 3,
              WebkitBoxOrient: "vertical",
            }}
          >
            {template.description}
          </Typography>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1,
              mt: 1.5,
            }}
          >
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontSize: 10 }}
            >
              {t("templates.card.columns", {
                count: template.columns?.length ?? 0,
              })}
            </Typography>
            <Chip
              size="small"
              label={t(
                template.published
                  ? "templates.card.public"
                  : "templates.card.private",
              )}
              sx={{
                height: 22,
                fontSize: 10,
                bgcolor: alpha(
                  template.published
                    ? theme.palette.success.main
                    : theme.palette.primary.main,
                  0.08,
                ),
                color: template.published ? "success.main" : "text.secondary",
              }}
            />
          </Box>
        </CardContent>

        {hover && (
          <Box
            sx={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: isMyTemplatesView ? 48 : 0,
              bgcolor: "background.paper",
              color: theme.palette.text.primary,
              zIndex: 4,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "flex-start",
              pt: 2,
              px: 2,
              gap: 1.5,
              pointerEvents: "none",
            }}
          >
            <Typography variant="subtitle1" fontWeight={700} align="center">
              {t("templates.previewTitle", { name: template.name })}
            </Typography>

            <Box
              sx={{
                display: "flex",
                gap: 1.5,
                overflowX: "auto",
                py: 1,
                width: "100%",
                pointerEvents: "auto",
                "&::-webkit-scrollbar": { height: 6 },
                "&::-webkit-scrollbar-thumb": {
                  bgcolor: "action.active",
                  borderRadius: 3,
                },
              }}
            >
              {template.columns?.map((col, index: number) => (
                <Box
                  key={`${col}-${index}`}
                  sx={{
                    minWidth: 140,
                    width: 140,
                    height: 160,
                    bgcolor: theme.palette.background.default,
                    borderRadius: 2,
                    p: 1.5,
                    border: "1px solid",
                    borderColor: "divider",
                    boxShadow: "none",
                    display: "flex",
                    flexDirection: "column",
                    transition: "all 0.2s",
                    "&:hover": {
                      transform: "translateY(-2px)",
                      boxShadow: "0 4px 16px rgba(0,0,0,0.2)",
                    },
                  }}
                >
                  <Typography
                    variant="caption"
                    fontWeight={700}
                    align="center"
                    sx={{
                      mb: 0.8,
                      borderBottom: `2px solid ${theme.palette.primary.main}`,
                      pb: 0.5,
                      color: theme.palette.primary.main,
                    }}
                  >
                    {col}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>
        )}

        {isMyTemplatesView && (
          <CardActions
            disableSpacing
            sx={{
              position: "relative",
              zIndex: 5,
              px: 2,
              py: 1,
              borderTop: "1px solid",
              borderColor: "divider",
              justifyContent: "flex-end",
            }}
          >
            <Button
              size="small"
              onClick={onEdit}
              endIcon={<ArrowUpwardIcon sx={{ fontSize: 16 }} />}
              sx={{ fontSize: 11 }}
            >
              {t("templates.actions.editTemplate")}
            </Button>
          </CardActions>
        )}
      </Box>
    </Card>
  );
};

export default TemplateCard;
