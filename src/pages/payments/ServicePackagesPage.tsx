import { useState } from 'react';
import {
  Card, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TablePagination, CircularProgress, TextField, MenuItem, Grid, Alert
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { useGetServicePackagesQuery, useCreateServicePackageMutation, useUpdateServicePackageMutation, useDeleteServicePackageMutation } from '../../store/api/apiSlice';
import type { ServicePackage } from '../../types';
import { useI18n } from '../../i18n';
import PageHeader from '../../components/common/PageHeader';
import StatusChip from '../../components/common/StatusChip';
import FormDialog from '../../components/common/FormDialog';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ErrorState from '../../components/common/ErrorState';
import ActionCell from '../../components/common/ActionCell';

export default function ServicePackagesPage() {
  const { t, language } = useI18n();
  const [page, setPage] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ServicePackage | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data, isLoading, isError, refetch } = useGetServicePackagesQuery({ page, size: 10 });
  const [create, { isLoading: isCreating }] = useCreateServicePackageMutation();
  const [update, { isLoading: isUpdating }] = useUpdateServicePackageMutation();
  const [remove] = useDeleteServicePackageMutation();

  const { register, handleSubmit, control, reset, formState: { isSubmitting } } = useForm();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const packages = data?.data?.content ?? [];
  const total = data?.data?.totalElements ?? 0;

  const openCreate = () => { setEditing(null); reset({}); setSubmitError(null); setDialogOpen(true); };
  const openEdit = (p: ServicePackage) => { setEditing(p); reset(p); setSubmitError(null); setDialogOpen(true); };

  const onSubmit = async (values: any) => {
    setSubmitError(null);
    try {
      if (editing) await update({ id: editing.id, body: values }).unwrap();
      else await create(values).unwrap();
      setDialogOpen(false);
    } catch (err: any) {
      setSubmitError(err?.data?.message || t('pages.packages.saveError'));
    }
  };

  return (
    <PageHeader title={t('pages.packages.title')} action={{ label: t('pages.packages.create'), onClick: openCreate }}>
      <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', boxShadow: '0 2px 4px rgba(15,23,42,0.04), 0 12px 28px rgba(15,23,42,0.06)', overflow: 'hidden' }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>{t('pages.packages.col.name')}</TableCell>
                <TableCell>{t('pages.packages.col.desc')}</TableCell>
                <TableCell>{t('pages.packages.col.price')}</TableCell>
                <TableCell>{t('pages.packages.col.duration')}</TableCell>
                <TableCell>{t('common.status')}</TableCell>
                <TableCell align="center">{t('common.actions')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? <TableRow><TableCell colSpan={6} align="center" sx={{ py: 7 }}><CircularProgress size={30} sx={{ color: '#557C68' }} /></TableCell></TableRow>
                : isError ? <TableRow><TableCell colSpan={6} align="center" sx={{ py: 7 }}><ErrorState title={t('common.error')} description={t('common.errorDescription')} onRetry={refetch} minHeight={160} /></TableCell></TableRow>
                : packages.map((p) => (
                  <TableRow key={p.id} sx={{ '& td': { borderBottom: '1px solid #E4EAE5', py: 1.7, fontSize: 13.5 }, '&:hover td': { bgcolor: 'rgba(79,122,103,0.045)' } }}>
                    <TableCell sx={{ fontWeight: 500 }}>{p.name}</TableCell>
                    <TableCell>{p.description?.substring(0, 60) || '-'}</TableCell>
                    <TableCell>{new Intl.NumberFormat(language === 'en' ? 'en-US' : 'vi-VN').format(p.price)}</TableCell>
                    <TableCell>{p.duration || '-'}</TableCell>
                    <TableCell><StatusChip status={p.isActive ? 'ACTIVE' : 'INACTIVE'} /></TableCell>
                    <TableCell align="center">
                      <ActionCell onEdit={() => openEdit(p)} onDelete={() => setDeleteId(p.id)} />
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination component="div" count={total} page={page} rowsPerPage={10} rowsPerPageOptions={[10]}
          onPageChange={(_, p) => setPage(p)} labelDisplayedRows={({ from, to, count }) => t('common.pagination', { from, to, count })} sx={{ borderTop: '1px solid #E4EAE5', bgcolor: '#FAFAF8', '& .MuiTablePagination-toolbar': { px: 2, minHeight: 52 }, '& .MuiTablePagination-displayedRows': { fontSize: 13, fontWeight: 600 } }} />
      </Card>

      <FormDialog open={dialogOpen} onClose={() => setDialogOpen(false)}
        title={editing ? t('pages.packages.edit') : t('pages.packages.new')}
        formId="pkg-form" submitLabel={editing ? t('common.save') : t('common.create')} isSubmitting={isSubmitting || isCreating || isUpdating}>
        <form id="pkg-form" onSubmit={handleSubmit(onSubmit)}>
          {submitError && <Alert severity="error" sx={{ mb: 2 }}>{submitError}</Alert>}
            <Grid container spacing={2}>
              <Grid item xs={12}><TextField fullWidth label={t('pages.packages.name')} {...register('name')} /></Grid>
              <Grid item xs={6}><TextField fullWidth label={t('pages.packages.price')} type="number" {...register('price')} /></Grid>
              <Grid item xs={6}><TextField fullWidth label={t('pages.packages.duration')} type="number" {...register('duration')} /></Grid>
              <Grid item xs={6}>
                <Controller name="isActive" control={control} defaultValue={true} render={({ field }) => (
                  <TextField select fullWidth label={t('common.status')} value={field.value} onChange={field.onChange}>
                    <MenuItem value={true as any}>{t('status.ACTIVE')}</MenuItem>
                    <MenuItem value={false as any}>{t('status.INACTIVE')}</MenuItem>
                  </TextField>
                )} />
              </Grid>
              <Grid item xs={12}><TextField fullWidth label={t('common.description')} multiline rows={2} {...register('description')} /></Grid>
              <Grid item xs={12}><TextField fullWidth label={t('common.feature')} multiline rows={2} {...register('features')} /></Grid>
            </Grid>
          </form>
      </FormDialog>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)}
        onConfirm={async () => { await remove(deleteId!); setDeleteId(null); }}
        message={t('common.confirmDelete')} />
    </PageHeader>
  );
}
