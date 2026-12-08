import { useState, useMemo } from 'react';
import {
  Box, Container, Typography, Grid, Card, CardContent, Chip,
  IconButton, Avatar, Stack, Button,
} from '@mui/material';
import { ChevronLeft, ChevronRight, AccessTime, Person, CalendarMonth } from '@mui/icons-material';
import { format, startOfWeek, addDays, isSameDay, addWeeks, subWeeks } from 'date-fns';
import { vi, enUS } from 'date-fns/locale';
import { useGetCareSchedulesQuery, useGetCaregiversQuery } from '../../store/api/apiSlice';
import type { CareSchedule } from '../../types';
import { useI18n } from '../../i18n';
import PageHero from '../../components/public/PageHero';
import EmptyState from '../../components/common/EmptyState';

const DAY_LABELS_VI = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const DAY_LABELS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const CAREGIVER_PALETTE = ['#557C68', '#378568', '#C4852A', '#D65C5C', '#5485B8', '#739886', '#D99736'];
const colorOf = (id: number) => CAREGIVER_PALETTE[id % CAREGIVER_PALETTE.length];
const today = () => new Date();

export default function CaregiverSchedulePage() {
  const { t, language } = useI18n();
  const [weekStart, setWeekStart] = useState(() => startOfWeek(today(), { weekStartsOn: 1 }));
  const [selectedDay, setSelectedDay] = useState<Date>(today());

  const { data: schedData, isLoading } = useGetCareSchedulesQuery({ page: 0, size: 200 });
  const { data: cgData } = useGetCaregiversQuery({ page: 0, size: 100 });

  const schedules: CareSchedule[] = schedData?.data?.content ?? [];
  const caregivers = cgData?.data?.content ?? [];

  const caregiverMap = useMemo(() => {
    const m = new Map<number, string>();
    caregivers.forEach((c) => m.set(c.id, c.fullName));
    return m;
  }, [caregivers]);

  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)), [weekStart]);

  const schedulesOnDay = (day: Date) =>
    schedules.filter((s) => s.scheduledDate && isSameDay(new Date(s.scheduledDate + 'T00:00:00'), day));

  const selectedSchedules = schedulesOnDay(selectedDay);

  const getCaregiverName = (id?: number | null) => {
    if (!id) return t('status.UNASSIGNED');
    return caregiverMap.get(id) ?? t('pages.caregiverSchedule.fallbackStaff', { id });
  };

  const locale = language === 'en' ? enUS : vi;
  const dayLabels = language === 'en' ? DAY_LABELS_EN : DAY_LABELS_VI;

  return (
    <Box>
      <PageHero
        chip={t('pages.caregiverSchedule.chip')}
        title={t('pages.caregiverSchedule.title')}
        subtitle={t('pages.caregiverSchedule.subtitle')}
        image="https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1600&q=75"
        fade="linear-gradient(to bottom, rgba(15,23,42,0.55) 0%, rgba(15,23,42,0.72) 100%)"
      />

      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3, flexWrap: 'wrap', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <IconButton onClick={() => setWeekStart((w) => subWeeks(w, 1))}><ChevronLeft /></IconButton>
            <Typography fontWeight={700} fontSize={16} sx={{ minWidth: 180, textAlign: 'center', textTransform: 'capitalize' }}>
              {format(weekStart, language === 'en' ? 'MMM d' : 'd MMM', { locale })} – {format(addDays(weekStart, 6), language === 'en' ? 'MMM d, yyyy' : 'd MMM yyyy', { locale })}
            </Typography>
            <IconButton onClick={() => setWeekStart((w) => addWeeks(w, 1))}><ChevronRight /></IconButton>
          </Box>
          <Button size="small" variant="outlined" onClick={() => { const t0 = today(); setWeekStart(startOfWeek(t0, { weekStartsOn: 1 })); setSelectedDay(t0); }}>
            {t('pages.caregiverSchedule.today')}
          </Button>
        </Box>

        <Grid container spacing={1.5} mb={4}>
          {days.map((day, i) => {
            const count = schedulesOnDay(day).length;
            const isSelected = isSameDay(day, selectedDay);
            const isToday = isSameDay(day, today());
            return (
              <Grid item xs key={day.toISOString()}>
                <Box
                  onClick={() => setSelectedDay(day)}
                  sx={{
                    textAlign: 'center', py: 1.5, borderRadius: 2, cursor: 'pointer',
                    border: '2px solid',
                    borderColor: isSelected ? '#557C68' : isToday ? '#A9C7B8' : 'divider',
                    bgcolor: isSelected ? '#557C68' : isToday ? '#EDF3EF' : 'background.paper',
                    color: isSelected ? '#fff' : 'text.primary',
                    transition: 'all 0.15s',
                    '&:hover': { borderColor: '#557C68' },
                  }}
                >
                  <Typography fontSize={11} fontWeight={600} sx={{ opacity: 0.75 }}>{dayLabels[i]}</Typography>
                  <Typography fontSize={20} fontWeight={800}>{format(day, 'd')}</Typography>
                  {count > 0 && (
                    <Box sx={{
                      width: 20, height: 20, borderRadius: '50%', mx: 'auto', mt: 0.5,
                      bgcolor: isSelected ? 'rgba(255,255,255,0.3)' : '#D65C5C',
                      color: '#fff', fontSize: 10, fontWeight: 700,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      {count}
                    </Box>
                  )}
                </Box>
              </Grid>
            );
          })}
        </Grid>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
          <CalendarMonth sx={{ color: '#557C68' }} />
          <Typography fontWeight={700} fontSize={17}>
            {format(selectedDay, language === 'en' ? 'EEEE, MMMM d, yyyy' : "EEEE, 'ngày' d MMMM yyyy", { locale })}
          </Typography>
          <Chip label={t('pages.caregiverSchedule.shifts', { count: selectedSchedules.length })} size="small" sx={{ ml: 1, bgcolor: '#EDF3EF', color: '#557C68', fontWeight: 700 }} />
        </Box>

        {isLoading ? (
          <Typography color="text.secondary">{t('common.loading')}</Typography>
        ) : selectedSchedules.length === 0 ? (
          <EmptyState
            title={t('pages.caregiverSchedule.emptyTitle')}
            description={t('pages.caregiverSchedule.emptyDesc')}
          />
        ) : (
          <Grid container spacing={2.5}>
            {selectedSchedules.map((s) => {
              const cgName = getCaregiverName(s.caregiverId);
              const color = colorOf(s.caregiverId ?? 0);
              return (
                <Grid item xs={12} sm={6} md={4} key={s.id}>
                  <Card sx={{ borderRadius: 2.5, border: '1px solid', borderColor: 'divider', height: '100%' }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                        <Avatar sx={{ bgcolor: color, width: 40, height: 40, fontSize: 15, fontWeight: 700 }}>
                          {cgName[0]?.toUpperCase()}
                        </Avatar>
                        <Box>
                          <Typography fontWeight={700} fontSize={14}>{cgName}</Typography>
                          <Typography fontSize={11.5} color="text.secondary">{t('pages.caregiverSchedule.staff')}</Typography>
                        </Box>
                      </Box>

                      <Stack spacing={1}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Person sx={{ fontSize: 16, color: 'text.secondary' }} />
                          <Typography fontSize={13}>{s.elderlyName ?? t('pages.caregiverSchedule.fallbackElderly', { id: s.elderlyId })}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <AccessTime sx={{ fontSize: 16, color: 'text.secondary' }} />
                          <Typography fontSize={13} fontWeight={600} color="primary.main">
                            {s.startTime ?? '?'} – {s.endTime ?? '?'}
                          </Typography>
                        </Box>
                        {s.notes && (
                          <Typography fontSize={12} color="text.secondary" sx={{ fontStyle: 'italic', mt: 0.5 }}>
                            "{s.notes}"
                          </Typography>
                        )}
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        )}
      </Container>
    </Box>
  );
}
