import {
  Box,
  Chip,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import { useEffect, useMemo, useState } from "react";
import archivedService from "../../application/services/ArchivedService";
import { ArchivedProjectModel } from "../../domain/models/ArchivedProjectModel";
import { notify } from "@/core/ui/components/NotifyToast";
import ArchivedProjectsTable from "../components/ArchivedProjectsTable";

const ArchivatedProjectsPage = () => {
  const [archivedProjects, setArchivedProjects] = useState<ArchivedProjectModel[]>([]);
  const [search, setSearch] = useState("");

  const getAllFilesProject = async () => {
    try {
      const res = await archivedService.getArchivesProjects();
      setArchivedProjects(res.results);
    } catch (error) {
      console.error(error);
      notify.error("No se pudieron cargar los proyectos archivados");
    }
  };

  const handleRestore = async (id: number) => {
    try {
      await archivedService.postRestoreProject(id);
      notify.success("Proyecto restaurado");
      getAllFilesProject();
    } catch (error) {
      console.error(error);
      notify.error("Error al restaurar");
    }
  };

  useEffect(() => {
    getAllFilesProject();
  }, []);

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return archivedProjects;

    return archivedProjects.filter((project) => {
      return [project.name, project.description, project.code, project.in_charge?.first_name, project.in_charge?.last_name]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query));
    });
  }, [archivedProjects, search]);

  return (
    <Box sx={{ width: "100%", p: { xs: 1, sm: 2, md: 3 } }}>
      <Box sx={{ height: "80vh", display: "flex", flexDirection: "column", gap: 2 }}>
        <Paper
          elevation={2}
          sx={{
            p: { xs: 2, sm: 2.5 },
            borderRadius: 3,
            bgcolor: "background.paper",
          }}
        >
          <Stack spacing={1.5}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", sm: "center" }}
              spacing={1.5}
            >
              <Box>
                <Typography variant="h5" fontWeight={700}>
                  Proyectos archivados
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Gestiona y restaura proyectos archivados cuando necesites retomarlos.
                </Typography>
              </Box>
              <Stack direction="row" spacing={1}>
                <Chip
                  icon={<Inventory2RoundedIcon />}
                  label={`Total: ${archivedProjects.length}`}
                  color="primary"
                  variant="outlined"
                  sx={{ fontWeight: 700 }}
                />
                <Chip
                  label={`Visibles: ${filteredProjects.length}`}
                  variant="outlined"
                  sx={{ fontWeight: 600 }}
                />
              </Stack>
            </Stack>

            <TextField
              size="small"
              placeholder="Buscar por nombre, descripción, código o responsable"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              fullWidth
              sx={{ maxWidth: { xs: "100%", md: 500 } }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRoundedIcon color="action" />
                  </InputAdornment>
                ),
              }}
            />
          </Stack>
        </Paper>

        <Box sx={{ flex: 1, minHeight: 0 }}>
          <ArchivedProjectsTable rows={filteredProjects} onRestore={handleRestore} />
        </Box>
      </Box>
    </Box>
  );
};

export default ArchivatedProjectsPage;
