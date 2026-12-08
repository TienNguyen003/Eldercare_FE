import { useState } from 'react';
import {
  Card, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  CircularProgress, TextField, MenuItem, Grid
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { format } from 'date-fns';
import {
  useGetElderliesQuery, useGetDiseasesQuery, useGetElderlyDiseasesQuery,
  useCreateElderlyDiseaseMutation, useDeleteElderlyDiseaseMutation
} from '../../store/api/apiSlice';
import { useI18n } from '../../i18n';
import PageHeader from '../../components/common/PageHeader';
import StatusChip from '../../components/common/StatusChip';
import FormDialog from '../../components/common/FormDialog';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyHint from '../../components/common/EmptyHint';
import ActionCell from '../../components/common/ActionCell';

export default function ElderlyDiseasesPage() {
  const { t } = useI18n();
  const [selectedElderly, setSelectedElderly] = useState<number>(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data: elderliesData } = useGetElderliesQuery({ page: 0, size: 100 });
  const { data: diseasesData } = useGetDiseasesQuery({ page: 0, size: 100 });
  const { data, isLoading } = useGetElderlyDiseasesQuery(selectedElderly, { skip: !selectedElderly });
  const [create] = useCreateElderlyDiseaseMutation();
  const [remove] = useDeleteElderlyDiseaseMutation();

  const { register, handleSubmit, control, reset } = useForm();
  const elderlyDiseases = data?.data ?? [];
  const elderlies = elderliesData?.data?.content ?? [];
  const diseases = diseasesData?.data?.content ?? [];

  const onSubmit = async (values: any) => {
    await create({
      ...values,
      elderlyId: selectedElderly,
      isChronic: values.isChronic === 'true' || values.isChronic === true,
    });
    setDialogOpen(false);
    reset();
  };

  return (
    <PageHeader title={t('pages.elderlyDiseases.title')} action={{ label: t('pages.elderlyDiseases.add'), onClick: () => setDialogOpen(true) }}>
      <Card sx={{ mb: 2.5, p: 2, borderRadius: '10px', bgcolor: '#FBFDFE', borderLeft: '4px solid #557C68' }}>
        <TextField select label={t('pages.elderlyDiseases.select')} value={selectedElderly} onChange={(e) => setSelectedElderly(Number(e.target.value))} size="small" sx={{ minWidth: 250 }}>
          <MenuItem value={0}>{t('pages.elderlyDiseases.selectPlaceholder')}</MenuItem>
          {elderlies.map((e) => <MenuItem key={e.id} value={e.id}>{e.fullName}</MenuItem>)}
        </TextField>
      </Card>

      <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', boxShadow: '0 2px 4px rgba(15,23,42,0.04), 0 12px 28px rgba(15,23,42,0.06)', overflow: 'hidden' }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>{t('pages.elderlyDiseases.col.disease')}</TableCell>
                <TableCell>{t('pages.elderlyDiseases.col.diagnosed')}</TableCell>
                <TableCell>{t('pages.elderlyDiseases.col.severity')}</TableCell>
                <TableCell>{t('pages.elderlyDiseases.col.status')}</TableCell>
                <TableCell>{t('pages.elderlyDiseases.col.notes')}</TableCell>
                <TableCell align="center">{t('common.actions')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {!selectedElderly ? (
                <EmptyHint colSpan={6} title={t('pages.elderlyDiseases.emptyTitle')} description={t('pages.elderlyDiseases.emptyDesc')} />
              ) : isLoading ? (
                <TableRow><TableCell colSpan={6} align="center" sx={{ py: 7 }}><CircularProgress size={30} sx={{ color: '#557C68' }} /></TableCell></TableRow>
              ) : elderlyDiseases.map((d) => (
                <TableRow key={d.id} sx={{ '& td': { borderBottom: '1px solid #E4EAE5', py: 1.7, fontSize: 13.5 }, '&:hover td': { bgcolor: 'rgba(79,122,103,0.045)' } }}>
                  <TableCell sx={{ fontWeight: 500 }}>{d.diseaseName || `#${d.diseaseId}`}</TableCell>
                  <TableCell>{d.diagnosedDate ? format(new Date(d.diagnosedDate), 'dd/MM/yyyy') : '-'}</TableCell>
                  <TableCell>{d.severity ? <StatusChip status={d.severity} /> : '-'}</TableCell>
                  <TableCell><StatusChip status={d.status ?? 'ACTIVE'} /></TableCell>
                  <TableCell>{d.notes || '-'}</TableCell>
                  <TableCell align="center"><ActionCell onDelete={() => setDeleteId(d.id)} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      <FormDialog open={dialogOpen} onClose={() => setDialogOpen(false)} title={t('pages.elderlyDiseases.dialogTitle')} formId="disease-form" submitLabel={t('common.add')}>
        <form id="disease-form" onSubmit={handleSubmit(onSubmit)}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Controller name="diseaseId" control={control} render={({ field }) => (
                  <TextField select fullWidth label={t('pages.elderlyDiseases.disease')} {...field}>
                    {diseases.map((d) => <MenuItem key={d.id} value={d.id}>{d.name}</MenuItem>)}
                  </TextField>
                )} />
              </Grid>
              <Grid item xs={6}><TextField fullWidth label={t('pages.elderlyDiseases.diagnosedDate')} type="date" InputLabelProps={{ shrink: true }} {...register('diagnosedDate')} /></Grid>
              <Grid item xs={6}>
                <Controller name="severity" control={control} defaultValue="MILD" render={({ field }) => (
                  <TextField select fullWidth label={t('pages.elderlyDiseases.severity')} {...field}>
                    <MenuItem value="MILD">{t('status.MILD')}</MenuItem>
                    <MenuItem value="MODERATE">{t('status.MODERATE')}</MenuItem>
                    <MenuItem value="SEVERE">{t('status.SEVERE')}</MenuItem>
                  </TextField>
                )} />
              </Grid>
              <Grid item xs={6}>
                <Controller name="status" control={control} defaultValue="ACTIVE" render={({ field }) => (
                  <TextField select fullWidth label={t('common.status')} {...field}>
                    <MenuItem value="ACTIVE">{t('pages.elderlyDiseases.active')}</MenuItem>
                    <MenuItem value="UNDER_CONTROL">{t('pages.elderlyDiseases.underControl')}</MenuItem>
                    <MenuItem value="RECOVERED">{t('pages.elderlyDiseases.recovered')}</MenuItem>
                  </TextField>
                )} />
              </Grid>
              <Grid item xs={6}>
                <Controller name="isChronic" control={control} defaultValue="false" render={({ field }) => (
                  <TextField select fullWidth label={t('pages.elderlyDiseases.chronic')} {...field}>
                    <MenuItem value="false">{t('pages.elderlyDiseases.chronicNo')}</MenuItem>
                    <MenuItem value="true">{t('pages.elderlyDiseases.chronicYes')}</MenuItem>
                  </TextField>
                )} />
              </Grid>
              <Grid item xs={12}><TextField fullWidth label={t('common.note')} multiline rows={2} {...register('notes')} /></Grid>
            </Grid>
          </form>
      </FormDialog>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={async () => { await remove(deleteId!); setDeleteId(null); }} message={t('pages.elderlyDiseases.deleteMsg')} />
    </PageHeader>
  );
}
