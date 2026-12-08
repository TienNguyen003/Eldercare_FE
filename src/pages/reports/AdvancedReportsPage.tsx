import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  CircularProgress,
  FormControlLabel,
  Grid,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { Assessment, Download, Insights, Payments, People, Refresh, WarningAmber } from "@mui/icons-material";
import { useI18n } from "../../i18n";
import PageHeader from "../../components/common/PageHeader";
import { FormError, StatCard } from "../../components/v1/ui";
import { exportReportPdf, downloadReportFile, getReportOverview } from "../../api/reports";
import { errorMessage } from "../../api/client";
import { useElderlyOptions } from "../../hooks/useElderlyOptions";
import { useGetCaregiversQuery } from "../../store/api/apiSlice";
import { addDaysToDate, formatRate, formatVnd, formatVnDateTime, todayApiDate } from "../../utils/datetime";
import type { ReportOverview, ReportSection } from "../../types/eldercare";

export default function AdvancedReportsPage() {
  const { t } = useI18n();
  const { elderlies } = useElderlyOptions();
  const { data: caregiverData } = useGetCaregiversQuery({ page: 0, size: 50 });
  const caregivers = caregiverData?.data?.content ?? [];

  const [from, setFrom] = useState(addDaysToDate(todayApiDate(), -30));
  const [to, setTo] = useState(todayApiDate());
  const [elderlyId, setElderlyId] = useState<number | "">("");
  const [caregiverId, setCaregiverId] = useState<number | "">("");
  const [title, setTitle] = useState(t("pages.advancedReports.reportTitleDefault"));
  const [emailInput, setEmailInput] = useState("");
  const [overview, setOverview] = useState<ReportOverview | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState(false);
  const [exportNotice, setExportNotice] = useState("");

  const SECTIONS: { key: ReportSection; label: string }[] = [
    { key: "KPI", label: t("pages.reportSchedules.section.kpi") },
    { key: "ELDERLY_STATUS", label: t("pages.reportSchedules.section.elderly") },
    { key: "REVENUE", label: t("pages.reportSchedules.section.revenue") },
    { key: "INCIDENT", label: t("pages.reportSchedules.section.incident") },
    { key: "SHIFT_COMPLETION", label: t("pages.reportSchedules.section.shift") },
    { key: "ADHERENCE", label: t("pages.reportSchedules.section.adherence") },
  ];
  const [sections, setSections] = useState<ReportSection[]>([
    "KPI",
    "ELDERLY_STATUS",
    "REVENUE",
    "INCIDENT",
    "SHIFT_COMPLETION",
    "ADHERENCE",
  ]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setOverview(
        await getReportOverview({ from, to, elderlyId: elderlyId || undefined, caregiverId: caregiverId || undefined }),
      );
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [from, to, elderlyId, caregiverId]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleSection = (key: ReportSection) =>
    setSections((prev) => (prev.includes(key) ? prev.filter((s) => s !== key) : [...prev, key]));

  const exportPdf = async () => {
    setExporting(true);
    setError("");
    setExportNotice("");
    try {
      const recipients = emailInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const file = await exportReportPdf({
        fromDate: from,
        toDate: to,
        elderlyId: elderlyId || undefined,
        caregiverId: caregiverId || undefined,
        title: title || undefined,
        sections,
        sendEmailTo: recipients.length > 0 ? recipients : undefined,
      });
      await downloadReportFile(file.jobId, file.fileName || "report.pdf");
      setExportNotice(
        t("pages.advancedReports.exported", {
          name: file.fileName,
          id: file.jobId,
          emails: recipients.length ? t("pages.advancedReports.sentTo", { emails: recipients.join(", ") }) : "",
        }),
      );
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setExporting(false);
    }
  };

  const maxRevenue = Math.max(1, ...(overview?.revenueByMonth ?? []).map((r) => Number(r.total ?? 0)));

  return (
    <PageHeader title={t("pages.advancedReports.title")} subtitle={t("pages.advancedReports.subtitle")} badge="F08">
      <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5", mb: 2.5 }}>
        <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
          <Grid container spacing={1.5} alignItems="center">
            <Grid item xs={6} sm={3} md={2}>
              <TextField
                fullWidth
                type="date"
                label={t("pages.alerts.fromDate")}
                InputLabelProps={{ shrink: true }}
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
            </Grid>
            <Grid item xs={6} sm={3} md={2}>
              <TextField
                fullWidth
                type="date"
                label={t("pages.alerts.toDate")}
                InputLabelProps={{ shrink: true }}
                value={to}
                onChange={(e) => setTo(e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={3} md={2.5}>
              <TextField
                select
                fullWidth
                label={t("nav.elderly")}
                value={elderlyId}
                onChange={(e) => setElderlyId(e.target.value ? Number(e.target.value) : "")}
              >
                <MenuItem value="">{t("common.all")}</MenuItem>
                {elderlies.map((e) => (
                  <MenuItem key={e.id} value={e.id}>
                    {e.fullName}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={3} md={2.5}>
              <TextField
                select
                fullWidth
                label={t("nav.caregivers")}
                value={caregiverId}
                onChange={(e) => setCaregiverId(e.target.value ? Number(e.target.value) : "")}
              >
                <MenuItem value="">{t("common.all")}</MenuItem>
                {caregivers.map((c) => (
                  <MenuItem key={c.id} value={c.id}>
                    {c.fullName}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6} sm={3} md={1.5}>
              <Button fullWidth variant="outlined" startIcon={<Refresh />} onClick={load} sx={{ borderRadius: "8px" }}>
                {t("pages.advancedReports.view")}
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {error && <FormError error={error} />}
      {exportNotice && (
        <Alert severity="success" sx={{ mb: 2, borderRadius: "10px" }} onClose={() => setExportNotice("")}>
          {exportNotice}
        </Alert>
      )}

      {loading && !overview ? (
        <Box sx={{ py: 8, display: "flex", justifyContent: "center" }}>
          <CircularProgress sx={{ color: "#557C68" }} />
        </Box>
      ) : (
        overview && (
          <>
            <Grid container spacing={2.5} mb={3}>
              <Grid item xs={6} md={2}>
                <StatCard
                  label={t("pages.advancedReports.kpi.elderly")}
                  value={overview.totals.elderly}
                  icon={<People />}
                />
              </Grid>
              <Grid item xs={6} md={2}>
                <StatCard
                  label={t("pages.advancedReports.kpi.caregivers")}
                  value={overview.totals.caregivers}
                  icon={<People />}
                  color="#5485B8"
                  bg="#EEF4F8"
                />
              </Grid>
              <Grid item xs={6} md={2}>
                <StatCard
                  label={t("pages.advancedReports.kpi.shifts")}
                  value={overview.totals.careSchedules}
                  icon={<Assessment />}
                  color="#6E7F96"
                  bg="#F3F5F7"
                />
              </Grid>
              <Grid item xs={6} md={2}>
                <StatCard
                  label={t("pages.advancedReports.kpi.revenue")}
                  value={formatVnd(overview.totals.revenue)}
                  icon={<Payments />}
                  color="#378568"
                  bg="#EEF7F2"
                />
              </Grid>
              <Grid item xs={6} md={2}>
                <StatCard
                  label={t("pages.advancedReports.kpi.debt")}
                  value={formatVnd(overview.totals.outstanding)}
                  icon={<Payments />}
                  color="#C4852A"
                  bg="#FBF7EE"
                />
              </Grid>
              <Grid item xs={6} md={2}>
                <StatCard
                  label={t("pages.advancedReports.kpi.incidents")}
                  value={overview.totals.incidents}
                  icon={<WarningAmber />}
                  color="#D65C5C"
                  bg="#FBF1F1"
                />
              </Grid>
            </Grid>

            <Grid container spacing={2.5} mb={2.5}>
              <Grid item xs={12} md={4}>
                <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5", height: "100%" }}>
                  <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
                    <Typography fontWeight={800} mb={2}>
                      {t("pages.advancedReports.completion")}
                    </Typography>
                    {[
                      [t("pages.advancedReports.shiftCompletion"), overview.shiftCompletionRate],
                      [t("pages.advancedReports.taskCompletion"), overview.taskCompletionRate],
                      [t("pages.advancedReports.medAdherence"), overview.medicationAdherenceRate],
                    ].map(([label, value]) => (
                      <Box key={String(label)} sx={{ mb: 1.6 }}>
                        <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                          <Typography fontSize={13} color="text.secondary">
                            {label as string}
                          </Typography>
                          <Typography fontWeight={800} fontSize={13} color="#557C68">
                            {formatRate(Number(value))}
                          </Typography>
                        </Box>
                        <Box sx={{ height: 7, bgcolor: "#EDF3EF", borderRadius: 4, mt: 0.5, overflow: "hidden" }}>
                          <Box
                            sx={{
                              height: "100%",
                              width: `${Math.min(100, Math.max(0, Number(value) <= 1 ? Number(value) * 100 : Number(value)))}%`,
                              bgcolor: "#557C68",
                              borderRadius: 4,
                            }}
                          />
                        </Box>
                      </Box>
                    ))}
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={4}>
                <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5", height: "100%" }}>
                  <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
                    <Typography fontWeight={800} mb={2}>
                      {t("pages.advancedReports.elderlyStatus")}
                    </Typography>
                    {(overview.elderlyByStatus ?? []).length === 0 ? (
                      <Typography fontSize={13} color="text.secondary">
                        {t("common.noData")}
                      </Typography>
                    ) : (
                      overview.elderlyByStatus.map((item) => (
                        <Box
                          key={item.label}
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            py: 0.7,
                            borderBottom: "1px solid #F4F7F5",
                          }}
                        >
                          <Typography fontSize={13}>{item.label}</Typography>
                          <Chip
                            size="small"
                            label={item.value}
                            sx={{ bgcolor: "#EDF3EF", color: "#557C68", fontWeight: 700 }}
                          />
                        </Box>
                      ))
                    )}
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={4}>
                <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5", height: "100%" }}>
                  <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
                    <Typography fontWeight={800} mb={2}>
                      {t("pages.advancedReports.incidentBySeverity")}
                    </Typography>
                    {(overview.incidentsBySeverity ?? []).length === 0 ? (
                      <Typography fontSize={13} color="text.secondary">
                        {t("common.noData")}
                      </Typography>
                    ) : (
                      overview.incidentsBySeverity.map((item) => (
                        <Box
                          key={item.label}
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            py: 0.7,
                            borderBottom: "1px solid #F4F7F5",
                          }}
                        >
                          <Typography fontSize={13}>{item.label}</Typography>
                          <Chip
                            size="small"
                            label={item.value}
                            sx={{ bgcolor: "#FBF1F1", color: "#D65C5C", fontWeight: 700 }}
                          />
                        </Box>
                      ))
                    )}
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            <Grid container spacing={2.5}>
              <Grid item xs={12} md={6}>
                <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5", height: "100%" }}>
                  <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
                    <Typography fontWeight={800} mb={2}>
                      {t("pages.advancedReports.revenueByMonth")}
                    </Typography>
                    {(overview.revenueByMonth ?? []).length === 0 ? (
                      <Typography fontSize={13} color="text.secondary">
                        {t("common.noData")}
                      </Typography>
                    ) : (
                      (overview.revenueByMonth ?? []).map((r) => (
                        <Box key={r.month} sx={{ mb: 1.2 }}>
                          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                            <Typography fontSize={12.5}>{r.month}</Typography>
                            <Typography fontSize={12.5} fontWeight={700}>
                              {formatVnd(r.total)}
                            </Typography>
                          </Box>
                          <Box sx={{ height: 7, bgcolor: "#F4F7F5", borderRadius: 4, mt: 0.4, overflow: "hidden" }}>
                            <Box
                              sx={{
                                height: "100%",
                                width: `${Math.max(2, (Number(r.total) / maxRevenue) * 100)}%`,
                                bgcolor: "#378568",
                                borderRadius: 4,
                              }}
                            />
                          </Box>
                        </Box>
                      ))
                    )}
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={6}>
                <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5", height: "100%", overflow: "hidden" }}>
                  <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
                    <Typography fontWeight={800} mb={1.5}>
                      {t("pages.advancedReports.caregiverPerformance")}
                    </Typography>
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 700 }}>{t("pages.advancedReports.col.caregiver")}</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 700 }}>
                              {t("pages.advancedReports.col.shifts")}
                            </TableCell>
                            <TableCell align="right" sx={{ fontWeight: 700 }}>
                              {t("pages.advancedReports.col.completion")}
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {(overview.caregiverPerformance ?? []).length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={3} align="center">
                                <Typography fontSize={12.5} color="text.secondary" py={2}>
                                  {t("common.noData")}
                                </Typography>
                              </TableCell>
                            </TableRow>
                          ) : (
                            overview.caregiverPerformance.map((c) => (
                              <TableRow key={c.caregiverId}>
                                <TableCell>
                                  <Typography fontSize={12.5} fontWeight={600}>
                                    {c.name}
                                  </Typography>
                                </TableCell>
                                <TableCell align="right">
                                  <Typography fontSize={12.5}>{c.shifts}</Typography>
                                </TableCell>
                                <TableCell align="right">
                                  <Typography fontSize={12.5} fontWeight={700} color="#557C68">
                                    {formatRate(c.completionRate)}
                                  </Typography>
                                </TableCell>
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5", mt: 2.5 }}>
              <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                  <Insights sx={{ color: "#557C68" }} />
                  <Typography fontWeight={800} flex={1}>
                    {t("pages.advancedReports.exportTitle")}
                  </Typography>
                  <Typography fontSize={11.5} color="text.disabled">
                    {t("pages.advancedReports.generatedAt", { time: formatVnDateTime(overview.generatedAt) })}
                  </Typography>
                </Box>
                <Grid container spacing={1.5}>
                  <Grid item xs={12} sm={6} md={4}>
                    <TextField
                      fullWidth
                      label={t("pages.advancedReports.reportTitle")}
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={4}>
                    <TextField
                      fullWidth
                      label={t("pages.advancedReports.emailRecipients")}
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="a@example.com, b@example.com"
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Box sx={{ display: "flex", alignItems: "center", height: "100%" }}>
                      <Button
                        variant="contained"
                        startIcon={<Download />}
                        onClick={exportPdf}
                        disabled={exporting}
                        sx={{ borderRadius: "8px", background: "linear-gradient(135deg,#557C68,#739886)", px: 3 }}
                      >
                        {exporting ? t("pages.advancedReports.exporting") : t("pages.advancedReports.exportBtn")}
                      </Button>
                    </Box>
                  </Grid>
                  <Grid item xs={12}>
                    <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                      {SECTIONS.map((s) => (
                        <FormControlLabel
                          key={s.key}
                          control={
                            <Checkbox
                              size="small"
                              checked={sections.includes(s.key)}
                              onChange={() => toggleSection(s.key)}
                            />
                          }
                          label={<Typography fontSize={12.5}>{s.label}</Typography>}
                          sx={{ mr: 1 }}
                        />
                      ))}
                    </Box>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </>
        )
      )}
    </PageHeader>
  );
}
