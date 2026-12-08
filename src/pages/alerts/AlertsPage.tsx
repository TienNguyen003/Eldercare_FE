import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  IconButton,
  MenuItem,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  DoneAll,
  Favorite,
  Info,
  LocalPharmacy,
  MarkEmailRead,
  MonitorHeart,
  Refresh,
  WarningAmber,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { useI18n } from "../../i18n";
import PageHeader from "../../components/common/PageHeader";
import DataTable from "../../components/common/DataTable";
import StatusChip from "../../components/common/StatusChip";
import ErrorState from "../../components/common/ErrorState";
import { SeverityChip, StatCard } from "../../components/v1/ui";
import { listAlerts, markAlertRead, resolveAlert, unreadCount } from "../../api/alerts";
import { errorMessage } from "../../api/client";
import { useGetElderliesQuery } from "../../store/api/apiSlice";
import { formatVnDateTime } from "../../utils/datetime";
import type { Alert, AlertStatus, AlertType, PagedData, Severity } from "../../types/eldercare";

function typeIcon(type: string) {
  switch (type) {
    case "VITAL_SIGN":
      return <MonitorHeart sx={{ fontSize: 15 }} />;
    case "MEDICATION":
      return <LocalPharmacy sx={{ fontSize: 15 }} />;
    case "INCIDENT":
      return <WarningAmber sx={{ fontSize: 15 }} />;
    case "HEALTH":
      return <Favorite sx={{ fontSize: 15 }} />;
    default:
      return <Info sx={{ fontSize: 15 }} />;
  }
}

