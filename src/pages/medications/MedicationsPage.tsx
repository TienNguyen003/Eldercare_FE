import { useState } from 'react';
import { Box, IconButton, Tooltip, Typography, Grid, TextField, MenuItem, Chip, Alert } from '@mui/material';
import { Edit, Delete, LocalPharmacy } from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { useGetMedicationsQuery, useCreateMedicationMutation, useUpdateMedicationMutation, useDeleteMedicationMutation } from '../../store/api/apiSlice';
import type { Medication } from '../../types';
import { useI18n } from '../../i18n';
import PageHeader from '../../components/common/PageHeader';
import StatusChip from '../../components/common/StatusChip';
import DataTable from '../../components/common/DataTable';
import FormDialog from '../../components/common/FormDialog';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ErrorState from '../../components/common/ErrorState';

export default function MedicationsPage() {
  const { t } = useI18n();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Medication | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data, isLoading, isError, refetch } = useGetMedicationsQuery({ page, size: 10, q: search || undefined });
  const [create, { isLoading: isCreating }] = useCreateMedicationMutation();
  const [update, { isLoading: isUpdating }] = useUpdateMedicationMutation();
  const [remove] = useDeleteMedicationMutation();
  const { register, handleSubmit, control, reset, formState: { isSubmitting } } = useForm();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const medications = data?.data?.content ?? [];
  const total = data?.data?.totalElements ?? 0;

  const COLUMNS = [
    { key: 'name', label: t('pages.meds.col.name') },
    { key: 'genericName', label: t('pages.meds.col.generic'), width: 160 },
    { key: 'category', label: t('pages.meds.col.category'), width: 130 },
    { key: 'unit', label: t('pages.meds.col.unit'), width: 100, align: 'center' as const },
    { key: 'status', label: t('common.status'), width: 130 },
    { key: 'actions', label: t('common.actions'), align: 'center' as const, width: 100 },
  ];

  const openCreate = () => { setEditing(null); reset({}); setSubmitError(null); setDialogOpen(true); };
  const openEdit = (m: Medication) => { setEditing(m); reset(m); setSubmitError(null); setDialogOpen(true); };
  const onSubmit = async (values: any) => {
    setSubmitError(null);
    try {
      if (editing) await update({ id: editing.id, body: values }).unwrap();
      else await create(values).unwrap();
      setDialogOpen(false);
    } catch (err: any) {
      setSubmitError(err?.data?.message || t('pages.meds.saveError'));
    }
  };

  const renderCell = (row: Medication, key: string) => {
    switch (key) {
      case 'name':
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ width: 34, height: 34, borderRadius: '10px', bgcolor: '#EEF4F8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <LocalPharmacy sx={{ fontSize: 16, color: '#557C68' }} />
            </Box>
            <Typography fontWeight={600} fontSize={13.5}>{row.name}</Typography>
          </Box>
        );
      case 'category':
        return row.category ? (
          <Chip label={row.category} size="small" sx={{ bgcolor: '#F3F5F7', color: '#739886', fontWeight: 600, fontSize: 11, borderRadius: '8px' }} />
        ) : '-';
      case 'unit':
        return row.unit ? (
          <Chip label={row.unit} size="small" sx={{ bgcolor: '#F0FDF4', color: '#378568', fontWeight: 600, fontSize: 11, borderRadius: '8px' }} />
        ) : '-';
      case 'status':
        return <StatusChip status={row.isActive ? 'ACTIVE' : 'INACTIVE'} />;
      case 'actions':
        return (
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
            <Tooltip title={t('common.edit')}>
              <IconButton size="small" onClick={() => openEdit(row)}
                sx={{ bgcolor: '#FBF7EE', color: '#C4852A', '&:hover': { bgcolor: '#FEF3C7' } }}>
                <Edit fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title={t('common.delete')}>
              <IconButton size="small" onClick={() => setDeleteId(row.id)}
                sx={{ bgcolor: '#FBF1F1', color: '#D65C5C', '&:hover': { bgcolor: '#FEE2E2' } }}>
                <Delete fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        );
      default:
        return (row as any)[key] || '-';
    }
  };

  return (
    <PageHeader title={t('pages.meds.title')} subtitle={t('pages.meds.subtitle', { count: total })} action={{ label: t('pages.meds.add'), onClick: openCreate }}>
      {isError ? (
        <ErrorState title={t('common.error')} description={t('common.errorDescription')} onRetry={refetch} minHeight={260} />
      ) : (
        <DataTable
          columns={COLUMNS} rows={medications} total={total} page={page}
          onPageChange={setPage} isLoading={isLoading}
          search={search} onSearchChange={(v) => { setSearch(v); setPage(0); }}
          searchPlaceholder={t('pages.meds.search')}
          renderCell={renderCell}
        />
      )}

      <FormDialog open={dialogOpen} onClose={() => setDialogOpen(false)} formId="med-form"
        title={editing ? t('pages.meds.edit') : t('pages.meds.add')}
        submitLabel={editing ? t('common.save') : t('common.add')} isSubmitting={isSubmitting || isCreating || isUpdating}>
        <form id="med-form" onSubmit={handleSubmit(onSubmit)}>
          {submitError && <Alert severity="error" sx={{ mb: 2 }}>{submitError}</Alert>}
          <Grid container spacing={2}>
            <Grid item xs={12}><TextField fullWidth label={`${t('pages.meds.col.name')} *`} {...register('name')} /></Grid>
            <Grid item xs={6}><TextField fullWidth label={t('pages.meds.col.generic')} {...register('genericName')} /></Grid>
            <Grid item xs={6}><TextField fullWidth label={t('pages.meds.col.category')} {...register('category')} /></Grid>
            <Grid item xs={6}><TextField fullWidth label={t('pages.meds.col.unit')} {...register('unit')} /></Grid>
            <Grid item xs={6}>
              <Controller name="isActive" control={control} defaultValue={true} render={({ field }) => (
                <TextField select fullWidth label={t('common.status')} value={field.value} onChange={field.onChange}>
                  <MenuItem value={true as any}>{t('status.ACTIVE')}</MenuItem>
                  <MenuItem value={false as any}>{t('status.INACTIVE')}</MenuItem>
                </TextField>
              )} />
            </Grid>
            <Grid item xs={12}><TextField fullWidth label={t('common.description')} multiline rows={2} {...register('description')} /></Grid>
          </Grid>
        </form>
      </FormDialog>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)}
        onConfirm={async () => { await remove(deleteId!); setDeleteId(null); }} />
    </PageHeader>
  );
}
