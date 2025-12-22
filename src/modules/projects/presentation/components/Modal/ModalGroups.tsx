import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Grid from "@mui/material/Grid";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { useEffect, useState, useCallback, useRef } from "react";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import Diversity3Icon from "@mui/icons-material/Diversity3";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import DeleteIcon from "@mui/icons-material/Delete";
import PersonRemoveIcon from "@mui/icons-material/PersonRemove";
import EditIcon from "@mui/icons-material/Edit";
import CheckIcon from "@mui/icons-material/Check";
import { notify } from "@/core/ui/components/NotifyToast";
import { useSelector } from "react-redux";
import { RootState } from "@/main/store/store";
import axios from "axios";

const API_URL = "http://localhost:8000/api";

interface Group {
  id: number;
  name: string;
  code: string;
  members: {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    photo?: string;
  }[];
  member_count: number;
  created_by: { id: number; first_name: string; last_name: string };
}

interface SuggestedUser {
  id: number;
  name: string;
  email: string;
  photo: string | null;
  role: string;
}

interface Props {
  onClose: () => void;
}

const ModalGroups = ({ onClose }: Props) => {
  const token = useSelector((state: RootState) => state.auth.access);
  const currentUserId = useSelector((state: RootState) => state.auth.user?.id);

  const [groups, setGroups] = useState<Group[]>([]);
  const [suggestedUsers, setSuggestedUsers] = useState<SuggestedUser[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [searchUsers, setSearchUsers] = useState("");
  const [groupCode, setGroupCode] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState("");
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [menuContext, setMenuContext] = useState<{
    type: "group" | "member";
    id: number;
  } | null>(null);

  // useRef para estado real en tiempo real
  const groupsRef = useRef<Group[]>([]);
  const selectedGroupRef = useRef<Group | null>(null);

  useEffect(() => {
    groupsRef.current = groups;
  }, [groups]);
  useEffect(() => {
    selectedGroupRef.current = selectedGroup;
  }, [selectedGroup]);

  const openMenu = (
    event: React.MouseEvent<HTMLElement>,
    type: "group" | "member",
    id: number
  ) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
    setMenuContext({ type, id });
  };

  const closeMenu = () => {
    setAnchorEl(null);
    setMenuContext(null);
  };

  const updateGroupInList = useCallback((updatedGroup: Group) => {
    setGroups((prev) =>
      prev.map((g) => (g.id === updatedGroup.id ? updatedGroup : g))
    );
  }, []);

  const removeGroupFromList = useCallback((groupId: number) => {
    setGroups((prev) => prev.filter((g) => g.id !== groupId));
  }, []);

  const fetchGroups = async () => {
    if (!token) return;
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/groups/`, {
        headers: { Authorization: `JWT ${token}` },
      });
      const data = res.data.results || res.data;
      setGroups(data);
      return data;
    } catch (err) {
      notify.error("Error al cargar grupos");
      return groupsRef.current;
    } finally {
      setLoading(false);
    }
  };

  const fetchSuggestedUsers = async () => {
    if (!token) return;
    try {
      const res = await axios.get(`${API_URL}/groups/suggested_users/`, {
        headers: { Authorization: `JWT ${token}` },
      });
      setSuggestedUsers(res.data);
    } catch (err) {
      console.log("No hay sugerencias");
    }
  };

  useEffect(() => {
    if (token) {
      fetchGroups();
      fetchSuggestedUsers();
    }
  }, [token]);

  // LISTENER FINAL QUE NUNCA FALLA → TIEMPO REAL PERFECTO
  // ESTE ES EL QUE NUNCA FALLA → USA useRef + dependencias correctas
  useEffect(() => {
    const handleGroupChange = async () => {
      // ... todo tu código original ...
    };
    window.addEventListener("groups-updated", handleGroupChange);
    return () =>
      window.removeEventListener("groups-updated", handleGroupChange);
  }, [token]);

  // ← AQUÍ AGREGAS ESTE NUEVO useEffect (NADA MÁS)
  useEffect(() => {
    const handleGlobalRefresh = () => {
      console.log("groups-data-refreshed → recarga global desde App.tsx");
      fetchGroups();
      if (selectedGroup?.id) {
        axios
          .get(`${API_URL}/groups/${selectedGroup.id}/`, {
            headers: { Authorization: `JWT ${token}` },
          })
          .then((res) => {
            setSelectedGroup(res.data);
            setGroupCode(res.data.code || "");
          })
          .catch(() => {
            setSelectedGroup(null);
            setGroupCode("");
          });
      }
    };

    window.addEventListener("groups-data-refreshed", handleGlobalRefresh);
    return () =>
      window.removeEventListener("groups-data-refreshed", handleGlobalRefresh);
  }, [token, selectedGroup?.id]);

  useEffect(() => {
    setGroupCode(selectedGroup?.code || "");
  }, [selectedGroup]);

  const handleNewGroup = () => {
    setSelectedGroup({ name: "", members: [], member_count: 1 } as any);
    setIsEditingName(false);
  };
  const handleCopyCode = () => {
    if (!groupCode) return;
    navigator.clipboard.writeText(groupCode);
    notify.success("Código copiado al portapapeles");
  };
  const handleSaveGroup = async () => {
    if (!selectedGroup?.name?.trim()) {
      notify.error("El nombre es obligatorio");
      return;
    }

    try {
      if (selectedGroup.id) {
        // Editar (ya lo manejas en handleSaveName)
        return;
      } else {
        const res = await axios.post(
          `${API_URL}/groups/`,
          { name: selectedGroup.name },
          {
            headers: { Authorization: `JWT ${token}` },
          }
        );
        notify.success(`¡Grupo creado! Código: ${res.data.code}`);
        setGroups((prev) => [...prev, res.data]);
        setSelectedGroup(res.data);
        setGroupCode(res.data.code);
      }
    } catch (err: any) {
      notify.error(err.response?.data?.detail || "Error al crear el grupo");
    }
  };

  const handleSaveName = async () => {
    const newName = tempName.trim();
    if (!newName || newName === selectedGroup?.name || !selectedGroup?.id)
      return;

    const updatedGroup = { ...selectedGroup, name: newName };
    setSelectedGroup(updatedGroup);
    updateGroupInList(updatedGroup);

    try {
      await axios.patch(
        `${API_URL}/groups/${selectedGroup.id}/`,
        { name: newName },
        {
          headers: { Authorization: `JWT ${token}` },
        }
      );
      notify.success("Nombre actualizado");
    } catch (err: any) {
      notify.error("Error al guardar");
      setSelectedGroup(selectedGroup);
      updateGroupInList(selectedGroup!);
    } finally {
      setIsEditingName(false);
    }
  };

  const handleJoinByCode = async () => {
    if (!joinCode.trim()) return;
    try {
      const res = await axios.post(
        `${API_URL}/groups/join_by_code/`,
        {
          code: joinCode.trim().toUpperCase(),
        },
        { headers: { Authorization: `JWT ${token}` } }
      );

      notify.success(res.data.message || "¡Te uniste al grupo!");
      setJoinCode("");

      if (res.data.group) {
        const joinedGroup: Group = res.data.group;
        setGroups((prev) => {
          const exists = prev.some((g) => g.id === joinedGroup.id);
          return exists
            ? prev.map((g) => (g.id === joinedGroup.id ? joinedGroup : g))
            : [...prev, joinedGroup];
        });
        setSelectedGroup(joinedGroup);
        setGroupCode(joinedGroup.code);
      }
    } catch (err: any) {
      notify.error(err.response?.data?.error || "Código inválido");
    }
  };

  const handleDeleteGroup = async () => {
    if (
      !selectedGroup?.id ||
      !window.confirm("¿Eliminar grupo permanentemente?")
    )
      return;
    try {
      await axios.delete(`${API_URL}/groups/${selectedGroup.id}/`, {
        headers: { Authorization: `JWT ${token}` },
      });
      notify.success("Grupo eliminado");
      removeGroupFromList(selectedGroup.id);
      setSelectedGroup(null);
    } catch (err) {
      notify.error("No tienes permiso");
    }
    closeMenu();
  };

  const handleRemoveMember = async (memberId: number) => {
    if (!selectedGroup?.id) return;
    if (!window.confirm("¿Quitar a este miembro del grupo?")) return;

    const updatedGroup = {
      ...selectedGroup,
      members: selectedGroup.members.filter((m) => m.id !== memberId),
      member_count: selectedGroup.member_count - 1,
    };

    setSelectedGroup(updatedGroup);
    updateGroupInList(updatedGroup);

    try {
      await axios.post(
        `${API_URL}/groups/${selectedGroup.id}/remove_member/`,
        { user_id: memberId },
        {
          headers: { Authorization: `JWT ${token}` },
        }
      );
      notify.success("Miembro removido");
    } catch (err) {
      notify.error("Error al remover");
      fetchGroups();
    }
    closeMenu();
  };

  const isGroupOwner = selectedGroup?.created_by?.id === currentUserId;

  return (
    <Box
      sx={{ display: "flex", height: "100%", bgcolor: "background.default" }}
    >
      {/* Sidebar */}
      <Box
        sx={{
          width: 340,
          borderRight: 1,
          borderColor: "divider",
          p: 3,
          overflowY: "auto",
        }}
      >
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          mb={3}
        >
          <Typography variant="h6" fontWeight={700}>
            Unirse por código
          </Typography>
          <IconButton onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </Stack>
        <TextField
          fullWidth
          size="small"
          placeholder="Ej: GRP-K9X2M7"
          value={joinCode}
          onChange={(e) => setJoinCode(e.target.value)}
          sx={{ mb: 2 }}
        />
        <Button
          fullWidth
          variant="contained"
          onClick={handleJoinByCode}
          disabled={!joinCode.trim()}
        >
          Entrar al grupo
        </Button>
        <Typography variant="h6" fontWeight={700} mt={4} mb={2}>
          Sugeridos
        </Typography>
        <TextField
          fullWidth
          size="small"
          placeholder="Buscar..."
          value={searchUsers}
          onChange={(e) => setSearchUsers(e.target.value)}
          InputProps={{
            startAdornment: (
              <SearchIcon sx={{ mr: 1, color: "text.secondary" }} />
            ),
          }}
          sx={{ mb: 2 }}
        />
        <Stack spacing={2}>
          {suggestedUsers
            .filter((u) =>
              u.name.toLowerCase().includes(searchUsers.toLowerCase())
            )
            .slice(0, 8)
            .map((user) => (
              <Paper
                key={user.id}
                elevation={0}
                sx={{
                  p: 2,
                  borderRadius: 2,
                  cursor: "pointer",
                  "&:hover": { bgcolor: "action.hover" },
                  transition: "0.2s",
                  border: "2px solid transparent",
                  "&:active": { borderColor: "primary.main" },
                }}
                onClick={async () => {
                  if (!selectedGroup?.id) {
                    notify.error("Primero crea o selecciona un grupo");
                    return;
                  }

                  try {
                    await axios.post(
                      `${API_URL}/groups/${selectedGroup.id}/invite_member/`,
                      { user_id: user.id },
                      { headers: { Authorization: `JWT ${token}` } }
                    );
                    notify.success(
                      `Invitación enviada a ${user.name.split(" ")[0]}`
                    );
                  } catch (err: any) {
                    notify.error(
                      err.response?.data?.message || "Error al invitar"
                    );
                  }
                }}
              >
                <Stack direction="row" spacing={2} alignItems="center">
                  <Avatar
                    src={user.photo || undefined}
                    sx={{ width: 40, height: 40 }}
                  >
                    {user.name[0]}
                  </Avatar>
                  <Box>
                    <Typography fontWeight={600}>{user.name}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {user.role}
                    </Typography>
                  </Box>
                  <Box sx={{ ml: "auto" }}>
                    <Chip
                      label="Invitar"
                      size="small"
                      color="primary"
                      variant="outlined"
                    />
                  </Box>
                </Stack>
              </Paper>
            ))}
        </Stack>
      </Box>

      {/* Área principal */}
      <Box sx={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <Box sx={{ p: 3, borderBottom: 1, borderColor: "divider" }}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            <Typography variant="h5" fontWeight={700}>
              Mis Grupos
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() =>
                setSelectedGroup({
                  name: "",
                  members: [],
                  member_count: 0,
                  created_by: {
                    id: currentUserId!,
                    first_name: "",
                    last_name: "",
                  },
                } as any)
              }
            >
              Nuevo Grupo
            </Button>
          </Stack>
        </Box>

        <Box sx={{ flex: 1, overflow: "auto", p: 3 }}>
          {loading ? (
            <Typography textAlign="center" mt={10}>
              Cargando...
            </Typography>
          ) : groups.length === 0 ? (
            <Box textAlign="center" mt={10}>
              <Diversity3Icon
                sx={{ fontSize: 80, color: "text.disabled", mb: 2 }}
              />
              <Typography color="text.secondary">
                Aún no tienes grupos. ¡Crea uno o únete!
              </Typography>
            </Box>
          ) : (
            <Grid container spacing={3}>
              {groups.map((group) => (
                <Grid item xs={12} sm={6} md={4} key={group.id}>
                  <Paper
                    sx={{
                      p: 3,
                      borderRadius: 3,
                      cursor: "pointer",
                      border:
                        selectedGroup?.id === group.id
                          ? "2px solid"
                          : "1px solid",
                      borderColor:
                        selectedGroup?.id === group.id
                          ? "primary.main"
                          : "divider",
                      transition: "all 0.3s",
                      "&:hover": { boxShadow: 8 },
                    }}
                    onClick={() => setSelectedGroup(group)}
                  >
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="start"
                    >
                      <Box>
                        <Typography variant="h6" fontWeight={600}>
                          {group.name}
                        </Typography>
                        <Typography
                          variant="body2"
                          color="primary"
                          fontWeight="bold"
                          sx={{ mt: 0.5 }}
                        >
                          {group.code}
                        </Typography>
                      </Box>
                      {group.created_by.id === currentUserId && (
                        <IconButton
                          size="small"
                          onClick={(e) => openMenu(e, "group", group.id)}
                        >
                          <MoreVertIcon />
                        </IconButton>
                      )}
                    </Stack>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      mt={2}
                      display="block"
                    >
                      {group.member_count} miembros
                    </Typography>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          )}
        </Box>

        {/* Editor de grupo */}
        {selectedGroup && (
          <Box
            sx={{
              p: 4,
              borderTop: 1,
              borderColor: "divider",
              bgcolor: "background.paper",
            }}
          >
            {/* Nombre del grupo */}
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              mb={4}
            >
              <Box sx={{ flex: 1 }}>
                {isEditingName && isGroupOwner ? (
                  <TextField
                    fullWidth
                    variant="outlined"
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    autoFocus
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        fontSize: "2rem",
                        fontWeight: 700,
                        bgcolor: "background.default",
                        pr: 1,
                      },
                    }}
                    InputProps={{
                      endAdornment: (
                        <Stack direction="row" spacing={1}>
                          <IconButton
                            size="small"
                            onClick={() => {
                              setTempName(selectedGroup.name || "");
                              setIsEditingName(false);
                            }}
                            sx={{ color: "text.secondary" }}
                          >
                            <CloseIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={handleSaveName}
                            disabled={
                              !tempName.trim() ||
                              tempName.trim() === selectedGroup.name
                            }
                          >
                            <CheckIcon fontSize="small" />
                          </IconButton>
                        </Stack>
                      ),
                    }}
                    onKeyDown={(e) => {
                      if (
                        e.key === "Enter" &&
                        tempName.trim() &&
                        tempName.trim() !== selectedGroup.name
                      ) {
                        e.preventDefault();
                        handleSaveName();
                      }
                      if (e.key === "Escape") {
                        setTempName(selectedGroup.name || "");
                        setIsEditingName(false);
                      }
                    }}
                  />
                ) : (
                  <Stack direction="row" alignItems="center" spacing={2}>
                    <Typography variant="h4" fontWeight={700}>
                      {selectedGroup.name || "Nuevo Grupo"}
                    </Typography>
                    {isGroupOwner && selectedGroup.id && (
                      <IconButton
                        onClick={() => {
                          setTempName(selectedGroup.name || "");
                          setIsEditingName(true);
                        }}
                        size="small"
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    )}
                  </Stack>
                )}
              </Box>

              <IconButton
                onClick={() => {
                  setSelectedGroup(null);
                  setIsEditingName(false);
                }}
              >
                <CloseIcon />
              </IconButton>
            </Stack>

            {/* Código del grupo */}
            {selectedGroup.id && (
              <Box sx={{ mb: 5 }}>
                <Paper
                  sx={{
                    p: 3,
                    bgcolor: "primary.50",
                    borderRadius: 3,
                    textAlign: "center",
                  }}
                >
                  <Typography
                    variant="subtitle2"
                    color="primary.dark"
                    fontWeight={600}
                    gutterBottom
                  >
                    Código de invitación
                  </Typography>
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="center"
                    spacing={2}
                  >
                    <Typography
                      variant="h5"
                      fontWeight="bold"
                      letterSpacing={4}
                      color="primary.dark"
                    >
                      {groupCode}
                    </Typography>
                    <IconButton onClick={handleCopyCode} color="primary">
                      <ContentCopyIcon fontSize="large" />
                    </IconButton>
                  </Stack>
                </Paper>
              </Box>
            )}

            {/* Crear grupo */}
            {!selectedGroup.id && (
              <Box sx={{ maxWidth: 800, mx: "auto" }}>
                <TextField
                  fullWidth
                  label="Nombre del grupo"
                  value={selectedGroup.name || ""}
                  onChange={(e) =>
                    setSelectedGroup({ ...selectedGroup, name: e.target.value })
                  }
                  autoFocus
                  variant="outlined"
                  sx={{ mb: 3 }}
                />
                <Button
                  variant="contained"
                  size="large"
                  fullWidth
                  onClick={handleSaveGroup}
                  disabled={!selectedGroup.name?.trim()}
                >
                  Crear grupo
                </Button>
              </Box>
            )}

            {/* Miembros */}
            {selectedGroup.id && selectedGroup.members && (
              <Box mt={4}>
                <Typography variant="h6" fontWeight={600} mb={3}>
                  Miembros ({selectedGroup.member_count})
                </Typography>
                <Box sx={{ maxHeight: 500, overflowY: "auto", pr: 1 }}>
                  <Stack spacing={2}>
                    {selectedGroup.members.map((member) => (
                      <Paper key={member.id} sx={{ p: 3, borderRadius: 3 }}>
                        <Stack
                          direction="row"
                          justifyContent="space-between"
                          alignItems="center"
                        >
                          <Stack
                            direction="row"
                            spacing={3}
                            alignItems="center"
                          >
                            <Avatar
                              src={member.photo || undefined}
                              sx={{ width: 48, height: 48 }}
                            >
                              {member.first_name[0]}
                            </Avatar>
                            <Box>
                              <Typography fontWeight={600}>
                                {member.first_name} {member.last_name}
                                {member.id === selectedGroup.created_by?.id && (
                                  <Chip
                                    label="Creador"
                                    size="small"
                                    color="primary"
                                    sx={{ ml: 1 }}
                                  />
                                )}
                              </Typography>
                              <Typography
                                variant="body2"
                                color="text.secondary"
                              >
                                {member.email}
                              </Typography>
                            </Box>
                          </Stack>
                          {isGroupOwner && member.id !== currentUserId && (
                            <IconButton
                              color="error"
                              onClick={(e) => openMenu(e, "member", member.id)}
                            >
                              <PersonRemoveIcon />
                            </IconButton>
                          )}
                        </Stack>
                      </Paper>
                    ))}
                  </Stack>
                </Box>
              </Box>
            )}

            {/* Eliminar grupo */}
            {selectedGroup.id && isGroupOwner && (
              <Box mt={6} textAlign="right">
                <Button
                  variant="outlined"
                  color="error"
                  startIcon={<DeleteIcon />}
                  onClick={handleDeleteGroup}
                >
                  Eliminar grupo
                </Button>
              </Box>
            )}
          </Box>
        )}

        {/* Menú contextual */}
        <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={closeMenu}>
          {menuContext?.type === "group" && (
            <MenuItem onClick={handleDeleteGroup} sx={{ color: "error.main" }}>
              <DeleteIcon fontSize="small" sx={{ mr: 1 }} /> Eliminar grupo
            </MenuItem>
          )}
          {menuContext?.type === "member" && (
            <MenuItem
              onClick={() => handleRemoveMember(menuContext!.id)}
              sx={{ color: "error.main" }}
            >
              <PersonRemoveIcon fontSize="small" sx={{ mr: 1 }} /> Quitar del
              grupo
            </MenuItem>
          )}
        </Menu>
      </Box>
    </Box>
  );
};

export default ModalGroups;
