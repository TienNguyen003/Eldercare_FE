import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import { Add, CalendarMonth, ScheduleSend } from "@mui/icons-material";
import { useI18n } from "../../i18n";
import PageHeader from "../../components/common/PageHeader";
import { FormError } from "../../components/v1/ui";
import { createReportSchedule, getReportSchedules } from "../../api/reports";
import { errorMessage } from "../../api/client";
import { formatVnDateTime } from "../../utils/datetime";
import type { ReportFrequency, ReportSchedule, ReportSection } from "../../types/eldercare";

export default function ReportSchedulesPage() {
  const { t } = useI18n();
  const [schedules, setSchedules] = useState<ReportSchedule[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    frequency: "WEEKLY" as ReportFrequency,
    dayOfWeek: 1,
    dayOfMonth: 1,
    timeOfDay: "08:00",
    recipients: "",
    enabled: true,
  });
  const [sections, setSections] = useState<ReportSection[]>(["KPI", "REVENUE", "ADHERENCE"]);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const FREQUENCY_LABELS: Record<string, string> = {
    DAILY: t("pages.reportSchedules.freq.daily"),
    WEEKLY: t("pages.reportSchedules.freq.weekly"),
    MONTHLY: t("pages.reportSchedules.freq.monthly"),
  };
  const SECTIONS: { key: ReportSection; label: string }[] = [
    { key: "KPI", label: t("pages.reportSchedules.section.kpi") },
    { key: "ELDERLY_STATUS", label: t("pages.reportSchedules.section.elderly") },
    { key: "REVENUE", label: t("pages.reportSchedules.section.revenue") },
    { key: "INCIDENT", label: t("pages.reportSchedules.section.incident") },
    { key: "SHIFT_COMPLETION", label: t("pages.reportSchedules.section.shift") },
    { key: "ADHERENCE", label: t("pages.reportSchedules.section.adherence") },
  ];
  const DAYS = [
    t("pages.reportSchedules.day.sun"),
    t("pages.reportSchedules.day.mon"),
    t("pages.reportSchedules.day.tue"),
    t("pages.reportSchedules.day.wed"),
    t("pages.reportSchedules.day.thu"),
    t("pages.reportSchedules.day.fri"),
    t("pages.reportSchedules.day.sat"),
  ];

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setSchedules((await getReportSchedules()) ?? []);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setForm({
      name: "",
      frequency: "WEEKLY",
      dayOfWeek: 1,
      dayOfMonth: 1,
      timeOfDay: "08:00",
      recipients: "",
      enabled: true,
    });
    setSections(["KPI", "REVENUE", "ADHERENCE"]);
    setFormError("");
    setOpen(true);
  };

  const toggleSection = (key: ReportSection) =>
    setSections((prev) => (prev.includes(key) ? prev.filter((s) => s !== key) : [...prev, key]));

  const save = async () => {
    if (!form.name.trim()) {
      setFormError(t("pages.reportSchedules.nameRequired"));
      return;
    }
    const recipients = form.recipients
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (recipients.length === 0) {
      setFormError(t("pages.reportSchedules.recipientsRequired"));
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      await createReportSchedule({
        name: form.name.trim(),
        frequency: form.frequency,
        dayOfWeek: form.frequency === "WEEKLY" ? form.dayOfWeek : undefined,
        dayOfMonth: form.frequency === "MONTHLY" ? form.dayOfMonth : undefined,
        timeOfDay: form.timeOfDay || undefined,
        recipients,
        sections,
        enabled: form.enabled,
      });
      setOpen(false);
      setNotice(t("pages.reportSchedules.created"));
      await load();
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageHeader
      title={t("pages.reportSchedules.title")}
      subtitle={t("pages.reportSchedules.subtitle")}
      badge="F08"
      action={{ label: t("pages.reportSchedules.create"), onClick: openCreate, icon: <Add /> }}
    >
      {error && <FormError error={error} />}
      {notice && (
        <Alert severity="success" sx={{ mb: 2, borderRadius: "10px" }} onClose={() => setNotice("")}>
          {notice}
        </Alert>
      )}

      <Grid container spacing={2.5}>
        {loading ? (
          <Grid item xs={12}>
            <Typography color="text.secondary" py={4} textAlign="center">
              {t("common.loading")}
            </Typography>
          </Grid>
        ) : schedules.length === 0 ? (
          <Grid item xs={12}>
            <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5", p: 5, textAlign: "center" }}>
              <ScheduleSend sx={{ fontSize: 42, color: "#7B8A84", mb: 1 }} />
              <Typography fontWeight={700}>{t("pages.reportSchedules.emptyTitle")}</Typography>
              <Typography fontSize={13} color="text.secondary">
                {t("pages.reportSchedules.emptyDesc")}
              </Typography>
            </Card>
          </Grid>
        ) : (
          schedules.map((s) => (
            <Grid item xs={12} md={6} lg={4} key={s.id}>
              <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5", height: "100%" }}>
                <CardContent sx={{ p: 2.2, "&:last-child": { pb: 2.2 } }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.8 }}>
                    <CalendarMonth sx={{ color: "#557C68", fontSize: 19 }} />
                    <Typography fontWeight={800} fontSize={14} sx={{ flex: 1 }}>
                      {s.name}
                    </Typography>
                    <Chip
                      size="small"
                      label={s.enabled ? t("pages.reportSchedules.enabled") : t("pages.reportSchedules.disabled")}
                      sx={{
                        bgcolor: s.enabled ? "#EEF7F2" : "#F4F7F5",
                        color: s.enabled ? "#378568" : "#68776F",
                        fontWeight: 700,
                        fontSize: 10.5,
                      }}
                    />
                  </Box>
                  <Typography fontSize={12.5} color="text.secondary" mb={0.4}>
                    {FREQUENCY_LABELS[s.frequency] ?? s.frequency}
                    {s.frequency === "WEEKLY" && s.dayOfWeek != null ? ` · ${DAYS[s.dayOfWeek] ?? ""}` : ""}
                    {s.frequency === "MONTHLY" && s.dayOfMonth != null
                      ? ` · ${t("pages.reportSchedules.dayLabel", { day: s.dayOfMonth })}`
                      : ""}
                    {s.timeOfDay ? ` · ${s.timeOfDay}` : ""}
                  </Typography>
                  <Typography fontSize={12} color="text.secondary" mb={0.8} sx={{ wordBreak: "break-word" }}>
                    {t("pages.reportSchedules.recipients")}: {(s.recipients ?? []).join(", ") || "—"}
                  </Typography>
                  {(s.sections ?? []).length > 0 && (
                    <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap", mb: 0.8 }}>
                      {(s.sections ?? []).map((key) => (
                        <Chip
                          key={key}
                          size="small"
                          label={SECTIONS.find((x) => x.key === key)?.label ?? key}
                          sx={{ bgcolor: "#EDF3EF", color: "#557C68", fontSize: 10, height: 20 }}
                        />
                      ))}
                    </Box>
                  )}
                  <Typography fontSize={11.5} color="text.disabled">
                    {t("pages.reportSchedules.lastRun")}: {s.lastRunAt ? formatVnDateTime(s.lastRunAt) : "—"}
                  </Typography>
                  <Typography fontSize={11.5} color="text.disabled">
                    {t("pages.reportSchedules.nextRun")}: {s.nextRunAt ? formatVnDateTime(s.nextRunAt) : "—"}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))
        )}
      </Grid>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle fontWeight={800}>{t("pages.reportSchedules.dialogTitle")}</DialogTitle>
        <DialogContent dividers>
          {formError && <FormError error={formError} />}
          <Grid container spacing={1.8} sx={{ pt: 0.5 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label={t("pages.reportSchedules.name")}
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder={t("pages.reportSchedules.placeholderName")}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                label={t("pages.reportSchedules.frequency")}
                value={form.frequency}
                onChange={(e) => setForm((p) => ({ ...p, frequency: e.target.value as ReportFrequency }))}
              >
                <MenuItem value="DAILY">{t("pages.reportSchedules.freq.daily")}</MenuItem>
                <MenuItem value="WEEKLY">{t("pages.reportSchedules.freq.weekly")}</MenuItem>
                <MenuItem value="MONTHLY">{t("pages.reportSchedules.freq.monthly")}</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="time"
                label={t("pages.reportSchedules.time")}
                InputLabelProps={{ shrink: true }}
                value={form.timeOfDay}
                onChange={(e) => setForm((p) => ({ ...p, timeOfDay: e.target.value }))}
              />
            </Grid>
            {form.frequency === "WEEKLY" && (
              <Grid item xs={12} sm={6}>
                <TextField
                  select
                  fullWidth
                  label={t("pages.reportSchedules.dayOfWeek")}
                  value={form.dayOfWeek}
                  onChange={(e) => setForm((p) => ({ ...p, dayOfWeek: Number(e.target.value) }))}
                >
                  {DAYS.map((d, i) => (
                    <MenuItem key={d} value={i}>
                      {d}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
            )}
            {form.frequency === "MONTHLY" && (
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="number"
                  label={t("pages.reportSchedules.dayOfMonth")}
                  value={form.dayOfMonth}
                  onChange={(e) => setForm((p) => ({ ...p, dayOfMonth: Number(e.target.value) }))}
                  inputProps={{ min: 1, max: 28 }}
                />
              </Grid>
            )}
            <Grid item xs={12}>
              <TextField
                fullWidth
                label={t("pages.reportSchedules.recipientsLabel")}
                value={form.recipients}
                onChange={(e) => setForm((p) => ({ ...p, recipients: e.target.value }))}
                placeholder={t("pages.reportSchedules.placeholderEmail")}
              />
            </Grid>
            <Grid item xs={12}>
              <Typography fontSize={12.5} fontWeight={700} mb={0.5}>
                {t("pages.reportSchedules.sections")}
              </Typography>
              <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap" }}>
                {SECTIONS.map((s) => (
                  <FormControlLabel
                    key={s.key}
                    control={
                      <Checkbox size="small" checked={sections.includes(s.key)} onChange={() => toggleSection(s.key)} />
                    }
                    label={<Typography fontSize={12}>{s.label}</Typography>}
                    sx={{ mr: 0.5 }}
                  />
                ))}
              </Box>
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={form.enabled}
                    onChange={(e) => setForm((p) => ({ ...p, enabled: e.target.checked }))}
                  />
                }
                label={<Typography fontSize={13}>{t("pages.reportSchedules.enableNow")}</Typography>}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)} sx={{ color: "#68776F" }}>
            {t("common.cancel")}
          </Button>
          <Button
            variant="contained"
            startIcon={<ScheduleSend />}
            onClick={save}
            disabled={saving}
            sx={{ borderRadius: "8px", background: "linear-gradient(135deg,#557C68,#739886)" }}
          >
            {saving ? t("pages.reportSchedules.saving") : t("pages.reportSchedules.create")}
          </Button>
        </DialogActions>
      </Dialog>
    </PageHeader>
  );
}
