import { Box, Grid, Card, CardContent, Typography, Avatar, alpha } from '@mui/material';
import { People, WarningAmber, Assignment, LocalPharmacy, MonitorHeart, FileDownload } from '@mui/icons-material';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, AreaChart, Area } from 'recharts';
import { useGetReportOverviewQuery } from '../../store/api/apiSlice';
import type { LabelValueDTO, MonthRevenueDTO } from '../../types';
import { useI18n } from '../../i18n';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';

function BarCard({ title, icon, data, fill, name, height = 200, emptyTitle, emptyHint }: { title: string; icon: any; data: LabelValueDTO[]; fill: string; name: string; height?: number; emptyTitle: string; emptyHint: string }) {
  return (
    <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', height: '100%' }}>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <Avatar sx={{ width: 34, height: 34, bgcolor: `${fill}15` }}>
            <Box sx={{ color: fill }}>{icon}</Box>
          </Avatar>
          <Typography fontWeight={700} fontSize={15} sx={{ flex: 1 }}>{title}</Typography>
        </Box>
        {data.length === 0 ? <EmptyState icon={<Assignment />} title={emptyTitle} description={emptyHint} minHeight={200} /> : (
          <ResponsiveContainer width="100%" height={height}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E4EAE5" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#7B8A84' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#7B8A84' }} axisLine={false} tickLine={false} width={30} />
              <Tooltip cursor={{ fill: 'rgba(79,122,103,0.06)' }} contentStyle={{ borderRadius: 12, border: '1px solid #E4EAE5', boxShadow: '0 8px 24px rgba(15,23,42,0.1)' }} />
              <Bar dataKey="value" fill={fill} name={name} radius={[6, 6, 0, 0]} maxBarSize={34} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}

export default function ReportsPage() {
  const { t, language } = useI18n();
  const { data, isLoading, isError, refetch } = useGetReportOverviewQuery();
  const o = data?.data;
  const caregiverLoad = o?.caregiverLoad ?? [];
  const emptyTitle = t('pages.reports.empty');
  const emptyHint = t('pages.reports.emptyHint');

  const exportCsv = () => {
    if (!o) return;
    const lines: string[] = [];
    lines.push(language === 'en' ? 'ELDERCARE SYSTEM OVERVIEW REPORT' : 'BAO CAO TONG QUAN HE THONG CHAM SOC');
    lines.push(`${language === 'en' ? 'Exported at' : 'Ngay xuat'},${new Date().toLocaleString(language === 'en' ? 'en-US' : 'vi-VN')}`);
    const dump = (title: string, rows: LabelValueDTO[]) => {
      lines.push('');
      lines.push(title);
      lines.push(`${language === 'en' ? 'Group,Count' : 'Nhom,So luong'}`);
      rows.forEach((r) => lines.push(`"${r.label}",${r.value}`));
    };
    dump(t('pages.reports.elderlyByStatus'), o.elderlyByStatus ?? []);
    dump(t('pages.reports.planByStatus'), o.planByStatus ?? []);
    dump(t('pages.reports.taskByStatus'), o.taskByStatus ?? []);
    dump(t('pages.reports.medScheduleByStatus'), o.medicationScheduleByStatus ?? []);
    dump(t('pages.reports.incidentBySeverity'), o.incidentBySeverity ?? []);
    dump(t('pages.reports.caregiverLoad'), o.caregiverLoad ?? []);
    lines.push('');
    lines.push(t('pages.reports.revenueByMonth'));
    lines.push(`${language === 'en' ? 'Month,Revenue (VND)' : 'Thang,Doanh thu (VND)'}`);
    (o.revenueByMonth ?? []).forEach((r: MonthRevenueDTO) => lines.push(`${r.month},${r.total}`));

    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `eldercare-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  function RevenueCard({ data: revData, height = 200 }: { data: MonthRevenueDTO[]; height?: number }) {
    return (
      <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', height: '100%' }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <Avatar sx={{ width: 34, height: 34, bgcolor: 'rgba(14,165,233,0.15)' }}>
              <MonitorHeart sx={{ color: '#5485B8', fontSize: 17 }} />
            </Avatar>
            <Typography fontWeight={700} fontSize={15} sx={{ flex: 1 }}>{t('pages.reports.revenueByMonth')}</Typography>
          </Box>
          {revData.length === 0 ? <EmptyState icon={<Assignment />} title={emptyTitle} description={emptyHint} minHeight={200} /> : (
            <ResponsiveContainer width="100%" height={height}>
              <AreaChart data={revData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4EAE5" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#7B8A84' }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v) => `${(v / 1_000_000).toFixed(0)}M`} tick={{ fontSize: 11, fill: '#7B8A84' }} axisLine={false} tickLine={false} width={36} />
                <Tooltip formatter={(v) => new Intl.NumberFormat(language === 'en' ? 'en-US' : 'vi-VN').format(Number(v)) + ' VND'} contentStyle={{ borderRadius: 12, border: '1px solid #E4EAE5', boxShadow: '0 8px 24px rgba(15,23,42,0.1)' }} />
                <Area type="monotone" dataKey="total" stroke="#5485B8" strokeWidth={2.5} fill="rgba(14,165,233,0.15)" dot={{ fill: '#5485B8', strokeWidth: 2, r: 4 }} name={t('pages.reports.revenue')} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    );
  }

  function StatusListCard({ title, icon, data: rows, color }: { title: string; icon: any; data: LabelValueDTO[]; color: string }) {
    const maxV = Math.max(1, ...rows.map((d) => d.value));
    return (
      <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', height: '100%' }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <Avatar sx={{ width: 34, height: 34, bgcolor: `${color}15` }}>
              <Box sx={{ color }}>{icon}</Box>
            </Avatar>
            <Typography fontWeight={700} fontSize={15} sx={{ flex: 1 }}>{title}</Typography>
          </Box>
          {rows.length === 0 ? <EmptyState icon={<Assignment />} title={emptyTitle} description={emptyHint} minHeight={200} /> : (
            rows.slice(0, 8).map((d) => (
              <Box key={d.label} sx={{ display: 'flex', alignItems: 'center', gap: 1.2, my: 1.1 }}>
                <Typography fontSize={12} sx={{ width: 110, color: '#68776F' }} noWrap>{d.label}</Typography>
                <Box sx={{ flex: 1, height: 9, borderRadius: '5px', bgcolor: alpha('#E4EAE5', 0.7) }}>
                  <Box sx={{ width: `${(d.value / maxV) * 100}%`, height: 9, borderRadius: '5px', background: color, transition: 'width 0.4s' }} />
                </Box>
                <Typography fontSize={12} fontWeight={700} sx={{ width: 34, textAlign: 'center' }}>{d.value}</Typography>
              </Box>
            ))
          )}
        </CardContent>
      </Card>
    );
  }

  if (isError) {
    return (
      <PageHeader title={t('pages.reports.title')} subtitle={t('pages.reports.subtitle')} badge="LIVE">
        <ErrorState title={t('pages.reports.errorTitle')} description={t('common.errorDescription')} onRetry={refetch} minHeight={320} />
      </PageHeader>
    );
  }

  if (isLoading) {
    return (
      <PageHeader title={t('pages.reports.title')} subtitle={t('pages.reports.subtitle')} badge="LIVE">
        <Grid container spacing={3}>
          {[1, 2, 3, 4].map((i) => (
            <Grid item xs={12} md={3} key={i}>
              <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5' }}>
                <CardContent sx={{ p: 3 }}>
                  <Box className="skeleton" sx={{ height: 190, borderRadius: '10px' }} />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </PageHeader>
    );
  }

  return (
    <PageHeader title={t('pages.reports.title')} subtitle={t('pages.reports.subtitle')} badge="LIVE" action={{ label: t('pages.reports.export'), onClick: exportCsv, icon: <FileDownload /> }}>
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} lg={4}>
          <BarCard title={t('pages.reports.elderlyByStatus')} icon={<People />} data={o?.elderlyByStatus ?? []} fill="#557C68" name={t('pages.reports.elderlyLabel')} emptyTitle={emptyTitle} emptyHint={emptyHint} />
        </Grid>
        <Grid item xs={12} lg={4}>
          <RevenueCard data={o?.revenueByMonth ?? []} />
        </Grid>
        <Grid item xs={12} lg={4}>
          <BarCard title={t('pages.reports.incidentBySeverity')} icon={<WarningAmber />} data={o?.incidentBySeverity ?? []} fill="#D65C5C" name={t('pages.reports.incidentLabel')} emptyTitle={emptyTitle} emptyHint={emptyHint} />
        </Grid>

        <Grid item xs={12} md={4}>
          <StatusListCard title={t('pages.reports.planByStatus')} icon={<Assignment />} data={o?.planByStatus ?? []} color="#557C68" />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatusListCard title={t('pages.reports.taskByStatus')} icon={<Assignment />} data={o?.taskByStatus ?? []} color="#739886" />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatusListCard title={t('pages.reports.medScheduleByStatus')} icon={<LocalPharmacy />} data={o?.medicationScheduleByStatus ?? []} color="#D99736" />
        </Grid>

        <Grid item xs={12}>
          <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <Avatar sx={{ width: 34, height: 34, bgcolor: 'rgba(16,185,129,0.15)' }}>
                  <People sx={{ color: '#739886', fontSize: 17 }} />
                </Avatar>
                <Typography fontWeight={700} fontSize={15} sx={{ flex: 1 }}>{t('pages.reports.caregiverLoad')}</Typography>
              </Box>
              {caregiverLoad.length === 0 ? <EmptyState icon={<Assignment />} title={emptyTitle} description={emptyHint} minHeight={200} /> : (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={caregiverLoad}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E4EAE5" vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#7B8A84' }} axisLine={false} tickLine={false} interval={0} />
                    <YAxis tick={{ fontSize: 11, fill: '#7B8A84' }} axisLine={false} tickLine={false} width={30} />
                    <Tooltip cursor={{ fill: 'rgba(16,185,129,0.06)' }} contentStyle={{ borderRadius: 12, border: '1px solid #E4EAE5', boxShadow: '0 8px 24px rgba(15,23,42,0.1)' }} />
                    <Bar dataKey="value" fill="#739886" name={t('pages.reports.shift')} radius={[6, 6, 0, 0]} maxBarSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </PageHeader>
  );
}
