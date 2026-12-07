import { useCallback, useEffect, useState } from 'react';
import {
  Alert, Box, Button, Card, CardContent, Checkbox, Chip, CircularProgress, FormControlLabel,
  Grid, MenuItem, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography,
} from '@mui/material';
import {
  Assessment, Download, Insights, Payments, People, Refresh, WarningAmber,
} from '@mui/icons-material';
import PageHeader from '../../components/common/PageHeader';
import { FormError, StatCard } from '../../components/v1/ui';
import { exportReportPdf, downloadReportFile, getReportOverview } from '../../api/reports';
import { errorMessage } from '../../api/client';
import { useElderlyOptions } from '../../hooks/useElderlyOptions';
import { useGetCaregiversQuery } from '../../store/api/apiSlice';
import { addDaysToDate, formatRate, formatVnd, formatVnDateTime, todayApiDate } from '../../utils/datetime';
import type { ReportOverview, ReportSection } from '../../types/eldercare';

const SECTIONS: { key: ReportSection; label: string }[] = [
  { key: 'KPI', label: 'Chỉ số tổng quan' },
  { key: 'ELDERLY_STATUS', label: 'Trạng thái người cao tuổi' },
  { key: 'REVENUE', label: 'Doanh thu' },
  { key: 'INCIDENT', label: 'Sự cố' },
  { key: 'SHIFT_COMPLETION', label: 'Hoàn thành ca' },
  { key: 'ADHERENCE', label: 'Tuân thủ thuốc' },
];

