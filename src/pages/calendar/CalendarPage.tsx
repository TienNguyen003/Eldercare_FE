import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  MenuItem,
  TextField,
  Tooltip,
  Typography,
  alpha,
} from "@mui/material";
import {
  Add,
  CalendarMonth,
  ChevronLeft,
  ChevronRight,
  Delete,
  Edit,
  EventAvailable,
  Refresh,
} from "@mui/icons-material";
import type { ChangeEvent } from "react";
import { useI18n } from "../../i18n";
import PageHeader from "../../components/common/PageHeader";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import { FormError } from "../../components/v1/ui";
import {
  checkAvailability,
  createCalendarEvent,
  deleteCalendarEvent,
  getCalendarEvents,
  updateCalendarEvent,
} from "../../api/calendar";
import { errorMessage } from "../../api/client";
import { useElderlyOptions } from "../../hooks/useElderlyOptions";
import { useGetCaregiversQuery } from "../../store/api/apiSlice";
import { addDaysToDate, formatVnDate, formatVnTime, startOfWeek, todayApiDate, weekDays } from "../../utils/datetime";
import type { CalendarEvent } from "../../types/eldercare";

interface EventForm {
  type: string;
  elderlyId: number | "";
  caregiverId: number | "";
  scheduledDate: string;
  startTime: string;
  endTime: string;
  title: string;
  notes: string;
  status: string;
  taskType: string;
}
const emptyForm = (date: string): EventForm => ({
  type: "CARE_SCHEDULE",
  elderlyId: "",
  caregiverId: "",
  scheduledDate: date,
  startTime: "08:00",
  endTime: "09:00",
  title: "",
  notes: "",
  status: "SCHEDULED",
  taskType: "",
});

