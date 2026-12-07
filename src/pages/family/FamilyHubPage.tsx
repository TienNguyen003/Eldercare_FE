import { useCallback, useEffect, useState } from 'react';
import {
  Alert, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent,
  DialogTitle, Grid, MenuItem, TextField, Typography,
} from '@mui/material';
import {
  Add, FamilyRestroom, PendingActions, Refresh, TaskAlt, ThumbUp, Cancel,
} from '@mui/icons-material';
import { Link as RouterLink } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import { FormError, StatCard } from '../../components/v1/ui';
import {
  createFamilyRequest, getFamilyElderlies, getFamilyRequestSummary, getFamilyRequests,
} from '../../api/family';
import { errorMessage } from '../../api/client';
import { formatVnDateTime, todayApiDate } from '../../utils/datetime';
import type {
  ElderlySummary, FamilyRequest, FamilyRequestSummary, FamilyRequestType, PagedData,
} from '../../types/eldercare';

const REQUEST_TYPES: Record<string, string> = {
  SERVICE_CHANGE: 'Thay đổi dịch vụ',
  SHIFT_INCREASE: 'Tăng ca',
  SHIFT_DECREASE: 'Giảm ca',
  FEEDBACK: 'Phản hồi',
  OTHER: 'Khác',
};

const STATUS_META: Record<string, { label: string; color: string; bg: string }> = {
  PENDING: { label: 'Chờ xử lý', color: '#C4852A', bg: '#FBF7EE' },
  IN_REVIEW: { label: 'Đang xem xét', color: '#5485B8', bg: '#EEF4F8' },
  APPROVED: { label: 'Đã duyệt', color: '#378568', bg: '#EEF7F2' },
  REJECTED: { label: 'Từ chối', color: '#D65C5C', bg: '#FBF1F1' },
  CANCELLED: { label: 'Đã hủy', color: '#68776F', bg: '#F4F7F5' },
};

export function FamilyRequestStatusChip({ status }: { status: string }) {
  const meta = STATUS_META[status] ?? { label: status, color: '#68776F', bg: '#F4F7F5' };
  return <Chip size="small" label={meta.label} sx={{ bgcolor: meta.bg, color: meta.color, fontWeight: 700, fontSize: 11, borderRadius: '9px' }} />;
}

