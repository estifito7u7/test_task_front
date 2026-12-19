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

const BoardTemplateComponent = ({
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
  const boardRef = React.useRef<HTMLDivElement | null>(null);

  return (
    <Droppable droppableId={droppableId} direction="horizontal">
      {(provided, snapshot) => (
        <Box
          ref={(node) => {
            provided.innerRef(node);
            boardRef.current = node;
          }}
          {...provided.droppableProps}
          onWheel={(e: React.WheelEvent<HTMLDivElement>) => {
            if (isStaging) return;
            if (e.deltaY === 0) return;
            const board = boardRef.current;
            if (!board) return;

            e.preventDefault();
            board.scrollLeft += e.deltaY * 1.2;
          }}
          sx={{
            display: "flex",
            gap: 2,
            height,
            m: 2,
            marginTop: "2rem",
            border: `2px dashed ${theme.palette.divider}`,
            borderRadius: 2,
            width: isStaging ? 500 : "100%",
            maxWidth: "100%",
            background: theme.palette.background.paper,
            overflowX: "auto",
            overflowY: "hidden",
            alignItems: "center",
            p: 2,
            mt: 6,
            scrollbarWidth: "none",
            msOverflowStyle: "none",
            "&::-webkit-scrollbar": {
              height: "0px",
              background: "transparent",
            },
            transition: "all 0.25s ease-in-out",
            opacity: snapshot.isDraggingOver && isStaging ? 0.6 : 1,
            boxShadow: isStaging
              ? "0 4px 12px rgba(0, 0, 0, 0.1)"
              : "none",
            "&:hover": isStaging
              ? {
                  boxShadow: "0 8px 20px rgba(0, 200, 0, 0.25)",
                }
              : undefined,
            borderColor: isStaging
              ? snapshot.isDraggingOver
                ? theme.palette.error.main 
                : theme.palette.divider
              : undefined,
          }}
          onMouseEnter={onMouseEnter}
        >
          {columns.length === 0 && (
              <Typography sx={{ textAlign: "center", width: "100%" }}>
                {placeholderText}
              </Typography>
            )}
          {columns.map((col, index) => (
            <Draggable key={col.id} draggableId={col.id} index={index}>
              {(provided) => (
                <Box
                  sx={{
                    ...(isStaging
                      ? {
                          width: "100%",
                          display: "flex",
                          justifyContent: "center",
                        }
                      : {}),
                    backgroundColor: "transparent",
                    transition: "transform 0.2s ease, box-shadow 0.2s ease",
                    "&:hover": {
                      transform: "translateY(-3px)",
                    },
                  }}
                  ref={provided.innerRef}
                  {...provided.draggableProps}
                  {...provided.dragHandleProps}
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
              )}
            </Draggable>
          ))}
          {provided.placeholder}
        </Box>
      )}
    </Droppable>
  );
};

const BoardTemplate = React.memo(BoardTemplateComponent);

export default BoardTemplate;
