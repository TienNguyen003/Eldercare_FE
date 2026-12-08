import { useState } from 'react';
import { Card, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, CircularProgress, TextField, MenuItem, Grid, Alert } from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { format } from 'date-fns';
import { useGetElderliesQuery, useGetMedicationsQuery, useGetMedicationSchedulesByElderlyQuery, useCreateMedicationScheduleMutation, useUpdateMedicationScheduleMutation, useDeleteMedicationScheduleMutation } from '../../store/api/apiSlice';
import type { MedicationSchedule } from '../../types';
import { useI18n } from '../../i18n';
import PageHeader from '../../components/common/PageHeader';
import StatusChip from '../../components/common/StatusChip';
import FormDialog from '../../components/common/FormDialog';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyHint from '../../components/common/EmptyHint';
import ErrorState from '../../components/common/ErrorState';
import ActionCell from '../../components/common/ActionCell';

export default function MedicationSchedulesPage() {
  const { t } = useI18n();
  const [selectedElderly, setSelectedElderly] = useState<number>(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<MedicationSchedule | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data: elderliesData } = useGetElderliesQuery({ page: 0, size: 100 });
  const { data: medsData } = useGetMedicationsQuery({ page: 0, size: 100 });
  const { data, isLoading, isError, refetch } = useGetMedicationSchedulesByElderlyQuery(selectedElderly, { skip: !selectedElderly });
  const [create, { isLoading: isCreating }] = useCreateMedicationScheduleMutation();
  const [update, { isLoading: isUpdating }] = useUpdateMedicationScheduleMutation();
  const [remove] = useDeleteMedicationScheduleMutation();

  const { register, handleSubmit, control, reset, formState: { isSubmitting } } = useForm();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const schedules = data?.data ?? [];
  const elderlies = elderliesData?.data?.content ?? [];
  const meds = medsData?.data?.content ?? [];

  const openCreate = () => { setEditing(null); reset({ elderlyId: selectedElderly }); setSubmitError(null); setDialogOpen(true); };
  const openEdit = (s: MedicationSchedule) => { setEditing(s); reset(s); setSubmitError(null); setDialogOpen(true); };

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

  return (
    <PageHeader title={t('pages.medSched.title')} action={{ label: t('pages.medSched.add'), onClick: openCreate }}>
      <Card sx={{ mb: 2.5, p: 2, borderRadius: '10px', bgcolor: '#FBFDFE', borderLeft: '4px solid #557C68' }}>
        <TextField select label={t('pages.medSched.select')} value={selectedElderly} onChange={(e) => setSelectedElderly(Number(e.target.value))} size="small" sx={{ minWidth: 250 }}>
          <MenuItem value={0}>{t('pages.medSched.selectPlaceholder')}</MenuItem>
          {elderlies.map((e) => <MenuItem key={e.id} value={e.id}>{e.fullName}</MenuItem>)}
        </TextField>
      </Card>

      <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', boxShadow: '0 2px 4px rgba(15,23,42,0.04), 0 12px 28px rgba(15,23,42,0.06)', overflow: 'hidden' }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>{t('pages.medSched.col.med')}</TableCell>
                <TableCell>{t('pages.medSched.col.dosage')}</TableCell>
                <TableCell>{t('pages.medSched.col.freq')}</TableCell>
                <TableCell>{t('pages.medSched.col.time')}</TableCell>
                <TableCell>{t('pages.medSched.col.start')}</TableCell>
                <TableCell>{t('pages.medSched.col.end')}</TableCell>
                <TableCell>{t('common.status')}</TableCell>
                <TableCell align="center">{t('common.actions')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {!selectedElderly ? (
                <EmptyHint colSpan={8} title={t('pages.medSched.emptyTitle')} description={t('pages.medSched.emptyDesc')} />
              ) : isLoading ? (
                <TableRow><TableCell colSpan={8} align="center" sx={{ py: 7 }}><CircularProgress size={30} sx={{ color: '#557C68' }} /></TableCell></TableRow>
              ) : isError ? (
                <TableRow><TableCell colSpan={8} align="center" sx={{ py: 7 }}><ErrorState title={t('common.error')} description={t('common.errorDescription')} onRetry={refetch} minHeight={160} /></TableCell></TableRow>
              ) : schedules.map((s) => (
                <TableRow key={s.id} sx={{ '& td': { borderBottom: '1px solid #E4EAE5', py: 1.7, fontSize: 13.5 }, '&:hover td': { bgcolor: 'rgba(79,122,103,0.045)' } }}>
                  <TableCell sx={{ fontWeight: 500 }}>{s.medicationName || `#${s.medicationId}`}</TableCell>
                  <TableCell>{s.dosage}</TableCell>
                  <TableCell>{s.frequency}</TableCell>
                  <TableCell>{s.timeOfDay || '-'}</TableCell>
                  <TableCell>{s.startDate ? format(new Date(s.startDate), 'dd/MM/yyyy') : '-'}</TableCell>
                  <TableCell>{s.endDate ? format(new Date(s.endDate), 'dd/MM/yyyy') : '-'}</TableCell>
                  <TableCell><StatusChip status={s.status} /></TableCell>
                  <TableCell align="center"><ActionCell onEdit={() => openEdit(s)} onDelete={() => setDeleteId(s.id)} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      <FormDialog open={dialogOpen} onClose={() => setDialogOpen(false)} title={editing ? t('pages.medSched.edit') : t('pages.medSched.create')} formId="med-sched-form" submitLabel={editing ? t('common.save') : t('common.add')} isSubmitting={isSubmitting || isCreating || isUpdating}>
        <form id="med-sched-form" onSubmit={handleSubmit(onSubmit)}>
          {submitError && <Alert severity="error" sx={{ mb: 2 }}>{submitError}</Alert>}
            <Grid container spacing={2}>
              <Grid item xs={12}><Controller name="elderlyId" control={control} render={({ field }) => (<TextField select fullWidth label={`${t('nav.elderly')} *`} {...field}>{elderlies.map((e) => <MenuItem key={e.id} value={e.id}>{e.fullName}</MenuItem>)}</TextField>)} /></Grid>
              <Grid item xs={12}><Controller name="medicationId" control={control} render={({ field }) => (<TextField select fullWidth label={`${t('pages.medSched.col.med')} *`} {...field}>{meds.map((m) => <MenuItem key={m.id} value={m.id}>{m.name}</MenuItem>)}</TextField>)} /></Grid>
              <Grid item xs={6}><TextField fullWidth label={t('pages.medSched.col.dosage')} {...register('dosage')} /></Grid>
              <Grid item xs={6}><TextField fullWidth label={t('pages.medSched.col.freq')} {...register('frequency')} /></Grid>
              <Grid item xs={6}><TextField fullWidth label={t('pages.medSched.timeOfDay')} {...register('timeOfDay')} /></Grid>
              <Grid item xs={6}>
                <Controller name="status" control={control} defaultValue="ACTIVE" render={({ field }) => (
                  <TextField select fullWidth label={t('common.status')} {...field}>
                    <MenuItem value="ACTIVE">{t('status.ACTIVE')}</MenuItem>
                    <MenuItem value="COMPLETED">{t('status.COMPLETED')}</MenuItem>
                    <MenuItem value="CANCELLED">{t('status.CANCELLED')}</MenuItem>
                  </TextField>
                )} />
              </Grid>
              <Grid item xs={6}><TextField fullWidth label={t('pages.medSched.col.start')} type="date" InputLabelProps={{ shrink: true }} {...register('startDate')} /></Grid>
              <Grid item xs={6}><TextField fullWidth label={t('pages.medSched.col.end')} type="date" InputLabelProps={{ shrink: true }} {...register('endDate')} /></Grid>
            </Grid>
          </form>
      </FormDialog>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={async () => { await remove(deleteId!); setDeleteId(null); }} message={t('pages.medSched.deleteMsg')} />
    </PageHeader>
  );
}
