import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Card, CardContent, Grid, Typography, Tab, Tabs, Button, Chip, Avatar, IconButton, TextField } from '@mui/material';
import { ArrowBack, Edit, Add, Delete, MonitorHeart, LocalPharmacy, Person, MedicalServices, ContactPhone, FolderOpen } from '@mui/icons-material';
import { format } from 'date-fns';
import { useGetElderlyByIdQuery, useGetElderlyProfileQuery, useGetMedicalProfileQuery, useGetEmergencyContactsQuery, useGetElderlyDiseasesQuery, useGetVitalSignsQuery, useGetDocumentsByElderlyQuery, useCreateEmergencyContactMutation, useDeleteEmergencyContactMutation } from '../../store/api/apiSlice';
import { useI18n } from '../../i18n';
import { useLabels } from '../../utils/labels';
import StatusChip from '../../components/common/StatusChip';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import FormDialog from '../../components/common/FormDialog';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useForm } from 'react-hook-form';

const InfoRow = ({ label, value }: { label: string; value?: string | number | null }) => (
  <Box sx={{ display: 'flex', py: 1, borderBottom: '1px solid #F7F9F7' }}>
    <Typography variant="body2" color="text.secondary" sx={{ minWidth: 160, flexShrink: 0 }}>{label}</Typography>
    <Typography variant="body2" fontWeight={600} color="#24352E">{value || '—'}</Typography>
  </Box>
);

