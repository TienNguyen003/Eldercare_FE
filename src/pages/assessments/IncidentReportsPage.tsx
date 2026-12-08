import { useState } from 'react';
import { Card, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TablePagination, CircularProgress, TextField, MenuItem, Grid, Alert } from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { format } from 'date-fns';
import { useGetIncidentReportsQuery, useGetElderliesQuery, useCreateIncidentReportMutation, useUpdateIncidentReportMutation } from '../../store/api/apiSlice';
import type { IncidentReport } from '../../types';
import { useI18n } from '../../i18n';
import PageHeader from '../../components/common/PageHeader';
import StatusChip from '../../components/common/StatusChip';
import { useLabels } from '../../utils/labels';
import FormDialog from '../../components/common/FormDialog';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';
import ActionCell from '../../components/common/ActionCell';

export default function IncidentReportsPage() {
  const { t } = useI18n();
  const labels = useLabels();
  const [page, setPage] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<IncidentReport | null>(null);

  const { data, isLoading, isError, refetch } = useGetIncidentReportsQuery({ page, size: 10 });
  const { data: elderliesData } = useGetElderliesQuery({ page: 0, size: 100 });
  const [create, { isLoading: isCreating }] = useCreateIncidentReportMutation();
  const [update, { isLoading: isUpdating }] = useUpdateIncidentReportMutation();

  const { register, handleSubmit, control, reset, formState: { isSubmitting } } = useForm();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const incidents = data?.data?.content ?? [];
  const total = data?.data?.totalElements ?? 0;
  const elderlies = elderliesData?.data?.content ?? [];

  const openCreate = () => { setEditing(null); reset({ incidentDate: new Date().toISOString().slice(0, 10) }); setSubmitError(null); setDialogOpen(true); };
  const openEdit = (i: IncidentReport) => { setEditing(i); reset(i); setSubmitError(null); setDialogOpen(true); };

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
    <PageHeader title={t('pages.incidents.title')} action={{ label: t('pages.incidents.create'), onClick: openCreate }}>
      {isError ? (
        <ErrorState title={t('pages.incidents.errorLoad')} description={t('common.errorDescription')} onRetry={refetch} minHeight={260} />
      ) : (
        <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', boxShadow: '0 2px 4px rgba(15,23,42,0.04), 0 12px 28px rgba(15,23,42,0.06)', overflow: 'hidden' }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>{t('nav.elderly')}</TableCell>
                <TableCell>{t('pages.incidents.col.type')}</TableCell>
                <TableCell>{t('pages.incidents.col.date')}</TableCell>
                <TableCell>{t('pages.incidents.col.severity')}</TableCell>
                <TableCell>{t('pages.incidents.col.description')}</TableCell>
                <TableCell>{t('common.status')}</TableCell>
                <TableCell align="center">{t('common.actions')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? <TableRow><TableCell colSpan={7} align="center" sx={{ py: 7 }}><CircularProgress size={30} sx={{ color: '#557C68' }} /></TableCell></TableRow>
                : incidents.length === 0 ? <TableRow><TableCell colSpan={7} align="center" sx={{ py: 7 }}><EmptyState title={t('pages.incidents.emptyTitle')} description={t('pages.incidents.emptyDesc')} minHeight={160} /></TableCell></TableRow>
                : incidents.map((i) => (
                  <TableRow key={i.id} sx={{ '& td': { borderBottom: '1px solid #E4EAE5', py: 1.7, fontSize: 13.5 }, '&:hover td': { bgcolor: 'rgba(79,122,103,0.045)' } }}>
                    <TableCell>{i.elderlyName || `#${i.elderlyId}`}</TableCell>
                    <TableCell>{labels.incidentType(i.type)}</TableCell>
                    <TableCell>{i.incidentDate ? format(new Date(i.incidentDate), 'dd/MM/yyyy') : '-'}</TableCell>
                    <TableCell><StatusChip status={i.severity} /></TableCell>
                    <TableCell sx={{ maxWidth: 200 }}>{i.description?.substring(0, 60)}{i.description?.length > 60 ? '...' : ''}</TableCell>
                    <TableCell><StatusChip status={i.status} /></TableCell>
                    <TableCell align="center"><ActionCell onEdit={() => openEdit(i)} /></TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination component="div" count={total} page={page} rowsPerPage={10} rowsPerPageOptions={[10]} onPageChange={(_, p) => setPage(p)} labelDisplayedRows={({ from, to, count }) => t('common.pagination', { from, to, count })} sx={{ borderTop: '1px solid #E4EAE5', bgcolor: '#FAFAF8', '& .MuiTablePagination-toolbar': { px: 2, minHeight: 52 }, '& .MuiTablePagination-displayedRows': { fontSize: 13, fontWeight: 600 } }} />
      </Card>
      )}

      <FormDialog open={dialogOpen} onClose={() => setDialogOpen(false)} title={editing ? t('pages.incidents.edit') : t('pages.incidents.new')} formId="incident-form" submitLabel={editing ? t('common.save') : t('common.create')} isSubmitting={isSubmitting || isCreating || isUpdating}>
        <form id="incident-form" onSubmit={handleSubmit(onSubmit)}>
          {submitError && <Alert severity="error" sx={{ mb: 2 }}>{submitError}</Alert>}
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Controller name="elderlyId" control={control} render={({ field }) => (
                  <TextField select fullWidth label={`${t('nav.elderly')} *`} {...field}>{elderlies.map((e) => <MenuItem key={e.id} value={e.id}>{e.fullName}</MenuItem>)}</TextField>
                )} />
              </Grid>
              <Grid item xs={6}>
                <Controller name="type" control={control} render={({ field }) => (
                  <TextField select fullWidth label={`${t('pages.incidents.col.type')} *`} {...field}>
                    {Object.keys({FALL:1,MEDICATION_ERROR:1,HEALTH_EMERGENCY:1,BEHAVIORAL:1,ACCIDENT:1,OTHER:1}).map((v) => <MenuItem key={v} value={v}>{labels.incidentType(v)}</MenuItem>)}
                  </TextField>
                )} />
              </Grid>
              <Grid item xs={6}><TextField fullWidth label={t('pages.incidents.col.date')} type="date" InputLabelProps={{ shrink: true }} {...register('incidentDate')} /></Grid>
              <Grid item xs={6}>
                <Controller name="severity" control={control} defaultValue="LOW" render={({ field }) => (
                  <TextField select fullWidth label={t('pages.incidents.col.severity')} {...field}>
                    <MenuItem value="LOW">{t('pages.incidents.severity.low')}</MenuItem>
                    <MenuItem value="MEDIUM">{t('pages.incidents.severity.medium')}</MenuItem>
                    <MenuItem value="HIGH">{t('pages.incidents.severity.high')}</MenuItem>
                  </TextField>
                )} />
              </Grid>
              <Grid item xs={6}>
                <Controller name="status" control={control} defaultValue="OPEN" render={({ field }) => (
                  <TextField select fullWidth label={t('common.status')} {...field}>
                    <MenuItem value="OPEN">{t('pages.incidents.status.open')}</MenuItem>
                    <MenuItem value="INVESTIGATING">{t('pages.incidents.status.investigating')}</MenuItem>
                    <MenuItem value="RESOLVED">{t('pages.incidents.status.resolved')}</MenuItem>
                    <MenuItem value="CLOSED">{t('pages.incidents.status.closed')}</MenuItem>
                  </TextField>
                )} />
              </Grid>
              <Grid item xs={12}><TextField fullWidth label={t('pages.incidents.location')} {...register('location')} /></Grid>
              <Grid item xs={12}><TextField fullWidth label={`${t('pages.incidents.col.description')} *`} multiline rows={3} {...register('description')} /></Grid>
              <Grid item xs={12}><TextField fullWidth label={t('pages.incidents.actionTaken')} multiline rows={2} {...register('actionTaken')} /></Grid>
              <Grid item xs={12}><TextField fullWidth label={t('pages.incidents.reportedBy')} {...register('reportedBy')} /></Grid>
            </Grid>
          </form>
      </FormDialog>
    </PageHeader>
  );
}
