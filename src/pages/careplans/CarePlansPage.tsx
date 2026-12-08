import { useState } from 'react';
import { Box, IconButton, Tooltip, Typography, Grid, TextField, MenuItem, Alert } from '@mui/material';
import { Edit, Delete, Assignment } from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { format } from 'date-fns';
import { useGetCarePlansQuery, useGetElderliesQuery, useCreateCarePlanMutation, useUpdateCarePlanMutation, useDeleteCarePlanMutation } from '../../store/api/apiSlice';
import type { CarePlan } from '../../types';
import { useI18n } from '../../i18n';
import PageHeader from '../../components/common/PageHeader';
import StatusChip from '../../components/common/StatusChip';
import DataTable from '../../components/common/DataTable';
import FormDialog from '../../components/common/FormDialog';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ErrorState from '../../components/common/ErrorState';

export default function CarePlansPage() {
  const { t } = useI18n();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<CarePlan | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data, isLoading, isError, refetch } = useGetCarePlansQuery({ page, size: 10 });
  const { data: elderliesData } = useGetElderliesQuery({ page: 0, size: 100 });
  const [create, { isLoading: isCreating }] = useCreateCarePlanMutation();
  const [update, { isLoading: isUpdating }] = useUpdateCarePlanMutation();
  const [remove] = useDeleteCarePlanMutation();
  const { register, handleSubmit, control, reset, formState: { isSubmitting } } = useForm();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const plans = data?.data?.content ?? [];
  const total = data?.data?.totalElements ?? 0;
  const elderlies = elderliesData?.data?.content ?? [];

  const COLUMNS = [
    { key: 'title', label: t('pages.carePlans.col.title') },
    { key: 'elderlyName', label: t('nav.elderly'), width: 160 },
    { key: 'startDate', label: t('common.date'), width: 120 },
    { key: 'endDate', label: t('common.date'), width: 120 },
    { key: 'status', label: t('common.status'), width: 130 },
    { key: 'actions', label: t('common.actions'), align: 'center' as const, width: 100 },
  ];

  const openCreate = () => { setEditing(null); reset({}); setSubmitError(null); setDialogOpen(true); };
  const openEdit = (p: CarePlan) => { setEditing(p); reset(p); setSubmitError(null); setDialogOpen(true); };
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

  const renderCell = (row: CarePlan, key: string) => {
    switch (key) {
      case 'title':
        return (<Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}><Box sx={{ width: 32, height: 32, borderRadius: '8px', bgcolor: '#EEF4F8', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Assignment sx={{ fontSize: 16, color: '#557C68' }} /></Box><Typography fontWeight={600} fontSize={13.5}>{row.title}</Typography></Box>);
      case 'elderlyName': return <Typography fontSize={13.5}>{row.elderlyName || `#${row.elderlyId}`}</Typography>;
      case 'startDate': return row.startDate ? format(new Date(row.startDate), 'dd/MM/yyyy') : '—';
      case 'endDate': return row.endDate ? format(new Date(row.endDate), 'dd/MM/yyyy') : '—';
      case 'status': return <StatusChip status={row.status} />;
      case 'actions': return (
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
          <Tooltip title={t('common.edit')}><IconButton size="small" onClick={() => openEdit(row)} sx={{ bgcolor: '#FBF7EE', color: '#C4852A', '&:hover': { bgcolor: '#FEF3C7' } }}><Edit fontSize="small" /></IconButton></Tooltip>
          <Tooltip title={t('common.delete')}><IconButton size="small" onClick={() => setDeleteId(row.id)} sx={{ bgcolor: '#FBF1F1', color: '#D65C5C', '&:hover': { bgcolor: '#FEE2E2' } }}><Delete fontSize="small" /></IconButton></Tooltip>
        </Box>
      );
      default: return (row as any)[key] ?? '—';
    }
  };

  return (
    <PageHeader title={t('pages.carePlans.title')} subtitle={t('pages.carePlans.subtitle', { count: total })} action={{ label: t('pages.carePlans.create'), onClick: openCreate }}>
      {isError ? <ErrorState title={t('common.error')} description={t('common.errorDescription')} onRetry={refetch} minHeight={260} /> : (
        <DataTable columns={COLUMNS} rows={plans.filter((p) => p.title?.toLowerCase().includes(search.toLowerCase()))} total={total} page={page} onPageChange={setPage} isLoading={isLoading} search={search} onSearchChange={(v) => { setSearch(v); setPage(0); }} searchPlaceholder={t('pages.carePlans.search')} renderCell={renderCell} />
      )}

      <FormDialog open={dialogOpen} onClose={() => setDialogOpen(false)} formId="plan-form" title={editing ? t('pages.carePlans.edit') : t('pages.carePlans.new')} submitLabel={editing ? t('common.save') : t('common.create')} isSubmitting={isSubmitting || isCreating || isUpdating}>
        <form id="plan-form" onSubmit={handleSubmit(onSubmit)}>
          {submitError && <Alert severity="error" sx={{ mb: 2 }}>{submitError}</Alert>}
          <Grid container spacing={2}>
            <Grid item xs={12}><TextField fullWidth label={`${t('pages.carePlans.col.title')} *`} {...register('title')} /></Grid>
            <Grid item xs={12}><Controller name="elderlyId" control={control} render={({ field }) => (<TextField select fullWidth label={`${t('nav.elderly')} *`} {...field}>{elderlies.map((e) => <MenuItem key={e.id} value={e.id}>{e.fullName}</MenuItem>)}</TextField>)} /></Grid>
            <Grid item xs={6}><TextField fullWidth label={t('common.startDate')} type="date" InputLabelProps={{ shrink: true }} {...register('startDate')} /></Grid>
            <Grid item xs={6}><TextField fullWidth label={t('common.endDate')} type="date" InputLabelProps={{ shrink: true }} {...register('endDate')} /></Grid>
            <Grid item xs={12}><Controller name="status" control={control} defaultValue="ACTIVE" render={({ field }) => (<TextField select fullWidth label={t('common.status')} {...field}><MenuItem value="ACTIVE">{t('status.ACTIVE')}</MenuItem><MenuItem value="PENDING">{t('status.PENDING')}</MenuItem><MenuItem value="COMPLETED">{t('status.COMPLETED')}</MenuItem><MenuItem value="CANCELLED">{t('status.CANCELLED')}</MenuItem></TextField>)} /></Grid>
            <Grid item xs={12}><TextField fullWidth label={t('pages.carePlans.goals')} multiline rows={2} {...register('goals')} /></Grid>
            <Grid item xs={12}><TextField fullWidth label={t('common.description')} multiline rows={2} {...register('description')} /></Grid>
          </Grid>
        </form>
      </FormDialog>
      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={async () => { await remove(deleteId!); setDeleteId(null); }} />
    </PageHeader>
  );
}