export default function ElderlyDetailPage() {
  const { t } = useI18n();
  const labels = useLabels();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const elderlyId = Number(id);
  const [tab, setTab] = useState(0);
  const [contactDialog, setContactDialog] = useState(false);
  const [deleteContactId, setDeleteContactId] = useState<number | null>(null);

  const { data: elderlyData, isLoading, isError, refetch } = useGetElderlyByIdQuery(elderlyId);
  const { data: profileData } = useGetElderlyProfileQuery(elderlyId);
  const { data: medicalData } = useGetMedicalProfileQuery(elderlyId);
  const { data: contactsData } = useGetEmergencyContactsQuery(elderlyId);
  const { data: diseasesData } = useGetElderlyDiseasesQuery(elderlyId);
  const { data: vitalData } = useGetVitalSignsQuery(elderlyId);
  const { data: docsData } = useGetDocumentsByElderlyQuery(elderlyId);
  const [createContact] = useCreateEmergencyContactMutation();
  const [deleteContact] = useDeleteEmergencyContactMutation();
  const { register, handleSubmit, reset } = useForm();

  const elderly = elderlyData?.data;
  const profile = profileData?.data;
  const medical = medicalData?.data;
  const contacts = contactsData?.data ?? [];
  const diseases = diseasesData?.data ?? [];
  const vitalSigns = vitalData?.data ?? [];
  const docs = docsData?.data ?? [];

  const TABS = [
    { label: t('pages.elderlyDetail.tab.basic'), icon: <Person fontSize="small" /> },
    { label: t('pages.elderlyDetail.tab.medical'), icon: <MedicalServices fontSize="small" /> },
    { label: t('pages.elderlyDetail.tab.vitals'), icon: <MonitorHeart fontSize="small" /> },
    { label: t('pages.elderlyDetail.tab.contacts'), icon: <ContactPhone fontSize="small" /> },
    { label: t('pages.elderlyDetail.tab.diseases'), icon: <LocalPharmacy fontSize="small" /> },
    { label: t('pages.elderlyDetail.tab.documents'), icon: <FolderOpen fontSize="small" /> },
  ];

  const chartData = vitalSigns.slice(-10).map((v) => ({
    date: format(new Date(v.recordedAt), 'dd/MM'),
    [t('pages.elderlyDetail.bp')]: v.bloodPressureSystolic,
    [t('pages.elderlyDetail.hr')]: v.heartRate,
    [t('pages.elderlyDetail.spo2')]: v.oxygenSaturation,
  }));

  if (isLoading) return <LoadingState message={t('pages.elderlyDetail.loading')} minHeight={320} />;
  if (isError || !elderly) return <ErrorState title={t('pages.elderlyDetail.errorTitle')} description={t('common.errorDescription')} onRetry={refetch} minHeight={320} />;

  const bpKey = t('pages.elderlyDetail.bp');
  const hrKey = t('pages.elderlyDetail.hr');
  const spo2Key = t('pages.elderlyDetail.spo2');

  return (
    <Box>
      <Button startIcon={<ArrowBack />} onClick={() => navigate('/elderly')} sx={{ mb: 3, color: '#68776F', fontWeight: 600, '&:hover': { bgcolor: '#F4F7F5' } }}>
        {t('pages.elderlyDetail.back')}
      </Button>

      <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', mb: 3, overflow: 'hidden', boxShadow: '0 2px 4px rgba(15,23,42,0.04), 0 12px 28px rgba(15,23,42,0.06)' }}>
        <Box sx={{ height: 6, background: 'linear-gradient(135deg, #557C68, #739886)' }} />
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
            <Avatar src={elderly?.avatarUrl} sx={{ width: 80, height: 80, background: 'linear-gradient(135deg, #557C68, #739886)', fontSize: 28, fontWeight: 800 }}>{elderly?.fullName?.[0]}</Avatar>
            <Box sx={{ flex: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1, flexWrap: 'wrap' }}>
                <Typography variant="h5" fontWeight={800} color="#24352E">{elderly?.fullName}</Typography>
                <StatusChip status={elderly?.status ?? 'ACTIVE'} />
              </Box>
              <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                {[
                  { label: t('pages.elderlyDetail.code'), value: elderly?.code },
                  { label: t('pages.elderlyDetail.dob'), value: elderly?.dateOfBirth ? format(new Date(elderly.dateOfBirth), 'dd/MM/yyyy') : '—' },
                  { label: t('pages.elderlyDetail.gender'), value: elderly?.gender === 'MALE' ? t('pages.elderlyDetail.male') : t('pages.elderlyDetail.female') },
                  { label: t('common.phone'), value: elderly?.phone || '—' },
                ].map((item) => (
                  <Box key={item.label}>
                    <Typography fontSize={11} color="text.secondary" textTransform="uppercase" fontWeight={600}>{item.label}</Typography>
                    <Typography fontSize={13.5} fontWeight={600} color="#24352E">{item.value}</Typography>
                  </Box>
                ))}
              </Box>
            </Box>
            <Button variant="outlined" startIcon={<Edit />} sx={{ borderRadius: '10px', borderColor: '#E4EAE5', color: '#68776F', fontWeight: 600 }}>{t('common.edit')}</Button>
          </Box>
        </CardContent>
      </Card>

      <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', boxShadow: '0 2px 4px rgba(15,23,42,0.04), 0 12px 28px rgba(15,23,42,0.06)' }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" scrollButtons="auto" sx={{ px: 2, borderBottom: '1px solid #F4F7F5', '& .MuiTab-root': { minHeight: 56, fontWeight: 600, fontSize: 13, textTransform: 'none', color: '#68776F', gap: 0.8 }, '& .Mui-selected': { color: '#557C68' }, '& .MuiTabs-indicator': { background: 'linear-gradient(135deg, #557C68, #739886)', borderRadius: '2px', height: 3 } }}>
          {TABS.map((tb) => <Tab key={tb.label} label={tb.label} icon={tb.icon} iconPosition="start" />)}
        </Tabs>

        <CardContent sx={{ p: 3 }}>
          {tab === 0 && (
            <Grid container spacing={4}>
              <Grid item xs={12} md={6}>
                <Typography fontWeight={700} fontSize={15} mb={2} color="#24352E">{t('pages.elderlyDetail.basicInfo')}</Typography>
                <InfoRow label={t('pages.elderlyDetail.address')} value={elderly?.address} />
                <InfoRow label={t('pages.elderlyDetail.height')} value={profile?.height} />
                <InfoRow label={t('pages.elderlyDetail.weight')} value={profile?.weight} />
                <InfoRow label={t('pages.elderlyDetail.bloodType')} value={profile?.bloodType} />
                <InfoRow label={t('pages.elderlyDetail.allergies')} value={profile?.allergies} />
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography fontWeight={700} fontSize={15} mb={2} color="#24352E">{t('pages.elderlyDetail.notes')}</Typography>
                <Box sx={{ p: 2, bgcolor: '#F7F9F7', borderRadius: '10px', minHeight: 120 }}>
                  <Typography fontSize={14} color="text.secondary" lineHeight={1.7}>{profile?.notes || t('pages.elderlyDetail.noNotes')}</Typography>
                </Box>
              </Grid>
            </Grid>
          )}

          {tab === 1 && (
            <Grid container spacing={4}>
              <Grid item xs={12} md={6}>
                <InfoRow label={t('pages.elderlyDetail.primaryDiagnosis')} value={medical?.primaryDiagnosis} />
                <InfoRow label={t('pages.elderlyDetail.secondaryDiagnosis')} value={medical?.secondaryDiagnosis} />
                <InfoRow label={t('pages.elderlyDetail.surgicalHistory')} value={medical?.surgicalHistory} />
                <InfoRow label={t('pages.elderlyDetail.familyHistory')} value={medical?.familyHistory} />
              </Grid>
            </Grid>
          )}

          {tab === 2 && (
            <Box>
              {vitalSigns.length > 0 && (
                <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
                  {[
                    { label: `${vitalSigns[vitalSigns.length - 1]?.bloodPressureSystolic}/${vitalSigns[vitalSigns.length - 1]?.bloodPressureDiastolic} mmHg`, title: t('pages.elderlyDetail.bp'), color: '#D65C5C', bg: '#FBF1F1' },
                    { label: `${vitalSigns[vitalSigns.length - 1]?.heartRate} bpm`, title: t('pages.elderlyDetail.hr'), color: '#557C68', bg: '#EEF4F8' },
                    { label: `${vitalSigns[vitalSigns.length - 1]?.oxygenSaturation}%`, title: t('pages.elderlyDetail.spo2'), color: '#378568', bg: '#EEF7F2' },
                  ].map((item) => (
                    <Box key={item.title} sx={{ p: 2, bgcolor: item.bg, borderRadius: '10px', minWidth: 130 }}>
                      <Typography fontSize={11} color={item.color} fontWeight={700} textTransform="uppercase">{item.title}</Typography>
                      <Typography fontSize={22} fontWeight={800} color={item.color}>{item.label}</Typography>
                      <Typography fontSize={11} color="text.secondary">{t('pages.elderlyDetail.latestMeasure')}</Typography>
                    </Box>
                  ))}
                </Box>
              )}
              {chartData.length > 0 ? (
                <Box>
                  <Typography fontWeight={700} fontSize={15} mb={2}>{t('pages.elderlyDetail.chartTitle')}</Typography>
                  <ResponsiveContainer width="100%" height={240}>
                    <AreaChart data={chartData}>
                      <defs>
                        {[['bp', '#D65C5C'], ['hr', '#557C68'], ['spo2', '#378568']].map(([k, c]) => (
                          <linearGradient key={k} id={`grad-${k}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={c} stopOpacity={0.1} />
                            <stop offset="95%" stopColor={c} stopOpacity={0} />
                          </linearGradient>
                        ))}
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F4F7F5" />
                      <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E4EAE5' }} />
                      <Area type="monotone" dataKey={bpKey} stroke="#D65C5C" fill="url(#grad-bp)" strokeWidth={2} />
                      <Area type="monotone" dataKey={hrKey} stroke="#557C68" fill="url(#grad-hr)" strokeWidth={2} />
                      <Area type="monotone" dataKey={spo2Key} stroke="#378568" fill="url(#grad-spo2)" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </Box>
              ) : (
                <EmptyState icon={<MonitorHeart />} title={t('pages.elderlyDetail.noVitals')} description={t('pages.elderlyDetail.noVitalsDesc')} minHeight={180} />
              )}
            </Box>
          )}

          {tab === 3 && (
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography fontWeight={700} fontSize={15}>{t('pages.elderlyDetail.contactsCount', { count: contacts.length })}</Typography>
                <Button startIcon={<Add />} variant="contained" size="small" onClick={() => { reset(); setContactDialog(true); }} sx={{ borderRadius: '10px', background: 'linear-gradient(135deg, #557C68, #739886)', fontWeight: 700 }}>{t('pages.elderlyDetail.addContact')}</Button>
              </Box>
              {contacts.length === 0 ? (
                <Typography color="text.secondary" textAlign="center" py={4}>{t('pages.elderlyDetail.noContacts')}</Typography>
              ) : (
                <Grid container spacing={2}>
                  {contacts.map((c) => (
                    <Grid item xs={12} sm={6} key={c.id}>
                      <Box sx={{ p: 2.5, bgcolor: '#F7F9F7', borderRadius: '10px', border: '1px solid #E4EAE5', display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar sx={{ bgcolor: '#EEF4F8', color: '#557C68', fontWeight: 700 }}>{c.name?.[0]}</Avatar>
                        <Box sx={{ flex: 1 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.3 }}>
                            <Typography fontWeight={700} fontSize={14}>{c.name}</Typography>
                            {c.isPrimary && <Chip label={t('pages.elderlyDetail.primary')} size="small" sx={{ bgcolor: '#EEF4F8', color: '#557C68', fontWeight: 700, fontSize: 10, height: 18 }} />}
                          </Box>
                          <Typography fontSize={12} color="text.secondary">{c.relationship} · {c.phone}</Typography>
                        </Box>
                        <IconButton size="small" onClick={() => setDeleteContactId(c.id)} sx={{ bgcolor: '#FBF1F1', color: '#D65C5C', '&:hover': { bgcolor: '#FEE2E2' } }}><Delete fontSize="small" /></IconButton>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              )}
            </Box>
          )}

          {tab === 4 && (
            <Box>
              <Typography fontWeight={700} fontSize={15} mb={2}>{t('pages.elderlyDetail.diseasesCount', { count: diseases.length })}</Typography>
              {diseases.length === 0 ? (
                <Typography color="text.secondary" textAlign="center" py={4}>{t('pages.elderlyDetail.noDiseases')}</Typography>
              ) : (
                <Grid container spacing={2}>
                  {diseases.map((d) => (
                    <Grid item xs={12} md={6} key={d.id}>
                      <Box sx={{ p: 2.5, bgcolor: '#F7F9F7', borderRadius: '10px', border: '1px solid #E4EAE5', height: '100%' }}>
                        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1.5, mb: 1.5, flexWrap: 'wrap' }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, minWidth: 0 }}>
                            <Box sx={{ width: 36, height: 36, borderRadius: '10px', bgcolor: '#FBF7EE', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                              <LocalPharmacy sx={{ color: '#C4852A', fontSize: 18 }} />
                            </Box>
                            <Typography fontWeight={700} fontSize={14.5} color="#24352E" sx={{ lineHeight: 1.3 }}>
                              {d.diseaseName || t('pages.elderlyDetail.diseaseFallback', { id: d.diseaseId })}
                            </Typography>
                          </Box>
                          <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
                            {d.status && <StatusChip status={d.status} />}
                            {d.severity && <StatusChip status={d.severity} />}
                          </Box>
                        </Box>

                        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.2 }}>
                          <Box>
                            <Typography fontSize={11} color="text.secondary" fontWeight={600} textTransform="uppercase">{t('pages.elderlyDetail.diseaseDiagnosedDate')}</Typography>
                            <Typography fontSize={13} fontWeight={600} color="#24352E">
                              {d.diagnosedDate ? format(new Date(d.diagnosedDate), 'dd/MM/yyyy') : '—'}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography fontSize={11} color="text.secondary" fontWeight={600} textTransform="uppercase">{t('pages.elderlyDetail.diseaseChronic')}</Typography>
                            <Typography fontSize={13} fontWeight={600} color="#24352E">
                              {d.isChronic ? t('pages.elderlyDetail.chronicYes') : t('pages.elderlyDetail.chronicNo')}
                            </Typography>
                          </Box>
                        </Box>

                        {d.notes && (
                          <Box sx={{ mt: 1.5, pt: 1.25, borderTop: '1px dashed #E4EAE5' }}>
                            <Typography fontSize={11} color="text.secondary" fontWeight={600} textTransform="uppercase" mb={0.3}>{t('pages.elderlyDetail.diseaseNotes')}</Typography>
                            <Typography fontSize={13} color="#42554C" sx={{ lineHeight: 1.6 }}>{d.notes}</Typography>
                          </Box>
                        )}
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              )}
            </Box>
          )}

          {tab === 5 && (
            <Box>
              <Typography fontWeight={700} fontSize={15} mb={2}>{t('pages.elderlyDetail.docsCount', { count: docs.length })}</Typography>
              {docs.length === 0 ? (
                <Typography color="text.secondary" textAlign="center" py={4}>{t('pages.elderlyDetail.noDocs')}</Typography>
              ) : (
                <Grid container spacing={2}>
                  {docs.map((d) => (
                    <Grid item xs={12} sm={6} key={d.id}>
                      <Box sx={{ p: 2, bgcolor: '#F7F9F7', borderRadius: '10px', border: '1px solid #E4EAE5', display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box sx={{ width: 40, height: 40, borderRadius: '10px', bgcolor: '#EEF4F8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><FolderOpen sx={{ color: '#557C68', fontSize: 20 }} /></Box>
                        <Box>
                          <Typography fontWeight={600} fontSize={13.5}>{d.title}</Typography>
                          <Typography fontSize={12} color="text.secondary">{labels.docType(d.type)} · {d.uploadedAt ? format(new Date(d.uploadedAt), 'dd/MM/yyyy') : ''}</Typography>
                        </Box>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              )}
            </Box>
          )}
        </CardContent>
      </Card>

      <FormDialog open={contactDialog} onClose={() => setContactDialog(false)} formId="contact-form" title={t('pages.elderlyDetail.addContactTitle')}>
        <form id="contact-form" onSubmit={handleSubmit(async (values) => { await createContact({ ...values, elderlyId }); setContactDialog(false); reset(); })}>
          <Grid container spacing={2}>
            <Grid item xs={12}><TextField fullWidth label={t('pages.elderlyDetail.contactName')} {...register('name')} /></Grid>
            <Grid item xs={6}><TextField fullWidth label={t('pages.elderlyDetail.relationship')} {...register('relationship')} /></Grid>
            <Grid item xs={6}><TextField fullWidth label={`${t('common.phone')} *`} {...register('phone')} /></Grid>
            <Grid item xs={12}><TextField fullWidth label={t('common.email')} {...register('email')} /></Grid>
          </Grid>
        </form>
      </FormDialog>

      <ConfirmDialog open={!!deleteContactId} onClose={() => setDeleteContactId(null)} onConfirm={async () => { await deleteContact(deleteContactId!); setDeleteContactId(null); }} message={t('pages.elderlyDetail.deleteContactMsg')} />
    </Box>
  );
}
