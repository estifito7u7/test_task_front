import { notify } from "@/core/ui/components/NotifyToast";
import { RootState } from "@/main/store/store";
import { ProjectModel } from "@/modules/projects/domain/models/ProjectModel";
import {
  Box,
  Button,
  Avatar,
  Typography,
  Tooltip,
  Stack,
  useTheme,
} from "@mui/material";
import { DataGrid, GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import axios from "axios";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { format } from "date-fns";


const ArchivatedProjectsPage = () => {
  const theme = useTheme();
  const auth = useSelector((state: RootState) => state.auth);
  const [projects, setProjects] = useState<ProjectModel[]>([]);

  const getAllFilesProject = async () => {
    try {
      const res = await axios.get(`http://127.0.0.1:8000/api/archived-projects/`, {
        headers: {
          Authorization: `JWT ${auth.access}`,
        },
      });
      setProjects(res.data.results);
    } catch (error) {
      console.error("Error cargando historial", error);
      notify.error("No se pudo cargar el historial");
    }
  };

  useEffect(() => {
    getAllFilesProject();
  }, []);

  const handleRestore = async (projectId: number) => {
    try {
      await axios.post(
        `http://127.0.0.1:8000/api/archived-projects/${projectId}/restore/`,
        {},
        {
          headers: {
            Authorization: `JWT ${auth.access}`,
          },
        }
      );
      notify.success("Proyecto restaurado");
      getAllFilesProject();
    } catch (error) {
      console.error("Error al restaurar", error);
      notify.error("No se pudo restaurar el proyecto");
    }
  };

  const priorityColor = (priority?: string) => {
    switch ((priority || "").toLowerCase()) {
      case "high":
        return { color: theme.palette.error.main, label: "Alta" };
      case "medium":
        return { color: theme.palette.warning.main, label: "Media" };
      case "low":
        return { color: theme.palette.success.main, label: "Baja" };
      default:
        return { color: theme.palette.text.primary, label: priority || "N/A" };
    }
  };

  const columns: GridColDef<ProjectModel>[] = [
    {
      field: "photo",
      headerName: "Foto",
      width: 80,
      sortable: false,
      filterable: false,
      headerAlign: "center",
      align: "center",
      renderCell: (params) => (
        <Avatar
          alt={params.row.name}
          src={params.value}
          sx={{ width: 48, height: 48 }}
        />
      ),
    },
    {
      field: "name",
      headerName: "Nombre",
      width: 180,
      headerAlign: "center",
      align: "center",
      renderCell: (params) => (
        <Tooltip title={params.value || ""}>
          <Typography
            fontWeight="600"
            color={theme.palette.primary.main}
            textAlign="center"
            sx={{ width: "100%" }}
          >
            {params.value}
          </Typography>
        </Tooltip>
      ),
    },
    {
      field: "description",
      headerName: "Descripción",
      flex: 1,
      minWidth: 200,
      headerAlign: "center",
      align: "center",
      renderCell: (params) => (
        <Typography
          variant="body2"
          color={theme.palette.text.secondary}
          sx={{ textAlign: "center", width: "100%" }}
        >
          {params.value}
        </Typography>
      ),
    },
    {
      field: "code",
      headerName: "Código",
      width: 130,
      headerAlign: "center",
      align: "center",
      renderCell: (params) => (
        <Typography
          variant="body2"
          sx={{
            fontFamily: "monospace",
            color: theme.palette.secondary.main,
            fontWeight: "600",
            textAlign: "center",
            width: "100%",
          }}
        >
          {params.value}
        </Typography>
      ),
    },
    {
      field: "in_charge",
      headerName: "Responsable",
      width: 200,
      headerAlign: "center",
      align: "center",
      renderCell: (params: GridRenderCellParams<ProjectModel>) => {
        const user = params.value;
        if (!user)
          return (
            <Typography
              color={theme.palette.text.secondary}
              sx={{ textAlign: "center", width: "100%" }}
            >
              Sin asignar
            </Typography>
          );
        return (
          <Stack alignItems="center" spacing={0.5} width="100%">
            <Avatar
              alt={`${user.first_name} ${user.last_name}`}
              src={user.photo || undefined}
              sx={{ width: 40, height: 40 }}
            />
            <Typography
              variant="caption"
              color={theme.palette.text.primary}
              sx={{ textAlign: "center" }}
            >
              {user.first_name} {user.last_name}
            </Typography>
          </Stack>
        );
      },
    },
    {
      field: "priority",
      headerName: "Prioridad",
      width: 110,
      headerAlign: "center",
      align: "center",
      renderCell: (params) => {
        const { color, label } = priorityColor(params.value);
        return (
          <Typography
            color={color}
            fontWeight="700"
            sx={{ textAlign: "center", width: "100%" }}
          >
            {label}
          </Typography>
        );
      },
    },
    {
      field: "date_created",
      headerName: "Creado",
      width: 150,
      headerAlign: "center",
      align: "center",
      renderCell: (params) => {
        if (!params.value) return "";
        try {
          const formatted = format(new Date(params.value), "dd/MM/yyyy HH:mm", {
            locale: es,
          });
          return (
            <Typography textAlign="center" width="100%">
              {formatted}
            </Typography>
          );
        } catch {
          return (
            <Typography textAlign="center" width="100%">
              {params.value}
            </Typography>
          );
        }
      },
    },
    {
      field: "actions",
      headerName: "Acciones",
      width: 140,
      sortable: false,
      filterable: false,
      headerAlign: "center",
      align: "center",
      renderCell: (params) => (
        <Button
          variant="contained"
          color="primary"
          size="small"
          onClick={() => handleRestore(params.row.id!)}
          sx={{
            textTransform: "none",
            fontWeight: "600",
            boxShadow: theme.shadows[2],
          }}
        >
          Restaurar
        </Button>
      ),
    },
  ];

  return (
    <Box
      sx={{
        width: "100%",
        height: "90vh",
        display: "flex",
        flexDirection: "column",
        bgcolor: theme.palette.background.paper,
        borderRadius: 2,
        p: 2,
      }}
    >
      <DataGrid
        rows={projects}
        columns={columns}
        getRowId={(row) => row.id!}
        initialState={{
          pagination: { paginationModel: { pageSize: 10 } },
        }}
        pageSizeOptions={[5, 10, 20]}
        disableRowSelectionOnClick
        density="comfortable"
        sx={{
          flex: 1,
          borderRadius: 2,
          "& .MuiDataGrid-columnHeaders": {
            // backgroundColor: theme.palette.primary.dark,
            color: theme.palette.primary,
            fontWeight: "bold",
            fontSize: 16,
          },
          "& .MuiDataGrid-cell": {
            justifyContent: "center",
            alignItems: "center",
            display: "flex",
            textAlign: "center",
          },
         
        }}
      />
    </Box>
  );
};

export default ArchivatedProjectsPage;