export default function AdvancedReportsPage() {
  const { elderlies } = useElderlyOptions();
  const { data: caregiverData } = useGetCaregiversQuery({ page: 0, size: 50 });
  const caregivers = caregiverData?.data?.content ?? [];

  const [from, setFrom] = useState(addDaysToDate(todayApiDate(), -30));
  const [to, setTo] = useState(todayApiDate());
  const [elderlyId, setElderlyId] = useState<number | ''>('');
  const [caregiverId, setCaregiverId] = useState<number | ''>('');
  const [title, setTitle] = useState('Báo cáo tổng hợp ElderCare');
  const [emailInput, setEmailInput] = useState('');
  const [sections, setSections] = useState<ReportSection[]>(SECTIONS.map((s) => s.key));

  const [overview, setOverview] = useState<ReportOverview | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);
  const [exportNotice, setExportNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setOverview(await getReportOverview({
        from,
        to,
        elderlyId: elderlyId || undefined,
        caregiverId: caregiverId || undefined,
      }));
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
    setError('');
    setExportNotice('');
    try {
      const recipients = emailInput
        .split(',')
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
      await downloadReportFile(file.jobId, file.fileName || 'bao-cao.pdf');
      setExportNotice(`Đã xuất PDF "${file.fileName}" (${file.jobId})${recipients.length ? ` và gửi tới ${recipients.join(', ')}` : ''}.`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setExporting(false);
    }
  };

  const maxRevenue = Math.max(1, ...(overview?.revenueByMonth ?? []).map((r) => Number(r.total ?? 0)));

  return (
    <PageHeader title="Báo cáo nâng cao" subtitle="Phân tích KPI, doanh thu, sự cố và hiệu suất nhân viên" badge="F08">
      <Card sx={{ borderRadius: '20px', border: '1px solid #E5E7EB', mb: 2.5 }}>
        <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
          <Grid container spacing={1.5} alignItems="center">
            <Grid item xs={6} sm={3} md={2}>
              <TextField fullWidth type="date" label="Từ ngày" InputLabelProps={{ shrink: true }} value={from} onChange={(e) => setFrom(e.target.value)} />
            </Grid>
            <Grid item xs={6} sm={3} md={2}>
              <TextField fullWidth type="date" label="Đến ngày" InputLabelProps={{ shrink: true }} value={to} onChange={(e) => setTo(e.target.value)} />
            </Grid>
            <Grid item xs={12} sm={3} md={2.5}>
              <TextField select fullWidth label="Người cao tuổi" value={elderlyId} onChange={(e) => setElderlyId(e.target.value ? Number(e.target.value) : '')}>
                <MenuItem value="">Tất cả</MenuItem>
                {elderlies.map((e) => <MenuItem key={e.id} value={e.id}>{e.fullName}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={3} md={2.5}>
              <TextField select fullWidth label="Nhân viên" value={caregiverId} onChange={(e) => setCaregiverId(e.target.value ? Number(e.target.value) : '')}>
                <MenuItem value="">Tất cả</MenuItem>
                {caregivers.map((c) => <MenuItem key={c.id} value={c.id}>{c.fullName}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={6} sm={3} md={1.5}>
              <Button fullWidth variant="outlined" startIcon={<Refresh />} onClick={load} sx={{ borderRadius: '11px', height: 56 }}>Xem</Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {error && <FormError error={error} />}
      {exportNotice && <Alert severity="success" sx={{ mb: 2, borderRadius: '12px' }} onClose={() => setExportNotice('')}>{exportNotice}</Alert>}

      {loading && !overview ? (
        <Box sx={{ py: 8, display: 'flex', justifyContent: 'center' }}><CircularProgress sx={{ color: '#557C68' }} /></Box>
      ) : overview && (
        <>
          <Grid container spacing={2.5} mb={3}>
            <Grid item xs={6} md={2}><StatCard label="Người cao tuổi" value={overview.totals.elderly} icon={<People />} /></Grid>
            <Grid item xs={6} md={2}><StatCard label="Nhân viên" value={overview.totals.caregivers} icon={<People />} color="#0284C7" bg="#EFF6FF" /></Grid>
            <Grid item xs={6} md={2}><StatCard label="Ca chăm sóc" value={overview.totals.careSchedules} icon={<Assessment />} color="#7C3AED" bg="#F5F3FF" /></Grid>
            <Grid item xs={6} md={2}><StatCard label="Doanh thu" value={formatVnd(overview.totals.revenue)} icon={<Payments />} color="#059669" bg="#ECFDF5" /></Grid>
            <Grid item xs={6} md={2}><StatCard label="Công nợ" value={formatVnd(overview.totals.outstanding)} icon={<Payments />} color="#D97706" bg="#FFFBEB" /></Grid>
            <Grid item xs={6} md={2}><StatCard label="Sự cố" value={overview.totals.incidents} icon={<WarningAmber />} color="#DC2626" bg="#FEF2F2" /></Grid>
          </Grid>

          <Grid container spacing={2.5} mb={2.5}>
            <Grid item xs={12} md={4}>
              <Card sx={{ borderRadius: '20px', border: '1px solid #E5E7EB', height: '100%' }}>
                <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                  <Typography fontWeight={800} mb={2}>Tỷ lệ hoàn thành</Typography>
                  {[
                    ['Ca chăm sóc', overview.shiftCompletionRate],
                    ['Công việc', overview.taskCompletionRate],
                    ['Tuân thủ thuốc', overview.medicationAdherenceRate],
                  ].map(([label, value]) => (
                    <Box key={String(label)} sx={{ mb: 1.6 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography fontSize={13} color="text.secondary">{label}</Typography>
                        <Typography fontWeight={800} fontSize={13} color="#557C68">{formatRate(Number(value))}</Typography>
                      </Box>
                      <Box sx={{ height: 7, bgcolor: '#EDF4EF', borderRadius: 4, mt: 0.5, overflow: 'hidden' }}>
                        <Box sx={{ height: '100%', width: `${Math.min(100, Math.max(0, Number(value) <= 1 ? Number(value) * 100 : Number(value)))}%`, bgcolor: '#557C68', borderRadius: 4 }} />
                      </Box>
                    </Box>
                  ))}
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card sx={{ borderRadius: '20px', border: '1px solid #E5E7EB', height: '100%' }}>
                <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                  <Typography fontWeight={800} mb={2}>Trạng thái người cao tuổi</Typography>
                  {(overview.elderlyByStatus ?? []).length === 0 ? (
                    <Typography fontSize={13} color="text.secondary">Chưa có dữ liệu</Typography>
                  ) : overview.elderlyByStatus.map((item) => (
                    <Box key={item.label} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.7, borderBottom: '1px solid #F1F5F9' }}>
                      <Typography fontSize={13}>{item.label}</Typography>
                      <Chip size="small" label={item.value} sx={{ bgcolor: '#EDF4EF', color: '#557C68', fontWeight: 700 }} />
                    </Box>
                  ))}
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card sx={{ borderRadius: '20px', border: '1px solid #E5E7EB', height: '100%' }}>
                <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                  <Typography fontWeight={800} mb={2}>Sự cố theo mức độ</Typography>
                  {(overview.incidentsBySeverity ?? []).length === 0 ? (
                    <Typography fontSize={13} color="text.secondary">Chưa có dữ liệu</Typography>
                  ) : overview.incidentsBySeverity.map((item) => (
                    <Box key={item.label} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.7, borderBottom: '1px solid #F1F5F9' }}>
                      <Typography fontSize={13}>{item.label}</Typography>
                      <Chip size="small" label={item.value} sx={{ bgcolor: '#FEF2F2', color: '#DC2626', fontWeight: 700 }} />
                    </Box>
                  ))}
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Grid container spacing={2.5}>
            <Grid item xs={12} md={6}>
              <Card sx={{ borderRadius: '20px', border: '1px solid #E5E7EB', height: '100%' }}>
                <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                  <Typography fontWeight={800} mb={2}>Doanh thu theo tháng</Typography>
                  {(overview.revenueByMonth ?? []).length === 0 ? (
                    <Typography fontSize={13} color="text.secondary">Chưa có dữ liệu</Typography>
                  ) : (overview.revenueByMonth ?? []).map((r) => (
                    <Box key={r.month} sx={{ mb: 1.2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography fontSize={12.5}>{r.month}</Typography>
                        <Typography fontSize={12.5} fontWeight={700}>{formatVnd(r.total)}</Typography>
                      </Box>
                      <Box sx={{ height: 7, bgcolor: '#F1F5F9', borderRadius: 4, mt: 0.4, overflow: 'hidden' }}>
                        <Box sx={{ height: '100%', width: `${Math.max(2, (Number(r.total) / maxRevenue) * 100)}%`, bgcolor: '#059669', borderRadius: 4 }} />
                      </Box>
                    </Box>
                  ))}
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card sx={{ borderRadius: '20px', border: '1px solid #E5E7EB', height: '100%', overflow: 'hidden' }}>
                <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                  <Typography fontWeight={800} mb={1.5}>Hiệu suất nhân viên</Typography>
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 700 }}>Nhân viên</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700 }}>Số ca</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700 }}>Hoàn thành</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {(overview.caregiverPerformance ?? []).length === 0 ? (
                          <TableRow><TableCell colSpan={3} align="center"><Typography fontSize={12.5} color="text.secondary" py={2}>Chưa có dữ liệu</Typography></TableCell></TableRow>
                        ) : overview.caregiverPerformance.map((c) => (
                          <TableRow key={c.caregiverId}>
                            <TableCell><Typography fontSize={12.5} fontWeight={600}>{c.name}</Typography></TableCell>
                            <TableCell align="right"><Typography fontSize={12.5}>{c.shifts}</Typography></TableCell>
                            <TableCell align="right"><Typography fontSize={12.5} fontWeight={700} color="#557C68">{formatRate(c.completionRate)}</Typography></TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Card sx={{ borderRadius: '20px', border: '1px solid #E5E7EB', mt: 2.5 }}>
            <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <Insights sx={{ color: '#557C68' }} />
                <Typography fontWeight={800} flex={1}>Xuất báo cáo PDF</Typography>
                <Typography fontSize={11.5} color="text.disabled">Tạo lúc {formatVnDateTime(overview.generatedAt)}</Typography>
              </Box>
              <Grid container spacing={1.5}>
                <Grid item xs={12} sm={6} md={4}>
                  <TextField fullWidth label="Tiêu đề báo cáo" value={title} onChange={(e) => setTitle(e.target.value)} />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <TextField fullWidth label="Email nhận (cách nhau bằng dấu phẩy)" value={emailInput} onChange={(e) => setEmailInput(e.target.value)} placeholder="a@example.com, b@example.com" />
                </Grid>
                <Grid item xs={12} md={4}>
                  <Box sx={{ display: 'flex', alignItems: 'center', height: '100%' }}>
                    <Button
                      variant="contained"
                      startIcon={<Download />}
                      onClick={exportPdf}
                      disabled={exporting}
                      sx={{ borderRadius: '11px', background: 'linear-gradient(135deg,#557C68,#7FA38A)', px: 3 }}
                    >
                      {exporting ? 'Đang xuất…' : 'Xuất & tải PDF'}
                    </Button>
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    {SECTIONS.map((s) => (
                      <FormControlLabel
                        key={s.key}
                        control={<Checkbox size="small" checked={sections.includes(s.key)} onChange={() => toggleSection(s.key)} />}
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
      )}
    </PageHeader>
  );
}
