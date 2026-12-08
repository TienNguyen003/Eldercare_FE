import { useCallback, useEffect, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { Description, Download, Refresh, Schedule } from "@mui/icons-material";
import { useI18n } from "../../i18n";
import PageHeader from "../../components/common/PageHeader";
import { FormError, StatCard } from "../../components/v1/ui";
import { downloadReportFile, getReportHistory } from "../../api/reports";
import { errorMessage } from "../../api/client";
import { formatBytes, formatVnDateTime } from "../../utils/datetime";
import type { PagedData, ReportJob } from "../../types/eldercare";

export default function ReportHistoryPage() {
  const { t } = useI18n();
  const [status, setStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(0);
  const [data, setData] = useState<PagedData<ReportJob> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState<number | null>(null);

  const STATUS_META: Record<string, { label: string; color: string; bg: string }> = {
    PENDING: { label: t("status.PENDING"), color: "#C4852A", bg: "#FBF7EE" },
    PROCESSING: { label: t("status.IN_PROGRESS"), color: "#5485B8", bg: "#EEF4F8" },
    COMPLETED: { label: t("status.COMPLETED"), color: "#378568", bg: "#EEF7F2" },
    SUCCESS: { label: t("status.COMPLETED"), color: "#378568", bg: "#EEF7F2" },
    FAILED: { label: t("status.CANCELLED"), color: "#D65C5C", bg: "#FBF1F1" },
  };

  function JobStatusChip({ status: s }: { status: string }) {
    const meta = STATUS_META[s] ?? { label: s, color: "#68776F", bg: "#F4F7F5" };
    return (
      <Chip
        size="small"
        label={meta.label}
        sx={{ bgcolor: meta.bg, color: meta.color, fontWeight: 700, fontSize: 11, borderRadius: "9px" }}
      />
    );
  }

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(
        await getReportHistory({
          status: status || undefined,
          from: from || undefined,
          to: to || undefined,
          page,
          size: 10,
        }),
      );
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [status, from, to, page]);

  useEffect(() => {
    load();
  }, [load]);

  const download = async (job: ReportJob) => {
    setDownloading(job.id);
    setError("");
    try {
      await downloadReportFile(job.id, job.fileName || `report-${job.id}.pdf`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setDownloading(null);
    }
  };

  const rows = data?.content ?? [];
  const completed = rows.filter((r) => r.status === "COMPLETED" || r.status === "SUCCESS").length;
  const failed = rows.filter((r) => r.status === "FAILED").length;

  return (
    <PageHeader title={t("pages.reportHistory.title")} subtitle={t("pages.reportHistory.subtitle")} badge="F08">
      <Grid container spacing={2.5} mb={3}>
        <Grid item xs={6} md={3}>
          <StatCard label={t("pages.reportHistory.total")} value={data?.totalElements ?? 0} icon={<Description />} />
        </Grid>
        <Grid item xs={6} md={3}>
          <StatCard
            label={t("pages.reportHistory.completed")}
            value={completed}
            icon={<Download />}
            color="#378568"
            bg="#EEF7F2"
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <StatCard
            label={t("pages.reportHistory.failed")}
            value={failed}
            icon={<Schedule />}
            color="#D65C5C"
            bg="#FBF1F1"
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <StatCard
            label={t("common.page")}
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
            <Grid item xs={12} sm={3} md={2.5}>
              <TextField
                select
                fullWidth
                label={t("common.status")}
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(0);
                }}
              >
                <MenuItem value="">{t("common.all")}</MenuItem>
                <MenuItem value="PENDING">{t("status.PENDING")}</MenuItem>
                <MenuItem value="PROCESSING">{t("status.IN_PROGRESS")}</MenuItem>
                <MenuItem value="COMPLETED">{t("status.COMPLETED")}</MenuItem>
                <MenuItem value="FAILED">{t("status.CANCELLED")}</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={6} sm={3} md={2.5}>
              <TextField
                fullWidth
                type="date"
                label={t("pages.alerts.fromDate")}
                InputLabelProps={{ shrink: true }}
                value={from}
                onChange={(e) => {
                  setFrom(e.target.value);
                  setPage(0);
                }}
              />
            </Grid>
            <Grid item xs={6} sm={3} md={2.5}>
              <TextField
                fullWidth
                type="date"
                label={t("pages.alerts.toDate")}
                InputLabelProps={{ shrink: true }}
                value={to}
                onChange={(e) => {
                  setTo(e.target.value);
                  setPage(0);
                }}
              />
            </Grid>
            <Grid item xs={6} sm={3} md={2}>
              <Button fullWidth variant="outlined" startIcon={<Refresh />} onClick={load} sx={{ borderRadius: "8px" }}>
                {t("common.refresh")}
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {error && <FormError error={error} />}

      <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5", overflow: "hidden" }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: "#F7F9F7" }}>
                {[
                  t("pages.reportHistory.col.id"),
                  t("pages.reportHistory.col.type"),
                  t("common.status"),
                  t("pages.reportHistory.col.file"),
                  t("pages.reportHistory.col.size"),
                  t("pages.reportHistory.col.requested"),
                  t("pages.reportHistory.col.completed"),
                  t("pages.reportHistory.col.download"),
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
                  <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                    <Typography color="text.secondary">{t("common.loading")}</Typography>
                  </TableCell>
                </TableRow>
              ) : rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                    <Typography color="text.secondary">{t("pages.reportHistory.empty")}</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                rows.map((row) => (
                  <TableRow key={row.id} hover>
                    <TableCell>
                      <Typography fontWeight={700} fontSize={13}>
                        #{row.id}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography fontSize={13}>{row.type}</Typography>
                    </TableCell>
                    <TableCell>
                      <JobStatusChip status={row.status} />
                    </TableCell>
                    <TableCell>
                      <Typography fontSize={12.5} noWrap sx={{ maxWidth: 200 }}>
                        {row.fileName || "—"}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography fontSize={12.5}>{formatBytes(row.fileSize)}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography fontSize={12.5}>{formatVnDateTime(row.createdAt)}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography fontSize={12.5}>
                        {row.completedAt ? formatVnDateTime(row.completedAt) : "—"}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Button
                        size="small"
                        startIcon={<Download sx={{ fontSize: 15 }} />}
                        disabled={downloading === row.id || !(row.status === "COMPLETED" || row.status === "SUCCESS")}
                        onClick={() => download(row)}
                        sx={{ textTransform: "none", fontSize: 12 }}
                      >
                        {downloading === row.id ? t("pages.reportHistory.downloading") : "PDF"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={data?.totalElements ?? 0}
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
