import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Card, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, CircularProgress, TextField, MenuItem, Grid, LinearProgress, Box, Typography, Alert } from '@mui/material';
import { useForm } from 'react-hook-form';
import { format } from 'date-fns';
import { useGetElderliesQuery, useGetFunctionalAssessmentsQuery, useCreateFunctionalAssessmentMutation, useGetMentalHealthAssessmentsQuery, useCreateMentalHealthAssessmentMutation } from '../../store/api/apiSlice';
import { useI18n } from '../../i18n';
import PageHeader from '../../components/common/PageHeader';
import FormDialog from '../../components/common/FormDialog';
import EmptyHint from '../../components/common/EmptyHint';

const ScoreBar = ({ score, max = 100 }: { score?: number; max?: number }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
    <LinearProgress variant="determinate" value={((score ?? 0) / max) * 100} sx={{ flex: 1, height: 8, borderRadius: 4 }} />
    <Typography variant="caption">{score ?? 0}/{max}</Typography>
  </Box>
);

export default function AssessmentsPage() {
  const { t } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab: 'functional' | 'mental' = searchParams.get('type') === 'mental' ? 'mental' : 'functional';
  const [tab, setTab] = useState<'functional' | 'mental'>(initialTab);

  const changeTab = (next: 'functional' | 'mental') => {
    setTab(next);
    setSearchParams(next === 'functional' ? {} : { type: next }, { replace: true });
  };
  const [selectedElderly, setSelectedElderly] = useState<number>(0);
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data: elderliesData } = useGetElderliesQuery({ page: 0, size: 100 });
  const { data: functionalData, isLoading: fl } = useGetFunctionalAssessmentsQuery(selectedElderly, { skip: !selectedElderly || tab !== 'functional' });
  const { data: mentalData, isLoading: ml } = useGetMentalHealthAssessmentsQuery(selectedElderly, { skip: !selectedElderly || tab !== 'mental' });
  const [createFunctional, { isLoading: creatingFunctional }] = useCreateFunctionalAssessmentMutation();
  const [createMental, { isLoading: creatingMental }] = useCreateMentalHealthAssessmentMutation();

  const { register, handleSubmit, reset } = useForm();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const elderlies = elderliesData?.data?.content ?? [];
  const functionals = functionalData?.data ?? [];
  const mentals = mentalData?.data ?? [];

  const onSubmit = async (values: any) => {
    setSubmitError(null);
    const payload = { ...values, elderlyId: selectedElderly };
    try {
      if (tab === 'functional') await createFunctional(payload).unwrap();
      else await createMental(payload).unwrap();
      setDialogOpen(false);
      reset();
    } catch (err: any) {
      setSubmitError(err?.data?.message || t('common.errorDescription'));
    }
  };

  return (
    <PageHeader title={t('pages.assessments.title')} action={{ label: t('pages.assessments.create'), onClick: () => setDialogOpen(true) }}>
      <Card sx={{ mb: 2.5, p: 2, borderRadius: '10px', bgcolor: '#FBFDFE', borderLeft: '4px solid #557C68' }}>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <TextField select label={t('pages.assessments.selectElderly')} value={selectedElderly} onChange={(e) => setSelectedElderly(Number(e.target.value))} size="small" sx={{ minWidth: 250 }}>
            <MenuItem value={0}>{t('pages.assessments.selectPlaceholder')}</MenuItem>
            {elderlies.map((e) => <MenuItem key={e.id} value={e.id}>{e.fullName}</MenuItem>)}
          </TextField>
          <TextField select label={t('pages.assessments.type')} value={tab} onChange={(e) => changeTab(e.target.value as 'functional' | 'mental')} size="small">
            <MenuItem value="functional">{t('pages.assessments.typeFunctional')}</MenuItem>
            <MenuItem value="mental">{t('pages.assessments.typeMental')}</MenuItem>
          </TextField>
        </Box>
      </Card>

      {tab === 'functional' && (
        <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', boxShadow: '0 2px 4px rgba(15,23,42,0.04), 0 12px 28px rgba(15,23,42,0.06)', overflow: 'hidden' }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>{t('pages.assessments.col.date')}</TableCell>
                  <TableCell>{t('pages.assessments.col.mobility')}</TableCell>
                  <TableCell>{t('pages.assessments.col.adl')}</TableCell>
                  <TableCell>{t('pages.assessments.col.cognitive')}</TableCell>
                  <TableCell>{t('pages.assessments.col.total')}</TableCell>
                  <TableCell>{t('pages.assessments.col.assessedBy')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {!selectedElderly ? <EmptyHint colSpan={6} title={t('pages.assessments.emptyFunctionalTitle')} description={t('pages.assessments.emptyFunctionalDesc')} />
                  : fl ? <TableRow><TableCell colSpan={6} align="center" sx={{ py: 7 }}><CircularProgress size={30} sx={{ color: '#557C68' }} /></TableCell></TableRow>
                    : functionals.map((f) => (
                      <TableRow key={f.id} sx={{ '& td': { borderBottom: '1px solid #E4EAE5', py: 1.7, fontSize: 13.5 }, '&:hover td': { bgcolor: 'rgba(79,122,103,0.045)' } }}>
                        <TableCell>{f.assessmentDate ? format(new Date(f.assessmentDate), 'dd/MM/yyyy') : '-'}</TableCell>
                        <TableCell><ScoreBar score={f.mobilityScore} /></TableCell>
                        <TableCell><ScoreBar score={f.adlScore} /></TableCell>
                        <TableCell><ScoreBar score={f.cognitiveScore} /></TableCell>
                        <TableCell><Typography fontWeight={600} color="primary">{f.totalScore}</Typography></TableCell>
                        <TableCell>{f.assessedBy || '-'}</TableCell>
                      </TableRow>
                    ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      {tab === 'mental' && (
        <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', boxShadow: '0 2px 4px rgba(15,23,42,0.04), 0 12px 28px rgba(15,23,42,0.06)', overflow: 'hidden' }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>{t('pages.assessments.col.date')}</TableCell>
                  <TableCell>{t('pages.assessments.col.depression')}</TableCell>
                  <TableCell>{t('pages.assessments.col.anxiety')}</TableCell>
                  <TableCell>{t('pages.assessments.col.cognitive')}</TableCell>
                  <TableCell>{t('pages.assessments.col.overall')}</TableCell>
                  <TableCell>{t('pages.assessments.col.assessedBy')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {!selectedElderly ? <EmptyHint colSpan={6} title={t('pages.assessments.emptyFunctionalTitle')} description={t('pages.assessments.emptyMentalDesc')} />
                  : ml ? <TableRow><TableCell colSpan={6} align="center" sx={{ py: 7 }}><CircularProgress size={30} sx={{ color: '#557C68' }} /></TableCell></TableRow>
                    : mentals.map((m) => (
                      <TableRow key={m.id} sx={{ '& td': { borderBottom: '1px solid #E4EAE5', py: 1.7, fontSize: 13.5 }, '&:hover td': { bgcolor: 'rgba(79,122,103,0.045)' } }}>
                        <TableCell>{m.assessmentDate ? format(new Date(m.assessmentDate), 'dd/MM/yyyy') : '-'}</TableCell>
                        <TableCell><ScoreBar score={m.depressionScore} /></TableCell>
                        <TableCell><ScoreBar score={m.anxietyScore} /></TableCell>
                        <TableCell><ScoreBar score={m.cognitiveScore} /></TableCell>
                        <TableCell>{m.overallStatus || '-'}</TableCell>
                        <TableCell>{m.assessedBy || '-'}</TableCell>
                      </TableRow>
                    ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      <FormDialog open={dialogOpen} onClose={() => setDialogOpen(false)} title={t('pages.assessments.newTitle', { type: tab === 'functional' ? t('pages.assessments.typeFunctional').toLowerCase() : t('pages.assessments.typeMental').toLowerCase() })} formId="assessment-form" submitLabel={t('common.create')} isSubmitting={creatingFunctional || creatingMental}>
        <form id="assessment-form" onSubmit={handleSubmit(onSubmit)}>
          {submitError && <Alert severity="error" sx={{ mb: 2 }}>{submitError}</Alert>}
            <Grid container spacing={2}>
              <Grid item xs={12}><TextField fullWidth label={t('pages.assessments.col.date')} type="date" InputLabelProps={{ shrink: true }} {...register('assessmentDate')} /></Grid>
              {tab === 'functional' ? (
                <>
                  <Grid item xs={4}><TextField fullWidth label={t('pages.assessments.scoreMobility')} type="number" {...register('mobilityScore')} /></Grid>
                  <Grid item xs={4}><TextField fullWidth label={t('pages.assessments.scoreAdl')} type="number" {...register('adlScore')} /></Grid>
                  <Grid item xs={4}><TextField fullWidth label={t('pages.assessments.scoreCognitive')} type="number" {...register('cognitiveScore')} /></Grid>
                  <Grid item xs={6}><TextField fullWidth label={t('pages.assessments.scoreTotal')} type="number" {...register('totalScore')} /></Grid>
                </>
              ) : (
                <>
                  <Grid item xs={4}><TextField fullWidth label={t('pages.assessments.scoreDepression')} type="number" {...register('depressionScore')} /></Grid>
                  <Grid item xs={4}><TextField fullWidth label={t('pages.assessments.scoreAnxiety')} type="number" {...register('anxietyScore')} /></Grid>
                  <Grid item xs={4}><TextField fullWidth label={t('pages.assessments.scoreCognitive')} type="number" {...register('cognitiveScore')} /></Grid>
                  <Grid item xs={6}><TextField fullWidth label={t('pages.assessments.overallStatus')} {...register('overallStatus')} /></Grid>
                </>
              )}
              <Grid item xs={6}><TextField fullWidth label={t('pages.assessments.col.assessedBy')} {...register('assessedBy')} /></Grid>
              <Grid item xs={12}><TextField fullWidth label={t('common.note')} multiline rows={2} {...register('notes')} /></Grid>
            </Grid>
          </form>
      </FormDialog>
    </PageHeader>
  );
}
