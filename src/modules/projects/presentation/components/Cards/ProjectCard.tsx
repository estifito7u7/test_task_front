import { ProjectModel } from "@/modules/projects/domain/models/ProjectModel";
import Card from "@mui/material/Card";
import CardActions from "@mui/material/CardActions";
import CardContent from "@mui/material/CardContent";
import CardHeader from "@mui/material/CardHeader";
import CardMedia from "@mui/material/CardMedia";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Typography from "@mui/material/Typography";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import RateReviewIcon from "@mui/icons-material/RateReview";
import FeedIcon from "@mui/icons-material/Feed";
import LockIcon from "@mui/icons-material/Lock";
import WorkspacesOutlinedIcon from "@mui/icons-material/WorkspacesOutlined";
import { Box, Chip, Tooltip } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { useState } from "react";
import ProtectedAvatar from "@/core/ui/components/ProtectedAvatar";
import { useProtectedImage } from "@/core/ui/hooks/useProtectedImage";
import EventBusyOutlinedIcon from "@mui/icons-material/EventBusyOutlined";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { createProject } from "../../slices/projectSlice";
import { routes } from "@/main/router/constants/routes";
import { RootState } from "@/main/store/store";

import dayjs from "dayjs";
import duration from "dayjs/plugin/duration";
import relativeTime from "dayjs/plugin/relativeTime";
import { getTimeLeft } from "@/core/utils/ConvertDateTimeString";

dayjs.extend(duration);
dayjs.extend(relativeTime);

interface Props {
  project: ProjectModel;
  handleDelete: (project: ProjectModel) => void;
  handleUpdate: (project: ProjectModel) => void;
  handleSeeMoreProject: (project: ProjectModel) => void;
  handleReviewProject: (project: ProjectModel) => void;
}

