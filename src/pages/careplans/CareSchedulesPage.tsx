import { useState } from 'react';
import { Card, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TablePagination, CircularProgress, TextField, MenuItem, Grid, Alert } from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { format } from 'date-fns';
import { useGetCareSchedulesQuery, useGetElderliesQuery, useGetCaregiversQuery, useCreateCareScheduleMutation, useUpdateCareScheduleMutation, useDeleteCareScheduleMutation } from '../../store/api/apiSlice';
import type { CareSchedule } from '../../types';
import { useI18n } from '../../i18n';
import PageHeader from '../../components/common/PageHeader';
import StatusChip from '../../components/common/StatusChip';
import FormDialog from '../../components/common/FormDialog';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import ActionCell from '../../components/common/ActionCell';
import { useLabels } from '../../utils/labels';

export default function CareSchedulesPage() {
  const { t } = useI18n();
  const labels = useLabels();
  const [page, setPage] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<CareSchedule | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data, isLoading, isError, refetch } = useGetCareSchedulesQuery({ page, size: 10 });
  const { data: elderliesData } = useGetElderliesQuery({ page: 0, size: 100 });
  const { data: caregiversData } = useGetCaregiversQuery({ page: 0, size: 100 });
  const [create, { isLoading: isCreating }] = useCreateCareScheduleMutation();
  const [update, { isLoading: isUpdating }] = useUpdateCareScheduleMutation();
  const [remove] = useDeleteCareScheduleMutation();

  const { register, handleSubmit, control, reset, formState: { isSubmitting } } = useForm();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const schedules = data?.data?.content ?? [];
  const total = data?.data?.totalElements ?? 0;
  const elderlies = elderliesData?.data?.content ?? [];
  const caregivers = caregiversData?.data?.content ?? [];

  const openCreate = () => { setEditing(null); reset({}); setSubmitError(null); setDialogOpen(true); };
  const openEdit = (s: CareSchedule) => { setEditing(s); reset(s); setSubmitError(null); setDialogOpen(true); };

  const onSubmit = async (values: any) => {
    setSubmitError(null);
    try {
      if (editing) await update({ id: editing.id, body: values }).unwrap();
      else await create(values).unwrap();
      setDialogOpen(false);
    } catch (err: any) { setSubmitError(err?.data?.message || t('common.errorDescription')); }
  };

  return (
    <PageHeader title={t('pages.careSchedules.title')} action={{ label: t('pages.careSchedules.create'), onClick: openCreate }}>
      {isError ? (
        <ErrorState title={t('common.error')} description={t('common.errorDescription')} onRetry={refetch} minHeight={260} />
      ) : (
        <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', boxShadow: '0 2px 4px rgba(15,23,42,0.04), 0 12px 28px rgba(15,23,42,0.06)', overflow: 'hidden' }}>
        <TableContainer>
          <Table>
            <TableHead><TableRow>
              <TableCell>{t('nav.elderly')}</TableCell>
              <TableCell>{t('pages.careSchedules.col.caregiver')}</TableCell>
              <TableCell>{t('pages.careSchedules.col.date')}</TableCell>
              <TableCell>{t('pages.careSchedules.col.time')}</TableCell>
              <TableCell>{t('pages.careSchedules.col.type')}</TableCell>
              <TableCell>{t('common.status')}</TableCell>
              <TableCell align="center">{t('common.actions')}</TableCell>
            </TableRow></TableHead>
            <TableBody>
              {isLoading ? <TableRow><TableCell colSpan={7} align="center" sx={{ py: 7 }}><CircularProgress size={30} sx={{ color: '#557C68' }} /></TableCell></TableRow>
                : schedules.length === 0 ? <TableRow><TableCell colSpan={7} align="center" sx={{ py: 7 }}><EmptyState title={t('pages.careSchedules.emptyTitle')} description={t('pages.careSchedules.emptyDesc')} minHeight={160} /></TableCell></TableRow>
                : schedules.map((s) => (
                  <TableRow key={s.id} sx={{ '& td': { borderBottom: '1px solid #E4EAE5', py: 1.7, fontSize: 13.5 }, '&:hover td': { bgcolor: 'rgba(79,122,103,0.045)' } }}>
                    <TableCell>{s.elderlyName || `#${s.elderlyId}`}</TableCell>
                    <TableCell>{s.caregiverName || `#${s.caregiverId}`}</TableCell>
                    <TableCell>{s.scheduledDate ? format(new Date(s.scheduledDate), 'dd/MM/yyyy') : '-'}</TableCell>
                    <TableCell>{s.startTime} - {s.endTime}</TableCell>
                    <TableCell>{labels.scheduleType(s.type)}</TableCell>
                    <TableCell><StatusChip status={s.status} /></TableCell>
                    <TableCell align="center"><ActionCell onEdit={() => openEdit(s)} onDelete={() => setDeleteId(s.id)} /></TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination component="div" count={total} page={page} rowsPerPage={10} rowsPerPageOptions={[10]} onPageChange={(_, p) => setPage(p)} labelDisplayedRows={({ from, to, count }) => t('common.pagination', { from, to, count })} sx={{ borderTop: '1px solid #E4EAE5', bgcolor: '#FAFAF8', '& .MuiTablePagination-toolbar': { px: 2, minHeight: 52 }, '& .MuiTablePagination-displayedRows': { fontSize: 13, fontWeight: 600 } }} />
      </Card>
      )}

      <FormDialog open={dialogOpen} onClose={() => setDialogOpen(false)} title={editing ? t('pages.careSchedules.edit') : t('pages.careSchedules.new')} formId="schedule-form" submitLabel={editing ? t('common.save') : t('common.create')} isSubmitting={isSubmitting || isCreating || isUpdating}>
        <form id="schedule-form" onSubmit={handleSubmit(onSubmit)}>
          {submitError && <Alert severity="error" sx={{ mb: 2 }}>{submitError}</Alert>}
            <Grid container spacing={2}>
              <Grid item xs={6}><Controller name="elderlyId" control={control} render={({ field }) => (<TextField select fullWidth label={`${t('nav.elderly')} *`} {...field}>{elderlies.map((e) => <MenuItem key={e.id} value={e.id}>{e.fullName}</MenuItem>)}</TextField>)} /></Grid>
              <Grid item xs={6}><Controller name="caregiverId" control={control} render={({ field }) => (<TextField select fullWidth label={`${t('pages.careSchedules.col.caregiver')} *`} {...field}>{caregivers.map((c) => <MenuItem key={c.id} value={c.id}>{c.fullName}</MenuItem>)}</TextField>)} /></Grid>
              <Grid item xs={12}><TextField fullWidth label={t('pages.careSchedules.date')} type="date" InputLabelProps={{ shrink: true }} {...register('scheduledDate')} /></Grid>
              <Grid item xs={6}><TextField fullWidth label={t('pages.careSchedules.start')} type="time" InputLabelProps={{ shrink: true }} {...register('startTime')} /></Grid>
              <Grid item xs={6}><TextField fullWidth label={t('pages.careSchedules.end')} type="time" InputLabelProps={{ shrink: true }} {...register('endTime')} /></Grid>
              <Grid item xs={6}>
                <Controller name="type" control={control} render={({ field }) => (
                  <TextField select fullWidth label={t('pages.careSchedules.type')} {...field}>
                    <MenuItem value="">{t('pages.careSchedules.none')}</MenuItem>
                    {Object.keys({PERSONAL_CARE:1,HEALTH_CHECK:1,MEDICATION:1,EXERCISE:1,MEAL:1,COMPANIONSHIP:1,HOUSEKEEPING:1,TRANSPORT:1,OTHER:1}).map((v) => <MenuItem key={v} value={v}>{labels.scheduleType(v)}</MenuItem>)}
                  </TextField>
                )} />
              </Grid>
              <Grid item xs={6}><Controller name="status" control={control} defaultValue="PENDING" render={({ field }) => (<TextField select fullWidth label={t('common.status')} {...field}><MenuItem value="PENDING">{t('status.PENDING')}</MenuItem><MenuItem value="ACTIVE">{t('status.ACTIVE')}</MenuItem><MenuItem value="COMPLETED">{t('status.COMPLETED')}</MenuItem><MenuItem value="CANCELLED">{t('status.CANCELLED')}</MenuItem></TextField>)} /></Grid>
              <Grid item xs={12}><TextField fullWidth label={t('common.note')} multiline rows={2} {...register('notes')} /></Grid>
            </Grid>
          </form>
      </FormDialog>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={async () => { await remove(deleteId!); setDeleteId(null); }} message={t('pages.careSchedules.deleteMsg')} />
    </PageHeader>
  );
}
