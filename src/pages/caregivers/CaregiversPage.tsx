import { useState } from 'react';
import { Box, IconButton, Tooltip, Avatar, Typography, Grid, TextField, MenuItem, Alert } from '@mui/material';
import { Edit, Delete } from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { useGetCaregiversQuery, useCreateCaregiverMutation, useUpdateCaregiverMutation, useDeleteCaregiverMutation } from '../../store/api/apiSlice';
import type { Caregiver } from '../../types';
import { useI18n } from '../../i18n';
import PageHeader from '../../components/common/PageHeader';
import StatusChip from '../../components/common/StatusChip';
import DataTable from '../../components/common/DataTable';
import FormDialog from '../../components/common/FormDialog';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ErrorState from '../../components/common/ErrorState';

const COLORS = ['#557C68', '#739886', '#378568', '#D65C5C', '#C4852A', '#5485B8'];

export default function CaregiversPage() {
  const { t } = useI18n();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Caregiver | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data, isLoading, isError, refetch } = useGetCaregiversQuery({ page, size: 10, q: search || undefined });
  const [create, { isLoading: isCreating }] = useCreateCaregiverMutation();
  const [update, { isLoading: isUpdating }] = useUpdateCaregiverMutation();
  const [remove] = useDeleteCaregiverMutation();
  const { register, handleSubmit, control, reset, formState: { isSubmitting } } = useForm();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const caregivers = data?.data?.content ?? [];
  const total = data?.data?.totalElements ?? 0;

  const COLUMNS = [
    { key: 'fullName', label: t('pages.caregivers.col.name') },
    { key: 'specialization', label: t('pages.caregivers.col.spec'), width: 150 },
    { key: 'phone', label: t('common.phone'), width: 130 },
    { key: 'email', label: t('common.email'), width: 180 },
    { key: 'experience', label: t('pages.caregivers.col.exp'), width: 110, align: 'center' as const },
    { key: 'status', label: t('common.status'), width: 120 },
    { key: 'availability', label: t('pages.caregivers.col.avail'), width: 120 },
    { key: 'actions', label: t('common.actions'), align: 'center' as const, width: 100 },
  ];

  const openCreate = () => { setEditing(null); reset({}); setSubmitError(null); setDialogOpen(true); };
  const openEdit = (c: Caregiver) => { setEditing(c); reset(c); setSubmitError(null); setDialogOpen(true); };
  const onSubmit = async (values: any) => {
    setSubmitError(null);
    try {
      if (editing) await update({ id: editing.id, body: values }).unwrap();
      else await create(values).unwrap();
      setDialogOpen(false);
    } catch (err: any) { setSubmitError(err?.data?.message || t('common.errorDescription')); }
  };

  const renderCell = (row: Caregiver, key: string) => {
    switch (key) {
      case 'fullName': return (<Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}><Avatar sx={{ width: 34, height: 34, bgcolor: COLORS[row.id % COLORS.length], fontSize: 13, fontWeight: 700 }}>{row.fullName?.[0]}</Avatar><Typography fontWeight={600} fontSize={13.5}>{row.fullName}</Typography></Box>);
      case 'experience': return row.experience != null ? t('pages.caregivers.expYears', { n: row.experience }) : '-';
      case 'status': return <StatusChip status={row.status ?? 'ACTIVE'} />;
      case 'availability': return <StatusChip status={row.availability ?? 'AVAILABLE'} />;
      case 'actions': return (
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
          <Tooltip title={t('common.edit')}><IconButton size="small" onClick={() => openEdit(row)} sx={{ bgcolor: '#FBF7EE', color: '#C4852A', '&:hover': { bgcolor: '#FEF3C7' } }}><Edit fontSize="small" /></IconButton></Tooltip>
          <Tooltip title={t('common.delete')}><IconButton size="small" onClick={() => setDeleteId(row.id)} sx={{ bgcolor: '#FBF1F1', color: '#D65C5C', '&:hover': { bgcolor: '#FEE2E2' } }}><Delete fontSize="small" /></IconButton></Tooltip>
        </Box>
      );
      default: return (row as any)[key] || '-';
    }
  };

  return (
    <PageHeader title={t('pages.caregivers.title')} subtitle={t('pages.caregivers.subtitle', { count: total })} action={{ label: t('pages.caregivers.add'), onClick: openCreate }}>
      {isError ? <ErrorState title={t('common.error')} description={t('common.errorDescription')} onRetry={refetch} minHeight={260} /> : (
        <DataTable columns={COLUMNS} rows={caregivers} total={total} page={page} onPageChange={setPage} isLoading={isLoading} search={search} onSearchChange={(v) => { setSearch(v); setPage(0); }} searchPlaceholder={t('pages.caregivers.search')} renderCell={renderCell} />
      )}
      <FormDialog open={dialogOpen} onClose={() => setDialogOpen(false)} formId="caregiver-form" title={editing ? t('pages.caregivers.edit') : t('pages.caregivers.new')} submitLabel={editing ? t('common.save') : t('common.add')} isSubmitting={isSubmitting || isCreating || isUpdating}>
        <form id="caregiver-form" onSubmit={handleSubmit(onSubmit)}>
          {submitError && <Alert severity="error" sx={{ mb: 2 }}>{submitError}</Alert>}
          <Grid container spacing={2}>
            <Grid item xs={12}><TextField fullWidth label={t('pages.caregivers.fullName')} {...register('fullName')} /></Grid>
            <Grid item xs={6}><TextField fullWidth label={t('common.phone')} {...register('phone')} /></Grid>
            <Grid item xs={6}><TextField fullWidth label={t('common.email')} {...register('email')} /></Grid>
            <Grid item xs={6}><TextField fullWidth label={t('pages.caregivers.spec')} {...register('specialization')} /></Grid>
            <Grid item xs={6}><TextField fullWidth label={t('pages.caregivers.exp')} type="number" {...register('experience')} /></Grid>
            <Grid item xs={6}><Controller name="status" control={control} defaultValue="ACTIVE" render={({ field }) => (<TextField select fullWidth label={t('common.status')} {...field}><MenuItem value="ACTIVE">{t('status.ACTIVE')}</MenuItem><MenuItem value="INACTIVE">{t('status.INACTIVE')}</MenuItem></TextField>)} /></Grid>
            <Grid item xs={6}><Controller name="availability" control={control} defaultValue="AVAILABLE" render={({ field }) => (<TextField select fullWidth label={t('pages.caregivers.col.avail')} {...field}><MenuItem value="AVAILABLE">{t('status.AVAILABLE')}</MenuItem><MenuItem value="BUSY">{t('status.BUSY')}</MenuItem></TextField>)} /></Grid>
          </Grid>
        </form>
      </FormDialog>
      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={async () => { await remove(deleteId!); setDeleteId(null); }} />
    </PageHeader>
  );
}
