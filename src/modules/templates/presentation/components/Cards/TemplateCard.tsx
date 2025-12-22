import React, { useState } from "react";
import {
  Card,
  CardHeader,
  CardMedia,
  CardContent,
  IconButton,
  Typography,
  Box,
  Rating,
  Avatar,
  Menu,
  MenuItem,
  useTheme,
  CardActions,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import PublishIcon from "@mui/icons-material/Publish";
import UnpublishedIcon from "@mui/icons-material/Unpublished";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import { TemplateModel } from "@/modules/templates/domain/models/TemplateModel";
import { useLanguage } from "@/main/I18n/hooks/useLocalization";

interface Props {
  template: TemplateModel;
  handleDelete: (template: TemplateModel) => void;
  handleUpdate: (template: TemplateModel) => void;
  handlePublish?: (template: TemplateModel) => void;
  handleUnpublish?: (template: TemplateModel) => void;
  handleRatingChange: (rating: number, template: TemplateModel) => void;
  handleImport: (template: TemplateModel) => void;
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
  isMyTemplatesView,
}: Props) => {
  const theme = useTheme();
  const { t } = useLanguage();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [hover, setHover] = useState(false);
  const [userRating, setUserRating] = useState<number>(template.average_rating || 0);

  const openMenu = Boolean(anchorEl);
  const handleMenuOpen = (event: React.MouseEvent<HTMLButtonElement>) =>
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

  const onRatingChange = (rating: number) => {
    if (!rating || !template.published || isMyTemplatesView) return;
    handleRatingChange(rating, template);
    setUserRating(rating);
  };

  const onImport = () => {
    handleImport(template);
    handleMenuClose();
  };

  return (
    <Card
      sx={{
        position: "relative",
        cursor: "pointer",
        transition: "transform 0.2s, box-shadow 0.2s",
        "&:hover": { transform: "translateY(-4px)", boxShadow: 6 },
      }}
    >
      {/* CARD HEADER */}
      <CardHeader
        avatar={<Avatar alt={template.name} src={template.user?.photo!} />}
        title={template.name}
        subheader={
          template.published && !isMyTemplatesView ? (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Rating
                name={`rating-${template.id}`}
                value={userRating}
                precision={0.5}
                readOnly={isMyTemplatesView}
                onChange={(event, newValue) => onRatingChange(newValue!)}
                size="small"
              />
              <Typography variant="body2" color="text.secondary">
                {userRating.toFixed(1)}
              </Typography>
            </Box>
          ) : null
        }
        action={
          <>
{/* Menú para Mis Templates */}
            {isMyTemplatesView && (
              <>
                <IconButton
                  aria-label={t("templates.menu.settings")}
                  aria-controls={openMenu ? "menu" : undefined}
                  aria-haspopup="true"
                  aria-expanded={openMenu ? "true" : undefined}
                  onClick={handleMenuOpen}
                >
                  <MoreVertIcon />
                </IconButton>
                <Menu
                  id="menu"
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

            {/* Botón Importar (solo templates públicos) */}
            {!isMyTemplatesView && template.published && (
              <IconButton
                color="primary"
                onClick={onImport}
                title={t("templates.menu.import")}
              >
                <FileDownloadIcon />
              </IconButton>
            )}
          </>
        }
      />

      {/* CONTENIDO CON OVERLAY CONTROLADO */}
      <Box
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        sx={{ position: "relative" }}
      >
        {/* Imagen */}
        <CardMedia
          sx={{borderRadius:"0px"}}
          component="img"
          height="180"
          image={
            template.image instanceof File
              ? URL.createObjectURL(template.image)
              : template.image || undefined
          }
          alt={template.name}
        />

        {/* Descripción */}
        <CardContent>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ height: 60, overflow: "hidden", textOverflow: "ellipsis" }}
          >
            {template.description}
          </Typography>
        </CardContent>

        {/* OVERLAY: Solo cubre imagen + descripción */}
        {hover && (
          <Box
            sx={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 56, // Deja espacio para CardActions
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
              {template.columns?.map((col: any, index: number) => (
                <Box
                  key={col.id || index}
                  sx={{
                    minWidth: 140,
                    width: 140,
                    height: 160,
                    bgcolor: theme.palette.background.default,
                    borderRadius: 2,
                    p: 1.5,
                    boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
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

        {/* ACCIONES: Siempre visibles y clicables */}
        {isMyTemplatesView &&
         <CardActions disableSpacing sx={{ position: "relative", zIndex: 5 }} onClick={onEdit}>
          <IconButton aria-label="Ir al proyecto">
            <ArrowUpwardIcon />
          </IconButton>
        </CardActions>
        }
       
      </Box>
    </Card>
  );
};

export default TemplateCard;