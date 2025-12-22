// src/components/Board/BoardTemplate.tsx
import React from "react";
import { Box, useTheme, Typography } from "@mui/material";
import { Droppable, Draggable } from "@hello-pangea/dnd";
import ColumnCard from "../Cards/ColumnCard";

interface Column {
  id: string;
  name: string;
}

interface Props {
  droppableId: string;
  columns: Column[];
  height: string;
  placeholderText?: React.ReactNode;
  editingId: string | null;
  editingValue: string;
  onDoubleClick: (id: string, name: string) => void;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBlurOrEnter: () => void;
  onDelete: (id: string) => void;
  onMouseEnter?: () => void;
}

const BoardTemplate = ({
  droppableId,
  columns,
  height,
  placeholderText,
  editingId,
  editingValue,
  onDoubleClick,
  onChange,
  onBlurOrEnter,
  onDelete,
  onMouseEnter,
}: Props) => {
  const theme = useTheme();
  const isStaging = droppableId === "staging";
  const [isHover, setIsHover] = React.useState(false); 

  const getBackgroundColor = () => {
    if (columns.length === 0) {
      return theme.palette.mode === "dark"
        ? "linear-gradient(145deg, #1c1c1c, #2a2a2a)"
        : "linear-gradient(145deg, #f0f0f0, #fafafa)";
    }
    return theme.palette.mode === "dark" ? "#444" : "#eaeaea";
  };

  return (
    <Droppable droppableId={droppableId} direction="horizontal">
      {(provided, snapshot) => (
        <Box
          ref={provided.innerRef}
          {...provided.droppableProps}
          sx={{
            display: "flex",
            gap: 2,
            height,
            m: 2,
            marginTop: "2rem",
            border: `2px dashed ${theme.palette.divider}`,
            borderRadius: 2,
            width: isStaging ? 500 : "auto",
            background: getBackgroundColor(),
            overflowX: "auto",
            alignItems: "center",
            p: 2,
           
            mt:6,
            overflow: "hidden",
            transition: "all 0.25s ease-in-out", 
            opacity: snapshot.isDraggingOver && isStaging ? 0.6 : 1,
                boxShadow: isStaging
              ? isHover
                ? "0 8px 20px rgba(0, 200, 0, 0.25)"
                : "0 4px 12px rgba(0, 0, 0, 0.1)"
              : "none",
            borderColor: isStaging
              ? isHover
                ? "primary.main" 
                : snapshot.isDraggingOver
                ? theme.palette.error.main 
                : theme.palette.divider
              : undefined,
          }}
          onMouseEnter={() => {
            setIsHover(true);
            if (onMouseEnter) onMouseEnter();
          }}
          onMouseLeave={() => setIsHover(false)}
        >
         {columns.length === 0 && (
          
              <Typography sx={{ textAlign: "center", width: "100%" }}>
              {placeholderText}
              </Typography>
            )
}
          {columns.map((col, index) => (
             <Draggable key={col.id} draggableId={col.id} index={index}>
              {(provided) => {
                const [isColHover, setIsColHover] = React.useState(false); 
                return (
                  <Box
                    sx={{
                      ...(isStaging
                        ? {
                            width: "100%",
                            display: "flex",
                            justifyContent: "center",
                          }
                        : {}),
                      transition: "transform 0.2s ease, box-shadow 0.2s ease",
                      transform: isColHover ? "translateY(-3px)" : "translateY(0)",
                     
                    }}
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    onMouseEnter={() => setIsColHover(true)}
                    onMouseLeave={() => setIsColHover(false)}
                  >
                    <ColumnCard
                      col={col}
                      editingId={editingId}
                      editingValue={editingId === col.id ? editingValue : col.name}
                      onDoubleClick={onDoubleClick}
                      onChange={onChange}
                      onBlurOrEnter={onBlurOrEnter}
                      onDelete={onDelete}
                      height={height}
                    />
                  </Box>
                );
              }}
            </Draggable>
          ))}
          {provided.placeholder}
        </Box>
      )}
    </Droppable>
  );
};

export default BoardTemplate;