export default function FamilyHubPage() {
  const [elderlies, setElderlies] = useState<ElderlySummary[]>([]);
  const [summary, setSummary] = useState<FamilyRequestSummary | null>(null);
  const [requests, setRequests] = useState<PagedData<FamilyRequest> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({
    elderlyId: '' as number | '',
    type: 'SERVICE_CHANGE',
    title: '',
    content: '',
    desiredDate: todayApiDate(),
  });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [elderlyPage, summaryData, requestPage] = await Promise.all([
        getFamilyElderlies({ page: 0, size: 50 }),
        getFamilyRequestSummary(),
        getFamilyRequests({ page: 0, size: 20 }),
      ]);
      setElderlies(elderlyPage.content ?? []);
      setSummary(summaryData);
      setRequests(requestPage);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = (elderlyId?: number) => {
    setForm({
      elderlyId: elderlyId ?? (elderlies[0]?.id ?? ''),
      type: 'SERVICE_CHANGE',
      title: '',
      content: '',
      desiredDate: todayApiDate(),
    });
    setFormError('');
    setDialogOpen(true);
  };

  const save = async () => {
    if (!form.elderlyId) {
      setFormError('Vui lòng chọn người cao tuổi.');
      return;
    }
    if (!form.title.trim() || !form.content.trim()) {
      setFormError('Vui lòng nhập tiêu đề và nội dung yêu cầu.');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      await createFamilyRequest({
        elderlyId: Number(form.elderlyId),
        type: form.type as FamilyRequestType,
        title: form.title.trim(),
        content: form.content.trim(),
        desiredDate: form.desiredDate || undefined,
      });
      setDialogOpen(false);
      setNotice('Đã gửi yêu cầu tới trung tâm chăm sóc.');
      await load();
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const rows = requests?.content ?? [];

  return (
    <PageHeader
      title="Cổng gia đình"
      subtitle="Người thân, yêu cầu dịch vụ và văn bản đồng ý điện tử"
      badge="F07"
      action={{ label: 'Gửi yêu cầu', onClick: () => openCreate(), icon: <Add /> }}
    >
      {error && <FormError error={error} />}
      {notice && <Alert severity="success" sx={{ mb: 2, borderRadius: '10px' }} onClose={() => setNotice('')}>{notice}</Alert>}

      <Grid container spacing={2.5} mb={3}>
        <Grid item xs={6} md={3}><StatCard label="Chờ xử lý" value={summary?.pending ?? 0} icon={<PendingActions />} color="#C4852A" bg="#FBF7EE" /></Grid>
        <Grid item xs={6} md={3}><StatCard label="Đang xem xét" value={summary?.inReview ?? 0} icon={<Refresh />} color="#5485B8" bg="#EEF4F8" /></Grid>
        <Grid item xs={6} md={3}><StatCard label="Đã duyệt" value={summary?.approved ?? 0} icon={<ThumbUp />} color="#378568" bg="#EEF7F2" /></Grid>
        <Grid item xs={6} md={3}><StatCard label="Từ chối" value={summary?.rejected ?? 0} icon={<Cancel />} color="#D65C5C" bg="#FBF1F1" /></Grid>
      </Grid>

      <Grid container spacing={2.5}>
        <Grid item xs={12} lg={5}>
          <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5' }}>
            <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <FamilyRestroom sx={{ color: '#557C68' }} />
                <Typography fontWeight={800} flex={1}>Người thân của tôi</Typography>
                <Button size="small" onClick={load} startIcon={<Refresh sx={{ fontSize: 15 }} />} sx={{ textTransform: 'none' }}>Làm mới</Button>
              </Box>
              {loading ? (
                <Typography fontSize={13} color="text.secondary" py={2}>Đang tải…</Typography>
              ) : elderlies.length === 0 ? (
                <Typography fontSize={13} color="text.secondary" py={2}>Chưa có người thân được liên kết.</Typography>
              ) : elderlies.map((e) => (
                <Box key={e.id} sx={{ p: 1.5, border: '1px solid #E4EAE5', borderRadius: '10px', mb: 1.2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography fontWeight={700} fontSize={13.5} noWrap>{e.fullName}</Typography>
                      <Typography fontSize={11.5} color="text.secondary">{e.code}{e.status ? ` · ${e.status}` : ''}</Typography>
                    </Box>
                    <Button size="small" onClick={() => openCreate(e.id)} sx={{ textTransform: 'none', fontSize: 12 }}>Yêu cầu</Button>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                    <Button size="small" component={RouterLink} to={`/consents?elderlyId=${e.id}`} sx={{ textTransform: 'none', fontSize: 11.5 }}>Văn bản đồng ý</Button>
                    <Button size="small" component={RouterLink} to="/billing/debt" sx={{ textTransform: 'none', fontSize: 11.5 }}>Công nợ</Button>
                  </Box>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={7}>
          <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5' }}>
            <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <TaskAlt sx={{ color: '#557C68' }} />
                <Typography fontWeight={800} flex={1}>Yêu cầu gần đây</Typography>
                <Button size="small" component={RouterLink} to="/family/requests" sx={{ textTransform: 'none' }}>Quản lý</Button>
              </Box>
              {rows.length === 0 ? (
                <Typography fontSize={13} color="text.secondary" py={3} textAlign="center">Chưa có yêu cầu nào</Typography>
              ) : rows.map((r) => (
                <Box key={r.id} sx={{ py: 1.3, borderBottom: '1px solid #F4F7F5' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.3, flexWrap: 'wrap' }}>
                    <Typography fontWeight={700} fontSize={13.5}>{r.title}</Typography>
                    <FamilyRequestStatusChip status={r.status} />
                  </Box>
                  <Typography fontSize={12.5} color="text.secondary" noWrap>{r.content}</Typography>
                  <Typography fontSize={11.5} color="text.disabled">
                    {r.elderlyName} · {REQUEST_TYPES[r.type] ?? r.type} · {formatVnDateTime(r.createdAt)}
                  </Typography>
                  {r.responseNote && (
                    <Typography fontSize={12} color={r.status === 'APPROVED' ? '#378568' : '#D65C5C'} mt={0.4}>
                      Phản hồi: {r.responseNote}
                    </Typography>
                  )}
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle fontWeight={800}>Gửi yêu cầu tới trung tâm</DialogTitle>
        <DialogContent dividers>
          {formError && <FormError error={formError} />}
          <Grid container spacing={1.8} sx={{ pt: 0.5 }}>
            <Grid item xs={12} sm={6}>
              <TextField select fullWidth label="Người cao tuổi" value={form.elderlyId} onChange={(e) => setForm((p) => ({ ...p, elderlyId: Number(e.target.value) }))}>
                {elderlies.map((e) => <MenuItem key={e.id} value={e.id}>{e.fullName}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField select fullWidth label="Loại yêu cầu" value={form.type} onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}>
                {Object.entries(REQUEST_TYPES).map(([key, label]) => <MenuItem key={key} value={key}>{label}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Tiêu đề" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth multiline minRows={3} label="Nội dung" value={form.content} onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth type="date" label="Ngày mong muốn" InputLabelProps={{ shrink: true }} value={form.desiredDate} onChange={(e) => setForm((p) => ({ ...p, desiredDate: e.target.value }))} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDialogOpen(false)} sx={{ color: '#68776F' }}>Hủy</Button>
          <Button variant="contained" onClick={save} disabled={saving} sx={{ borderRadius: '11px', background: 'linear-gradient(135deg,#557C68,#739886)' }}>
            {saving ? 'Đang gửi…' : 'Gửi yêu cầu'}
          </Button>
        </DialogActions>
      </Dialog>
    </PageHeader>
  );
}
