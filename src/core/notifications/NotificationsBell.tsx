import {
  useCallback,
  useEffect,
  useReducer,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import {
  Alert,
  Badge,
  Box,
  Button,
  CircularProgress,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  Popover,
  Skeleton,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
  alpha,
} from "@mui/material";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import NotificationsOffOutlinedIcon from "@mui/icons-material/NotificationsOffOutlined";
import DoneOutlinedIcon from "@mui/icons-material/DoneOutlined";
import DoneAllOutlinedIcon from "@mui/icons-material/DoneAllOutlined";
import RefreshOutlinedIcon from "@mui/icons-material/RefreshOutlined";
import ChevronRightOutlinedIcon from "@mui/icons-material/ChevronRightOutlined";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  COSTA_RICA_LOCALE,
  formatDateCR,
  formatDateTimeCR,
} from "@/core/utils/dateTime";
import { useSelector } from "react-redux";
import Http from "../api/Http";
import { eventBus } from "../events/EventBus";
import { EVENTS, type RealtimeNotification } from "../types/EventsTypes";
import { ConnectionStatus } from "../websocket/ConnectionStatus";
import type { RootState } from "@/main/store/store";

type NotificationPage = {
  results: RealtimeNotification[];
  count: number;
  unread_count: number;
  page: number;
};

type NotificationState = {
  items: RealtimeNotification[];
  count: number;
  unread: number;
  page: number;
};

type NotificationAction =
  | { type: "reset" }
  | { type: "loaded"; payload: NotificationPage }
  | {
      type: "snapshot";
      notifications: RealtimeNotification[];
      unread: number;
    }
  | { type: "received"; payload: RealtimeNotification }
  | { type: "read"; id: string | number; unread: number }
  | { type: "read-all"; unread: number };

