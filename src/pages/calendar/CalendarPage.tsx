import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert, Box, Button, Card, CardContent, Chip, CircularProgress, Dialog, DialogActions,
  DialogContent, DialogTitle, Grid, IconButton, MenuItem, TextField, Tooltip, Typography, alpha,
} from '@mui/material';
import {
  Add, CalendarMonth, ChevronLeft, ChevronRight, Delete, Edit, EventAvailable, Refresh,
} from '@mui/icons-material';
import PageHeader from '../../components/common/PageHeader';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { FormError } from '../../components/v1/ui';
import type { ChangeEvent } from 'react';
import {
  checkAvailability, createCalendarEvent, deleteCalendarEvent, getCalendarEvents, updateCalendarEvent,
} from '../../api/calendar';
import { errorMessage } from '../../api/client';
import { useElderlyOptions } from '../../hooks/useElderlyOptions';
import { useGetCaregiversQuery } from '../../store/api/apiSlice';
import { addDaysToDate, formatVnDate, formatVnTime, startOfWeek, todayApiDate, weekDays } from '../../utils/datetime';
import type { CalendarEvent } from '../../types/eldercare';

const TYPE_META: Record<string, { label: string; color: string; bg: string }> = {
  CARE_SCHEDULE: { label: 'Ca chăm sóc', color: '#557C68', bg: '#EDF3EF' },
  CARE_TASK: { label: 'Công việc', color: '#5485B8', bg: '#EEF4F8' },
  MEDICATION: { label: 'Thuốc', color: '#C4852A', bg: '#FBF7EE' },
};

interface EventForm {
  type: string;
  elderlyId: number | '';
  caregiverId: number | '';
  scheduledDate: string;
  startTime: string;
  endTime: string;
  title: string;
  notes: string;
  status: string;
  taskType: string;
}

const emptyForm = (date: string): EventForm => ({
  type: 'CARE_SCHEDULE',
  elderlyId: '',
  caregiverId: '',
  scheduledDate: date,
  startTime: '08:00',
  endTime: '09:00',
  title: '',
  notes: '',
  status: 'SCHEDULED',
  taskType: '',
});

