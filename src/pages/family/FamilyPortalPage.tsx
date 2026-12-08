import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Box, Card, CardContent, Grid, Typography, Avatar, Chip, Divider, CircularProgress, alpha } from '@mui/material';
import { MonitorHeart, CalendarMonth, LocalPharmacy, WarningAmber, Payment as PayIcon, Person } from '@mui/icons-material';
import { format, isAfter, isSameDay, parseISO } from 'date-fns';
import { useGetMyFamilyElderliesQuery, useGetVitalSignsQuery, useGetCareSchedulesByElderlyQuery, useGetMedicationSchedulesByElderlyQuery, useGetIncidentReportsByElderlyQuery, useGetPaymentsByElderlyQuery } from '../../store/api/apiSlice';
import type { Elderly, VitalSign, CareSchedule, MedicationSchedule, IncidentReport, Payment } from '../../types';
import { useI18n } from '../../i18n';
import StatusChip from '../../components/common/StatusChip';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';

const fmtVnd = (n: number) => new Intl.NumberFormat('vi-VN').format(n) + 'đ';

export default function FamilyPortalPage() {
  const { t } = useI18n();
  const { data, isLoading, isError, refetch } = useGetMyFamilyElderliesQuery();
  const relatives: Elderly[] = data?.data ?? [];
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selected = relatives.find((r) => r.id === selectedId) ?? relatives[0];

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'stretch', gap: 1.8, mb: 3 }}>
        <Box sx={{ width: 4, borderRadius: '4px', background: 'linear-gradient(180deg, #557C68, #739886)', flexShrink: 0 }} />
        <Box>
          <Typography variant="h5" fontWeight={800} color="#24352E" sx={{ lineHeight: 1.3 }}>{t('pages.familyPortal.title')}</Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>{t('pages.familyPortal.subtitle')}</Typography>
        </Box>
      </Box>

      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}><CircularProgress size={32} sx={{ color: '#557C68' }} /></Box>
      ) : isError ? (
        <ErrorState title={t('common.error')} description={t('common.errorDescription')} onRetry={refetch} minHeight={280} />
      ) : relatives.length === 0 ? (
        <EmptyState icon={<Person />} title={t('pages.familyPortal.noLinked')} description={t('pages.familyPortal.noLinkedDesc')} minHeight={280} />
      ) : (
        <>
          <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', mb: 3 }}>
            {relatives.map((r) => (
              <Chip key={r.id} avatar={<Avatar sx={{ bgcolor: r.id === selected?.id ? '#557C68' : '#E4EAE5', fontSize: 13, fontWeight: 700 }}>{r.fullName[0]}</Avatar>} label={r.fullName} onClick={() => setSelectedId(r.id)} sx={{ py: 2.2, px: 0.5, fontWeight: 700, borderRadius: '10px', bgcolor: r.id === selected?.id ? 'rgba(79,122,103,0.12)' : '#fff', color: r.id === selected?.id ? '#557C68' : '#68776F', border: '1px solid #E4EAE5' }} />
            ))}
          </Box>
          {selected && <RelativeDetail key={selected.id} elderly={selected} />}
        </>
      )}
    </Box>
  );
}

