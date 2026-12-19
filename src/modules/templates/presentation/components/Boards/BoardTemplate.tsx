import { memo, useRef } from "react";
import type { ChangeEvent, ReactNode, WheelEvent } from "react";
import { Draggable, Droppable } from "@hello-pangea/dnd";
import { Box, useTheme } from "@mui/material";
import { alpha } from "@mui/material/styles";
import ColumnCard from "../cards/ColumnCard";
import { TemplateColumn } from "@/modules/templates/domain/models/TemplateModel";

interface Props {
  droppableId: string;
  columns: TemplateColumn[];
  height: string;
  placeholderText?: ReactNode;
  editingId: string | null;
  editingValue: string;
  onDoubleClick: (id: string | null, name: string) => void;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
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
  const boardRef = useRef<HTMLDivElement | null>(null);

  const handleWheel = (event: WheelEvent<HTMLDivElement>) => {
    if (isStaging || event.ctrlKey || !event.deltaY) return;

    const board = boardRef.current;
    if (!board || board.scrollWidth <= board.clientWidth) return;

    event.preventDefault();
    board.scrollLeft += event.deltaY * 1.2;
  };

  return (
    <Droppable droppableId={droppableId} direction="horizontal">
      {(provided, snapshot) => (
        <Box
          ref={(node: HTMLDivElement | null) => {
            provided.innerRef(node);
            boardRef.current = node;
          }}
          {...provided.droppableProps}
          onWheel={handleWheel}
          onMouseEnter={onMouseEnter}
          sx={{
            display: "flex",
            gap: 2,
            height,
            width: "100%",
            minWidth: 0,
            boxSizing: "border-box",
            border: "1px dashed",
            borderColor: snapshot.isDraggingOver ? "primary.main" : "divider",
            borderRadius: 2.5,
            bgcolor: snapshot.isDraggingOver
              ? alpha(theme.palette.primary.main, 0.07)
              : isStaging
                ? alpha(theme.palette.primary.main, 0.035)
                : "transparent",
            backgroundImage: isStaging
              ? "none"
              : `radial-gradient(${alpha(theme.palette.text.secondary, 0.1)} 1px, transparent 1px)`,
            backgroundSize: "18px 18px",
            overflowX: "auto",
            overflowY: "hidden",
            alignItems: "stretch",
            p: 1.5,
            scrollbarWidth: "none",
            "&::-webkit-scrollbar": { display: "none" },
            transition: "background-color .2s, border-color .2s",
            "&:hover": isStaging ? { borderColor: "primary.main" } : undefined,
          }}
        >
          {!columns.length && (
            <Box
              sx={{
                display: "grid",
                placeItems: "center",
                width: "100%",
                textAlign: "center",
                p: 1,
              }}
            >
              {placeholderText}
            </Box>
          )}
          {columns.map((column, index) => (
            <Draggable key={column.id} draggableId={column.id} index={index}>
              {(dragProvided, dragSnapshot) => (
                <Box
                  ref={dragProvided.innerRef}
                  {...dragProvided.draggableProps}
                  {...dragProvided.dragHandleProps}
                  sx={{
                    flex: "0 0 auto",
                    width: isStaging ? "100%" : 296,
                    height: "100%",
                    opacity: dragSnapshot.isDragging ? 0.95 : 1,
                  }}
                >
                  <ColumnCard
                    col={column}
                    editingId={editingId}
                    editingValue={
                      editingId === column.id ? editingValue : column.name
                    }
                    onDoubleClick={onDoubleClick}
                    onChange={onChange}
                    onBlurOrEnter={onBlurOrEnter}
                    onDelete={onDelete}
                    height="100%"
                    compact={isStaging}
                    position={index + 1}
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

export default memo(BoardTemplateComponent);