const initialState: NotificationState = {
  items: [],
  count: 0,
  unread: 0,
  page: 1,
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const sameId = (
  left: RealtimeNotification["id"],
  right: RealtimeNotification["id"],
) => left != null && right != null && String(left) === String(right);

const isNotification = (value: unknown): value is RealtimeNotification =>
  isRecord(value) &&
  ((typeof value.id === "string" && value.id.trim().length > 0) ||
    (typeof value.id === "number" && Number.isFinite(value.id)));

const replaceOrAppend = (
  current: RealtimeNotification[],
  incoming: RealtimeNotification[],
) => {
  const next = [...current];
  incoming.forEach((notification) => {
    const index = next.findIndex((item) => sameId(item.id, notification.id));
    if (index === -1) next.push(notification);
    else next[index] = notification;
  });
  return next;
};

function notificationReducer(
  state: NotificationState,
  action: NotificationAction,
): NotificationState {
  switch (action.type) {
    case "reset":
      return initialState;
    case "loaded":
      return {
        items:
          action.payload.page === 1
            ? action.payload.results
            : replaceOrAppend(state.items, action.payload.results),
        count: action.payload.count,
        unread: action.payload.unread_count,
        page: action.payload.page,
      };
    case "snapshot": {
      const snapshotIds = new Set(
        action.notifications
          .map((notification) => notification.id)
          .filter((id) => id != null)
          .map(String),
      );
      return {
        ...state,
        items: [
          ...action.notifications,
          ...state.items.filter(
            (item) => item.id == null || !snapshotIds.has(String(item.id)),
          ),
        ],
        count: Math.max(
          state.count,
          action.unread,
          action.notifications.length,
        ),
        unread: action.unread,
      };
    }
    case "received": {
      const existing = state.items.find((item) =>
        sameId(item.id, action.payload.id),
      );
      const nextUnread = action.payload.unread !== false;
      const unreadDelta = existing
        ? Number(nextUnread) - Number(existing.unread !== false)
        : Number(nextUnread);
      return {
        ...state,
        items: [
          existing ? { ...existing, ...action.payload } : action.payload,
          ...state.items.filter((item) => !sameId(item.id, action.payload.id)),
        ],
        count: state.count + (existing ? 0 : 1),
        unread: Math.max(0, state.unread + unreadDelta),
      };
    }
    case "read":
      return {
        ...state,
        unread: action.unread,
        items: state.items.map((item) =>
          sameId(item.id, action.id) ? { ...item, unread: false } : item,
        ),
      };
    case "read-all":
      return {
        ...state,
        unread: action.unread,
        items: state.items.map((item) => ({ ...item, unread: false })),
      };
    default:
      return state;
  }
}

const parsePage = (value: unknown): NotificationPage => {
  if (!isRecord(value) || !Array.isArray(value.results)) {
    throw new Error("Invalid notifications response");
  }
  const { count, unread_count: unreadCount, page } = value;
  if (
    typeof count !== "number" ||
    !Number.isInteger(count) ||
    count < 0 ||
    typeof unreadCount !== "number" ||
    !Number.isInteger(unreadCount) ||
    unreadCount < 0 ||
    typeof page !== "number" ||
    !Number.isInteger(page) ||
    page < 1
  ) {
    throw new Error("Invalid notifications pagination");
  }
  if (!value.results.every(isNotification)) {
    throw new Error("Invalid notification item");
  }
  return {
    results: value.results,
    count,
    unread_count: unreadCount,
    page,
  };
};

const parseUnreadCount = (value: unknown) => {
  if (!isRecord(value)) throw new Error("Invalid notification action response");
  const unreadCount = value.unread_count;
  if (
    typeof unreadCount !== "number" ||
    !Number.isInteger(unreadCount) ||
    unreadCount < 0
  ) {
    throw new Error("Invalid unread notification count");
  }
  return unreadCount;
};

const text = (value: unknown) => (typeof value === "string" ? value : "");

const safeInternalUrl = (value: unknown) => {
  const raw = text(value).trim();
  if (!raw.startsWith("/") || raw.startsWith("//") || /[\r\n]/.test(raw))
    return null;
  try {
    const url = new URL(raw, window.location.origin);
    return url.origin === window.location.origin
      ? `${url.pathname}${url.search}${url.hash}`
      : null;
  } catch {
    return null;
  }
};

const notificationDate = (value: unknown) => {
  const date = new Date(value as string | number);
  return Number.isNaN(date.getTime()) ? null : date;
};

const relativeTime = (value: unknown, locale: string) => {
  const date = notificationDate(value);
  if (!date) return "";
  const seconds = Math.round((date.getTime() - Date.now()) / 1000);
  const formatter = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  if (Math.abs(seconds) < 60) return formatter.format(seconds, "second");
  const minutes = Math.round(seconds / 60);
  if (Math.abs(minutes) < 60) return formatter.format(minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return formatter.format(hours, "hour");
  const days = Math.round(hours / 24);
  if (Math.abs(days) < 7) return formatter.format(days, "day");
  return formatDateCR(date, locale);
};

const fullTime = (value: unknown, locale: string) => {
  const date = notificationDate(value);
  return date ? formatDateTimeCR(date, locale) : undefined;
};

export function NotificationsBell() {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage?.startsWith("en")
    ? "en-US"
    : COSTA_RICA_LOCALE;
  const access = useSelector((state: RootState) => state.auth.access);
  const [{ items, unread, count, page }, dispatch] = useReducer(
    notificationReducer,
    initialState,
  );
  const [phase, setPhase] = useState<
    "idle" | "initial" | "refreshing" | "more"
  >("idle");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [busyIds, setBusyIds] = useState<Set<string>>(new Set());
  const [readingAll, setReadingAll] = useState(false);
  const requestRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const lastLoadedRef = useRef(0);

  const load = useCallback(
    async (nextPage = 1) => {
      if (!access) return;
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      const request = ++requestRef.current;
      setPhase(
        nextPage > 1
          ? "more"
          : lastLoadedRef.current
            ? "refreshing"
            : "initial",
      );
      setLoadError(null);
      try {
        const response = await Http.get<unknown>(
          `api/notifications/?page=${nextPage}`,
          {
            signal: controller.signal,
          },
        );
        if (request !== requestRef.current || controller.signal.aborted) return;
        dispatch({ type: "loaded", payload: parsePage(response.data) });
        lastLoadedRef.current = Date.now();
      } catch {
        if (controller.signal.aborted || request !== requestRef.current) return;
        setLoadError(t("notifications.loadError"));
      } finally {
        if (request === requestRef.current && !controller.signal.aborted)
          setPhase("idle");
      }
    },
    [access, t],
  );

  const scheduleSync = useCallback(() => {
    clearTimeout(syncTimerRef.current);
    syncTimerRef.current = setTimeout(() => void load(1), 80);
  }, [load]);

  useEffect(() => {
    if (!access) {
      abortRef.current?.abort();
      lastLoadedRef.current = 0;
      dispatch({ type: "reset" });
      return;
    }
    void load();
    return () => abortRef.current?.abort();
  }, [access, load]);

  useEffect(() => {
    const receive = (notification: RealtimeNotification) => {
      abortRef.current?.abort();
      setPhase("idle");
      dispatch({ type: "received", payload: notification });
      setAnnouncement(
        text(notification.verb) || t("notifications.newNotification"),
      );
      scheduleSync();
    };
    const offNotification = eventBus.on(EVENTS.NOTIFICATION_RECEIVED, receive);
    const offInvitation = eventBus.on(EVENTS.GROUP_INVITATION, receive);
    const offChanged = eventBus.on(EVENTS.NOTIFICATIONS_CHANGED, (change) => {
      if (
        change.reason === "snapshot" &&
        change.unreadCount != null &&
        change.notifications
      ) {
        dispatch({
          type: "snapshot",
          notifications: change.notifications,
          unread: change.unreadCount,
        });
      }
      if (change.reason === "read-all") {
        dispatch({ type: "read-all", unread: change.unreadCount ?? 0 });
        return;
      }
      if (
        change.reason === "read" &&
        change.notificationId != null &&
        change.unreadCount != null
      ) {
        dispatch({
          type: "read",
          id: change.notificationId,
          unread: change.unreadCount,
        });
        return;
      }
      scheduleSync();
    });
    const refreshOnFocus = () => {
      if (
        document.visibilityState === "visible" &&
        Date.now() - lastLoadedRef.current > 30_000
      )
        scheduleSync();
    };
    window.addEventListener("focus", refreshOnFocus);
    return () => {
      offNotification();
      offInvitation();
      offChanged();
      window.removeEventListener("focus", refreshOnFocus);
      clearTimeout(syncTimerRef.current);
    };
  }, [scheduleSync, t]);

  const open = Boolean(anchor);
  const handleOpen = (event: MouseEvent<HTMLElement>) => {
    setAnchor(event.currentTarget);
    setActionError(null);
    if (phase === "idle" && Date.now() - lastLoadedRef.current > 15_000)
      void load();
  };

  const markRead = useCallback(
    async (notification: RealtimeNotification) => {
      if (notification.id == null || notification.unread === false) return;
      const id = String(notification.id);
      if (busyIds.has(id)) return;
      setBusyIds((current) => new Set(current).add(id));
      setActionError(null);
      try {
        const response = await Http.post<{ unread_count: number }>(
          `api/notifications/${encodeURIComponent(id)}/read/`,
        );
        dispatch({
          type: "read",
          id: notification.id,
          unread: parseUnreadCount(response.data),
        });
        setAnnouncement(t("notifications.readSuccess"));
      } catch {
        setActionError(t("notifications.actionError"));
        scheduleSync();
      } finally {
        setBusyIds((current) => {
          const next = new Set(current);
          next.delete(id);
          return next;
        });
      }
    },
    [busyIds, scheduleSync, t],
  );

  const activateNotification = (notification: RealtimeNotification) => {
    if (notification.unread !== false) void markRead(notification);
    const url = safeInternalUrl(notification.data?.url);
    if (url) {
      setAnchor(null);
      navigate(url);
    }
  };

  const readAll = async () => {
    if (readingAll || unread === 0) return;
    setReadingAll(true);
    setActionError(null);
    try {
      const response = await Http.post<{ unread_count: number }>(
        "api/notifications/read-all/",
      );
      dispatch({
        type: "read-all",
        unread: parseUnreadCount(response.data),
      });
      setAnnouncement(t("notifications.readAllSuccess"));
    } catch {
      setActionError(t("notifications.actionError"));
      scheduleSync();
    } finally {
      setReadingAll(false);
    }
  };

  const visibleItems = onlyUnread
    ? items.filter((item) => item.unread !== false)
    : items;
  const initialLoading = phase === "initial" && items.length === 0;
  const hasMore = items.length < count;

  return (
    <>
      <Tooltip title={t("notifications.title")}>
        <IconButton
          aria-label={t("notifications.badgeLabel", { count: unread })}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? "notifications-popover" : undefined}
          onClick={handleOpen}
          size="small"
          sx={{ color: "text.secondary" }}
        >
          <Badge badgeContent={unread} color="error" max={99}>
            {unread ? <NotificationsActiveIcon /> : <NotificationsNoneIcon />}
          </Badge>
        </IconButton>
      </Tooltip>
      <Popover
        id="notifications-popover"
        open={open}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{
          paper: {
            role: "dialog",
            "aria-modal": false,
            "aria-labelledby": "notifications-title",
            sx: {
              mt: 1,
              width: { xs: "calc(100vw - 32px)", sm: 400 },
              maxWidth: 400,
              boxSizing: "border-box",
              borderRadius: 2.5,
              overflow: "hidden",
              border: (theme) =>
                `1px solid ${alpha(theme.palette.primary.main, 0.14)}`,
              boxShadow: "0 18px 50px rgba(15, 23, 42, 0.18)",
            },
          },
        }}
      >
        <Box aria-labelledby="notifications-title">
          <Box
            sx={(theme) => ({
              px: { xs: 1.5, sm: 2 },
              py: 1.5,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              gap: 1,
              bgcolor: alpha(theme.palette.primary.main, 0.055),
            })}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography
                id="notifications-title"
                variant="subtitle1"
                fontWeight={750}
              >
                {t("notifications.title")}
              </Typography>
              <Stack direction="row" spacing={1} alignItems="center">
                <Typography variant="caption" color="text.secondary">
                  {t("notifications.summary", { unread, count })}
                </Typography>
                <ConnectionStatus />
              </Stack>
            </Box>
            <Stack direction="row" spacing={0.25}>
              <Tooltip title={t("notifications.refresh")}>
                <span>
                  <IconButton
                    size="small"
                    aria-label={t("notifications.refresh")}
                    disabled={phase === "refreshing" || initialLoading}
                    onClick={() => void load()}
                  >
                    {phase === "refreshing" ? (
                      <CircularProgress size={18} />
                    ) : (
                      <RefreshOutlinedIcon fontSize="small" />
                    )}
                  </IconButton>
                </span>
              </Tooltip>
              <Tooltip title={t("notifications.markAllRead")}>
                <span>
                  <IconButton
                    size="small"
                    aria-label={t("notifications.markAllRead")}
                    disabled={unread === 0 || readingAll}
                    onClick={() => void readAll()}
                  >
                    {readingAll ? (
                      <CircularProgress size={18} />
                    ) : (
                      <DoneAllOutlinedIcon fontSize="small" />
                    )}
                  </IconButton>
                </span>
              </Tooltip>
            </Stack>
          </Box>
          <Divider />
          <Box sx={{ px: { xs: 1.5, sm: 2 }, py: 1 }}>
            <ToggleButtonGroup
              exclusive
              size="small"
              value={onlyUnread ? "unread" : "all"}
              onChange={(_event, value: "all" | "unread" | null) => {
                if (value) setOnlyUnread(value === "unread");
              }}
              aria-label={t("notifications.filters.label")}
              fullWidth
              sx={{
                "& .MuiToggleButton-root": {
                  py: 0.5,
                  textTransform: "none",
                  fontWeight: 650,
                },
              }}
            >
              <ToggleButton value="all">
                {t("notifications.filters.all", { count })}
              </ToggleButton>
              <ToggleButton value="unread">
                {t("notifications.filters.unread", { count: unread })}
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>
          {(loadError || actionError) && items.length > 0 && (
            <Alert
              severity="warning"
              action={
                loadError ? (
                  <Button
                    color="inherit"
                    size="small"
                    onClick={() => void load()}
                  >
                    {t("notifications.retry")}
                  </Button>
                ) : undefined
              }
              sx={{ mx: 1.5, mb: 1, py: 0, alignItems: "center" }}
            >
              {actionError || loadError}
            </Alert>
          )}
          <Divider />
          <Box
            sx={{
              maxHeight: { xs: "min(62dvh, 480px)", sm: 480 },
              overflowY: "auto",
              overscrollBehavior: "contain",
            }}
          >
            {initialLoading && (
              <Stack
                spacing={1.5}
                sx={{ p: 2 }}
                role="status"
                aria-live="polite"
                aria-label={t("notifications.loading")}
              >
                {[0, 1, 2].map((item) => (
                  <Box key={item}>
                    <Skeleton width="78%" />
                    <Skeleton width="46%" />
                  </Box>
                ))}
              </Stack>
            )}
            {!initialLoading && loadError && items.length === 0 && (
              <Stack alignItems="center" spacing={1.5} sx={{ py: 5, px: 3 }}>
                <NotificationsOffOutlinedIcon
                  sx={{ fontSize: 38, color: "text.disabled" }}
                />
                <Typography
                  variant="body2"
                  textAlign="center"
                  color="text.secondary"
                >
                  {t("notifications.loadError")}
                </Typography>
                <Button variant="outlined" onClick={() => void load()}>
                  {t("notifications.retry")}
                </Button>
              </Stack>
            )}
            {!initialLoading && !loadError && items.length === 0 && (
              <Stack alignItems="center" spacing={1} sx={{ py: 5, px: 3 }}>
                <NotificationsOffOutlinedIcon
                  sx={{ fontSize: 38, color: "text.disabled" }}
                />
                <Typography variant="body2" fontWeight={650}>
                  {t("notifications.empty.title")}
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  textAlign="center"
                >
                  {t("notifications.empty.description")}
                </Typography>
              </Stack>
            )}
            {!initialLoading &&
              items.length > 0 &&
              visibleItems.length === 0 && (
                <Stack alignItems="center" spacing={1} sx={{ py: 4, px: 3 }}>
                  <DoneAllOutlinedIcon
                    sx={{ color: "success.main", fontSize: 34 }}
                  />
                  <Typography variant="body2" fontWeight={650}>
                    {t("notifications.empty.unreadTitle")}
                  </Typography>
                  {hasMore && unread > 0 && (
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      textAlign="center"
                    >
                      {t("notifications.empty.unreadDescription")}
                    </Typography>
                  )}
                </Stack>
              )}
            {visibleItems.length > 0 && (
              <List
                disablePadding
                aria-label={t("notifications.listLabel")}
              >
                {visibleItems.map((notification, index) => {
                  const title =
                    text(notification.verb) || t("notifications.fallbackTitle");
                  const message = text(notification.data?.message);
                  const url = safeInternalUrl(notification.data?.url);
                  const isUnread = notification.unread !== false;
                  const actionable = isUnread || Boolean(url);
                  const id = String(notification.id ?? `notification-${index}`);
                  const isBusy = busyIds.has(id);
                  return (
                    <ListItem
                      key={id}
                      disablePadding
                      divider
                      secondaryAction={
                        isUnread ? (
                          <Tooltip
                            title={t("notifications.markRead", { title })}
                          >
                            <span>
                              <IconButton
                                edge="end"
                                size="small"
                                aria-label={t("notifications.markRead", {
                                  title,
                                })}
                                disabled={isBusy}
                                onClick={(event) => {
                                  event.stopPropagation();
                                  void markRead(notification);
                                }}
                              >
                                {isBusy ? (
                                  <CircularProgress size={17} />
                                ) : (
                                  <DoneOutlinedIcon fontSize="small" />
                                )}
                              </IconButton>
                            </span>
                          </Tooltip>
                        ) : undefined
                      }
                      sx={{
                        borderLeft: (theme) =>
                          isUnread
                            ? `4px solid ${theme.palette.primary.main}`
                            : "4px solid transparent",
                        bgcolor: (theme) =>
                          isUnread
                            ? alpha(theme.palette.primary.main, 0.075)
                            : "transparent",
                      }}
                    >
                      <ListItemButton
                        component="button"
                        disabled={!actionable}
                        onClick={() => activateNotification(notification)}
                        aria-label={t(
                          url
                            ? "notifications.open"
                            : isUnread
                              ? "notifications.markRead"
                              : "notifications.itemLabel",
                          {
                            title,
                            status: t(
                              isUnread
                                ? "notifications.unread"
                                : "notifications.read",
                            ),
                          },
                        )}
                        sx={{
                          alignItems: "flex-start",
                          px: 1.5,
                          py: 1.4,
                          pr: isUnread ? 6 : 1.5,
                          textAlign: "left",
                          "&.Mui-disabled": { opacity: 1 },
                          "&:focus-visible": {
                            outline: "3px solid",
                            outlineColor: "primary.main",
                            outlineOffset: -3,
                          },
                        }}
                      >
                        <Box sx={{ minWidth: 0, width: "100%" }}>
                          <Stack
                            direction="row"
                            spacing={1}
                            justifyContent="space-between"
                          >
                            <Typography
                              variant="body2"
                              fontWeight={isUnread ? 750 : 550}
                              sx={{ overflowWrap: "anywhere" }}
                            >
                              {title}
                            </Typography>
                            {url && (
                              <ChevronRightOutlinedIcon
                                aria-hidden="true"
                                sx={{
                                  fontSize: 18,
                                  flexShrink: 0,
                                  color: "text.disabled",
                                }}
                              />
                            )}
                          </Stack>
                          {message && (
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              sx={{
                                display: "block",
                                mt: 0.5,
                                overflowWrap: "anywhere",
                              }}
                            >
                              {message}
                            </Typography>
                          )}
                          <Stack
                            direction="row"
                            spacing={0.75}
                            alignItems="center"
                            sx={{ mt: 0.6 }}
                          >
                            {isUnread && (
                              <Box
                                aria-label={t("notifications.unread")}
                                sx={{
                                  width: 7,
                                  height: 7,
                                  borderRadius: "50%",
                                  bgcolor: "primary.main",
                                  flexShrink: 0,
                                }}
                              />
                            )}
                            <Typography
                              variant="caption"
                              color="text.disabled"
                              title={fullTime(notification.timestamp, locale)}
                            >
                              {relativeTime(notification.timestamp, locale)}
                            </Typography>
                          </Stack>
                        </Box>
                      </ListItemButton>
                    </ListItem>
                  );
                })}
              </List>
            )}
            {hasMore && !initialLoading && (
              <Button
                fullWidth
                disabled={phase !== "idle"}
                onClick={() => void load(page + 1)}
                sx={{ py: 1.25, borderRadius: 0 }}
              >
                {phase === "more" ? (
                  <CircularProgress size={18} />
                ) : (
                  t("notifications.loadMore", {
                    loaded: items.length,
                    count,
                  })
                )}
              </Button>
            )}
          </Box>
        </Box>
      </Popover>
      <Box
        role="status"
        aria-live="polite"
        sx={{
          position: "absolute",
          width: 1,
          height: 1,
          p: 0,
          m: -1,
          overflow: "hidden",
          clip: "rect(0, 0, 0, 0)",
          whiteSpace: "nowrap",
          border: 0,
        }}
      >
        {announcement}
      </Box>
    </>
  );
}