function RelativeDetail({ elderly }: { elderly: Elderly }) {
  const { t } = useI18n();
  const { data: vitalsData, isLoading: lVitals } = useGetVitalSignsQuery(elderly.id);
  const { data: schedulesData, isLoading: lSched } = useGetCareSchedulesByElderlyQuery(elderly.id);
  const { data: medsData, isLoading: lMeds } = useGetMedicationSchedulesByElderlyQuery(elderly.id);
  const { data: incidentsData } = useGetIncidentReportsByElderlyQuery(elderly.id);
  const { data: paymentsData } = useGetPaymentsByElderlyQuery(elderly.id);

  const today = new Date();
  const vitals: VitalSign[] = vitalsData?.data ?? [];
  const latestVital = useMemo(() => { const sorted = [...vitals].sort((a, b) => (b.recordedAt ?? '').localeCompare(a.recordedAt ?? '')); return sorted[0]; }, [vitals]);
  const schedules: CareSchedule[] = useMemo(() => { const all = schedulesData?.data ?? []; return all.filter((s) => s.scheduledDate && !isAfter(today, parseISO(s.scheduledDate))).sort((a, b) => (a.scheduledDate ?? '').localeCompare(b.scheduledDate ?? '')).slice(0, 5); }, [schedulesData, today]);
  const medsToday: MedicationSchedule[] = useMemo(() => { const all = medsData?.data ?? []; return all.filter((m) => { if (!m.date) return true; try { return isSameDay(parseISO(m.date), today); } catch { return true; } }); }, [medsData, today]);
  const incidents: IncidentReport[] = useMemo(() => { const all = incidentsData?.data ?? []; return [...all].sort((a, b) => (b.incidentDate ?? '').localeCompare(a.incidentDate ?? '')).slice(0, 5); }, [incidentsData]);
  const payments: Payment[] = useMemo(() => { const all = paymentsData?.data ?? []; return [...all].sort((a, b) => (b.paymentDate ?? '').localeCompare(a.paymentDate ?? '')).slice(0, 5); }, [paymentsData]);
  const age = elderly.dateOfBirth ? Math.floor((Date.now() - parseISO(elderly.dateOfBirth).getTime()) / (365.25 * 24 * 3600 * 1000)) : null;

  return (
    <Box>
      <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', mb: 3, overflow: 'hidden' }}>
        <Box sx={{ background: 'linear-gradient(135deg,#557C68,#739886)', p: 3, display: 'flex', alignItems: 'center', gap: 2.5 }}>
          <Avatar sx={{ width: 64, height: 64, bgcolor: 'rgba(255,255,255,0.25)', fontSize: 24, fontWeight: 800 }}>{elderly.fullName[0]}</Avatar>
          <Box>
            <Typography fontWeight={800} fontSize={20} color="#fff">{elderly.fullName}</Typography>
            <Box sx={{ display: 'flex', gap: 1, mt: 0.8, flexWrap: 'wrap' }}>
              <Chip size="small" label={t('pages.familyPortal.code', { code: elderly.code })} sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: '#fff', fontWeight: 600 }} />
              {age !== null && <Chip size="small" label={t('pages.familyPortal.age', { age })} sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: '#fff', fontWeight: 600 }} />}
              <Chip size="small" label={elderly.gender === 'MALE' ? t('pages.familyPortal.male') : elderly.gender === 'FEMALE' ? t('pages.familyPortal.female') : t('pages.familyPortal.other')} sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: '#fff', fontWeight: 600 }} />
              <Chip size="small" label={elderly.status ?? ''} sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: '#fff', fontWeight: 600 }} />
            </Box>
          </Box>
        </Box>
      </Card>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <SectionCard icon={<MonitorHeart sx={{ color: '#557C68' }} />} title={t('pages.familyPortal.latestVitals')} loading={lVitals}>
            {!latestVital ? <Empty text={t('pages.familyPortal.noVitals')} /> : (
              <Grid container spacing={1.5}>
                <VitalItem label={t('pages.familyPortal.vital.bp')} value={latestVital.bloodPressureSystolic && latestVital.bloodPressureDiastolic ? `${latestVital.bloodPressureSystolic}/${latestVital.bloodPressureDiastolic} mmHg` : '—'} />
                <VitalItem label={t('pages.familyPortal.vital.hr')} value={latestVital.heartRate ? `${latestVital.heartRate} bpm` : '—'} />
                <VitalItem label={t('pages.familyPortal.vital.temp')} value={latestVital.temperature ? `${latestVital.temperature}°C` : '—'} />
                <VitalItem label={t('pages.familyPortal.vital.spo2')} value={latestVital.oxygenSaturation ? `${latestVital.oxygenSaturation}%` : '—'} />
                <VitalItem label={t('pages.familyPortal.vital.sugar')} value={latestVital.bloodSugar ? `${latestVital.bloodSugar} mg/dL` : '—'} />
                <VitalItem label={t('pages.familyPortal.vital.weight')} value={latestVital.weight ? `${latestVital.weight} kg` : '—'} />
              </Grid>
            )}
            {latestVital?.recordedAt && <Typography fontSize={11.5} color="text.disabled" mt={1.5}>{t('pages.familyPortal.recordedAt', { time: format(parseISO(latestVital.recordedAt), 'HH:mm dd/MM/yyyy') })}</Typography>}
          </SectionCard>
        </Grid>

        <Grid item xs={12} md={6}>
          <SectionCard icon={<CalendarMonth sx={{ color: '#5485B8' }} />} title={t('pages.familyPortal.upcomingSchedules')} loading={lSched}>
            {schedules.length === 0 ? <Empty text={t('pages.familyPortal.noSchedules')} /> : schedules.map((s) => (
              <ListItemRow key={s.id} left={`${s.caregiverName ?? t('pages.familyPortal.caregiverFallback')} — ${s.type ?? t('pages.familyPortal.careTypeFallback')}`} sub={`${format(parseISO(s.scheduledDate), 'dd/MM')} · ${s.startTime ?? ''}–${s.endTime ?? ''}`} right={<StatusChip status={s.status} />} />
            ))}
          </SectionCard>
        </Grid>

        <Grid item xs={12} md={6}>
          <SectionCard icon={<LocalPharmacy sx={{ color: '#C4852A' }} />} title={t('pages.familyPortal.medsToday')} loading={lMeds}>
            {medsToday.length === 0 ? <Empty text={t('pages.familyPortal.noMeds')} /> : medsToday.map((m) => (
              <ListItemRow key={m.id} left={m.medicationName ?? `#${m.medicationId}`} sub={`${m.dosage ?? ''}${m.timeToTake ? ` · ${m.timeToTake}` : ''}`} right={<StatusChip status={m.status} />} />
            ))}
          </SectionCard>
        </Grid>

        <Grid item xs={12} md={6}>
          <SectionCard icon={<WarningAmber sx={{ color: '#D65C5C' }} />} title={t('pages.familyPortal.recentIncidents')}>
            {incidents.length === 0 ? <Empty text={t('pages.familyPortal.noIncidents')} /> : incidents.map((i) => (
              <ListItemRow key={i.id} left={i.description || i.type} sub={i.incidentDate ? format(parseISO(i.incidentDate), 'dd/MM/yyyy') : ''} right={<StatusChip status={i.severity} />} />
            ))}
          </SectionCard>
        </Grid>

        <Grid item xs={12}>
          <SectionCard icon={<PayIcon sx={{ color: '#378568' }} />} title={t('pages.familyPortal.recentPayments')}>
            {payments.length === 0 ? <Empty text={t('pages.familyPortal.noPayments')} /> : payments.map((p) => (
              <ListItemRow key={p.id} left={p.description || t('pages.familyPortal.careFallback')} sub={p.paymentDate ? format(parseISO(p.paymentDate), 'dd/MM/yyyy') : ''} right={<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><Typography fontWeight={700} fontSize={13} color="#378568">{fmtVnd(p.amount)}</Typography><StatusChip status={p.status} /></Box>} />
            ))}
          </SectionCard>
        </Grid>
      </Grid>
    </Box>
  );
}

