import { ProjectModel } from "@/modules/projects/domain/models/ProjectModel";
import Avatar from "@mui/material/Avatar";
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
import FeedIcon from '@mui/icons-material/Feed';
import LockIcon from "@mui/icons-material/Lock";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { createProject } from "../../slice/projectSlice";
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

  const [anchorEl, setAnchorEl] = useState<{
    [key: number]: HTMLElement | null;
  }>({});

  const handleMenuOpen = (
    event: React.MouseEvent<HTMLButtonElement>,
    projectId: number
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
   sx={{
        position: "relative",
        cursor: "pointer",
        transition: "transform 0.2s, box-shadow 0.2s",
        "&:hover": { transform: "translateY(-4px)", boxShadow: 6 },
      }}
>
      <CardHeader
        avatar={
          <Avatar
            sx={{
              backgroundImage: `url(${project.in_charge?.photo})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
            aria-label="Encargado"
          >
            {!project.in_charge?.photo &&
              (project.in_charge?.first_name?.charAt(0) || "?")}
          </Avatar>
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
      <CardMedia
        component="img"
        height="194"
        image={project.photo || "/placeholder.jpg"}
        alt={project.name}
      />
      <CardContent>
        <Typography variant="body2" sx={{ color: "text.secondary" }}>
          {project.description}
        </Typography>

        {project.end_date && (
          <Typography
            variant="caption"
            sx={{ color: "text.disabled", mt: 1, display: "block" }}
          >
            {getTimeLeft(project.end_date)}
          </Typography>
        )}

       

      </CardContent>
      <CardActions disableSpacing>
        {project.active &&
         <IconButton
          aria-label="Ir al proyecto"
          onClick={() => handleToProjectBoard(project)}
        >
          <ArrowUpwardIcon />
        </IconButton>
        
        }
       {(project.active ) && 
        <IconButton
          aria-label="Ver más"
          onClick={() => handleClickSeeMoreProject(project)}
        >
          <FeedIcon />
        </IconButton>
       }
       {isAssigned &&
         <IconButton
          aria-label="Revisar"
          onClick={() => handleClickReviewProject(project)}
        >
          <RateReviewIcon />
        </IconButton>
       }
      
      </CardActions>
    </Card>
  );
};

export default ProjectCard;
