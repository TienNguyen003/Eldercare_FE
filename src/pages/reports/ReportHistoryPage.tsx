import { useCallback, useEffect, useState } from 'react';
import {
  Box, Button, Card, CardContent, Chip, Grid, MenuItem, Table, TableBody, TableCell,
  TableContainer, TableHead, TablePagination, TableRow, TextField, Typography,
} from '@mui/material';
import { Description, Download, Refresh, Schedule } from '@mui/icons-material';
import PageHeader from '../../components/common/PageHeader';
import { FormError, StatCard } from '../../components/v1/ui';
import { downloadReportFile, getReportHistory } from '../../api/reports';
import { errorMessage } from '../../api/client';
import { formatBytes, formatVnDateTime } from '../../utils/datetime';
import type { PagedData, ReportJob } from '../../types/eldercare';

const STATUS_META: Record<string, { label: string; color: string; bg: string }> = {
  PENDING: { label: 'Đang chờ', color: '#D97706', bg: '#FFFBEB' },
  PROCESSING: { label: 'Đang xử lý', color: '#0284C7', bg: '#EFF6FF' },
  COMPLETED: { label: 'Hoàn thành', color: '#059669', bg: '#ECFDF5' },
  SUCCESS: { label: 'Hoàn thành', color: '#059669', bg: '#ECFDF5' },
  FAILED: { label: 'Thất bại', color: '#DC2626', bg: '#FEF2F2' },
};

function JobStatusChip({ status }: { status: string }) {
  const meta = STATUS_META[status] ?? { label: status, color: '#64748B', bg: '#F1F5F9' };
  return <Chip size="small" label={meta.label} sx={{ bgcolor: meta.bg, color: meta.color, fontWeight: 700, fontSize: 11, borderRadius: '9px' }} />;
}

export default function ReportHistoryPage() {
  const [status, setStatus] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(0);
  const [data, setData] = useState<PagedData<ReportJob> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(await getReportHistory({
        status: status || undefined,
        from: from || undefined,
        to: to || undefined,
        page,
        size: 10,
      }));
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
    setError('');
    try {
      await downloadReportFile(job.id, job.fileName || `bao-cao-${job.id}.pdf`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setDownloading(null);
    }
  };

  const rows = data?.content ?? [];
  const completed = rows.filter((r) => r.status === 'COMPLETED' || r.status === 'SUCCESS').length;
  const failed = rows.filter((r) => r.status === 'FAILED').length;

  return (
    <PageHeader title="Lịch sử báo cáo" subtitle="Theo dõi các lần xuất báo cáo và tải lại tệp PDF đã tạo" badge="F08">
      <Grid container spacing={2.5} mb={3}>
        <Grid item xs={6} md={3}><StatCard label="Tổng lần xuất" value={data?.totalElements ?? 0} icon={<Description />} /></Grid>
        <Grid item xs={6} md={3}><StatCard label="Hoàn thành (trang này)" value={completed} icon={<Download />} color="#059669" bg="#ECFDF5" /></Grid>
        <Grid item xs={6} md={3}><StatCard label="Thất bại (trang này)" value={failed} icon={<Schedule />} color="#DC2626" bg="#FEF2F2" /></Grid>
        <Grid item xs={6} md={3}><StatCard label="Trang" value={`${(data?.number ?? 0) + 1}/${Math.max(1, data?.totalPages ?? 1)}`} icon={<Refresh />} color="#0284C7" bg="#EFF6FF" /></Grid>
      </Grid>

      <Card sx={{ borderRadius: '20px', border: '1px solid #E5E7EB', mb: 2.5 }}>
        <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
          <Grid container spacing={1.5} alignItems="center">
            <Grid item xs={12} sm={3} md={2.5}>
              <TextField select fullWidth label="Trạng thái" value={status} onChange={(e) => { setStatus(e.target.value); setPage(0); }}>
                <MenuItem value="">Tất cả</MenuItem>
                <MenuItem value="PENDING">Đang chờ</MenuItem>
                <MenuItem value="PROCESSING">Đang xử lý</MenuItem>
                <MenuItem value="COMPLETED">Hoàn thành</MenuItem>
                <MenuItem value="FAILED">Thất bại</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={6} sm={3} md={2.5}>
              <TextField fullWidth type="date" label="Từ ngày" InputLabelProps={{ shrink: true }} value={from} onChange={(e) => { setFrom(e.target.value); setPage(0); }} />
            </Grid>
            <Grid item xs={6} sm={3} md={2.5}>
              <TextField fullWidth type="date" label="Đến ngày" InputLabelProps={{ shrink: true }} value={to} onChange={(e) => { setTo(e.target.value); setPage(0); }} />
            </Grid>
            <Grid item xs={6} sm={3} md={2}>
              <Button fullWidth variant="outlined" startIcon={<Refresh />} onClick={load} sx={{ borderRadius: '11px', height: 56 }}>Làm mới</Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {error && <FormError error={error} />}

      <Card sx={{ borderRadius: '20px', border: '1px solid #E5E7EB', overflow: 'hidden' }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: '#F8FAFC' }}>
                {['Mã', 'Loại', 'Trạng thái', 'Tệp', 'Kích thước', 'Yêu cầu lúc', 'Hoàn thành', 'Tải'].map((h) => (
                  <TableCell key={h} sx={{ fontWeight: 700, fontSize: 11.5, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={8} align="center" sx={{ py: 6 }}><Typography color="text.secondary">Đang tải…</Typography></TableCell></TableRow>
              ) : rows.length === 0 ? (
                <TableRow><TableCell colSpan={8} align="center" sx={{ py: 6 }}><Typography color="text.secondary">Chưa có lịch sử xuất báo cáo</Typography></TableCell></TableRow>
              ) : rows.map((row) => (
                <TableRow key={row.id} hover>
                  <TableCell><Typography fontWeight={700} fontSize={13}>#{row.id}</Typography></TableCell>
                  <TableCell><Typography fontSize={13}>{row.type}</Typography></TableCell>
                  <TableCell><JobStatusChip status={row.status} /></TableCell>
                  <TableCell><Typography fontSize={12.5} noWrap sx={{ maxWidth: 200 }}>{row.fileName || '—'}</Typography></TableCell>
                  <TableCell><Typography fontSize={12.5}>{formatBytes(row.fileSize)}</Typography></TableCell>
                  <TableCell><Typography fontSize={12.5}>{formatVnDateTime(row.createdAt)}</Typography></TableCell>
                  <TableCell><Typography fontSize={12.5}>{row.completedAt ? formatVnDateTime(row.completedAt) : '—'}</Typography></TableCell>
                  <TableCell>
                    <Button
                      size="small"
                      startIcon={<Download sx={{ fontSize: 15 }} />}
                      disabled={downloading === row.id || !(row.status === 'COMPLETED' || row.status === 'SUCCESS')}
                      onClick={() => download(row)}
                      sx={{ textTransform: 'none', fontSize: 12 }}
                    >
                      {downloading === row.id ? 'Đang tải…' : 'PDF'}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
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
          labelDisplayedRows={({ from: a, to: b, count }) => `${a}–${b} / ${count} bản ghi`}
        />
      </Card>
    </PageHeader>
  );
}