const ProjectCard = ({
  project,
  handleDelete,
  handleUpdate,
  handleSeeMoreProject,
  handleReviewProject,
}: Props) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state.auth.user);
  const isAssigned = project.in_charge?.id === user?.id;
  const projectPhoto = useProtectedImage(project.photo);

  const [anchorEl, setAnchorEl] = useState<{
    [key: number]: HTMLElement | null;
  }>({});

  const handleMenuOpen = (
    event: React.MouseEvent<HTMLButtonElement>,
    projectId: number,
  ) => {
    setAnchorEl((prev) => ({ ...prev, [projectId]: event.currentTarget }));
  };

  const handleMenuClose = (projectId: number) => {
    setAnchorEl((prev) => ({ ...prev, [projectId]: null }));
  };

  const handleEdit = (project: ProjectModel) => {
    if (isAssigned) {
      handleUpdate(project);
      handleMenuClose(project.id!);
    }
  };

  const handleClickDelete = (project: ProjectModel) => {
    if (isAssigned) {
      handleDelete(project);
      handleMenuClose(project.id!);
    }
  };

  const handleClickReviewProject = (project: ProjectModel) => {
    if (isAssigned) {
      handleReviewProject(project);
      handleMenuClose(project.id!);
    }
  };

  const handleToProjectBoard = (project: ProjectModel) => {
    dispatch(createProject(project));
    navigate(`${routes.PROJECTS_BOARD.path}/${project.id}/`);
  };

  const handleClickSeeMoreProject = (project: ProjectModel) => {
    handleSeeMoreProject(project);
  };

  return (
    <Card
      className="collection-card"
      sx={{
        position: "relative",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 3,
        boxShadow: "0 3px 12px rgba(15,23,42,.03)",
        transition: "transform 0.2s, box-shadow 0.2s",
        "&:hover": {
          transform: "translateY(-3px)",
          boxShadow: "0 10px 26px rgba(15,23,42,.08)",
          borderColor: (theme) => alpha(theme.palette.primary.main, 0.3),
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
          "& .MuiCardHeader-title": { fontSize: 12, color: "text.secondary" },
          "& .MuiCardHeader-subheader": {
            fontSize: 14,
            fontWeight: 650,
            color: "text.primary",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          },
        }}
        avatar={
          <ProtectedAvatar
            source={project.in_charge?.photo}
            sx={{
              width: 34,
              height: 34,
              fontSize: 13,
              color: "primary.main",
              bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08),
            }}
            aria-label="Encargado"
          >
            {!project.in_charge?.photo &&
              (project.in_charge?.first_name?.charAt(0) || "?")}
          </ProtectedAvatar>
        }
        action={
          !isAssigned ? (
            <LockIcon fontSize="small" sx={{ color: "text.disabled" }} />
          ) : (
            <>
              <IconButton
                aria-label="Ajustes"
                onClick={(e) => handleMenuOpen(e, project.id!)}
              >
                <MoreVertIcon />
              </IconButton>
              <Menu
                anchorEl={anchorEl[project.id!]}
                open={Boolean(anchorEl[project.id!])}
                onClose={() => handleMenuClose(project.id!)}
              >
                <MenuItem onClick={() => handleEdit(project)}>
                  <EditIcon fontSize="small" sx={{ mr: 1 }} />
                  Editar
                </MenuItem>
                <MenuItem onClick={() => handleClickDelete(project)}>
                  <DeleteIcon fontSize="small" color="error" sx={{ mr: 1 }} />
                  Eliminar
                </MenuItem>
              </Menu>
            </>
          )
        }
        title={project.in_charge?.first_name || "Sin encargado"}
        subheader={project.name}
      />
      {projectPhoto ? (
        <CardMedia
          className="collection-media"
          component="img"
          height="194"
          image={projectPhoto}
          alt={project.name}
          sx={{ flexShrink: 0 }}
        />
      ) : (
        <Box
          className="collection-media"
          sx={{
            height: 194,
            flexShrink: 0,
            display: "grid",
            placeItems: "center",
            bgcolor: (theme) => alpha(theme.palette.primary.main, 0.035),
            backgroundImage: (theme) =>
              `radial-gradient(${alpha(theme.palette.primary.main, 0.16)} 1px, transparent 1px)`,
            backgroundSize: "16px 16px",
          }}
        >
          <WorkspacesOutlinedIcon
            sx={{ fontSize: 54, color: "primary.main", opacity: 0.45 }}
          />
        </Box>
      )}
      <CardContent sx={{ p: 2, flex: 1 }}>
        <Typography
          variant="body2"
          sx={{
            color: "text.secondary",
            fontSize: 12,
            lineHeight: 1.65,
            height: 60,
            overflow: "hidden",
            display: "-webkit-box",
            WebkitLineClamp: 3,
            WebkitBoxOrient: "vertical",
          }}
        >
          {project.description}
        </Typography>

        {project.end_date && (
          <Typography
            variant="caption"
            sx={{
              color: "text.secondary",
              mt: 1,
              display: "block",
              fontSize: 10,
            }}
          >
            {getTimeLeft(project.end_date)}
          </Typography>
        )}

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 1,
            mt: 1.5,
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.75,
              minWidth: 0,
            }}
          >
            <Chip
              size="small"
              label={project.active ? "Activo" : "En creación"}
              sx={{
                height: 22,
                fontSize: 10,
                bgcolor: (theme) =>
                  alpha(
                    project.active
                      ? theme.palette.success.main
                      : theme.palette.warning.main,
                    0.08,
                  ),
                color: project.active ? "success.main" : "text.secondary",
              }}
            />
            {(project.overdue_tasks ?? 0) > 0 && (
              <Chip
                size="small"
                icon={
                  <EventBusyOutlinedIcon sx={{ fontSize: "14px !important" }} />
                }
                label={`${project.overdue_tasks} vencida${project.overdue_tasks === 1 ? "" : "s"}`}
                sx={{
                  height: 22,
                  fontSize: 10,
                  bgcolor: (theme) => alpha(theme.palette.error.main, 0.1),
                  color: "error.main",
                  "& .MuiChip-icon": { color: "error.main" },
                }}
              />
            )}
          </Box>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ fontSize: 10 }}
          >
            {isAssigned ? "A tu cargo" : "Compartido contigo"}
          </Typography>
        </Box>
      </CardContent>
      <CardActions
        disableSpacing
        sx={{
          px: 2,
          py: 1,
          borderTop: "1px solid",
          borderColor: "divider",
          gap: 0.5,
          minHeight: 48,
          "& .MuiIconButton-root": { borderRadius: 1.5 },
          "& .MuiSvgIcon-root": { fontSize: 19 },
        }}
      >
        {project.active && (
          <Tooltip title="Abrir tablero">
            <IconButton
              aria-label="Ir al proyecto"
              onClick={() => handleToProjectBoard(project)}
            >
              <ArrowUpwardIcon />
            </IconButton>
          </Tooltip>
        )}
        {project.active && (
          <Tooltip title="Ver detalles">
            <IconButton
              aria-label="Ver más"
              onClick={() => handleClickSeeMoreProject(project)}
            >
              <FeedIcon />
            </IconButton>
          </Tooltip>
        )}
        {isAssigned && (
          <Tooltip title="Revisar tareas">
            <IconButton
              aria-label="Revisar"
              onClick={() => handleClickReviewProject(project)}
            >
              <RateReviewIcon />
            </IconButton>
          </Tooltip>
        )}
      </CardActions>
    </Card>
  );
};

export default ProjectCard;