export default function CalendarPage() {
  const { t } = useI18n();
  const { elderlies } = useElderlyOptions();
  const { data: caregiverData } = useGetCaregiversQuery({ page: 0, size: 50 });
  const caregivers = caregiverData?.data?.content ?? [];

  const TYPE_META: Record<string, { label: string; color: string; bg: string }> = {
    CARE_SCHEDULE: { label: t("pages.calendar.type.care"), color: "#557C68", bg: "#EDF3EF" },
    CARE_TASK: { label: t("pages.calendar.type.task"), color: "#5485B8", bg: "#EEF4F8" },
    MEDICATION: { label: t("pages.calendar.type.med"), color: "#C4852A", bg: "#FBF7EE" },
  };

  const [weekStart, setWeekStart] = useState(() => startOfWeek(todayApiDate()));
  const [elderlyFilter, setElderlyFilter] = useState<number | "">("");
  const [caregiverFilter, setCaregiverFilter] = useState<number | "">("");
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<CalendarEvent | null>(null);
  const [form, setForm] = useState<EventForm>(emptyForm(todayApiDate()));
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CalendarEvent | null>(null);
  const [formError, setFormError] = useState<unknown>(null);
  const [availability, setAvailability] = useState<string>("");
  const [checking, setChecking] = useState(false);

  const days = useMemo(() => weekDays(weekStart), [weekStart]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getCalendarEvents({
        start: `${weekStart}T00:00:00`,
        end: `${addDaysToDate(weekStart, 6)}T23:59:59`,
        elderlyId: elderlyFilter || undefined,
        caregiverId: caregiverFilter || undefined,
      });
      setEvents(data ?? []);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [weekStart, elderlyFilter, caregiverFilter]);
  useEffect(() => {
    load();
  }, [load]);

  const openCreate = (date?: string) => {
    setEditing(null);
    setForm(emptyForm(date ?? weekStart));
    setFormError(null);
    setAvailability("");
    setDialogOpen(true);
  };
  const openEdit = (event: CalendarEvent) => {
    if (!event.editable || event.type === "MEDICATION") return;
    setEditing(event);
    setForm({
      type: event.type,
      elderlyId: event.elderlyId ?? "",
      caregiverId: event.caregiverId ?? "",
      scheduledDate: event.start.slice(0, 10),
      startTime: event.start.slice(11, 16),
      endTime: event.end.slice(11, 16),
      title: event.title ?? "",
      notes: event.note ?? "",
      status: event.status ?? "SCHEDULED",
      taskType: "",
    });
    setFormError(null);
    setAvailability("");
    setDialogOpen(true);
  };

  const set = (key: keyof EventForm) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const check = async () => {
    if (!form.caregiverId) {
      setAvailability(t("pages.calendar.checkNeed"));
      return;
    }
    setChecking(true);
    setAvailability("");
    try {
      const free = await checkAvailability({
        caregiverId: Number(form.caregiverId),
        start: `${form.scheduledDate}T${form.startTime}:00`,
        end: `${form.scheduledDate}T${form.endTime}:00`,
        excludeId: editing?.type === "CARE_SCHEDULE" ? editing.sourceId : undefined,
      });
      setAvailability(free ? t("pages.calendar.free") : t("pages.calendar.busy"));
    } catch (err) {
      setAvailability(errorMessage(err));
    } finally {
      setChecking(false);
    }
  };

  const save = async () => {
    if (!form.elderlyId) {
      setFormError(t("pages.calendar.needElderly"));
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      if (editing)
        await updateCalendarEvent(editing.id, {
          caregiverId: form.caregiverId || null,
          scheduledDate: form.scheduledDate,
          startTime: form.startTime,
          endTime: form.endTime,
          title: form.title || undefined,
          notes: form.notes || undefined,
          status: form.status || undefined,
          taskType: form.taskType || undefined,
        });
      else
        await createCalendarEvent({
          type: form.type,
          elderlyId: Number(form.elderlyId),
          caregiverId: form.caregiverId || null,
          scheduledDate: form.scheduledDate,
          startTime: form.startTime,
          endTime: form.endTime,
          title: form.title || undefined,
          notes: form.notes || undefined,
          taskType: form.taskType || null,
        });
      setDialogOpen(false);
      await load();
    } catch (err) {
      setFormError(err);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteCalendarEvent(deleteTarget.id);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setError(err);
    } finally {
      setDeleting(false);
    }
  };
  const eventsByDay = (day: string) =>
    events.filter((e) => (e.start ?? "").slice(0, 10) === day).sort((a, b) => a.start.localeCompare(b.start));

  return (
    <PageHeader
      title={t("pages.calendar.title")}
      subtitle={t("pages.calendar.subtitle")}
      badge="F02"
      action={{ label: t("pages.calendar.add"), onClick: () => openCreate(), icon: <Add /> }}
    >
      <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5", mb: 2.5 }}>
        <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
          <Grid container spacing={1.5} alignItems="center">
            <Grid item xs={12} sm={4} md={3}>
              <TextField
                select
                fullWidth
                label={t("nav.elderly")}
                value={elderlyFilter}
                onChange={(e) => setElderlyFilter(e.target.value ? Number(e.target.value) : "")}
              >
                <MenuItem value="">{t("common.all")}</MenuItem>
                {elderlies.map((e) => (
                  <MenuItem key={e.id} value={e.id}>
                    {e.fullName}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={4} md={3}>
              <TextField
                select
                fullWidth
                label={t("pages.careSchedules.col.caregiver")}
                value={caregiverFilter}
                onChange={(e) => setCaregiverFilter(e.target.value ? Number(e.target.value) : "")}
              >
                <MenuItem value="">{t("common.all")}</MenuItem>
                {caregivers.map((c) => (
                  <MenuItem key={c.id} value={c.id}>
                    {c.fullName}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={4} md={6}>
              <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end", alignItems: "center", flexWrap: "wrap" }}>
                <IconButton
                  onClick={() => setWeekStart(addDaysToDate(weekStart, -7))}
                  sx={{ bgcolor: "#F4F7F5" }}
                  aria-label={t("pages.calendar.prevWeek")}
                >
                  <ChevronLeft />
                </IconButton>
                <Button
                  onClick={() => setWeekStart(startOfWeek(todayApiDate()))}
                  sx={{ textTransform: "none", fontWeight: 700 }}
                >
                  {t("pages.calendar.thisWeek")}
                </Button>
                <IconButton
                  onClick={() => setWeekStart(addDaysToDate(weekStart, 7))}
                  sx={{ bgcolor: "#F4F7F5" }}
                  aria-label={t("pages.calendar.nextWeek")}
                >
                  <ChevronRight />
                </IconButton>
                <Button variant="outlined" startIcon={<Refresh />} onClick={load} sx={{ borderRadius: "8px" }}>
                  {t("common.refresh")}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {error !== null && <FormError error={error} />}

      <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5", overflow: "hidden" }}>
        <Box
          sx={{ px: 2.5, py: 1.8, borderBottom: "1px solid #E4EAE5", display: "flex", alignItems: "center", gap: 1 }}
        >
          <CalendarMonth sx={{ color: "#557C68", fontSize: 20 }} />
          <Typography fontWeight={800} fontSize={14}>
            {formatVnDate(days[0])} – {formatVnDate(days[6])}
          </Typography>
          <Box sx={{ flex: 1 }} />
          {loading && <CircularProgress size={18} sx={{ color: "#557C68" }} />}
        </Box>
        <Grid container sx={{ borderLeft: "1px solid transparent" }}>
          {days.map((day) => {
            const dayEvents = eventsByDay(day);
            const isToday = day === todayApiDate();
            return (
              <Grid
                item
                xs={12}
                sm={6}
                md={12 / 7}
                key={day}
                sx={{
                  minHeight: 220,
                  borderRight: "1px solid #EDF1EE",
                  borderBottom: "1px solid #EDF1EE",
                  bgcolor: isToday ? alpha("#557C68", 0.03) : "#fff",
                }}
              >
                <Box
                  sx={{
                    px: 1.2,
                    py: 1,
                    borderBottom: "1px solid #F4F7F5",
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                  }}
                >
                  <Typography fontSize={12} fontWeight={800} color={isToday ? "#557C68" : "text.primary"}>
                    {formatVnDate(day)}
                  </Typography>
                  <Box sx={{ flex: 1 }} />
                  <IconButton
                    size="small"
                    onClick={() => openCreate(day)}
                    sx={{ width: 24, height: 24, bgcolor: "#F4F7F5" }}
                  >
                    <Add sx={{ fontSize: 14 }} />
                  </IconButton>
                </Box>
                <Box sx={{ p: 1, display: "flex", flexDirection: "column", gap: 0.8 }}>
                  {dayEvents.length === 0 ? (
                    <Typography fontSize={11.5} color="text.disabled" sx={{ py: 1 }}>
                      {t("pages.calendar.noEvents")}
                    </Typography>
                  ) : (
                    dayEvents.map((ev) => {
                      const meta = TYPE_META[ev.type] ?? { label: ev.type, color: "#68776F", bg: "#F4F7F5" };
                      return (
                        <Box
                          key={ev.id}
                          sx={{
                            p: 0.9,
                            borderRadius: "8px",
                            bgcolor: meta.bg,
                            border: `1px solid ${alpha(meta.color, 0.18)}`,
                            cursor: ev.editable ? "pointer" : "default",
                          }}
                          onClick={() => openEdit(ev)}
                        >
                          <Typography fontSize={10.5} fontWeight={800} color={meta.color}>
                            {formatVnTime(ev.start.slice(11, 16))} - {formatVnTime(ev.end.slice(11, 16))}
                          </Typography>
                          <Typography fontSize={12} fontWeight={700} color="text.primary" noWrap>
                            {ev.title}
                          </Typography>
                          {ev.caregiverName && (
                            <Typography fontSize={10.5} color="text.secondary" noWrap>
                              {ev.caregiverName}
                            </Typography>
                          )}
                          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.4 }}>
                            <Chip
                              size="small"
                              label={meta.label}
                              sx={{ height: 18, fontSize: 9.5, bgcolor: "#fff", color: meta.color }}
                            />
                            {ev.editable && (
                              <Box sx={{ ml: "auto", display: "flex" }}>
                                <Tooltip title={t("common.edit")}>
                                  <IconButton
                                    size="small"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      openEdit(ev);
                                    }}
                                    sx={{ width: 22, height: 22 }}
                                  >
                                    <Edit sx={{ fontSize: 12 }} />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title={t("common.delete")}>
                                  <IconButton
                                    size="small"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setDeleteTarget(ev);
                                    }}
                                    sx={{ width: 22, height: 22, color: "#D65C5C" }}
                                  >
                                    <Delete sx={{ fontSize: 12 }} />
                                  </IconButton>
                                </Tooltip>
                              </Box>
                            )}
                          </Box>
                        </Box>
                      );
                    })
                  )}
                </Box>
              </Grid>
            );
          })}
        </Grid>
      </Card>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle fontWeight={800}>
          {editing ? t("pages.calendar.dialogEdit") : t("pages.calendar.dialogNew")}
        </DialogTitle>
        <DialogContent dividers>
          {formError !== null && <FormError error={formError} />}
          <Grid container spacing={1.8} sx={{ pt: 0.5 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                label={t("pages.calendar.field.type")}
                value={form.type}
                onChange={set("type")}
                disabled={!!editing}
              >
                <MenuItem value="CARE_SCHEDULE">{t("pages.calendar.type.care")}</MenuItem>
                <MenuItem value="CARE_TASK">{t("pages.calendar.type.task")}</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                label={t("nav.elderly")}
                value={form.elderlyId}
                onChange={(e) => setForm((p) => ({ ...p, elderlyId: Number(e.target.value) }))}
                disabled={!!editing}
              >
                {elderlies.map((e) => (
                  <MenuItem key={e.id} value={e.id}>
                    {e.fullName}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                label={t("pages.careSchedules.col.caregiver")}
                value={form.caregiverId}
                onChange={(e) => setForm((p) => ({ ...p, caregiverId: e.target.value ? Number(e.target.value) : "" }))}
              >
                <MenuItem value="">{t("pages.careSchedules.none")}</MenuItem>
                {caregivers.map((c) => (
                  <MenuItem key={c.id} value={c.id}>
                    {c.fullName}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="date"
                label={t("pages.calendar.field.date")}
                InputLabelProps={{ shrink: true }}
                value={form.scheduledDate}
                onChange={set("scheduledDate")}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                type="time"
                label={t("pages.calendar.field.start")}
                InputLabelProps={{ shrink: true }}
                value={form.startTime}
                onChange={set("startTime")}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                type="time"
                label={t("pages.calendar.field.end")}
                InputLabelProps={{ shrink: true }}
                value={form.endTime}
                onChange={set("endTime")}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label={t("pages.calendar.field.title")} value={form.title} onChange={set("title")} />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                minRows={2}
                label={t("pages.calendar.field.notes")}
                value={form.notes}
                onChange={set("notes")}
              />
            </Grid>
            <Grid item xs={12}>
              <Box sx={{ display: "flex", gap: 1, alignItems: "center", flexWrap: "wrap" }}>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<EventAvailable />}
                  onClick={check}
                  disabled={checking}
                  sx={{ borderRadius: "10px" }}
                >
                  {t("pages.calendar.check")}
                </Button>
                {availability && (
                  <Typography fontSize={12.5} color={availability === t("pages.calendar.free") ? "#378568" : "#D65C5C"}>
                    {availability}
                  </Typography>
                )}
              </Box>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDialogOpen(false)} sx={{ color: "#68776F" }}>
            {t("common.cancel")}
          </Button>
          <Button
            variant="contained"
            onClick={save}
            disabled={saving}
            sx={{ borderRadius: "8px", background: "linear-gradient(135deg,#557C68,#739886)" }}
          >
            {saving ? t("common.saving") : editing ? t("common.save") : t("common.create")}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={remove}
        isDeleting={deleting}
        message={t("pages.calendar.deleteMsg")}
      />
    </PageHeader>
  );
}
