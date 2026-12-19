import React, { useEffect, useState, useRef } from "react";
import { DragDropContext, DropResult, DragStart } from "@hello-pangea/dnd";
import Column from "./Column";
import { ColumnModel } from "../../../domain/models/ColumnModel";
import { TagModel } from "../../../domain/models/TagModel";
import Box from "@mui/material/Box";
import { TaskModel } from "@/modules/projects/domain/models/TaskModel";

interface BoardProps {
  columns: ColumnModel[];
  visibleTasks?: Record<string, TaskModel[]>;
  tags: TagModel[];
  handleDeleteColumn: (col: ColumnModel) => void;
  handleOpenModalDetailTask: (task: TaskModel) => void;
  handleDragEnd: (result: DropResult) => void;
}

const Board: React.FC<BoardProps> = ({
  columns,
  visibleTasks,
  tags,
  handleDeleteColumn,
  handleOpenModalDetailTask,
  handleDragEnd,
}) => {
  const [draggingFromColumnId, setDraggingFromColumnId] = useState<
    string | null
  >(null);
  const [now, setNow] = useState(() => Date.now());
  const boardRef = useRef<HTMLDivElement>(null);

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (e.deltaY === 0) return;

    const board = boardRef.current;
    if (!board) return;

    e.preventDefault();

    board.scrollLeft += e.deltaY * 1.5;
  };

  useEffect(() => {
    const timerId = setInterval(() => {
      setNow(Date.now());
    }, 60000);

    return () => clearInterval(timerId);
  }, []);

  return (
    <Box
      ref={boardRef}
      onWheel={handleWheel}
      sx={{
        display: "flex",
        alignItems: "stretch",
        width: "100%",
        height: "100%",
        minHeight: 0,
        gap: { xs: 1, sm: 2 },
        zIndex: 50,
        overflowX: "auto",
        overflowY: "hidden",
        scrollBehavior: "smooth",
        scrollbarWidth: "none",
        msOverflowStyle: "none",
        "&::-webkit-scrollbar": {
          height: "0px",
          background: "transparent",
        },
        "&:hover": {
          "&::-webkit-scrollbar": {
            height: "6px",
          },
        },
        "&::-webkit-scrollbar-thumb": {
          background: "rgba(100, 100, 100, 0.4)",
          borderRadius: "4px",
          "&:hover": {
            background: "rgba(100, 100, 100, 0.7)",
          },
        },
        "&::-webkit-scrollbar-track": {
          background: "transparent",
        },
      }}
    >
      <DragDropContext
        onDragStart={(start: DragStart) => {
          setDraggingFromColumnId(start.source.droppableId);
        }}
        onDragEnd={(result: DropResult) => {
          setDraggingFromColumnId(null);
          handleDragEnd(result);
        }}
      >
        {columns.map((col, i) => {
          const fromIdx = columns.findIndex(
            (c) => c.id!.toString() === draggingFromColumnId,
          );
          const isDropDisabled =
            draggingFromColumnId !== null &&
            !(
              col.id!.toString() === draggingFromColumnId ||
              i < fromIdx ||
              i === fromIdx + 1
            );

          return (
            <Box
              key={col.id}
              sx={{
                display: "flex",
                height: "100%",
                minHeight: 0,
                flex: {
                  xs: "0 0 85%",
                  sm: columns.length <= 3 ? 1 : "0 0 30.33%",
                },
                minWidth: { xs: 240, sm: 220 },
                maxWidth: "100%",
              }}
            >
              <Column
                columns={columns}
                column={col}
                visibleTasks={visibleTasks?.[String(col.id)]}
                index={i}
                now={now}
                tags={tags}
                handleDeleteColumn={handleDeleteColumn}
                handleOpenModalDetailTask={handleOpenModalDetailTask}
                isDropDisabled={!!isDropDisabled}
              />
            </Box>
          );
        })}
      </DragDropContext>
    </Box>
  );
};

export default Board;
