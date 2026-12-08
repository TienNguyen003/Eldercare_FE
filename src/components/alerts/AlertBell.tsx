import { useCallback, useEffect, useState } from "react";
import type { MouseEvent } from "react";
import {
  Alert as MuiAlert,
  Badge,
  Box,
  Button,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  Snackbar,
  Tooltip,
  Typography,
  alpha,
} from "@mui/material";
import { NotificationsActive, OpenInNew, DoneAll } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { listAlerts, markAlertRead, unreadCount } from "../../api/alerts";
import { useAlertStream } from "../../hooks/useAlertStream";
import { useAppSelector } from "../../hooks/redux";
import { formatVnDateTime } from "../../utils/datetime";
import type { Alert } from "../../types/eldercare";
import { useI18n } from "../../i18n";
import { SeverityChip } from "../v1/ui";

export default function AlertBell() {
  const { t, language } = useI18n();
  const user = useAppSelector((s) => s.auth.user);
  const navigate = useNavigate();
  const [unread, setUnread] = useState(0);
  const [recent, setRecent] = useState<Alert[]>([]);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [toast, setToast] = useState<Alert | null>(null);

  const load = useCallback(async () => {
    try {
      const [count, page] = await Promise.all([
        unreadCount(),
        listAlerts({ page: 0, size: 5, sort: "createdAt,desc" }),
      ]);
      setUnread(count ?? 0);
      setRecent(page.content ?? []);
    } catch {
      // Không làm hỏng layout nếu API cảnh báo tạm lỗi.
    }
  }, []);

  useEffect(() => {
    if (user?.id) load();
  }, [user?.id, load]);

  const onIncoming = useCallback((alert: Alert) => {
    setRecent((prev) => [alert, ...prev.filter((a) => a.id !== alert.id)].slice(0, 6));
    if (alert.status === "UNREAD") setUnread((c) => c + 1);
    setToast(alert);
  }, []);

  const { connected } = useAlertStream(onIncoming, Boolean(user?.id));

  const handleOpen = (e: MouseEvent<HTMLElement>) => {
    setAnchorEl(e.currentTarget);
    load();
  };

  const handleClickAlert = async (alert: Alert) => {
    setAnchorEl(null);
    if (alert.status === "UNREAD") {
      try {
        const updated = await markAlertRead(alert.id);
        setRecent((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
        setUnread((c) => Math.max(0, c - 1));
      } catch {
        // ignore
      }
    }
    navigate("/alerts");
  };

  const handleMarkAllVisible = async () => {
    const unreadAlerts = recent.filter((a) => a.status === "UNREAD");
    await Promise.allSettled(unreadAlerts.map((a) => markAlertRead(a.id)));
    setRecent((prev) => prev.map((a) => (a.status === "UNREAD" ? { ...a, status: "READ" } : a)));
    setUnread((c) => Math.max(0, c - unreadAlerts.length));
  };

  const toastSeverity = toast?.severity === "HIGH" ? "error" : toast?.severity === "MEDIUM" ? "warning" : "info";

  return (
    <>
      <Tooltip title={connected ? t("alerts.tooltipConnected") : t("alerts.tooltip")}>
        <IconButton
          size="small"
          aria-label={t("alerts.openCenter")}
          onClick={handleOpen}
          sx={{
            width: 38,
            height: 38,
            bgcolor: "#F4F7F5",
            border: "1px solid #E4EAE5",
            borderRadius: "8px",
            "&:hover": { bgcolor: "#FBF1F1", borderColor: "#D65C5C" },
          }}
        >
          <Badge badgeContent={unread || 0} color="error" max={99}>
            <NotificationsActive sx={{ fontSize: 18, color: unread > 0 ? "#D65C5C" : "#68776F" }} />
          </Badge>
        </IconButton>
      </Tooltip>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        PaperProps={{ sx: { mt: 1, minWidth: 360, maxWidth: 420 } }}
      >
        <Box sx={{ px: 2.5, py: 2, borderBottom: "1px solid #E4EAE5", display: "flex", alignItems: "center", gap: 1 }}>
          <Box sx={{ flex: 1 }}>
            <Typography fontWeight={800} fontSize={14}>
              {t("nav.alertCenter")}
            </Typography>
            <Typography fontSize={11.5} color="text.secondary">
              {connected ? t("alerts.connected") : t("alerts.reconnecting")}
            </Typography>
          </Box>
          {unread > 0 && (
            <Button
              size="small"
              startIcon={<DoneAll sx={{ fontSize: 15 }} />}
              onClick={handleMarkAllVisible}
              sx={{ fontSize: 11.5, textTransform: "none" }}
            >
              {t("alerts.markAllRead")}
            </Button>
          )}
        </Box>

        {recent.length === 0 ? (
          <Box sx={{ px: 2.5, py: 4, textAlign: "center" }}>
            <Typography fontSize={13} color="text.secondary">
              {t("nav.noNewAlerts")}
            </Typography>
          </Box>
        ) : (
          recent.map((a) => (
            <MenuItem
              key={a.id}
              onClick={() => handleClickAlert(a)}
              sx={{
                alignItems: "flex-start",
                py: 1.3,
                px: 2,
                gap: 1.2,
                borderBottom: "1px solid #F4F7F5",
                bgcolor: a.status === "UNREAD" ? alpha("#D65C5C", 0.025) : "transparent",
              }}
            >
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  bgcolor: a.status === "UNREAD" ? "#D65C5C" : "#C9D6CE",
                  mt: 0.8,
                  flexShrink: 0,
                }}
              />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.8, mb: 0.3 }}>
                  <SeverityChip severity={a.severity} label={language === "en" ? undefined : a.severityLabel} />
                  <Typography fontSize={10.5} color="text.disabled" noWrap>
                    {formatVnDateTime(a.createdAt)}
                  </Typography>
                </Box>
                <Typography fontSize={13} fontWeight={a.status === "UNREAD" ? 700 : 600} noWrap>
                  {a.title}
                </Typography>
                <Typography fontSize={12} color="text.secondary" noWrap>
                  {a.message}
                </Typography>
                {a.elderlyName && (
                  <Typography fontSize={11} color="text.disabled" noWrap>
                    {a.elderlyName}
                  </Typography>
                )}
              </Box>
            </MenuItem>
          ))
        )}

        <Divider />
        <MenuItem
          onClick={() => {
            setAnchorEl(null);
            navigate("/alerts");
          }}
          sx={{ justifyContent: "center", py: 1.2, gap: 0.8 }}
        >
          <OpenInNew sx={{ fontSize: 15, color: "#557C68" }} />
          <Typography fontSize={13} color="primary.main" fontWeight={700}>
            {t("alerts.viewAll")}
          </Typography>
        </MenuItem>
      </Menu>

      <Snackbar
        open={Boolean(toast)}
        autoHideDuration={5000}
        onClose={() => setToast(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        sx={{ bottom: { xs: 16, sm: -150 }, right: { xs: 16, sm: 24 }, maxWidth: { xs: 'calc(100vw - 32px)', sm: 420 } }}
      >
        <MuiAlert
          severity={toastSeverity}
          variant="filled"
          onClose={() => setToast(null)}
          sx={{ borderRadius: "10px", boxShadow: "0 12px 32px rgba(15,23,42,0.25)", cursor: "pointer", width: '100%', alignItems: 'flex-start' }}
          onClick={() => {
            if (toast) handleClickAlert(toast);
          }}
        >
          <Typography fontWeight={700} fontSize={13}>
            {toast?.title}
          </Typography>
          <Typography fontSize={12} sx={{ whiteSpace: 'normal', wordBreak: 'break-word' }}>
            {toast?.message}
          </Typography>
        </MuiAlert>
      </Snackbar>
    </>
  );
}
