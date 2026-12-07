import { useCallback, useEffect, useState } from 'react';
import {
  Alert, Box, Button, Card, CardContent, Grid, LinearProgress, MenuItem, TextField, Typography,
} from '@mui/material';
import {
  Assessment, CheckCircle, ErrorOutline, LocalPharmacy, Refresh, Schedule, WarningAmber,
} from '@mui/icons-material';
import PageHeader from '../../components/common/PageHeader';
import { FormError, StatCard } from '../../components/v1/ui';
import { getAdherenceReport } from '../../api/adherence';
import { errorMessage } from '../../api/client';
import { useElderlyOptions } from '../../hooks/useElderlyOptions';
import { addDaysToDate, formatRate, formatVnDate, todayApiDate } from '../../utils/datetime';
import type { AdherencePeriod, AdherenceReport } from '../../types/eldercare';

export default function AdherenceReportPage() {
  const { elderlies } = useElderlyOptions();
  const [elderlyId, setElderlyId] = useState<number | ''>('');
  const [period, setPeriod] = useState<AdherencePeriod>('WEEKLY');
  const [from, setFrom] = useState(addDaysToDate(todayApiDate(), -30));
  const [to, setTo] = useState(todayApiDate());
  const [report, setReport] = useState<AdherenceReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (elderlyId === '' && elderlies.length > 0) setElderlyId(elderlies[0].id);
  }, [elderlies, elderlyId]);

  const load = useCallback(async () => {
    if (!elderlyId) return;
    setLoading(true);
    setError('');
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
    <PageHeader title="Báo cáo tuân thủ thuốc" subtitle="Tỷ lệ uống thuốc đúng giờ, số liều bỏ lỡ và cảnh báo cần xử lý" badge="F03">
      <Card sx={{ borderRadius: '20px', border: '1px solid #E5E7EB', mb: 2.5 }}>
        <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
          <Grid container spacing={1.5} alignItems="center">
            <Grid item xs={12} sm={4} md={3}>
              <TextField select fullWidth label="Người cao tuổi" value={elderlyId} onChange={(e) => setElderlyId(Number(e.target.value))}>
                {elderlies.map((e) => <MenuItem key={e.id} value={e.id}>{e.fullName}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={6} sm={3} md={2}>
              <TextField select fullWidth label="Kỳ báo cáo" value={period} onChange={(e) => setPeriod(e.target.value as AdherencePeriod)}>
                <MenuItem value="DAILY">Hằng ngày</MenuItem>
                <MenuItem value="WEEKLY">Hằng tuần</MenuItem>
                <MenuItem value="MONTHLY">Hằng tháng</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={6} sm={3} md={2.5}>
              <TextField fullWidth type="date" label="Từ ngày" InputLabelProps={{ shrink: true }} value={from} onChange={(e) => setFrom(e.target.value)} />
            </Grid>
            <Grid item xs={6} sm={3} md={2.5}>
              <TextField fullWidth type="date" label="Đến ngày" InputLabelProps={{ shrink: true }} value={to} onChange={(e) => setTo(e.target.value)} />
            </Grid>
            <Grid item xs={6} sm={3} md={2}>
              <Button fullWidth variant="outlined" startIcon={<Refresh />} onClick={load} sx={{ borderRadius: '11px', height: 56 }}>
                Xem báo cáo
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {error && <FormError error={error} />}

      {report && (
        <>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <Assessment sx={{ color: '#557C68' }} />
            <Typography fontWeight={800} color="#243B53">
              {report.elderlyName} · {formatVnDate(report.from)} – {formatVnDate(report.to)}
            </Typography>
          </Box>

          {report.alertRequired && (
            <Alert severity="error" icon={<WarningAmber />} sx={{ mb: 2.5, borderRadius: '12px' }}>
              Cần can thiệp: đã bỏ lỡ {report.consecutiveMissed} liều liên tiếp.
            </Alert>
          )}

          <Grid container spacing={2.5} mb={3}>
            <Grid item xs={6} md={2.4}><StatCard label="Tổng liều" value={report.totalScheduled} icon={<LocalPharmacy />} /></Grid>
            <Grid item xs={6} md={2.4}><StatCard label="Đã uống" value={report.taken} icon={<CheckCircle />} color="#059669" bg="#ECFDF5" /></Grid>
            <Grid item xs={6} md={2.4}><StatCard label="Uống muộn" value={report.late} icon={<Schedule />} color="#0284C7" bg="#EFF6FF" /></Grid>
            <Grid item xs={6} md={2.4}><StatCard label="Bỏ lỡ" value={report.missed} icon={<ErrorOutline />} color="#DC2626" bg="#FEF2F2" /></Grid>
            <Grid item xs={6} md={2.4}><StatCard label="Chờ uống" value={report.pending} icon={<Schedule />} color="#D97706" bg="#FFFBEB" /></Grid>
          </Grid>

          <Grid container spacing={2.5}>
            <Grid item xs={12} md={6}>
              <Card sx={{ borderRadius: '20px', border: '1px solid #E5E7EB' }}>
                <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                  <Typography fontWeight={800} mb={2}>Tỷ lệ tuân thủ</Typography>
                  <Box sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography fontSize={13}>Đã uống / tổng liều</Typography>
                      <Typography fontWeight={800} color="#557C68">{formatRate(report.adherenceRate)}</Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={Math.min(100, Math.max(0, rateValue(report.adherenceRate)))}
                      sx={{ height: 9, borderRadius: 5, bgcolor: '#EDF4EF', '& .MuiLinearProgress-bar': { bgcolor: '#557C68', borderRadius: 5 } }}
                    />
                  </Box>
                  <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography fontSize={13}>Uống đúng giờ</Typography>
                      <Typography fontWeight={800} color="#0284C7">{formatRate(report.onTimeRate)}</Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={Math.min(100, Math.max(0, rateValue(report.onTimeRate)))}
                      sx={{ height: 9, borderRadius: 5, bgcolor: '#EFF6FF', '& .MuiLinearProgress-bar': { bgcolor: '#0284C7', borderRadius: 5 } }}
                    />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card sx={{ borderRadius: '20px', border: '1px solid #E5E7EB', height: '100%' }}>
                <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                  <Typography fontWeight={800} mb={2}>Đánh giá nhanh</Typography>
                  <Typography fontSize={13.5} color="text.secondary" mb={1}>
                    Kỳ báo cáo: <b>{period === 'DAILY' ? 'Hằng ngày' : period === 'WEEKLY' ? 'Hằng tuần' : 'Hằng tháng'}</b>
                  </Typography>
                  <Typography fontSize={13.5} color="text.secondary" mb={1}>
                    Số liều bỏ lỡ liên tiếp: <b style={{ color: report.consecutiveMissed > 0 ? '#DC2626' : '#059669' }}>{report.consecutiveMissed}</b>
                  </Typography>
                  <Typography fontSize={13.5} color="text.secondary" mb={1}>
                    Cảnh báo tự động: <b>{report.alertRequired ? 'Đã tạo cảnh báo' : 'Không cần thiết'}</b>
                  </Typography>
                  {loading && <Typography fontSize={12} color="text.disabled">Đang làm mới…</Typography>}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </>
      )}
    </PageHeader>
  );
}
