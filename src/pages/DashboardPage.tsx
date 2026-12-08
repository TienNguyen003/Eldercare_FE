import { Box, Grid, Card, CardContent, Typography, Stack, Button, alpha, Chip } from '@mui/material';
import { People, PersonOutlined, WarningAmber, Payment, Assignment, NotificationsActive, Favorite, ArrowForward, CalendarMonth, CheckCircleOutline, AccessTime } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '../hooks/redux';
import { useGetStatsQuery, useGetHealthAlertsQuery, useGetCareTasksQuery } from '../store/api/apiSlice';
import EmptyState from '../components/common/EmptyState';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import StatusChip from '../components/common/StatusChip';
import { useI18n } from '../i18n';
import { getPrimaryRole, isAdminRole, ROLES } from '../utils/roles';

const vnd = (v: number) => new Intl.NumberFormat('vi-VN').format(v);

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  note?: string;
}

const StatCard = ({ title, value, icon, color, note }: StatCardProps) => (
  <Card sx={{ height: '100%' }}>
    <CardContent sx={{ p: 2.25, '&:last-child': { pb: 2.25 } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2 }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography color="text.secondary" fontSize={13} fontWeight={600} mb={0.75} sx={{ lineHeight: 1.4 }}>
            {title}
          </Typography>
          <Typography sx={{ fontSize: { xs: 28, md: 30 }, fontWeight: 800, lineHeight: 1.1, color: 'text.primary', letterSpacing: '-0.01em' }}>
            {value}
          </Typography>
          {note && <Typography fontSize={12} color="text.secondary" mt={0.75}>{note}</Typography>}
        </Box>
        <Box sx={{ width: 44, height: 44, borderRadius: '10px', bgcolor: alpha(color, 0.10), color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          {icon}
        </Box>
      </Box>
    </CardContent>
  </Card>
);

export default function DashboardPage() {
  const { t, language } = useI18n();
  const navigate = useNavigate();
  const user = useAppSelector((s) => s.auth.user);
  const role = getPrimaryRole(user);
  const isAdmin = isAdminRole(role);
  const isCareStaff = role === ROLES.CAREGIVER || role === ROLES.DOCTOR || role === ROLES.STAFF;
  const isFamily = role === ROLES.FAMILY || role === ROLES.ELDERLY;

  const { data: statsData, isLoading: statsLoading, isError: statsError, refetch } = useGetStatsQuery();
  const { data: alertsData, isLoading: alertsLoading } = useGetHealthAlertsQuery();
  const { data: tasksData } = useGetCareTasksQuery({ page: 0, size: 6 }, { skip: isFamily });
  const stats = statsData?.data;
  const alerts = alertsData?.data ?? [];
  const tasks = tasksData?.data?.content ?? [];

  if (statsLoading || alertsLoading) return <LoadingState message={t('pages.dashboard.loading')} minHeight={320} />;
  if (statsError) return <ErrorState title={t('pages.dashboard.errorTitle')} description={t('pages.dashboard.errorDesc')} onRetry={refetch} minHeight={320} />;

  const today = new Date();
  const dateStr = today.toLocaleDateString(language === 'en' ? 'en-US' : 'vi-VN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
  const h = today.getHours();
  const greeting = h < 11 ? t('pages.dashboard.greeting.morning') : h < 14 ? t('pages.dashboard.greeting.noon') : h < 18 ? t('pages.dashboard.greeting.afternoon') : t('pages.dashboard.greeting.evening');

  const statCards: StatCardProps[] = [];
  if (!isFamily) {
    statCards.push({ title: t('pages.dashboard.stat.elderly'), value: stats?.totalElderly ?? 0, icon: <People fontSize="small" />, color: '#557C68', note: t('pages.dashboard.stat.elderlyNote') });
    statCards.push({ title: t('pages.dashboard.stat.caregivers'), value: stats?.totalCaregivers ?? 0, icon: <PersonOutlined fontSize="small" />, color: '#5485B8', note: t('pages.dashboard.stat.caregiversNote') });
    statCards.push({ title: t('pages.dashboard.stat.todaySchedules'), value: stats?.todaySchedules ?? 0, icon: <CalendarMonth fontSize="small" />, color: '#739886', note: t('pages.dashboard.stat.todaySchedulesNote') });
    statCards.push({ title: t('pages.dashboard.stat.pendingTasks'), value: stats?.pendingTasks ?? 0, icon: <Assignment fontSize="small" />, color: '#D99736', note: t('pages.dashboard.stat.pendingTasksNote') });
  } else {
    statCards.push({ title: t('pages.dashboard.stat.unreadNotifications'), value: stats?.unreadNotifications ?? 0, icon: <NotificationsActive fontSize="small" />, color: '#D99736', note: t('pages.dashboard.stat.unreadNotificationsNote') });
  }
  if (isAdmin) {
    statCards.push({ title: t('pages.dashboard.stat.activePlans'), value: stats?.activeCarePlans ?? 0, icon: <CheckCircleOutline fontSize="small" />, color: '#378568', note: t('pages.dashboard.stat.activePlansNote') });
    statCards.push({ title: t('pages.dashboard.stat.unreadNotifications'), value: stats?.unreadNotifications ?? 0, icon: <NotificationsActive fontSize="small" />, color: '#C4852A', note: t('pages.dashboard.stat.notificationsNote') });
    statCards.push({ title: t('pages.dashboard.stat.monthlyRevenue'), value: `${vnd(stats?.monthlyRevenue ?? 0)}`, icon: <Payment fontSize="small" />, color: '#557C68', note: t('pages.dashboard.stat.monthlyRevenueNote') });
  }

  const quickActions = isFamily
    ? [
        { label: t('pages.dashboard.quick.viewRelatives'), path: '/my-family', icon: <Favorite fontSize="small" /> },
        { label: t('pages.dashboard.action.notifications'), path: '/notifications', icon: <NotificationsActive fontSize="small" /> },
        { label: t('pages.dashboard.quick.requests'), path: '/family/requests', icon: <Assignment fontSize="small" /> },
      ]
    : isCareStaff
      ? [
          { label: t('pages.dashboard.quick.myDay'), path: '/my-day', icon: <Assignment fontSize="small" /> },
          { label: t('pages.dashboard.quick.careSchedules'), path: '/care-schedules', icon: <CalendarMonth fontSize="small" /> },
          { label: t('pages.dashboard.quick.vitals'), path: '/vital-signs/monitor', icon: <AccessTime fontSize="small" /> },
          { label: t('pages.dashboard.quick.alerts'), path: '/alerts', icon: <WarningAmber fontSize="small" /> },
        ]
      : [
          { label: t('pages.dashboard.quick.elderly'), path: '/elderly', icon: <People fontSize="small" /> },
          { label: t('pages.dashboard.quick.careSchedules'), path: '/care-schedules', icon: <CalendarMonth fontSize="small" /> },
          { label: t('pages.dashboard.quick.reportsStats'), path: '/reports', icon: <CheckCircleOutline fontSize="small" /> },
          { label: t('pages.dashboard.quick.alertCenter'), path: '/alerts', icon: <WarningAmber fontSize="small" /> },
        ];

  return (
    <Box>
      <Box
        sx={{
          borderRadius: '10px',
          px: { xs: 2.5, md: 3.5 },
          py: { xs: 3, md: 3.25 },
          mb: 3,
          background: 'linear-gradient(135deg, #2E4A40 0%, #557C68 100%)',
          color: '#fff',
          boxShadow: '0 12px 30px rgba(46,74,64,0.18)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Box sx={{ position: 'absolute', right: -30, top: -30, width: 180, height: 180, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.05)' }} />
        <Box sx={{ position: 'absolute', right: 120, bottom: -50, width: 140, height: 140, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.04)' }} />
        <Box sx={{ position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: { xs: 'flex-start', md: 'center' }, gap: 2.5, flexWrap: 'wrap' }}>
          <Box>
            <Typography sx={{ color: 'rgba(255,255,255,0.74)', fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', mb: 1 }}>
              {dateStr}
            </Typography>
            <Typography sx={{ fontSize: { xs: 26, md: 32 }, fontWeight: 800, lineHeight: 1.2, letterSpacing: '-0.01em', mb: 0.75 }}>
              {greeting}, {user?.username ?? (language === 'en' ? 'there' : 'b?n')}
            </Typography>
            <Typography sx={{ color: 'rgba(255,255,255,0.82)', fontSize: 14.5, lineHeight: 1.75, maxWidth: 640 }}>
              {isFamily ? t('pages.dashboard.hero.family') : isCareStaff ? t('pages.dashboard.hero.staff') : t('pages.dashboard.hero.admin')}
            </Typography>
          </Box>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.2}>
            {isFamily ? (
              <Button variant="contained" onClick={() => navigate('/my-family')} startIcon={<Favorite fontSize="small" />} sx={{ bgcolor: '#fff', color: '#2E4A40', '&:hover': { bgcolor: '#F4F7F5' } }}>
                {t('pages.dashboard.action.myFamily')}
              </Button>
            ) : isCareStaff ? (
              <Button variant="contained" onClick={() => navigate('/my-day')} startIcon={<Assignment fontSize="small" />} sx={{ bgcolor: '#fff', color: '#2E4A40', '&:hover': { bgcolor: '#F4F7F5' } }}>
                {t('pages.dashboard.action.myDay')}
              </Button>
            ) : (
              <Button variant="contained" onClick={() => navigate('/reports')} startIcon={<ArrowForward fontSize="small" />} sx={{ bgcolor: '#fff', color: '#2E4A40', '&:hover': { bgcolor: '#F4F7F5' } }}>
                {t('pages.dashboard.action.reports')}
              </Button>
            )}
            <Button variant="outlined" onClick={() => navigate('/notifications')} sx={{ color: '#2E4A40', borderColor: 'rgba(255,255,255,0.35)', '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.06)', color: '#fff' } }}>
              {t('pages.dashboard.action.notifications')}
            </Button>
          </Stack>
        </Box>
      </Box>

      <Grid container spacing={2.5} mb={3}>
        {statCards.map((card) => (
          <Grid item xs={12} sm={6} lg={3} key={card.title}>
            <StatCard {...card} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} lg={isFamily ? 12 : 7}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: { xs: 2.25, md: 3 } }}>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2, mb: 2.5, flexWrap: 'wrap' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                  <Box sx={{ width: 40, height: 40, borderRadius: '10px', bgcolor: alpha('#D65C5C', 0.10), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <WarningAmber sx={{ color: '#D65C5C', fontSize: 20 }} />
                  </Box>
                  <Box>
                    <Typography fontWeight={700} fontSize={16} color="text.primary">{t('pages.dashboard.alerts.title')}</Typography>
                    <Typography color="text.secondary" fontSize={12.5}>{t('pages.dashboard.alerts.subtitle')}</Typography>
                  </Box>
                </Box>
                <Button size="small" endIcon={<ArrowForward fontSize="small" />} onClick={() => navigate('/alerts')} sx={{ fontWeight: 600 }}>
                  {t('pages.dashboard.alerts.viewCenter')}
                </Button>
              </Box>

              {alerts.length === 0 ? (
                <EmptyState icon={<WarningAmber />} title={t('pages.dashboard.alerts.emptyTitle')} description={t('pages.dashboard.alerts.emptyDesc')} minHeight={180} />
              ) : (
                <Stack spacing={1.25}>
                  {alerts.slice(0, 6).map((a, i) => {
                    const tone = a.severity === 'HIGH'
                      ? { bg: '#FBF1F1', border: '#F0DADA', dot: '#D65C5C', label: t('pages.dashboard.severity.high') }
                      : a.severity === 'MEDIUM'
                        ? { bg: '#FBF7EE', border: '#EFE6CC', dot: '#D99736', label: t('pages.dashboard.severity.medium') }
                        : { bg: '#F2F8F5', border: '#DCEAE3', dot: '#5F9A7C', label: t('pages.dashboard.severity.low') };
                    return (
                      <Box key={i} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25, p: 1.5, borderRadius: '10px', bgcolor: tone.bg, border: `1px solid ${tone.border}` }}>
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: tone.dot, mt: 0.75, flexShrink: 0 }} />
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Stack direction="row" spacing={1} alignItems="center" mb={0.25} flexWrap="wrap" useFlexGap>
                            <Typography fontSize={13.5} fontWeight={700} color="text.primary">{a.elderlyName}</Typography>
                            <Chip size="small" label={tone.label} sx={{ height: 22, fontSize: 11, bgcolor: 'rgba(255,255,255,0.7)', color: tone.dot, border: `1px solid ${alpha(tone.dot, 0.2)}` }} />
                          </Stack>
                          <Typography fontSize={13.5} lineHeight={1.65} color="#4D5E57">{a.message}</Typography>
                          <Typography fontSize={12} color="text.secondary" mt={0.5}>{new Date(a.recordedAt).toLocaleString(language === 'en' ? 'en-US' : 'vi-VN')}</Typography>
                        </Box>
                      </Box>
                    );
                  })}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>

        {!isFamily && (
          <Grid item xs={12} lg={5}>
            <Stack spacing={3} sx={{ height: '100%' }}>
              <Card>
                <CardContent sx={{ p: { xs: 2.25, md: 3 } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 2 }}>
                    <Box>
                      <Typography fontWeight={700} fontSize={16} color="text.primary">{t('pages.dashboard.tasks.title')}</Typography>
                      <Typography color="text.secondary" fontSize={12.5}>{t('pages.dashboard.tasks.subtitle')}</Typography>
                    </Box>
                    <Button size="small" endIcon={<ArrowForward fontSize="small" />} onClick={() => navigate('/care-tasks')}>{t('pages.dashboard.tasks.viewAll')}</Button>
                  </Box>
                  {tasks.length === 0 ? (
                    <Typography fontSize={13.5} color="text.secondary" sx={{ py: 2 }}>{t('pages.dashboard.tasks.empty')}</Typography>
                  ) : (
                    <Stack spacing={1.1}>
                      {tasks.slice(0, 5).map((task: any) => (
                        <Box key={task.id} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, p: 1.25, borderRadius: '10px', bgcolor: '#FAFBFA', border: '1px solid #EDF1EE' }}>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography fontSize={13.5} fontWeight={600} color="text.primary" noWrap>{task.title || task.taskName || t('pages.dashboard.tasks.fallback', { id: task.id })}</Typography>
                            <Typography fontSize={12} color="text.secondary" noWrap>
                              {task.elderlyName || task.elderly?.fullName || t('pages.dashboard.stat.elderly')}{task.scheduledTime ? ` ${task.scheduledTime}` : ''}
                            </Typography>
                          </Box>
                          {task.status && <StatusChip status={task.status} />}
                        </Box>
                      ))}
                    </Stack>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardContent sx={{ p: { xs: 2.25, md: 3 } }}>
                  <Typography fontWeight={700} fontSize={16} color="text.primary" mb={0.5}>{t('pages.dashboard.quickAccess.title')}</Typography>
                  <Typography color="text.secondary" fontSize={12.5} mb={2}>{t('pages.dashboard.quickAccess.subtitle')}</Typography>
                  <Grid container spacing={1.25}>
                    {quickActions.map((item) => (
                      <Grid item xs={12} sm={6} key={item.path + item.label}>
                        <Button
                          fullWidth
                          variant="outlined"
                          onClick={() => navigate(item.path)}
                          startIcon={item.icon}
                          sx={{ justifyContent: 'flex-start', py: 1.15, px: 1.5, color: 'text.primary', borderColor: '#DEE6E1', bgcolor: '#FCFCFA', '&:hover': { bgcolor: '#F4F7F5', borderColor: '#B9CFC2' } }}
                        >
                          {item.label}
                        </Button>
                      </Grid>
                    ))}
                  </Grid>
                </CardContent>
              </Card>
            </Stack>
          </Grid>
        )}

        {isFamily && (
          <Grid item xs={12}>
            <Card>
              <CardContent sx={{ p: { xs: 2.25, md: 3 } }}>
                <Typography fontWeight={700} fontSize={16} color="text.primary" mb={0.5}>{t('pages.dashboard.familyActions.title')}</Typography>
                <Typography color="text.secondary" fontSize={13} mb={2}>{t('pages.dashboard.familyActions.subtitle')}</Typography>
                <Grid container spacing={1.25}>
                  {quickActions.map((item) => (
                    <Grid item xs={12} sm={4} key={item.path + item.label}>
                      <Button fullWidth variant="outlined" onClick={() => navigate(item.path)} startIcon={item.icon} sx={{ justifyContent: 'flex-start', py: 1.2, px: 1.5, color: 'text.primary', borderColor: '#DEE6E1', bgcolor: '#FCFCFA' }}>
                        {item.label}
                      </Button>
                    </Grid>
                  ))}
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>
    </Box>
  );
}
