import React from 'react';
import {
  Dialog,
  DialogTitle,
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
  alpha,
} from '@mui/material';
import GroupIcon from '@mui/icons-material/Group';
import CloseIcon from '@mui/icons-material/Close';
import { GroupModel } from '@/modules/projects/domain/models/GroupModel';

interface ModalImportGroupProps {
  open: boolean;
  onClose: () => void;
  myGroups: GroupModel[]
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
    `${count} miembro${count !== 1 ? 's' : ''}`;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby="import-group-dialog-title"
      PaperProps={{
        elevation: 4,
        sx: (theme) => ({
          borderRadius: 3,
          overflow: 'hidden',
          bgcolor: 'background.paper',
          boxShadow: theme.shadows[24],
          [theme.breakpoints.down('sm')]: {
            margin: 2,
            borderRadius: 2,
          },
        }),
      }}
    >
      {/* Header */}
      <DialogTitle
        id="import-group-dialog-title"
        sx={(theme) => ({
          px: 3,
          py: 2.5,
          borderBottom: `1px solid ${theme.palette.divider}`,
          bgcolor: alpha(theme.palette.primary.main, 0.04),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        })}
      >
        <Typography
          variant="h6"
          component="div"
          fontWeight={600}
          color="primary.main"
        >
          Importar miembros de grupo
        </Typography>

        <IconButton
          aria-label="cerrar"
          onClick={onClose}
          size="small"
          disabled={isImporting}
          sx={{ color: 'text.secondary' }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      {/* Contenido */}
      <DialogContent sx={{ p: 0 }}>
        {myGroups.length === 0 ? (
          <Box
            sx={{
              py: 10,
              px: 4,
              textAlign: 'center',
              color: 'text.secondary',
            }}
          >
            <GroupIcon sx={{ fontSize: 80, opacity: 0.3, mb: 3 }} />
            <Typography variant="h6" gutterBottom color="text.primary">
              No tienes grupos aún
            </Typography>
            <Typography variant="body2" sx={{ maxWidth: 360, mx: 'auto' }}>
              Crea un grupo primero para poder importar sus miembros a este espacio.
            </Typography>
          </Box>
        ) : (
          <>
            {isImporting && (
              <Box
                sx={{
                  position: 'absolute',
                  inset: 0,
                  bgcolor: 'rgba(255,255,255,0.6)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 10,
                  backdropFilter: 'blur(2px)',
                }}
              >
                <CircularProgress />
              </Box>
            )}

            <List disablePadding>
              {myGroups.map((group) => {
                const count = group.member_count ?? group.members?.length ?? 0;

                return (
                  <React.Fragment key={group.id}>
                    <ListItem disablePadding>
                      <ListItemButton
                        onClick={() => onImportGroup(group)}
                        disabled={isImporting}
                        sx={(theme) => ({
                          px: 3,
                          py: 2,
                          transition: 'all 0.2s',
                          '&:hover': {
                            bgcolor: alpha(theme.palette.primary.main, 0.08),
                          },
                          '&.Mui-selected': {
                            bgcolor: alpha(theme.palette.primary.main, 0.12),
                          },
                        })}
                      >
                        <ListItemAvatar>
                          <Avatar
                            sx={{
                              bgcolor: 'primary.light',
                              color: 'primary.contrastText',
                            }}
                          >
                            <GroupIcon />
                          </Avatar>
                        </ListItemAvatar>

                        <ListItemText
                          primary={
                            <Typography
                              variant="subtitle1"
                              fontWeight={500}
                              noWrap
                            >
                              {group.name}
                            </Typography>
                          }
                          secondary={
                            <Typography variant="body2" color="text.secondary">
                              {memberCountText(count)} • Código:{' '}
                              <Box
                                component="span"
                                sx={{
                                  fontFamily: 'monospace',
                                  fontWeight: 500,
                                  color: 'text.primary',
                                }}
                              >
                                {group.code}
                              </Box>
                            </Typography>
                          }
                        />
                      </ListItemButton>
                    </ListItem>
                    <Divider component="li" />
                  </React.Fragment>
                );
              })}
            </List>
          </>
        )}
      </DialogContent>

    
     
    </Dialog>
  );
}