export default function CalendarPage() {
  const { elderlies } = useElderlyOptions();
  const { data: caregiverData } = useGetCaregiversQuery({ page: 0, size: 50 });
  const caregivers = caregiverData?.data?.content ?? [];

  const [weekStart, setWeekStart] = useState(() => startOfWeek(todayApiDate()));
  const [elderlyFilter, setElderlyFilter] = useState<number | ''>('');
  const [caregiverFilter, setCaregiverFilter] = useState<number | ''>('');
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
  const [availability, setAvailability] = useState<string>('');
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
    setAvailability('');
    setDialogOpen(true);
  };

  const openEdit = (event: CalendarEvent) => {
    if (!event.editable || event.type === 'MEDICATION') return;
    setEditing(event);
    setForm({
      type: event.type,
      elderlyId: event.elderlyId ?? '',
      caregiverId: event.caregiverId ?? '',
      scheduledDate: event.start.slice(0, 10),
      startTime: event.start.slice(11, 16),
      endTime: event.end.slice(11, 16),
      title: event.title ?? '',
      notes: event.note ?? '',
      status: event.status ?? 'SCHEDULED',
      taskType: '',
    });
    setFormError(null);
    setAvailability('');
    setDialogOpen(true);
  };

  const set = (key: keyof EventForm) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const check = async () => {
    if (!form.caregiverId) {
      setAvailability('Chọn nhân viên chăm sóc trước khi kiểm tra.');
      return;
    }
    setChecking(true);
    setAvailability('');
    try {
      const free = await checkAvailability({
        caregiverId: Number(form.caregiverId),
        start: `${form.scheduledDate}T${form.startTime}:00`,
        end: `${form.scheduledDate}T${form.endTime}:00`,
        excludeId: editing?.type === 'CARE_SCHEDULE' ? editing.sourceId : undefined,
      });
      setAvailability(free ? 'Nhân viên rảnh trong khung giờ này.' : 'Nhân viên đã có ca trùng khung giờ này.');
    } catch (err) {
      setAvailability(errorMessage(err));
    } finally {
      setChecking(false);
    }
  };

  const save = async () => {
    if (!form.elderlyId) {
      setFormError('Vui lòng chọn người cao tuổi.');
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      if (editing) {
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
      } else {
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
      }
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
    events
      .filter((e) => (e.start ?? '').slice(0, 10) === day)
      .sort((a, b) => a.start.localeCompare(b.start));

  return (
    <PageHeader
      title="Lịch chăm sóc trực quan"
      subtitle="Ca chăm sóc, công việc và lịch uống thuốc theo tuần"
      badge="F02"
      action={{ label: 'Thêm sự kiện', onClick: () => openCreate(), icon: <Add /> }}
    >
      <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', mb: 2.5 }}>
        <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
          <Grid container spacing={1.5} alignItems="center">
            <Grid item xs={12} sm={4} md={3}>
              <TextField select fullWidth label="Người cao tuổi" value={elderlyFilter} onChange={(e) => setElderlyFilter(e.target.value ? Number(e.target.value) : '')}>
                <MenuItem value="">Tất cả</MenuItem>
                {elderlies.map((e) => <MenuItem key={e.id} value={e.id}>{e.fullName}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={4} md={3}>
              <TextField select fullWidth label="Nhân viên" value={caregiverFilter} onChange={(e) => setCaregiverFilter(e.target.value ? Number(e.target.value) : '')}>
                <MenuItem value="">Tất cả</MenuItem>
                {caregivers.map((c) => <MenuItem key={c.id} value={c.id}>{c.fullName}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={4} md={6}>
              <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', alignItems: 'center', flexWrap: 'wrap' }}>
                <IconButton onClick={() => setWeekStart(addDaysToDate(weekStart, -7))} sx={{ bgcolor: '#F4F7F5' }} aria-label="Tuần trước">
                  <ChevronLeft />
                </IconButton>
                <Button onClick={() => setWeekStart(startOfWeek(todayApiDate()))} sx={{ textTransform: 'none', fontWeight: 700 }}>Tuần này</Button>
                <IconButton onClick={() => setWeekStart(addDaysToDate(weekStart, 7))} sx={{ bgcolor: '#F4F7F5' }} aria-label="Tuần sau">
                  <ChevronRight />
                </IconButton>
                <Button variant="outlined" startIcon={<Refresh />} onClick={load} sx={{ borderRadius: '11px' }}>Làm mới</Button>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {error !== null && <FormError error={error} />}

      <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', overflow: 'hidden' }}>
        <Box sx={{ px: 2.5, py: 1.8, borderBottom: '1px solid #E4EAE5', display: 'flex', alignItems: 'center', gap: 1 }}>
          <CalendarMonth sx={{ color: '#557C68', fontSize: 20 }} />
          <Typography fontWeight={800} fontSize={14}>
            {formatVnDate(days[0])} – {formatVnDate(days[6])}
          </Typography>
          <Box sx={{ flex: 1 }} />
          {loading && <CircularProgress size={18} sx={{ color: '#557C68' }} />}
          {Object.entries(TYPE_META).map(([key, meta]) => (
            <Chip key={key} size="small" label={meta.label} sx={{ bgcolor: meta.bg, color: meta.color, fontWeight: 700, fontSize: 10.5 }} />
          ))}
        </Box>

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(1, 1fr)', md: 'repeat(7, minmax(0, 1fr))' } }}>
          {days.map((day, idx) => {
            const dayEvents = eventsByDay(day);
            const isToday = day === todayApiDate();
            return (
              <Box
                key={day}
                sx={{
                  minHeight: { xs: 110, md: 300 },
                  borderRight: { md: idx < 6 ? '1px solid #E4EAE5' : 'none' },
                  borderBottom: { xs: idx < 6 ? '1px solid #E4EAE5' : 'none', md: 'none' },
                  bgcolor: isToday ? alpha('#557C68', 0.035) : '#fff',
                  p: 1.2,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                  <Box>
                    <Typography fontSize={10.5} color="text.disabled" textTransform="uppercase" fontWeight={700}>
                      {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'][idx]}
                    </Typography>
                    <Typography fontWeight={800} fontSize={14} color={isToday ? '#557C68' : '#24352E'}>
                      {day.slice(8, 10)}/{day.slice(5, 7)}
                    </Typography>
                  </Box>
                  <Tooltip title="Thêm sự kiện ngày này">
                    <IconButton size="small" onClick={() => openCreate(day)} sx={{ width: 24, height: 24, color: '#7B8A84' }}>
                      <Add sx={{ fontSize: 15 }} />
                    </IconButton>
                  </Tooltip>
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.7 }}>
                  {dayEvents.length === 0 && (
                    <Typography fontSize={11.5} color="text.disabled" sx={{ py: 1 }}>—</Typography>
                  )}
                  {dayEvents.map((event) => {
                    const meta = TYPE_META[event.type] ?? { label: event.type, color: '#68776F', bg: '#F4F7F5' };
                    const editable = event.editable && event.type !== 'MEDICATION';
                    return (
                      <Box
                        key={event.id}
                        onClick={() => openEdit(event)}
                        sx={{
                          bgcolor: meta.bg,
                          borderLeft: `3px solid ${meta.color}`,
                          borderRadius: '7px',
                          p: 0.7,
                          cursor: editable ? 'pointer' : 'default',
                          '&:hover': editable ? { filter: 'brightness(0.97)' } : undefined,
                        }}
                      >
                        <Typography fontSize={11.5} fontWeight={700} color={meta.color} noWrap>{event.title}</Typography>
                        <Typography fontSize={10.5} color="text.secondary" noWrap>
                          {formatVnTime(event.start)} – {formatVnTime(event.end)}
                        </Typography>
                        {event.caregiverName && <Typography fontSize={10.5} color="text.disabled" noWrap>{event.caregiverName}</Typography>}
                        {editable && (
                          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.2, mt: 0.2 }}>
                            <Tooltip title="Sửa">
                              <IconButton size="small" onClick={(e) => { e.stopPropagation(); openEdit(event); }}
                                sx={{ bgcolor: '#FBF7EE', color: '#C4852A', '&:hover': { bgcolor: '#FEF3C7' } }}>
                                <Edit fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Xóa">
                              <IconButton size="small" onClick={(e) => { e.stopPropagation(); setDeleteTarget(event); }}
                                sx={{ bgcolor: '#FBF1F1', color: '#D65C5C', '&:hover': { bgcolor: '#FEE2E2' } }}>
                                <Delete fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        )}
                      </Box>
                    );
                  })}
                </Box>
              </Box>
            );
          })}
        </Box>
      </Card>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle fontWeight={800}>{editing ? 'Cập nhật sự kiện' : 'Thêm sự kiện lịch'}</DialogTitle>
        <DialogContent dividers>
          {formError !== null && <FormError error={formError} />}
          <Grid container spacing={1.8} sx={{ pt: 0.5 }}>
            {!editing && (
              <Grid item xs={12} sm={6}>
                <TextField select fullWidth label="Loại sự kiện" value={form.type} onChange={set('type')}>
                  <MenuItem value="CARE_SCHEDULE">Ca chăm sóc</MenuItem>
                  <MenuItem value="CARE_TASK">Công việc</MenuItem>
                </TextField>
              </Grid>
            )}
            <Grid item xs={12} sm={editing ? 12 : 6}>
              <TextField select fullWidth label="Người cao tuổi" value={form.elderlyId} onChange={(e) => setForm((p) => ({ ...p, elderlyId: Number(e.target.value) }))}>
                {elderlies.map((e) => <MenuItem key={e.id} value={e.id}>{e.fullName}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField select fullWidth label="Nhân viên chăm sóc" value={form.caregiverId} onChange={(e) => setForm((p) => ({ ...p, caregiverId: e.target.value ? Number(e.target.value) : '' }))}>
                <MenuItem value="">Chưa phân công</MenuItem>
                {caregivers.map((c) => <MenuItem key={c.id} value={c.id}>{c.fullName}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth type="date" label="Ngày" InputLabelProps={{ shrink: true }} value={form.scheduledDate} onChange={set('scheduledDate')} />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField fullWidth type="time" label="Bắt đầu" InputLabelProps={{ shrink: true }} value={form.startTime} onChange={set('startTime')} />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField fullWidth type="time" label="Kết thúc" InputLabelProps={{ shrink: true }} value={form.endTime} onChange={set('endTime')} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Tiêu đề" value={form.title} onChange={set('title')} placeholder="Ví dụ: Ca chăm sóc buổi sáng" />
            </Grid>
            {form.type === 'CARE_TASK' && (
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Loại công việc" value={form.taskType} onChange={set('taskType')} placeholder="Vệ sinh, ăn uống…" />
              </Grid>
            )}
            {editing && (
              <Grid item xs={12} sm={6}>
                <TextField select fullWidth label="Trạng thái" value={form.status} onChange={set('status')}>
                  <MenuItem value="SCHEDULED">Đã lên lịch</MenuItem>
                  <MenuItem value="IN_PROGRESS">Đang thực hiện</MenuItem>
                  <MenuItem value="COMPLETED">Hoàn thành</MenuItem>
                  <MenuItem value="CANCELLED">Đã hủy</MenuItem>
                </TextField>
              </Grid>
            )}
            <Grid item xs={12}>
              <TextField fullWidth multiline minRows={2} label="Ghi chú" value={form.notes} onChange={set('notes')} />
            </Grid>
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                <Button size="small" variant="outlined" startIcon={<EventAvailable />} onClick={check} disabled={checking} sx={{ borderRadius: '10px', textTransform: 'none' }}>
                  {checking ? 'Đang kiểm tra…' : 'Kiểm tra trùng ca'}
                </Button>
                {availability && (
                  <Alert severity={availability.includes('rảnh') ? 'success' : 'warning'} sx={{ py: 0, borderRadius: '10px', flex: 1 }}>
                    {availability}
                  </Alert>
                )}
              </Box>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          {editing && (
            <Button onClick={() => { setDialogOpen(false); setDeleteTarget(editing); }} color="error" startIcon={<Delete />} sx={{ mr: 'auto' }}>
              Xóa
            </Button>
          )}
          <Button onClick={() => setDialogOpen(false)} sx={{ color: '#68776F' }}>Hủy</Button>
          <Button variant="contained" onClick={save} disabled={saving} sx={{ borderRadius: '11px', background: 'linear-gradient(135deg,#557C68,#739886)' }}>
            {saving ? 'Đang lưu…' : 'Lưu'}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={remove}
        isDeleting={deleting} message={`Xóa "${deleteTarget?.title ?? 'sự kiện này'}"? Hành động này không thể hoàn tác.`} />
    </PageHeader>
  );
}
