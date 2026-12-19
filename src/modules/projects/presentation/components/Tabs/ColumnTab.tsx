import { ProjectModel } from "@/modules/projects/domain/models/ProjectModel";
import { formatDateCR } from "@/core/utils/dateTime";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import React from "react";
import Table from "@mui/material/Table";
import TableRow from "@mui/material/TableRow";
import Collapse from "@mui/material/Collapse";
import TableCell from "@mui/material/TableCell";
import TableBody from "@mui/material/TableBody";
import TableHead from "@mui/material/TableHead";
import IconButton from "@mui/material/IconButton";
import { ColumnModel } from "@/modules/projects/domain/models/ColumnModel";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import { isEmptyObject } from "@/core/utils/EmptyObject";
import { Paper, useTheme } from "@mui/material";
import Lottie from "lottie-react";
import animationData from "@/core/lotties/NoDataAnimation.json";
interface Props {
  project: ProjectModel;
}

const ColumnTab = ({ project }: Props) => {
  const [open, setOpen] = React.useState<Record<number, boolean>>({});
  const theme = useTheme();
  return (
    <Paper
      elevation={2}
      sx={{
        borderRadius: 3,
        p: { xs: 1.5, md: 2 },
        height: "100%",
        overflow: "auto",
        border: "1px solid",
        borderColor: "divider",
        boxShadow: "none",
        backgroundColor: "background.default",
      }}
    >
      {project.columns?.map((column: ColumnModel) => (
        <Table
          key={column.id}
          sx={{ "& > *": { borderBottom: "unset" }, mb: 1.5 }}
        >
          <TableRow sx={{ bgcolor: "background.default" }}>
            <TableCell>
              <IconButton
                aria-label="expand row"
                size="small"
                onClick={() =>
                  setOpen((prev) => ({
                    ...prev,
                    [column.id!]: !prev[column.id],
                  }))
                }
              >
                {open[column.id] ? (
                  <KeyboardArrowUpIcon />
                ) : (
                  <KeyboardArrowDownIcon />
                )}
              </IconButton>
            </TableCell>
            <TableCell
              component="th"
              scope="row"
              sx={{ width: "100%", textAlign: "center" }}
            >
              {column.name}
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
              <Collapse in={open[column.id]} timeout="auto" unmountOnExit>
                <Box>
                  {!column.tasks ||
                  column.tasks.length === 0 ||
                  column.tasks.every(isEmptyObject) ? (
                    <Box
                      display={"flex"}
                      flexDirection={"column"}
                      justifyContent={"center"}
                    >
                      <Lottie
                        animationData={animationData}
                        loop
                        autoplay
                        style={{
                          width: "100%",
                          height: 180,
                          display: "block",
                          justifyContent: "center",
                          textAlign: "center",
                        }}
                      />
                      <Typography
                        variant="body1"
                        gutterBottom
                        component="div"
                        textAlign={"center"}
                        p={2}
                      >
                        No hay información
                      </Typography>
                    </Box>
                  ) : (
                    <>
                      <Typography variant="h6" gutterBottom component="div">
                        Tareas
                      </Typography>
                      <Table size="medium" aria-label="tasks">
                        <TableHead
                          sx={{ background: theme.palette.primary.main }}
                        >
                          <TableRow>
                            <TableCell>Id</TableCell>
                            <TableCell>Nombre</TableCell>
                            <TableCell>Descripción</TableCell>
                            <TableCell>Prioridad</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Fecha de inicio</TableCell>
                            <TableCell>Fecha de finalización</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {column.tasks.map((task) => (
                            <TableRow key={task.id}>
                              <TableCell component="th" scope="row">
                                {task.id}
                              </TableCell>
                              <TableCell>{task.name}</TableCell>
                              <TableCell>{task.description}</TableCell>
                              <TableCell>{task.priority}</TableCell>
                              <TableCell>{task.status}</TableCell>
                              <TableCell>
                                {task.start_date
                                  ? formatDateCR(task.start_date)
                                  : "—"}
                              </TableCell>
                              <TableCell>
                                {task.end_date
                                  ? formatDateCR(task.end_date)
                                  : "—"}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </>
                  )}
                </Box>
              </Collapse>
            </TableCell>
          </TableRow>
        </Table>
      ))}
    </Paper>
  );
};

export default ColumnTab;
