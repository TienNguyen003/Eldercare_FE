import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  IconButton,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { CheckCircle, ErrorOutline, LocalPharmacy, NotificationsActive, Refresh, Schedule } from "@mui/icons-material";
import { useI18n } from "../../i18n";
import PageHeader from "../../components/common/PageHeader";
import { FormError, StatCard } from "../../components/v1/ui";
import { confirmMedication, getAdherence, sendReminder } from "../../api/adherence";
import { errorMessage } from "../../api/client";
import { useElderlyOptions } from "../../hooks/useElderlyOptions";
import { formatVnDate, formatVnTime, todayApiDate, addDaysToDate } from "../../utils/datetime";
import type { AdherenceStatus, MedicationAdherence } from "../../types/eldercare";

export default function AdherencePage() {
  const { t } = useI18n();
  const { elderlies } = useElderlyOptions();
  const [elderlyId, setElderlyId] = useState<number | "">("");
  const [from, setFrom] = useState(addDaysToDate(todayApiDate(), -7));
  const [to, setTo] = useState(addDaysToDate(todayApiDate(), 7));
  const [rows, setRows] = useState<MedicationAdherence[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<number | null>(null);
  const [notice, setNotice] = useState("");
  const [page, setPage] = useState(0);

  const STATUS_META: Record<string, { label: string; color: string; bg: string }> = {
    PENDING: { label: t("pages.adherence.pending"), color: "#C4852A", bg: "#FBF7EE" },
    TAKEN: { label: t("pages.adherence.taken"), color: "#378568", bg: "#EEF7F2" },
    LATE: { label: t("pages.adherence.late"), color: "#5485B8", bg: "#EEF4F8" },
    MISSED: { label: t("pages.adherence.missed"), color: "#D65C5C", bg: "#FBF1F1" },
    SKIPPED: { label: t("common.skip"), color: "#68776F", bg: "#F4F7F5" },
  };
  const StatusChip = ({ status }: { status: string }) => {
    const meta = STATUS_META[status] ?? { label: status, color: "#68776F", bg: "#F4F7F5" };
    return (
      <Chip
        size="small"
        label={meta.label}
        sx={{ bgcolor: meta.bg, color: meta.color, fontWeight: 700, fontSize: 11, borderRadius: "9px" }}
      />
    );
  };

  useEffect(() => {
    if (elderlyId === "" && elderlies.length > 0) setElderlyId(elderlies[0].id);
  }, [elderlies, elderlyId]);

  const load = useCallback(async () => {
    if (!elderlyId) return;
    setLoading(true);
    setError("");
    try {
      const data = await getAdherence(Number(elderlyId), from || undefined, to || undefined);
      setRows(data ?? []);
      setPage(0);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [elderlyId, from, to]);
  useEffect(() => {
    load();
  }, [load]);

  const stats = useMemo(() => {
    const count = (s: AdherenceStatus) => rows.filter((r) => r.status === s).length;
    return {
      total: rows.length,
      taken: count("TAKEN"),
      late: count("LATE"),
      missed: count("MISSED"),
      pending: count("PENDING"),
    };
  }, [rows]);

  const confirm = async (row: MedicationAdherence, status: AdherenceStatus) => {
    setBusy(row.scheduleId);
    setError("");
    try {
      await confirmMedication(row.scheduleId, { status });
      setNotice(
        t("pages.adherence.confirmTaken", { status: STATUS_META[status]?.label ?? status, name: row.medicationName }),
      );
      await load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  };
  const remind = async (row: MedicationAdherence) => {
    setBusy(row.scheduleId);
    setError("");
    try {
      await sendReminder({ scheduleId: row.scheduleId, elderlyId: row.elderlyId, channel: "IN_APP" });
      setNotice(t("pages.adherence.reminded", { name: row.medicationName }));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  const pagedRows = rows.slice(page * 10, page * 10 + 10);

  return (
    <PageHeader title={t("pages.adherence.title")} subtitle={t("pages.adherence.subtitle")} badge="F03">
      <Grid container spacing={2.5} mb={3}>
        <Grid item xs={6} md={2.4}>
          <StatCard label={t("pages.adherence.total")} value={stats.total} icon={<LocalPharmacy />} />
        </Grid>
        <Grid item xs={6} md={2.4}>
          <StatCard
            label={t("pages.adherence.taken")}
            value={stats.taken}
            icon={<CheckCircle />}
            color="#378568"
            bg="#EEF7F2"
          />
        </Grid>
        <Grid item xs={6} md={2.4}>
          <StatCard
            label={t("pages.adherence.late")}
            value={stats.late}
            icon={<Schedule />}
            color="#5485B8"
            bg="#EEF4F8"
          />
        </Grid>
        <Grid item xs={6} md={2.4}>
          <StatCard
            label={t("pages.adherence.missed")}
            value={stats.missed}
            icon={<ErrorOutline />}
            color="#D65C5C"
            bg="#FBF1F1"
          />
        </Grid>
        <Grid item xs={6} md={2.4}>
          <StatCard
            label={t("pages.adherence.pending")}
            value={stats.pending}
            icon={<Schedule />}
            color="#C4852A"
            bg="#FBF7EE"
          />
        </Grid>
      </Grid>

      <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5", mb: 2.5 }}>
        <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
          <Grid container spacing={1.5} alignItems="center">
            <Grid item xs={12} sm={4} md={3}>
              <TextField
                select
                fullWidth
                label={t("nav.elderly")}
                value={elderlyId}
                onChange={(e) => setElderlyId(Number(e.target.value))}
              >
                {elderlies.map((e) => (
                  <MenuItem key={e.id} value={e.id}>
                    {e.fullName}
                    {e.code ? ` (${e.code})` : ""}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6} sm={3} md={2.5}>
              <TextField
                fullWidth
                type="date"
                label={t("pages.alerts.fromDate")}
                InputLabelProps={{ shrink: true }}
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
            </Grid>
            <Grid item xs={6} sm={3} md={2.5}>
              <TextField
                fullWidth
                type="date"
                label={t("pages.alerts.toDate")}
                InputLabelProps={{ shrink: true }}
                value={to}
                onChange={(e) => setTo(e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={2} md={2}>
              <Button fullWidth variant="outlined" startIcon={<Refresh />} onClick={load} sx={{ borderRadius: "8px" }}>
                {t("common.refresh")}
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {error && <FormError error={error} />}
      {notice && (
        <Alert severity="success" sx={{ mb: 2, borderRadius: "10px" }} onClose={() => setNotice("")}>
          {notice}
        </Alert>
      )}

      <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5", overflow: "hidden" }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: "#F7F9F7" }}>
                {[
                  t("pages.adherence.col.med"),
                  t("pages.adherence.col.date"),
                  t("pages.adherence.col.time"),
                  t("pages.adherence.col.dosage"),
                  t("common.status"),
                  t("pages.adherence.col.confirm"),
                  t("pages.adherence.col.remind"),
                ].map((h) => (
                  <TableCell
                    key={h}
                    sx={{
                      fontWeight: 700,
                      fontSize: 11.5,
                      color: "#68776F",
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                    }}
                  >
                    {h}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                    <Typography color="text.secondary">{t("common.loading")}</Typography>
                  </TableCell>
                </TableRow>
              ) : pagedRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                    <Typography color="text.secondary">{t("pages.adherence.empty")}</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                pagedRows.map((row) => (
                  <TableRow key={row.scheduleId} hover>
                    <TableCell>
                      <Typography fontWeight={700} fontSize={13.5}>
                        {row.medicationName}
                      </Typography>
                      {row.note && (
                        <Typography fontSize={12} color="text.secondary">
                          {row.note}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Typography fontSize={13}>{formatVnDate(row.date)}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography fontSize={13}>{formatVnTime(row.timeToTake)}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography fontSize={13}>{row.dosage || "—"}</Typography>
                    </TableCell>
                    <TableCell>
                      <StatusChip status={row.status} />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap" }}>
                        {row.status !== "TAKEN" && (
                          <Button
                            size="small"
                            disabled={busy === row.scheduleId}
                            onClick={() => confirm(row, "TAKEN")}
                            sx={{ textTransform: "none", fontSize: 12 }}
                          >
                            {t("pages.adherence.taken")}
                          </Button>
                        )}
                        {row.status === "PENDING" && (
                          <Button
                            size="small"
                            disabled={busy === row.scheduleId}
                            onClick={() => confirm(row, "SKIPPED")}
                            sx={{ textTransform: "none", fontSize: 12, color: "#68776F" }}
                          >
                            {t("common.skip")}
                          </Button>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Tooltip title={t("pages.adherence.remindTooltip")}>
                        <span>
                          <IconButton
                            size="small"
                            disabled={busy === row.scheduleId}
                            onClick={() => remind(row)}
                            sx={{ bgcolor: "#FBF7EE", color: "#C4852A", "&:hover": { bgcolor: "#FEF3C7" } }}
                          >
                            <NotificationsActive fontSize="small" />
                          </IconButton>
                        </span>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={rows.length}
          page={page}
          rowsPerPage={10}
          rowsPerPageOptions={[10]}
          onPageChange={(_, p) => setPage(p)}
          labelDisplayedRows={({ from: a, to: b, count }) => t("common.pagination", { from: a, to: b, count })}
        />
      </Card>
    </PageHeader>
  );
}
