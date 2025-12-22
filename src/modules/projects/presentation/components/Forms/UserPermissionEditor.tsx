// Código completo con usuarios y permisos hardcodeados, TransferList y lógica de carga de permisos por usuario en ProjectForm

import {
  Button,
  TextField,
  Typography,
  Box,
  Autocomplete,
  Chip,
  Grid,
  FormHelperText,
  MenuItem,
  InputAdornment,
  List,
  ListItem,
  ListItemText,
  Divider,
  Paper,
  Checkbox,
} from "@mui/material";
import * as yup from "yup";
import { Formik, FormikHelpers } from "formik";
import { useEffect, useState } from "react";
import { ProjectModel } from "@/modules/projects/domain/models/ProjectModel";
import projectService from "@/modules/projects/application/services/ProjectService";
import { notify } from "@/core/ui/components/NotifyToast";
import { convertToBase64 } from "@/core/utils/convertToBase64";
import { useSelector } from "react-redux";
import { RootState } from "@/main/store/store";
import { isEmptyObject } from "@/core/utils/EmptyObject";
import MultiInputGroup from "@/core/ui/components/MultiInputTag";
import { t } from "i18next";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import Http from "@/core/api/Http";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DateTimePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";

const MOCK_USERS = [
  { id: 1, name: "Alice" },
  { id: 2, name: "Bob" },
  { id: 3, name: "Charlie" },
];

const MOCK_PERMISSIONS = [
  { code: "create_task", label: "Crear Tarea" },
  { code: "edit_task", label: "Editar Tarea" },
  { code: "delete_task", label: "Eliminar Tarea" },
  { code: "view_info", label: "Ver Información" },
];

const ProjectForm = ({ handleRefreshData, handleCloseModal, project }) => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [selectedUsers, setSelectedUsers] = useState(MOCK_USERS);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [userPermissions, setUserPermissions] = useState({});

  const handleUserClick = (userId) => {
    setSelectedUserId(userId);
  };

  const togglePermission = (permCode) => {
    setUserPermissions((prev) => {
      const current = prev[selectedUserId] || [];
      const hasPermission = current.includes(permCode);
      const updated = hasPermission
        ? current.filter((p) => p !== permCode)
        : [...current, permCode];
      return { ...prev, [selectedUserId]: updated };
    });
  };

  return (
    <Box sx={{ width: "100%" }}>
      <Typography variant="h5" textAlign="center" gutterBottom>
        Crear Proyecto con Permisos
      </Typography>
      <Grid container spacing={2}>
        {/* Lista de Usuarios */}
        <Grid item xs={4}>
          <Typography fontWeight="bold">Usuarios Seleccionados</Typography>
          <List>
            {selectedUsers.map((u) => (
              <ListItem
                key={u.id}
                button
                selected={selectedUserId === u.id}
                onClick={() => handleUserClick(u.id)}
              >
                <ListItemText primary={u.name} />
              </ListItem>
            ))}
          </List>
        </Grid>

        {/* TransferList (Permisos disponibles) */}
        <Grid item xs={4}>
          <Typography fontWeight="bold">Permisos Disponibles</Typography>
          <Paper variant="outlined" sx={{ p: 2, height: 300, overflowY: "auto" }}>
            {MOCK_PERMISSIONS.map((perm) => (
              <Box key={perm.code} display="flex" alignItems="center">
                <Checkbox
                  checked={
                    userPermissions[selectedUserId]?.includes(perm.code) || false
                  }
                  onChange={() => togglePermission(perm.code)}
                  disabled={selectedUserId === null}
                />
                <Typography>{perm.label}</Typography>
              </Box>
            ))}
          </Paper>
        </Grid>

        {/* Permisos asignados */}
        <Grid item xs={4}>
          <Typography fontWeight="bold">Permisos Asignados</Typography>
          <Paper variant="outlined" sx={{ p: 2, height: 300, overflowY: "auto" }}>
            {selectedUserId &&
              (userPermissions[selectedUserId]?.length > 0 ? (
                userPermissions[selectedUserId].map((pCode) => {
                  const perm = MOCK_PERMISSIONS.find((p) => p.code === pCode);
                  return <Typography key={pCode}>• {perm?.label}</Typography>;
                })
              ) : (
                <Typography color="text.secondary">Sin permisos asignados</Typography>
              ))}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ProjectForm;
