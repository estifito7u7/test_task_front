import React from "react";
import { Draggable } from "@hello-pangea/dnd";
import { TaskModel } from "@/modules/projects/domain/models/TaskModel";
import {
  Card,
  CardContent,
  Typography,
  Chip,
  Box,
  Avatar,
} from "@mui/material";
import { TagModel } from "@/modules/projects/domain/models/TagModel";
import { RootState } from "@/main/store/store";
import { useSelector } from "react-redux";
import LockIcon from "@mui/icons-material/Lock";
import { getTimeLeft } from "@/core/utils/ConvertDateTimeString";

interface CardProps {
  tags: TagModel[];
  index: number;
  item: TaskModel;
  now: number;
  handleOpenModalDetailTask: (task: TaskModel) => void;
}

const getStatusColor = (status: string) => {
  switch (status) {
    case "Completed":
      return "green";
    case "In_Progress":
      return "orange";
    case "Created":
      return "red";
    default:
      return "gray";
  }
};

const CardComponent: React.FC<CardProps> = ({
  index,
  item,
  now,
  handleOpenModalDetailTask,
  tags,
}) => {
  const project = useSelector((state: RootState) => state.project);
  const user = useSelector((state: RootState) => state.auth.user);

  const myTags = tags.filter((u) => item.tags?.includes(u.id!));
  const timeLeft = item.end_date ? getTimeLeft(item.end_date) : null;
  const isAssignedToMe = !!user?.id && !!item.assign?.includes(user.id);

  const isAssigned = item.assign?.includes(user!.id) && item.active === true;
  const canView =
    isAssigned ||
    project.in_charge?.id === user?.id && item.active === true ||
    (item.active === false && item.assign?.includes(user!.id))

  const handleClickTask = (task: TaskModel) => {
    if (canView) {

      handleOpenModalDetailTask(task);
    }
  };

  return (
    <Draggable
      draggableId={item.id!.toString()}
      index={index}
      isDragDisabled={!isAssigned}
    >
      {(provided) => (
        <Card
          onClick={() => handleClickTask(item)}
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          sx={{
            width: "100%",
            minHeight: 110,               // ← o 120–140px según prefieras
            marginBottom: "8px",          // ya lo tienes, está bien
            boxShadow: 3,
            borderRadius: 2,
            position: "relative",
            cursor: canView ? "pointer" : "not-allowed",
            opacity: canView ? 1 : 0.6,
            flexShrink: 0,                // ← evita que se encojan en flex
            "&:hover": {
              boxShadow: canView ? 6 : 3,
            },
            ...provided.draggableProps.style,
          }}
        >
          <CardContent>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Typography variant="h6" sx={{ color: "primary.main" }}>
                {item.name}
              </Typography>

              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                {!isAssigned && (
                  <LockIcon
                    fontSize="small"
                    sx={{
                      color: "text.disabled",
                    }}
                  />
                )}
                <Avatar
                  src={`http://127.0.0.1:8000${item.in_charge?.photo}`}
                  sx={{
                    width: 30,
                    height: 30,
                    fontSize: 14,
                    fontWeight: "bold",
                  }}
                ></Avatar>
                <Box
                  sx={{
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    backgroundColor: getStatusColor(item.status!),
                  }}
                />
              </Box>
            </Box>

            <Typography
              variant="body2"
              sx={{ color: "text.secondary", marginTop: 1 }}
            >
              {item.description}
            </Typography>

            {timeLeft && (
              <Typography
                key={Math.floor(now / 60000)}
                variant="caption"
                sx={{ color: "text.disabled", mt: 1, display: "block" }}
              >
                {timeLeft}
              </Typography>
            )}

            <Box sx={{ mt: 1 }}>
              {/* Si está asignada a mí, mostrar solo eso y no mostrar nada de "Creada por..." */}
              {isAssignedToMe ? (
                <Box display="flex" alignItems="center" gap={1}>
                  <Typography variant="caption" sx={{ color: "text.disabled" }}>
                    Asignada para mí
                  </Typography>
                  <Avatar
                    src={user?.photo}
                    alt={user?.first_name}
                    sx={{ width: 24, height: 24 }}
                  />
                </Box>
              ) : (
                <>
                  {/* Si no está asignada a mí, mostrar quién la creó */}
                  {item.in_charge?.id === user?.id ? (
                    <Box display="flex" alignItems="center" gap={1}>
                      <Typography
                        variant="caption"
                        sx={{ color: "text.disabled" }}
                      >
                        Creada por mí
                      </Typography>
                      <Avatar
                        src={`http://127.0.0.1:8000${user?.photo}`}
                        alt={user?.first_name}
                        sx={{ width: 24, height: 24 }}
                      />
                    </Box>
                  ) : (
                    item.in_charge && (
                      <Box display="flex" alignItems="center" gap={1}>
                        <Typography
                          variant="caption"
                          sx={{ color: "text.disabled" }}
                        >
                          Creada por {item.in_charge.first_name}{" "}
                          {item.in_charge.last_name}
                        </Typography>
                        <Avatar
                          src={`http://127.0.0.1:8000${item.in_charge.photo}`}
                          alt={item.in_charge.first_name}
                          sx={{ width: 24, height: 24 }}
                        />
                      </Box>
                    )
                  )}
                </>
              )}
            </Box>

            {myTags.length > 0 && (
              <Box
                sx={{
                  display: "flex",
                  gap: 1,
                  overflowX: "auto",
                  maxWidth: "100%",
                  py: 1,
                  "&::-webkit-scrollbar": { height: 6 },
                  "&::-webkit-scrollbar-thumb": {
                    backgroundColor: "rgba(0,0,0,0.3)",
                    borderRadius: 3,
                  },
                  scrollbarWidth: "thin",
                  scrollbarColor: "rgba(0,0,0,0.3) transparent",
                }}
              >
                {myTags.map((tag: TagModel, index: number) => (
                  <Chip
                    label={tag.name}
                    key={index}
                    sx={{ background: tag.color }}
                  />
                ))}
              </Box>
            )}
          </CardContent>
        </Card>
      )}
    </Draggable>
  );
};

export default CardComponent;