export default function AlertsPage() {
  const { t, language } = useI18n();
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [severity, setSeverity] = useState<Severity | "">("");
  const [status, setStatus] = useState<AlertStatus | "">("");
  const [type, setType] = useState<AlertType | "">("");
  const [elderlyId, setElderlyId] = useState<number | "">("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const [data, setData] = useState<PagedData<Alert> | null>(null);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  const { data: elderlyData } = useGetElderliesQuery({ page: 0, size: 50 });
  const elderlies = elderlyData?.data?.content ?? [];

  const TYPE_LABELS: Record<string, string> = {
    VITAL_SIGN: t("pages.alerts.type.vital"),
    MEDICATION: t("pages.alerts.type.medication"),
    INCIDENT: t("pages.alerts.type.incident"),
    HEALTH: t("pages.alerts.type.health"),
    SYSTEM: t("pages.alerts.type.system"),
  };

  const COLUMNS = [
    { key: "severity", label: t("pages.alerts.col.severity"), width: 120 },
    { key: "content", label: t("pages.alerts.col.content") },
    { key: "type", label: t("pages.alerts.col.type"), width: 140 },
    { key: "elderly", label: t("pages.alerts.col.elderly"), width: 160 },
    { key: "createdAt", label: t("common.time"), width: 150 },
    { key: "status", label: t("common.status"), width: 130 },
    { key: "actions", label: t("common.actions"), width: 120, align: "center" as const },
  ];

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [pageData, unread] = await Promise.all([
        listAlerts({
          page,
          size: 10,
          sort: "createdAt,desc",
          severity: severity || undefined,
          status: status || undefined,
          type: type || undefined,
          elderlyId: elderlyId || undefined,
          from: from ? `${from}T00:00:00` : undefined,
          to: to ? `${to}T23:59:59` : undefined,
        }),
        unreadCount(),
      ]);
      setData(pageData);
      setCount(unread ?? 0);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, severity, status, type, elderlyId, from, to]);

  useEffect(() => {
    load();
  }, [load]);

  const resetFilters = () => {
    setSeverity("");
    setStatus("");
    setType("");
    setElderlyId("");
    setFrom("");
    setTo("");
    setPage(0);
  };

  const onMarkRead = async (alert: Alert) => {
    setBusyId(alert.id);
    try {
      const updated = await markAlertRead(alert.id);
      setData((prev) =>
        prev ? { ...prev, content: prev.content.map((a) => (a.id === updated.id ? updated : a)) } : prev,
      );
      setCount((c) => Math.max(0, c - 1));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const onResolve = async (alert: Alert) => {
    setBusyId(alert.id);
    try {
      const updated = await resolveAlert(alert.id);
      setData((prev) =>
        prev ? { ...prev, content: prev.content.map((a) => (a.id === updated.id ? updated : a)) } : prev,
      );
      if (alert.status === "UNREAD") setCount((c) => Math.max(0, c - 1));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const goToSource = (alert: Alert) => {
    if (alert.sourceType === "VITAL_SIGN" || alert.type === "VITAL_SIGN") {
      navigate(`/vital-signs/monitor${alert.elderlyId ? `?elderlyId=${alert.elderlyId}` : ""}`);
    } else if (alert.type === "MEDICATION") {
      navigate("/medication-schedules");
    } else if (alert.type === "INCIDENT") {
      navigate("/incidents");
    } else if (alert.elderlyId) {
      navigate(`/elderly/${alert.elderlyId}`);
    }
  };

  const rows = data?.content ?? [];
  const highCount = useMemo(() => rows.filter((a) => a.severity === "HIGH" && a.status === "UNREAD").length, [rows]);

  const renderCell = (row: Alert, key: string) => {
    switch (key) {
      case "severity":
        return <SeverityChip severity={row.severity} label={language === "en" ? undefined : row.severityLabel} />;
      case "content":
        return (
          <Box sx={{ cursor: "pointer", maxWidth: 420 }} onClick={() => goToSource(row)}>
            <Typography fontWeight={row.status === "UNREAD" ? 800 : 600} fontSize={13.5} noWrap>
              {row.title}
            </Typography>
            <Typography fontSize={12.5} color="text.secondary" noWrap>
              {row.message}
            </Typography>
          </Box>
        );
      case "type":
        return (
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.7 }}>
            {typeIcon(row.type)}
            <Typography fontSize={12.5}>{TYPE_LABELS[row.type] ?? row.type}</Typography>
          </Box>
        );
      case "elderly":
        return <Typography fontSize={13}>{row.elderlyName || (row.elderlyId ? `#${row.elderlyId}` : "—")}</Typography>;
      case "createdAt":
        return <Typography fontSize={12.5}>{formatVnDateTime(row.createdAt)}</Typography>;
      case "status":
        return <StatusChip status={row.status} />;
      case "actions":
        return (
          <Box sx={{ display: "flex", justifyContent: "center", gap: 0.5 }}>
            {row.status === "UNREAD" && (
              <Tooltip title={t("pages.alerts.markRead")}>
                <span>
                  <IconButton
                    size="small"
                    disabled={busyId === row.id}
                    onClick={() => onMarkRead(row)}
                    sx={{ bgcolor: "#EEF4F8", color: "#5485B8", "&:hover": { bgcolor: "#DBEAFE" } }}
                  >
                    <MarkEmailRead fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
            )}
            {row.status !== "RESOLVED" && (
              <Tooltip title={t("pages.alerts.markResolved")}>
                <span>
                  <IconButton
                    size="small"
                    disabled={busyId === row.id}
                    onClick={() => onResolve(row)}
                    sx={{ bgcolor: "#EEF7F2", color: "#378568", "&:hover": { bgcolor: "#D1FAE5" } }}
                  >
                    <DoneAll fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
            )}
          </Box>
        );
      default:
        return "—";
    }
  };

  return (
    <PageHeader title={t("nav.alertCenter")} subtitle={t("pages.alerts.subtitle")} badge="REALTIME">
      <Grid container spacing={2.5} mb={3}>
        <Grid item xs={6} md={3}>
          <StatCard
            label={t("pages.alerts.unread")}
            value={count}
            icon={<WarningAmber />}
            color="#D65C5C"
            bg="#FBF1F1"
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <StatCard
            label={t("pages.alerts.highUnread")}
            value={highCount}
            icon={<Favorite />}
            color="#C4852A"
            bg="#FBF7EE"
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <StatCard
            label={t("pages.alerts.total")}
            value={data?.totalElements ?? 0}
            icon={<Info />}
            color="#557C68"
            bg="#EDF3EF"
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <StatCard
            label={t("pages.alerts.page")}
            value={`${(data?.number ?? 0) + 1}/${Math.max(1, data?.totalPages ?? 1)}`}
            icon={<Refresh />}
            color="#5485B8"
            bg="#EEF4F8"
          />
        </Grid>
      </Grid>

      <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5", mb: 2.5 }}>
        <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
          <Grid container spacing={1.5} alignItems="center">
            <Grid item xs={6} sm={3} md={2}>
              <TextField
                select
                fullWidth
                label={t("pages.alerts.col.severity")}
                value={severity}
                onChange={(e) => {
                  setSeverity(e.target.value as Severity | "");
                  setPage(0);
                }}
              >
                <MenuItem value="">{t("common.all")}</MenuItem>
                <MenuItem value="HIGH">{t("status.HIGH")}</MenuItem>
                <MenuItem value="MEDIUM">{t("status.MEDIUM")}</MenuItem>
                <MenuItem value="LOW">{t("status.LOW")}</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={6} sm={3} md={2}>
              <TextField
                select
                fullWidth
                label={t("common.status")}
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value as AlertStatus | "");
                  setPage(0);
                }}
              >
                <MenuItem value="">{t("common.all")}</MenuItem>
                <MenuItem value="UNREAD">{t("status.UNREAD")}</MenuItem>
                <MenuItem value="READ">{t("status.READ")}</MenuItem>
                <MenuItem value="RESOLVED">{t("status.RESOLVED")}</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={6} sm={3} md={2}>
              <TextField
                select
                fullWidth
                label={t("pages.alerts.col.type")}
                value={type}
                onChange={(e) => {
                  setType(e.target.value as AlertType | "");
                  setPage(0);
                }}
              >
                <MenuItem value="">{t("common.all")}</MenuItem>
                {Object.entries(TYPE_LABELS).map(([k, v]) => (
                  <MenuItem key={k} value={k}>
                    {v}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6} sm={3} md={2}>
              <TextField
                select
                fullWidth
                label={t("pages.alerts.col.elderly")}
                value={elderlyId}
                onChange={(e) => {
                  setElderlyId(e.target.value ? Number(e.target.value) : "");
                  setPage(0);
                }}
              >
                <MenuItem value="">{t("common.all")}</MenuItem>
                {elderlies.map((e) => (
                  <MenuItem key={e.id} value={e.id}>
                    {e.fullName}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6} sm={3} md={2}>
              <TextField
                fullWidth
                label={t("pages.alerts.fromDate")}
                type="date"
                InputLabelProps={{ shrink: true }}
                value={from}
                onChange={(e) => {
                  setFrom(e.target.value);
                  setPage(0);
                }}
              />
            </Grid>
            <Grid item xs={6} sm={3} md={2}>
              <TextField
                fullWidth
                label={t("pages.alerts.toDate")}
                type="date"
                InputLabelProps={{ shrink: true }}
                value={to}
                onChange={(e) => {
                  setTo(e.target.value);
                  setPage(0);
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
                <Button onClick={resetFilters} sx={{ borderRadius: "8px", color: "#68776F" }}>
                  {t("pages.alerts.clearFilters")}
                </Button>
                <Button variant="outlined" onClick={load} startIcon={<Refresh />} sx={{ borderRadius: "8px" }}>
                  {t("common.refresh")}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {error ? (
        <ErrorState title={t("common.error")} description={error} onRetry={load} minHeight={260} />
      ) : (
        <DataTable
          columns={COLUMNS}
          rows={rows}
          total={data?.totalElements ?? 0}
          page={page}
          onPageChange={setPage}
          isLoading={loading}
          renderCell={renderCell}
        />
      )}
    </PageHeader>
  );
}
