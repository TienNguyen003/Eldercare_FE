import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  LinearProgress,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import {
  Assessment,
  CheckCircle,
  ErrorOutline,
  LocalPharmacy,
  Refresh,
  Schedule,
  WarningAmber,
} from "@mui/icons-material";
import { useI18n } from "../../i18n";
import PageHeader from "../../components/common/PageHeader";
import { FormError, StatCard } from "../../components/v1/ui";
import { getAdherenceReport } from "../../api/adherence";
import { errorMessage } from "../../api/client";
import { useElderlyOptions } from "../../hooks/useElderlyOptions";
import { addDaysToDate, formatRate, formatVnDate, todayApiDate } from "../../utils/datetime";
import type { AdherencePeriod, AdherenceReport } from "../../types/eldercare";

export default function AdherenceReportPage() {
  const { t } = useI18n();
  const { elderlies } = useElderlyOptions();
  const [elderlyId, setElderlyId] = useState<number | "">("");
  const [period, setPeriod] = useState<AdherencePeriod>("WEEKLY");
  const [from, setFrom] = useState(addDaysToDate(todayApiDate(), -30));
  const [to, setTo] = useState(todayApiDate());
  const [report, setReport] = useState<AdherenceReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (elderlyId === "" && elderlies.length > 0) setElderlyId(elderlies[0].id);
  }, [elderlies, elderlyId]);

  const load = useCallback(async () => {
    if (!elderlyId) return;
    setLoading(true);
    setError("");
    try {
      const data = await getAdherenceReport(Number(elderlyId), {
        period,
        from: from || undefined,
        to: to || undefined,
      });
      setReport(data);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [elderlyId, period, from, to]);
  useEffect(() => {
    load();
  }, [load]);

  const rateValue = (value?: number | null) => {
    const n = Number(value ?? 0);
    return n > 0 && n <= 1 ? n * 100 : n;
  };

  return (
    <PageHeader title={t("pages.adherenceReport.title")} subtitle={t("pages.adherenceReport.subtitle")} badge="F03">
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
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6} sm={3} md={2}>
              <TextField
                select
                fullWidth
                label={t("pages.adherenceReport.period")}
                value={period}
                onChange={(e) => setPeriod(e.target.value as AdherencePeriod)}
              >
                <MenuItem value="DAILY">{t("pages.adherenceReport.daily")}</MenuItem>
                <MenuItem value="WEEKLY">{t("pages.adherenceReport.weekly")}</MenuItem>
                <MenuItem value="MONTHLY">{t("pages.adherenceReport.monthly")}</MenuItem>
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
            <Grid item xs={6} sm={3} md={2}>
              <Button fullWidth variant="outlined" startIcon={<Refresh />} onClick={load} sx={{ borderRadius: "8px" }}>
                {t("pages.adherenceReport.view")}
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {error && <FormError error={error} />}

      {report && (
        <>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <Assessment sx={{ color: "#557C68" }} />
            <Typography fontWeight={800} color="#24352E">
              {report.elderlyName} · {formatVnDate(report.from)} – {formatVnDate(report.to)}
            </Typography>
          </Box>

          {report.alertRequired && (
            <Alert severity="error" icon={<WarningAmber />} sx={{ mb: 2.5, borderRadius: "10px" }}>
              {t("pages.adherenceReport.alert", { count: report.consecutiveMissed })}
            </Alert>
          )}

          <Grid container spacing={2.5} mb={3}>
            <Grid item xs={6} md={2.4}>
              <StatCard label={t("pages.adherence.total")} value={report.totalScheduled} icon={<LocalPharmacy />} />
            </Grid>
            <Grid item xs={6} md={2.4}>
              <StatCard
                label={t("pages.adherence.taken")}
                value={report.taken}
                icon={<CheckCircle />}
                color="#378568"
                bg="#EEF7F2"
              />
            </Grid>
            <Grid item xs={6} md={2.4}>
              <StatCard
                label={t("pages.adherence.late")}
                value={report.late}
                icon={<Schedule />}
                color="#5485B8"
                bg="#EEF4F8"
              />
            </Grid>
            <Grid item xs={6} md={2.4}>
              <StatCard
                label={t("pages.adherence.missed")}
                value={report.missed}
                icon={<ErrorOutline />}
                color="#D65C5C"
                bg="#FBF1F1"
              />
            </Grid>
            <Grid item xs={6} md={2.4}>
              <StatCard
                label={t("pages.adherence.pending")}
                value={report.pending}
                icon={<Schedule />}
                color="#C4852A"
                bg="#FBF7EE"
              />
            </Grid>
          </Grid>

          <Grid container spacing={2.5}>
            <Grid item xs={12} md={6}>
              <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5" }}>
                <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
                  <Typography fontWeight={800} mb={2}>
                    {t("pages.adherenceReport.rate")}
                  </Typography>
                  <Box sx={{ mb: 2 }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                      <Typography fontSize={13}>{t("pages.adherenceReport.rateTaken")}</Typography>
                      <Typography fontWeight={800} color="#557C68">
                        {formatRate(report.adherenceRate)}
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={Math.min(100, Math.max(0, rateValue(report.adherenceRate)))}
                      sx={{
                        height: 9,
                        borderRadius: 5,
                        bgcolor: "#EDF3EF",
                        "& .MuiLinearProgress-bar": { bgcolor: "#557C68", borderRadius: 5 },
                      }}
                    />
                  </Box>
                  <Box>
                    <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                      <Typography fontSize={13}>{t("pages.adherenceReport.rateOnTime")}</Typography>
                      <Typography fontWeight={800} color="#5485B8">
                        {formatRate(report.onTimeRate)}
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={Math.min(100, Math.max(0, rateValue(report.onTimeRate)))}
                      sx={{
                        height: 9,
                        borderRadius: 5,
                        bgcolor: "#EEF4F8",
                        "& .MuiLinearProgress-bar": { bgcolor: "#5485B8", borderRadius: 5 },
                      }}
                    />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5", height: "100%" }}>
                <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
                  <Typography fontWeight={800} mb={2}>
                    {t("pages.adherenceReport.quick")}
                  </Typography>
                  <Typography fontSize={13.5} color="text.secondary" mb={1}>
                    {t("pages.adherenceReport.periodLabel")}{" "}
                    <b>
                      {period === "DAILY"
                        ? t("pages.adherenceReport.daily")
                        : period === "WEEKLY"
                          ? t("pages.adherenceReport.weekly")
                          : t("pages.adherenceReport.monthly")}
                    </b>
                  </Typography>
                  <Typography fontSize={13.5} color="text.secondary" mb={1}>
                    {t("pages.adherenceReport.consecutive")}{" "}
                    <b style={{ color: report.consecutiveMissed > 0 ? "#D65C5C" : "#378568" }}>
                      {report.consecutiveMissed}
                    </b>
                  </Typography>
                  <Typography fontSize={13.5} color="text.secondary" mb={1}>
                    {t("pages.adherenceReport.autoAlert")}{" "}
                    <b>
                      {report.alertRequired ? t("pages.adherenceReport.alerted") : t("pages.adherenceReport.noAlert")}
                    </b>
                  </Typography>
                  {loading && (
                    <Typography fontSize={12} color="text.disabled">
                      {t("common.loading")}
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </>
      )}
    </PageHeader>
  );
}
