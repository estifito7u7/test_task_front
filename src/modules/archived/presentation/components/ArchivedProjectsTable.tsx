import {
  Avatar,
  Box,
  Button,
  Chip,
  Paper,
  Stack,
  Tooltip,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import RestoreRoundedIcon from "@mui/icons-material/RestoreRounded";
import UnarchiveRoundedIcon from "@mui/icons-material/UnarchiveRounded";
import { DataGrid, GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import { ArchivedProjectModel } from "../../domain/models/ArchivedProjectModel";
import { formatDateTimeCR } from "@/core/utils/dateTime";

interface ArchivedProjectsProps {
  rows: ArchivedProjectModel[];
  onRestore: (id: number) => void;
}

const ArchivedProjectsTable = ({ rows, onRestore }: ArchivedProjectsProps) => {
  const theme = useTheme();

  const priorityColor = (priority?: string) => {
    switch ((priority || "").toLowerCase()) {
      case "high":
        return { color: theme.palette.error.main, label: "Alta" };
      case "medium":
        return { color: theme.palette.warning.main, label: "Media" };
      case "low":
        return { color: theme.palette.success.main, label: "Baja" };
      default:
        return { color: theme.palette.text.secondary, label: priority || "N/A" };
    }
  };

  const columns: GridColDef<ArchivedProjectModel>[] = [
    {
      field: "photo",
      headerName: "Proyecto",
      minWidth: 280,
      flex: 1.1,
      sortable: false,
      renderCell: (params: GridRenderCellParams<ArchivedProjectModel>) => (
        <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minWidth: 0 }}>
          <Avatar alt={params.row.name} src={params.row.photo || undefined} sx={{ width: 42, height: 42 }} />
          <Box sx={{ minWidth: 0 }}>
            <Tooltip title={params.row.name || ""}>
              <Typography fontWeight={700} color="primary.main" noWrap>
                {params.row.name || "Proyecto sin nombre"}
              </Typography>
            </Tooltip>
            <Typography variant="caption" color="text.secondary" noWrap>
              {params.row.code ? `Código: ${params.row.code}` : "Sin código"}
            </Typography>
          </Box>
        </Stack>
      ),
    },
    {
      field: "description",
      headerName: "Descripción",
      flex: 1.2,
      minWidth: 260,
      renderCell: (params) => (
        <Tooltip title={params.value || ""}>
          <Typography color="text.secondary" noWrap>
            {params.value || "Sin descripción"}
          </Typography>
        </Tooltip>
      ),
    },
    {
      field: "in_charge",
      headerName: "Responsable",
      minWidth: 210,
      flex: 0.9,
      renderCell: (params: GridRenderCellParams<ArchivedProjectModel, ArchivedProjectModel["in_charge"]>) => {
        const user = params.value;

        if (!user) {
          return <Typography color="text.secondary">Sin asignar</Typography>;
        }

        return (
          <Stack direction="row" spacing={1} alignItems="center">
            <Avatar src={user.photo || undefined} sx={{ width: 30, height: 30 }} />
            <Typography variant="body2" fontWeight={600} noWrap>
              {user.first_name} {user.last_name}
            </Typography>
          </Stack>
        );
      },
    },
    {
      field: "priority",
      headerName: "Prioridad",
      minWidth: 120,
      flex: 0.5,
      renderCell: (params) => {
        const { color, label } = priorityColor(params.value);
        return (
          <Chip
            size="small"
            label={label}
            sx={{
              fontWeight: 700,
              color,
              borderColor: alpha(color, 0.4),
              bgcolor: alpha(color, 0.08),
            }}
            variant="outlined"
          />
        );
      },
    },
    {
      field: "date_created",
      headerName: "Creado",
      minWidth: 150,
      flex: 0.65,
      renderCell: (params) => {
        if (!params.value) return <Typography color="text.secondary">-</Typography>;
        return <Typography variant="body2">{formatDateTimeCR(params.value)}</Typography>;
      },
    },
    {
      field: "actions",
      headerName: "Acciones",
      minWidth: 160,
      flex: 0.7,
      sortable: false,
      renderCell: (params) => (
        <Button
          size="small"
          variant="contained"
          startIcon={<RestoreRoundedIcon />}
          onClick={() => onRestore(params.row.id!)}
          sx={{ whiteSpace: "nowrap", fontWeight: 700 }}
        >
          Restaurar
        </Button>
      ),
    },
  ];

  return (
    <Paper
      elevation={2}
      sx={{
        borderRadius: 3,
        overflow: "hidden",
        height: "100%",
        display: "flex",
      
      }}
    >
      <DataGrid
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id!}
        initialState={{
          pagination: { paginationModel: { pageSize: 10 } },
        }}
        pageSizeOptions={[5, 10, 20]}
        disableRowSelectionOnClick
        disableColumnMenu
        rowHeight={68}
        columnHeaderHeight={54}
        density="comfortable"
        slots={{
          noRowsOverlay: () => (
            <Stack alignItems="center" justifyContent="center" spacing={1} sx={{ py: 6 }}>
              <UnarchiveRoundedIcon color="disabled" sx={{ fontSize: 44 }} />
              <Typography fontWeight={700}>No hay proyectos archivados</Typography>
              <Typography variant="body2" color="text.secondary">
                Cuando archives proyectos aparecerán aquí.
              </Typography>
            </Stack>
          ),
        }}
        sx={{
          flex: 1,
          border: "none",
          "& .MuiDataGrid-columnHeaders": {
            bgcolor: "background.default",
            borderBottom: `1px solid ${theme.palette.divider}`,
            "& .MuiDataGrid-columnHeaderTitle": {
              fontWeight: 700,
              color: theme.palette.text.primary,
            },
          },
          "& .MuiDataGrid-row": {
            borderBottom: `1px solid ${theme.palette.divider}`,
            "&:hover": {
              bgcolor: "action.hover",
            },
          },
          "& .MuiDataGrid-cell": {
            alignItems: "center",
            display: "flex",
            borderColor: theme.palette.divider,
          },
          "& .MuiDataGrid-footerContainer": {
            borderTop: `1px solid ${theme.palette.divider}`,
            bgcolor: "background.default",
          },
        }}
      />
    </Paper>
  );
};

export default ArchivedProjectsTable;
