import React, { useState } from "react";
import { DragDropContext, DropResult, DragStart } from "@hello-pangea/dnd";
import Column from "./Column";
import { ColumnModel } from "../../../domain/models/ColumnModel";
import { TagModel } from "../../../domain/models/TagModel";
import Box from "@mui/material/Box";
import { TaskModel } from "@/modules/projects/domain/models/TaskModel";

interface BoardProps {
  columns: ColumnModel[];
  tags: TagModel[];
  handleDeleteColumn: (col: ColumnModel) => void;
  handleOpenModalDetailTask: (task: TaskModel) => void;
  handleDragEnd: (result: DropResult) => void;
}

const Board: React.FC<BoardProps> = ({
  columns,
  tags,
  handleDeleteColumn,
  handleOpenModalDetailTask,
  handleDragEnd,
}) => {
  const [draggingFromColumnId, setDraggingFromColumnId] = useState<string | null>(null);

  return (
    <Box
      sx={{
        display: "flex",
        flexGrow: 1,
        width: "100%",
        height: "100%",
        p:"0px",
        alignItems: "stretch",
        gap: 2, // 👈 separa las columnas
        overflowX: "auto", // 👈 permite scroll horizontal si hay muchas columnas
       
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
            (c) => c.id!.toString() === draggingFromColumnId
          );

          const isDropDisabled =
            draggingFromColumnId !== null &&
            !(
              col.id!.toString() === draggingFromColumnId ||
              i < fromIdx ||
              i === fromIdx + 1
            );

          return (
            <Column
              key={col.id}
              columns={columns}
              column={col}
              index={i}
              tags={tags}
              handleDeleteColumn={handleDeleteColumn}
              handleOpenModalDetailTask={handleOpenModalDetailTask}
              isDropDisabled={!!isDropDisabled}
            />
          );
        })}
      </DragDropContext>
    </Box>
  );
};

export default Board;