function SectionCard({ icon, title, children, loading }: { icon: ReactNode; title: string; children: ReactNode; loading?: boolean }) {
  return (
    <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', height: '100%' }}>
      <CardContent sx={{ p: 2.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>{icon}<Typography fontWeight={800} fontSize={15}>{title}</Typography></Box>
        {loading ? <Box sx={{ py: 3, textAlign: 'center' }}><CircularProgress size={24} sx={{ color: '#557C68' }} /></Box> : children}
      </CardContent>
    </Card>
  );
}

function VitalItem({ label, value }: { label: string; value: string }) {
  return (
    <Grid item xs={6} sm={4}>
      <Box sx={{ p: 1.5, borderRadius: '10px', bgcolor: alpha('#557C68', 0.05), border: '1px solid #E4EAE5' }}>
        <Typography fontSize={11} color="text.secondary" fontWeight={600}>{label}</Typography>
        <Typography fontSize={15} fontWeight={800} mt={0.3}>{value}</Typography>
      </Box>
    </Grid>
  );
}

function ListItemRow({ left, sub, right }: { left: string; sub: string; right: ReactNode }) {
  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1.2 }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography fontSize={13.5} fontWeight={600} noWrap>{left}</Typography>
          {sub && <Typography fontSize={11.5} color="text.secondary">{sub}</Typography>}
        </Box>
        {right}
      </Box>
      <Divider sx={{ borderColor: '#F4F7F5' }} />
    </>
  );
}

function Empty({ text }: { text: string }) {
  const { t } = useI18n();
  return <EmptyState icon={<Person />} title={text} description={t('pages.familyPortal.emptyDataDesc')} minHeight={160} />;
}
