import { useState } from 'react';
import { Box, Card, CardContent, Grid, IconButton, Tooltip, Typography, TextField, MenuItem, Alert } from '@mui/material';
import { Edit, Delete, MonitorHeart, Favorite, DeviceThermostat, Air } from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import { format } from 'date-fns';
import { AreaChart, Area, XAxis, YAxis, Tooltip as RTooltip, CartesianGrid, ResponsiveContainer, Legend } from 'recharts';
import { useGetElderliesQuery, useGetVitalSignsQuery, useCreateVitalSignMutation, useUpdateVitalSignMutation, useDeleteVitalSignMutation } from '../../store/api/apiSlice';
import type { VitalSign } from '../../types';
import { useI18n } from '../../i18n';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import FormDialog from '../../components/common/FormDialog';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ErrorState from '../../components/common/ErrorState';

const Metric = ({ icon, label, value, unit, color, bg }: any) => (
  <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', boxShadow: '0 2px 4px rgba(15,23,42,0.04), 0 12px 28px rgba(15,23,42,0.06)' }}>
    <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
        <Box sx={{ width: 32, height: 32, borderRadius: '8px', bgcolor: bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Box sx={{ color, '& svg': { fontSize: 16 } }}>{icon}</Box>
        </Box>
        <Typography fontSize={12} color="text.secondary">{label}</Typography>
      </Box>
      <Typography fontWeight={800} fontSize={22} sx={{ color }}>{value ?? '—'}</Typography>
      <Typography fontSize={11} color="text.disabled">{unit}</Typography>
    </CardContent>
  </Card>
);

export default function VitalSignsPage() {
  const { t } = useI18n();
  const [selectedElderly, setSelectedElderly] = useState<number>(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<VitalSign | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data: elderliesData } = useGetElderliesQuery({ page: 0, size: 100 });
  const { data, isLoading, isError, refetch } = useGetVitalSignsQuery(selectedElderly, { skip: !selectedElderly });
  const [create, { isLoading: isCreating }] = useCreateVitalSignMutation();
  const [update, { isLoading: isUpdating }] = useUpdateVitalSignMutation();
  const [remove] = useDeleteVitalSignMutation();
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const vitalSigns = data?.data ?? [];
  const elderlies = elderliesData?.data?.content ?? [];
  const latest = vitalSigns[vitalSigns.length - 1];

  const bpLabel = t('pages.vitals.page.bp');
  const hrLabel = t('pages.vitals.page.hr');
  const spo2Label = 'SpO2';

  const COLUMNS = [
    { key: 'recordedAt', label: t('pages.vitals.page.col.time'), width: 150 },
    { key: 'bp', label: t('pages.vitals.page.col.bp'), width: 120 },
    { key: 'heartRate', label: t('pages.vitals.page.col.hr'), width: 110 },
    { key: 'temperature', label: t('pages.vitals.page.col.temp'), width: 110 },
    { key: 'oxygenSaturation', label: t('pages.vitals.page.col.spo2'), width: 100 },
    { key: 'bloodSugar', label: t('pages.vitals.page.col.sugar'), width: 110 },
    { key: 'weight', label: t('pages.vitals.page.col.weight'), width: 100 },
    { key: 'actions', label: '', align: 'center' as const, width: 90 },
  ];

  const openCreate = () => { setEditing(null); reset({ elderlyId: selectedElderly, recordedAt: new Date().toISOString().slice(0, 16) }); setSubmitError(null); setDialogOpen(true); };
  const openEdit = (v: VitalSign) => { setEditing(v); reset(v); setSubmitError(null); setDialogOpen(true); };
  const onSubmit = async (values: any) => {
    setSubmitError(null);
    try {
      if (editing) await update({ id: editing.id, body: values }).unwrap();
      else await create(values).unwrap();
      setDialogOpen(false);
    } catch (err: any) {
      setSubmitError(err?.data?.message || t('common.errorDescription'));
    }
  };

  const chartData = vitalSigns.slice(-15).map((v) => ({
    date: format(new Date(v.recordedAt), 'dd/MM'),
    [bpLabel]: v.bloodPressureSystolic,
    [hrLabel]: v.heartRate,
    [spo2Label]: v.oxygenSaturation,
  }));

  const renderCell = (row: VitalSign, key: string) => {
    switch (key) {
      case 'recordedAt': return <Typography fontSize={13}>{format(new Date(row.recordedAt), 'dd/MM/yyyy HH:mm')}</Typography>;
      case 'bp': return <Typography fontWeight={600} fontSize={13} sx={{ color: '#D65C5C' }}>{row.bloodPressureSystolic}/{row.bloodPressureDiastolic}</Typography>;
      case 'heartRate': return <Typography fontSize={13}>{row.heartRate ? `${row.heartRate} bpm` : '—'}</Typography>;
      case 'temperature': return <Typography fontSize={13}>{row.temperature ? `${row.temperature}°C` : '—'}</Typography>;
      case 'oxygenSaturation': return <Typography fontSize={13}>{row.oxygenSaturation ? `${row.oxygenSaturation}%` : '—'}</Typography>;
      case 'bloodSugar': return <Typography fontSize={13}>{row.bloodSugar ?? '—'}</Typography>;
      case 'weight': return <Typography fontSize={13}>{row.weight ? `${row.weight} kg` : '—'}</Typography>;
      case 'actions':
        return (
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
            <Tooltip title={t('common.edit')}><IconButton size="small" onClick={() => openEdit(row)} sx={{ bgcolor: '#FBF7EE', color: '#C4852A', '&:hover': { bgcolor: '#FEF3C7' } }}><Edit fontSize="small" /></IconButton></Tooltip>
            <Tooltip title={t('common.delete')}><IconButton size="small" onClick={() => setDeleteId(row.id)} sx={{ bgcolor: '#FBF1F1', color: '#D65C5C', '&:hover': { bgcolor: '#FEE2E2' } }}><Delete fontSize="small" /></IconButton></Tooltip>
          </Box>
        );
      default: return '—';
    }
  };

  return (
    <PageHeader title={t('pages.vitals.page.title')} subtitle={t('pages.vitals.page.subtitle')} action={{ label: t('pages.vitals.page.add'), onClick: openCreate }}>
      <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', boxShadow: '0 2px 4px rgba(15,23,42,0.04), 0 12px 28px rgba(15,23,42,0.06)', mb: 3 }}>
        <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 }, display: 'flex', alignItems: 'center', gap: 2 }}>
          <MonitorHeart sx={{ color: '#557C68', fontSize: 20 }} />
          <TextField select label={t('pages.vitals.page.select')} value={selectedElderly} onChange={(e) => setSelectedElderly(Number(e.target.value))} size="small" sx={{ minWidth: 260 }}>
            <MenuItem value={0}>{t('pages.vitals.page.selectPlaceholder')}</MenuItem>
            {elderlies.map((e) => <MenuItem key={e.id} value={e.id}>{e.fullName}</MenuItem>)}
          </TextField>
        </CardContent>
      </Card>

      {latest && (
        <Grid container spacing={2} mb={3}>
          <Grid item xs={6} sm={3}><Metric icon={<Favorite />} label={t('pages.vitals.page.bp')} value={`${latest.bloodPressureSystolic}/${latest.bloodPressureDiastolic}`} unit="mmHg" color="#D65C5C" bg="#FBF1F1" /></Grid>
          <Grid item xs={6} sm={3}><Metric icon={<MonitorHeart />} label={t('pages.vitals.page.hr')} value={latest.heartRate} unit="bpm" color="#557C68" bg="#EEF4F8" /></Grid>
          <Grid item xs={6} sm={3}><Metric icon={<Air />} label="SpO2" value={latest.oxygenSaturation} unit="%" color="#378568" bg="#EEF7F2" /></Grid>
          <Grid item xs={6} sm={3}><Metric icon={<DeviceThermostat />} label={t('pages.vitals.page.temp')} value={latest.temperature} unit="°C" color="#C4852A" bg="#FBF7EE" /></Grid>
        </Grid>
      )}

      {chartData.length > 0 && (
        <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', boxShadow: '0 2px 4px rgba(15,23,42,0.04), 0 12px 28px rgba(15,23,42,0.06)', mb: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography fontWeight={700} fontSize={15} mb={2}>{t('pages.vitals.page.chart')}</Typography>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={chartData}>
                <defs>
                  {[['bp','#D65C5C'],['hr','#557C68'],['spo2','#378568']].map(([k,c]) => (
                    <linearGradient key={k} id={`g-${k}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={c} stopOpacity={0.12} /><stop offset="95%" stopColor={c} stopOpacity={0} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F4F7F5" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <RTooltip contentStyle={{ borderRadius: 12, border: '1px solid #E4EAE5', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area type="monotone" dataKey={bpLabel} stroke="#D65C5C" fill="url(#g-bp)" strokeWidth={2} dot={false} />
                <Area type="monotone" dataKey={hrLabel} stroke="#557C68" fill="url(#g-hr)" strokeWidth={2} dot={false} />
                <Area type="monotone" dataKey={spo2Label} stroke="#378568" fill="url(#g-spo2)" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {isError && selectedElderly ? (
        <ErrorState title={t('common.error')} description={t('common.errorDescription')} onRetry={refetch} minHeight={220} />
      ) : (
        <DataTable columns={COLUMNS} rows={vitalSigns} total={vitalSigns.length} page={0} onPageChange={() => {}}
          isLoading={isLoading && !!selectedElderly} renderCell={renderCell} />
      )}

      <FormDialog open={dialogOpen} onClose={() => setDialogOpen(false)} formId="vital-form"
        title={editing ? t('pages.vitals.page.edit') : t('pages.vitals.page.create')} submitLabel={editing ? t('common.save') : t('common.add')} isSubmitting={isSubmitting || isCreating || isUpdating}>
        <form id="vital-form" onSubmit={handleSubmit(onSubmit)}>
          {submitError && <Alert severity="error" sx={{ mb: 2 }}>{submitError}</Alert>}
          <Grid container spacing={2}>
            <Grid item xs={12}><TextField fullWidth label={t('pages.vitals.monitor.recordedAt')} type="datetime-local" InputLabelProps={{ shrink: true }} {...register('recordedAt')} /></Grid>
            <Grid item xs={6}><TextField fullWidth label={t('pages.vitals.monitor.systolic')} type="number" {...register('bloodPressureSystolic')} /></Grid>
            <Grid item xs={6}><TextField fullWidth label={t('pages.vitals.monitor.diastolic')} type="number" {...register('bloodPressureDiastolic')} /></Grid>
            <Grid item xs={6}><TextField fullWidth label={t('pages.vitals.monitor.heartRate')} type="number" {...register('heartRate')} /></Grid>
            <Grid item xs={6}><TextField fullWidth label={t('pages.vitals.monitor.temperature')} type="number" {...register('temperature')} /></Grid>
            <Grid item xs={6}><TextField fullWidth label={t('pages.vitals.monitor.oxygen')} type="number" {...register('oxygenSaturation')} /></Grid>
            <Grid item xs={6}><TextField fullWidth label={t('pages.vitals.monitor.weight')} type="number" {...register('weight')} /></Grid>
            <Grid item xs={6}><TextField fullWidth label={t('pages.vitals.monitor.bloodSugar')} type="number" {...register('bloodSugar')} /></Grid>
            <Grid item xs={12}><TextField fullWidth label={t('pages.vitals.monitor.notes')} multiline rows={2} {...register('notes')} /></Grid>
          </Grid>
        </form>
      </FormDialog>
      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={async () => { await remove(deleteId!); setDeleteId(null); }} />
    </PageHeader>
  );
}
