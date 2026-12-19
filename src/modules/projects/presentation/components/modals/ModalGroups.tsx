import { appFormStyles } from "@/core/ui/components/appFormStyles";
import ProtectedAvatar from "@/core/ui/components/ProtectedAvatar";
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
import groupsService from "@/modules/projects/composition/groupsService";
import { GroupModel } from "@/modules/projects/domain/models/GroupModel";
import { GroupSuggestedUserModel } from "@/modules/projects/domain/models/GroupSuggestedUserModel";
import { eventBus } from "@/core/events/EventBus";
import { EVENTS } from "@/core/types/EventsTypes";

interface Props {
  onClose: () => void;
}

const ModalGroups = ({ onClose }: Props) => {
  const token = useSelector((state: RootState) => state.auth.access);
  const currentUserId = useSelector((state: RootState) => state.auth.user?.id);
  const [groups, setGroups] = useState<GroupModel[]>([]);
  const [suggestedUsers, setSuggestedUsers] = useState<
    GroupSuggestedUserModel[]
  >([]);
  const [selectedGroup, setSelectedGroup] = useState<GroupModel | null>(null);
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
  const groupsRef = useRef<GroupModel[]>([]);
  const selectedGroupRef = useRef<GroupModel | null>(null);

  useEffect(() => {
    groupsRef.current = groups;
  }, [groups]);
  useEffect(() => {
    selectedGroupRef.current = selectedGroup;
  }, [selectedGroup]);

  const openMenu = (
    event: React.MouseEvent<HTMLElement>,
    type: "group" | "member",
    id: number,
  ) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
    setMenuContext({ type, id });
  };

  const closeMenu = () => {
    setAnchorEl(null);
    setMenuContext(null);
  };

  const updateGroupInList = useCallback((updatedGroup: GroupModel) => {
    setGroups((prev) =>
      prev.map((g) => (g.id === updatedGroup.id ? updatedGroup : g)),
    );
  }, []);

  const removeGroupFromList = useCallback((groupId: number) => {
    setGroups((prev) => prev.filter((g) => g.id !== groupId));
  }, []);

  const getGroups = async () => {
    if (!token) return;
    try {
      setLoading(true);
      const res = await groupsService.getGroups();
      setGroups(res.results);
      return res.results;
    } catch (err) {
      notify.error("Error al cargar grupos");
      return groupsRef.current;
    } finally {
      setLoading(false);
    }
  };

  const getSuggestedUsers = async () => {
    if (!token) return;
    try {
      const res = await groupsService.getGroupsSuggestedUsers();
      setSuggestedUsers(res);
    } catch (err) {
      notify.error("No hay sugerencias");
    }
  };

  useEffect(() => {
    getGroups();
    getSuggestedUsers();
  }, []);

  useEffect(() => {
    const handleGroupsUpdated = async () => {
      const updatedGroups = await getGroups();

      if (!updatedGroups) return;

      const currentSelected = selectedGroupRef.current;

      if (currentSelected?.id) {
        const fresh = updatedGroups.find((g) => g.id === currentSelected.id);

        if (fresh) {
          setSelectedGroup(fresh);

          setGroupCode(fresh.code);
        } else {
          setSelectedGroup(null);

          setGroupCode("");
        }
      }
    };

    eventBus.on(EVENTS.GROUPS_UPDATED, handleGroupsUpdated);

    return () => {
      eventBus.off(EVENTS.GROUPS_UPDATED, handleGroupsUpdated);
    };
  }, []);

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
        return;
      } else {
        const res = await groupsService.postGroup(selectedGroup);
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
      await groupsService.putGroup(selectedGroup.id!, newName);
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
      const code = joinCode.trim().toUpperCase();
      const res = await groupsService.postGroupJoinByCode(code);
      notify.success(res.message || "¡Te uniste al grupo!");
      setJoinCode("");
      if (res.group) {
        const joinedGroup: GroupModel = res.group;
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

  const handleInvitedUser = async (user: GroupSuggestedUserModel) => {
    if (!selectedGroup?.id) {
      notify.error("Primero crea o selecciona un grupo");
      return;
    }

    try {
      await groupsService.inviteGroupMember(selectedGroup.id!, user.id!);
      notify.success(`Invitación enviada a ${user.name.split(" ")[0]}`);
    } catch (err: any) {
      notify.error(err.response?.data?.message || "Error al invitar");
    }
  };

  const handleDeleteGroup = async () => {
    if (
      !selectedGroup?.id ||
      !window.confirm("¿Eliminar grupo permanentemente?")
    )
      return;
    try {
      await groupsService.deleteGroup(selectedGroup.id!);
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
      await groupsService.deleteGroupMember(selectedGroup.id!, memberId!);
      notify.success("Miembro removido");
    } catch (err) {
      notify.error("Error al remover");
      getGroups();
    }
    closeMenu();
  };

  const isGroupOwner = selectedGroup?.created_by?.id === currentUserId;

  return (
    <Box
      sx={(theme) => ({
        ...appFormStyles(theme),
        display: "flex",
        height: "100%",
        bgcolor: "background.default",
      })}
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
          <Typography variant="h6" fontWeight={600} color="primary">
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

        <Typography variant="h6" fontWeight={700} mt={4} mb={2} color="primary">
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
              u.name.toLowerCase().includes(searchUsers.toLowerCase()),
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
                  handleInvitedUser(user);
                }}
              >
                <Stack direction="row" spacing={2} alignItems="center">
                  <ProtectedAvatar
                    source={user.photo}
                    sx={{ width: 40, height: 40 }}
                  >
                    {user.name[0]}
                  </ProtectedAvatar>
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
            <Typography variant="h6" fontWeight={600} color="primary">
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
                            <ProtectedAvatar
                              source={member.photo}
                              sx={{ width: 48, height: 48 }}
                            >
                              {/* {member.first_name[0]} */}
                            </ProtectedAvatar>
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
