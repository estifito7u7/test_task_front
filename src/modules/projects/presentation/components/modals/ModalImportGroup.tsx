import { appFormStyles } from "@/core/ui/components/appFormStyles";
import React from "react";
import {
  Dialog,
  DialogContent,
  Typography,
  List,
  ListItem,
  ListItemButton,
  ListItemAvatar,
  Avatar,
  ListItemText,
  Divider,
  Box,
  IconButton,
  CircularProgress,
  Button,
  Stack,
  alpha,
} from "@mui/material";
import GroupIcon from "@mui/icons-material/Group";
import GroupAddIcon from "@mui/icons-material/GroupAdd";
import CloseIcon from "@mui/icons-material/Close";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { GroupModel } from "@/modules/projects/domain/models/GroupModel";

interface ModalImportGroupProps {
  open: boolean;
  onClose: () => void;
  myGroups: GroupModel[];
  onImportGroup: (group: GroupModel) => void;
  isImporting?: boolean;
}

export default function ModalImportGroup({
  open,
  onClose,
  myGroups,
  onImportGroup,
  isImporting = false,
}: ModalImportGroupProps) {
  const memberCountText = (count: number) =>
    `${count} miembro${count !== 1 ? "s" : ""}`;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby="import-group-dialog-title"
      PaperProps={{
        elevation: 0,
        sx: (theme) => ({
          ...appFormStyles(theme),
          borderRadius: 3,
          overflow: "hidden",
          bgcolor: "background.paper",
          boxShadow: theme.shadows[24],
          [theme.breakpoints.down("sm")]: {
            margin: 2,
            borderRadius: 2,
          },
        }),
      }}
    >
      {/* Header */}
      <Box
        sx={(theme) => ({
          px: 3,
          py: 2.25,
          borderBottom: `1px solid ${theme.palette.divider}`,
          bgcolor: alpha(theme.palette.primary.main, 0.05),
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
        })}
      >
        <Stack
          direction="row"
          spacing={1.5}
          alignItems="center"
          sx={{ minWidth: 0 }}
        >
          <Box
            sx={(theme) => ({
              width: 42,
              height: 42,
              flexShrink: 0,
              borderRadius: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "secondary.main",
              bgcolor: alpha(theme.palette.primary.main, 0.16),
              border: `1px solid ${alpha(theme.palette.primary.main, 0.28)}`,
            })}
          >
            <GroupAddIcon sx={{ fontSize: 24 }} />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              id="import-group-dialog-title"
              variant="h6"
              component="div"
              fontWeight={700}
              color="text.primary"
              sx={{ lineHeight: 1.3 }}
            >
              Importar miembros de grupo
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Selecciona un grupo para agregar sus miembros a este espacio
            </Typography>
          </Box>
        </Stack>

        <IconButton
          aria-label="cerrar"
          onClick={onClose}
          size="small"
          disabled={isImporting}
          sx={{ color: "text.secondary", flexShrink: 0 }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      {/* Contenido */}
      <DialogContent sx={{ p: 0, position: "relative" }}>
        {myGroups.length === 0 ? (
          <Box sx={{ py: 7, px: 4, textAlign: "center" }}>
            <Box
              sx={(theme) => ({
                width: 96,
                height: 96,
                mx: "auto",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.22)} 0%, ${alpha(theme.palette.primary.main, 0.05)} 100%)`,
                border: `1px solid ${alpha(theme.palette.primary.main, 0.25)}`,
                boxShadow: `0 8px 24px ${alpha(theme.palette.primary.main, 0.12)}`,
              })}
            >
              <GroupIcon
                sx={{ fontSize: 44, color: "secondary.main", opacity: 0.85 }}
              />
            </Box>

            <Typography
              variant="h6"
              fontWeight={700}
              color="text.primary"
              sx={{ mt: 3 }}
            >
              No tienes grupos aún
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 1, maxWidth: 380, mx: "auto", lineHeight: 1.7 }}
            >
              Crea un grupo primero para poder importar sus miembros a este
              espacio.
            </Typography>

            <Box
              sx={(theme) => ({
                mt: 3,
                mx: "auto",
                maxWidth: 380,
                px: 2,
                py: 1.25,
                borderRadius: 2,
                display: "inline-flex",
                alignItems: "center",
                gap: 1,
                bgcolor: alpha(theme.palette.primary.main, 0.06),
                border: `1px dashed ${alpha(theme.palette.primary.main, 0.35)}`,
              })}
            >
              <GroupAddIcon sx={{ fontSize: 18, color: "secondary.main" }} />
              <Typography variant="caption" color="text.secondary">
                Los grupos se gestionan desde la sección de grupos del proyecto
              </Typography>
            </Box>
          </Box>
        ) : (
          <>
            {isImporting && (
              <Box
                sx={{
                  position: "absolute",
                  inset: 0,
                  bgcolor: "rgba(255,255,255,0.6)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  zIndex: 10,
                  backdropFilter: "blur(2px)",
                }}
              >
                <CircularProgress />
              </Box>
            )}

            <List disablePadding>
              {myGroups.map((group, index) => {
                const count = group.member_count ?? group.members?.length ?? 0;

                return (
                  <React.Fragment key={group.id}>
                    <ListItem disablePadding>
                      <ListItemButton
                        onClick={() => onImportGroup(group)}
                        disabled={isImporting}
                        sx={(theme) => ({
                          px: 3,
                          py: 1.75,
                          transition:
                            "background-color 0.2s, padding-left 0.2s",
                          "&:hover": {
                            bgcolor: alpha(theme.palette.primary.main, 0.08),
                            "& .import-chevron": {
                              transform: "translateX(3px)",
                              opacity: 1,
                            },
                          },
                          "&.Mui-selected": {
                            bgcolor: alpha(theme.palette.primary.main, 0.12),
                          },
                        })}
                      >
                        <ListItemAvatar>
                          <Avatar
                            sx={(theme) => ({
                              bgcolor: alpha(theme.palette.primary.main, 0.16),
                              color: "secondary.main",
                              border: `1px solid ${alpha(theme.palette.primary.main, 0.28)}`,
                            })}
                          >
                            <GroupIcon />
                          </Avatar>
                        </ListItemAvatar>

                        <ListItemText
                          primary={
                            <Typography
                              variant="subtitle1"
                              fontWeight={600}
                              color="text.primary"
                              noWrap
                            >
                              {group.name}
                            </Typography>
                          }
                          secondary={
                            <Typography variant="body2" color="text.secondary">
                              {memberCountText(count)} • Código:{" "}
                              <Box
                                component="span"
                                sx={{
                                  fontFamily: "monospace",
                                  fontWeight: 600,
                                  color: "text.primary",
                                }}
                              >
                                {group.code}
                              </Box>
                            </Typography>
                          }
                        />

                        <ChevronRightIcon
                          className="import-chevron"
                          sx={{
                            color: "text.disabled",
                            opacity: 0.6,
                            transition: "all 0.2s",
                            ml: 1,
                          }}
                        />
                      </ListItemButton>
                    </ListItem>
                    {index < myGroups.length - 1 && <Divider component="li" />}
                  </React.Fragment>
                );
              })}
            </List>
          </>
        )}
      </DialogContent>

      {/* Footer */}
      <Box
        sx={(theme) => ({
          px: 3,
          py: 1.75,
          borderTop: `1px solid ${theme.palette.divider}`,
          display: "flex",
          justifyContent: "flex-end",
          bgcolor: alpha(theme.palette.primary.main, 0.02),
        })}
      >
        <Button
          onClick={onClose}
          variant="outlined"
          color="inherit"
          disabled={isImporting}
        >
          Cerrar
        </Button>
      </Box>
    </Dialog>
  );
}
