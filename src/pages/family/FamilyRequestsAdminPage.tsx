import { useCallback, useEffect, useState } from 'react';
import {
  Alert, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent,
  DialogTitle, Grid, MenuItem, TextField, Typography,
} from '@mui/material';
import { Cancel, PendingActions, Refresh, ThumbUp, TaskAlt } from '@mui/icons-material';
import PageHeader from '../../components/common/PageHeader';
import { FormError, StatCard } from '../../components/v1/ui';
import { getFamilyRequests, getFamilyRequestSummary, respondFamilyRequest } from '../../api/family';
import { errorMessage } from '../../api/client';
import { useElderlyOptions } from '../../hooks/useElderlyOptions';
import { formatVnDateTime } from '../../utils/datetime';
import type { FamilyRequest, FamilyRequestSummary, PagedData } from '../../types/eldercare';
import { FamilyRequestStatusChip } from './FamilyHubPage';

const TYPE_LABELS: Record<string, string> = {
  SERVICE_CHANGE: 'Thay đổi dịch vụ',
  SHIFT_INCREASE: 'Tăng ca',
  SHIFT_DECREASE: 'Giảm ca',
  FEEDBACK: 'Phản hồi',
  OTHER: 'Khác',
};

export default function FamilyRequestsAdminPage() {
  const { elderlies } = useElderlyOptions();
  const [status, setStatus] = useState('');
  const [elderlyId, setElderlyId] = useState<number | ''>('');
  const [page, setPage] = useState(0);
  const [data, setData] = useState<PagedData<FamilyRequest> | null>(null);
  const [summary, setSummary] = useState<FamilyRequestSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [target, setTarget] = useState<FamilyRequest | null>(null);
  const [decision, setDecision] = useState<'APPROVED' | 'REJECTED'>('APPROVED');
  const [responseNote, setResponseNote] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [pageData, summaryData] = await Promise.all([
        getFamilyRequests({
          status: status || undefined,
          elderlyId: elderlyId || undefined,
          page,
          size: 10,
        }),
        getFamilyRequestSummary(),
      ]);
      setData(pageData);
      setSummary(summaryData);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [status, elderlyId, page]);

  useEffect(() => {
    load();
  }, [load]);

  const openRespond = (request: FamilyRequest, next: 'APPROVED' | 'REJECTED') => {
    setTarget(request);
    setDecision(next);
    setResponseNote('');
  };

  const submit = async () => {
    if (!target) return;
    setSaving(true);
    setError('');
    try {
      await respondFamilyRequest(target.id, {
        status: decision,
        responseNote: responseNote || undefined,
      });
      setNotice(`Đã ${decision === 'APPROVED' ? 'duyệt' : 'từ chối'} yêu cầu "${target.title}".`);
      setTarget(null);
      await load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const rows = data?.content ?? [];

  return (
    <PageHeader title="Yêu cầu gia đình" subtitle="Tiếp nhận, phản hồi yêu cầu thay đổi dịch vụ từ người thân" badge="F07">
      <Grid container spacing={2.5} mb={3}>
        <Grid item xs={6} md={3}><StatCard label="Chờ xử lý" value={summary?.pending ?? 0} icon={<PendingActions />} color="#C4852A" bg="#FBF7EE" /></Grid>
        <Grid item xs={6} md={3}><StatCard label="Đang xem xét" value={summary?.inReview ?? 0} icon={<Refresh />} color="#5485B8" bg="#EEF4F8" /></Grid>
        <Grid item xs={6} md={3}><StatCard label="Đã duyệt" value={summary?.approved ?? 0} icon={<ThumbUp />} color="#378568" bg="#EEF7F2" /></Grid>
        <Grid item xs={6} md={3}><StatCard label="Tổng yêu cầu" value={summary?.total ?? 0} icon={<TaskAlt />} /></Grid>
      </Grid>

      <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', mb: 2.5 }}>
        <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
          <Grid container spacing={1.5} alignItems="center">
            <Grid item xs={12} sm={4} md={3}>
              <TextField select fullWidth label="Trạng thái" value={status} onChange={(e) => { setStatus(e.target.value); setPage(0); }}>
                <MenuItem value="">Tất cả</MenuItem>
                <MenuItem value="PENDING">Chờ xử lý</MenuItem>
                <MenuItem value="IN_REVIEW">Đang xem xét</MenuItem>
                <MenuItem value="APPROVED">Đã duyệt</MenuItem>
                <MenuItem value="REJECTED">Từ chối</MenuItem>
                <MenuItem value="CANCELLED">Đã hủy</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={4} md={3}>
              <TextField select fullWidth label="Người cao tuổi" value={elderlyId} onChange={(e) => { setElderlyId(e.target.value ? Number(e.target.value) : ''); setPage(0); }}>
                <MenuItem value="">Tất cả</MenuItem>
                {elderlies.map((e) => <MenuItem key={e.id} value={e.id}>{e.fullName}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={6} sm={3} md={2}>
              <Button fullWidth variant="outlined" startIcon={<Refresh />} onClick={load} sx={{ borderRadius: '11px', height: 56 }}>Làm mới</Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {error && <FormError error={error} />}
      {notice && <Alert severity="success" sx={{ mb: 2, borderRadius: '10px' }} onClose={() => setNotice('')}>{notice}</Alert>}

      {loading ? (
        <Typography color="text.secondary" py={4} textAlign="center">Đang tải…</Typography>
      ) : rows.length === 0 ? (
        <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', p: 5, textAlign: 'center' }}>
          <Typography fontWeight={700}>Không có yêu cầu</Typography>
          <Typography fontSize={13} color="text.secondary">Thử đổi bộ lọc trạng thái hoặc người cao tuổi.</Typography>
        </Card>
      ) : rows.map((r) => (
        <Card key={r.id} sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', mb: 1.5 }}>
          <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, flexWrap: 'wrap' }}>
              <Box sx={{ flex: 1, minWidth: 240 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 0.4 }}>
                  <Typography fontWeight={800} fontSize={14}>{r.title}</Typography>
                  <FamilyRequestStatusChip status={r.status} />
                  <Chip size="small" label={TYPE_LABELS[r.type] ?? r.type} sx={{ bgcolor: '#F4F7F5', color: '#68776F', fontSize: 10.5, fontWeight: 700 }} />
                </Box>
                <Typography fontSize={13} color="text.secondary" mb={0.5}>{r.content}</Typography>
                <Typography fontSize={11.5} color="text.disabled">
                  {r.elderlyName} · gửi {formatVnDateTime(r.createdAt)}
                  {r.desiredDate ? ` · mong muốn ${formatVnDateTime(r.desiredDate)}` : ''}
                </Typography>
                {r.responseNote && (
                  <Typography fontSize={12} color={r.status === 'APPROVED' ? '#378568' : '#D65C5C'} mt={0.5}>
                    Phản hồi: {r.responseNote}
                    {r.respondedBy ? ` (${r.respondedBy})` : ''}
                  </Typography>
                )}
              </Box>
              {(r.status === 'PENDING' || r.status === 'IN_REVIEW') && (
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button size="small" variant="outlined" color="success" startIcon={<ThumbUp sx={{ fontSize: 15 }} />} onClick={() => openRespond(r, 'APPROVED')} sx={{ textTransform: 'none', borderRadius: '10px' }}>
                    Duyệt
                  </Button>
                  <Button size="small" variant="outlined" color="error" startIcon={<Cancel sx={{ fontSize: 15 }} />} onClick={() => openRespond(r, 'REJECTED')} sx={{ textTransform: 'none', borderRadius: '10px' }}>
                    Từ chối
                  </Button>
                </Box>
              )}
            </Box>
          </CardContent>
        </Card>
      ))}

      {data && data.totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mt: 2 }}>
          <Button disabled={page === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>Trước</Button>
          <Typography sx={{ alignSelf: 'center', fontSize: 13 }}>Trang {page + 1}/{data.totalPages}</Typography>
          <Button disabled={page + 1 >= data.totalPages} onClick={() => setPage((p) => p + 1)}>Sau</Button>
        </Box>
      )}

      <Dialog open={Boolean(target)} onClose={() => setTarget(null)} fullWidth maxWidth="sm">
        <DialogTitle fontWeight={800}>
          {decision === 'APPROVED' ? 'Duyệt yêu cầu' : 'Từ chối yêu cầu'}
        </DialogTitle>
        <DialogContent dividers>
          <Typography fontSize={13.5} fontWeight={700} mb={0.5}>{target?.title}</Typography>
          <Typography fontSize={13} color="text.secondary" mb={2}>{target?.content}</Typography>
          <TextField
            fullWidth
            multiline
            minRows={3}
            label="Phản hồi tới gia đình"
            value={responseNote}
            onChange={(e) => setResponseNote(e.target.value)}
            placeholder={decision === 'APPROVED' ? 'Ví dụ: Đã điều chỉnh lịch chăm sóc từ tuần sau.' : 'Ví dụ: Chưa thể tăng ca do thiếu nhân sự.'}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setTarget(null)} sx={{ color: '#68776F' }}>Hủy</Button>
          <Button
            variant="contained"
            color={decision === 'APPROVED' ? 'success' : 'error'}
            onClick={submit}
            disabled={saving}
            sx={{ borderRadius: '11px' }}
          >
            {saving ? 'Đang gửi…' : decision === 'APPROVED' ? 'Xác nhận duyệt' : 'Xác nhận từ chối'}
          </Button>
        </DialogActions>
      </Dialog>
    </PageHeader>
  );
}
