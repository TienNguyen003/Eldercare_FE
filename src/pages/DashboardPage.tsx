import { Box, Grid, Card, CardContent, Typography, Avatar, Stack, Button } from '@mui/material';
import { People, PersonOutlined, WarningAmber, Payment, Assignment, NotificationsActive, Favorite } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '../hooks/redux';
import { useGetStatsQuery, useGetHealthAlertsQuery } from '../store/api/apiSlice';
import EmptyState from '../components/common/EmptyState';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';

const vnd = (v: number) => new Intl.NumberFormat('vi').format(v);

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  gradient: string;
}

const StatCard = ({ title, value, icon, gradient }: StatCardProps) => (
  <Card sx={{
    borderRadius: '20px', border: '1px solid #E5E7EB', overflow: 'hidden', position: 'relative',
    transition: 'all 0.25s ease',
    '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 12px 30px rgba(15,23,42,0.08)' },
  }}>
    <CardContent sx={{ p: 2.5, position: 'relative' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography color="text.secondary" fontSize={13} fontWeight={500} mb={0.5}>{title}</Typography>
          <Typography variant="h5" fontWeight={800} sx={{ lineHeight: 1.2, color: '#243B53' }}>{value}</Typography>
        </Box>
        <Avatar sx={{ width: 46, height: 46, background: gradient, boxShadow: '0 8px 18px rgba(15,23,42,0.12)', flexShrink: 0 }}>
          {icon}
        </Avatar>
      </Box>
    </CardContent>
  </Card>
);

export default function DashboardPage() {
  const navigate = useNavigate();
  const user = useAppSelector((s) => s.auth.user);
  const roleNames = user?.roles?.map((r) => r.name) ?? [];
  const isFamily = roleNames.length > 0 && !roleNames.includes('ADMIN') && !roleNames.includes('CAREGIVER');
  const isCaregiver = roleNames.includes('CAREGIVER');

  const { data: statsData, isLoading: statsLoading, isError: statsError, refetch } = useGetStatsQuery();
  const { data: alertsData, isLoading: alertsLoading } = useGetHealthAlertsQuery();
  const stats = statsData?.data;
  const alerts = alertsData?.data ?? [];

  if (statsLoading || alertsLoading) return <LoadingState message="Đang tải dashboard..." minHeight={320} />;
  if (statsError) return <ErrorState title="Không tải được dashboard" description="Vui lòng thử lại." onRetry={refetch} minHeight={320} />;

  const today = new Date();
  const dateStr = today.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });

  const statCards: { title: string; value: string | number; icon: React.ReactNode; gradient: string }[] = [];

  if (!isFamily) {
    statCards.push({ title: 'Tổng người cao tuổi', value: stats?.totalElderly ?? 0, icon: <People />, gradient: 'linear-gradient(135deg,#557C68,#7FA38A)' });
    statCards.push({ title: 'Nhân viên chăm sóc', value: stats?.totalCaregivers ?? 0, icon: <PersonOutlined />, gradient: 'linear-gradient(135deg,#D97706,#FBBF24)' });
    statCards.push({ title: 'Lịch chăm sóc hôm nay', value: stats?.todaySchedules ?? 0, icon: <Assignment />, gradient: 'linear-gradient(135deg,#0EA5E9,#38BDF8)' });
    statCards.push({ title: 'Công việc đang chờ', value: stats?.pendingTasks ?? 0, icon: <WarningAmber />, gradient: 'linear-gradient(135deg,#EF4444,#F87171)' });
    statCards.push({ title: 'Kế hoạch đang thực hiện', value: stats?.activeCarePlans ?? 0, icon: <Assignment />, gradient: 'linear-gradient(135deg,#7C3AED,#A78BFA)' });
    statCards.push({ title: 'Thông báo chưa đọc', value: stats?.unreadNotifications ?? 0, icon: <NotificationsActive />, gradient: 'linear-gradient(135deg,#F59E0B,#FBBF24)' });
  } else {
    statCards.push({ title: 'Thông báo chưa đọc', value: stats?.unreadNotifications ?? 0, icon: <NotificationsActive />, gradient: 'linear-gradient(135deg,#F59E0B,#FBBF24)' });
  }

  if (!isFamily && !isCaregiver) {
    statCards.push({ title: 'Doanh thu tháng này', value: `${vnd(stats?.monthlyRevenue ?? 0)}đ`, icon: <Payment />, gradient: 'linear-gradient(135deg,#10B981,#34D399)' });
  }

  return (
    <Box>
      <Box sx={{ position: 'relative', overflow: 'hidden', borderRadius: '24px', px: { xs: 3, md: 4 }, py: { xs: 3, md: 3.5 }, mb: 3, color: '#fff', background: 'linear-gradient(135deg, #0B1220 0%, #103334 55%, #0B1220 100%)', boxShadow: '0 24px 50px rgba(11,18,32,0.35)' }}>
        <Box sx={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Typography sx={{ color: '#A8C5B5', fontSize: 11.5, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', mb: 1 }}>{dateStr}</Typography>
            <Typography variant="h4" fontWeight={800} sx={{ color: '#fff', lineHeight: 1.25 }}>Xin chào, {user?.username ?? 'bạn'} 👋</Typography>
            <Typography sx={{ color: '#94A3B8', fontSize: 13.5, mt: 0.7 }}>
              {isFamily ? 'Theo dõi tình hình chăm sóc người thân của bạn' : 'Tổng quan hoạt động hệ thống hôm nay'}
            </Typography>
          </Box>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            {!isFamily && (
              <Button variant="contained" startIcon={<Assignment fontSize="small" />} onClick={() => navigate('/reports')} sx={{ background: 'linear-gradient(135deg, #557C68, #7FA38A)', fontWeight: 700, borderRadius: '12px', px: 2.5 }}>
                Xem báo cáo
              </Button>
            )}
            {isFamily && (
              <Button variant="contained" startIcon={<Favorite fontSize="small" />} onClick={() => navigate('/my-family')} sx={{ background: 'linear-gradient(135deg, #557C68, #7FA38A)', fontWeight: 700, borderRadius: '12px', px: 2.5 }}>
                Người thân của tôi
              </Button>
            )}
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
        <Grid item xs={12} lg={isFamily ? 12 : 8}>
          <Card sx={{ borderRadius: '20px', border: '1px solid #E5E7EB', height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
                <Box sx={{ width: 34, height: 34, borderRadius: '10px', bgcolor: 'rgba(220,38,38,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <WarningAmber sx={{ color: '#DC2626', fontSize: 18 }} />
                </Box>
                <Box>
                  <Typography fontWeight={700} fontSize={16}>Cảnh báo sức khỏe</Typography>
                  <Typography color="text.secondary" fontSize={12}>Hoạt động cần chú ý</Typography>
                </Box>
              </Box>
              {alerts.length === 0 ? (
                <EmptyState icon={<WarningAmber />} title="Không có cảnh báo" description="Hiện không có cảnh báo sức khỏe nào cần xử lý." minHeight={180} />
              ) : (
                <Stack spacing={1.5}>
                  {alerts.map((a, i) => (
                    <Box key={i} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.2, p: 1.5, borderRadius: '14px', bgcolor: a.severity === 'HIGH' ? '#FEF2F2' : a.severity === 'MEDIUM' ? '#FFFBEB' : '#EDF4EF' }}>
                      <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: a.severity === 'HIGH' ? '#DC2626' : a.severity === 'MEDIUM' ? '#D97706' : '#557C68', mt: 0.5, flexShrink: 0 }} />
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography fontSize={13} lineHeight={1.5} fontWeight={600}>{a.elderlyName}</Typography>
                        <Typography fontSize={13} lineHeight={1.5}>{a.message}</Typography>
                        <Typography fontSize={11.5} color="text.secondary" mt={0.3}>{new Date(a.recordedAt).toLocaleString('vi-VN')}</Typography>
                      </Box>
                    </Box>
                  ))}
                </Stack>
              )}
              <Button fullWidth size="small" onClick={() => navigate('/notifications')} sx={{ mt: 2, borderRadius: '11px', color: '#475569', fontWeight: 600 }}>
                Xem tất cả thông báo →
              </Button>
            </CardContent>
          </Card>
        </Grid>

        {!isFamily && (
          <Grid item xs={12} lg={4}>
            <Card sx={{ borderRadius: '20px', border: '1px solid #E5E7EB', height: '100%' }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
                  <Box sx={{ width: 34, height: 34, borderRadius: '10px', bgcolor: 'rgba(85,124,104,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Assignment sx={{ color: '#557C68', fontSize: 18 }} />
                  </Box>
                  <Typography fontWeight={700} fontSize={16}>Truy cập nhanh</Typography>
                </Box>
                <Stack spacing={1.2}>
                  {[
                    { label: 'Người cao tuổi', path: '/elderly' },
                    { label: 'Lịch chăm sóc', path: '/care-schedules' },
                    { label: 'Công việc trong ca', path: '/care-tasks' },
                    { label: 'Chỉ số sức khỏe', path: '/vital-signs' },
                  ].map((item) => (
                    <Button key={item.path} fullWidth variant="outlined" onClick={() => navigate(item.path)} sx={{ justifyContent: 'flex-start', borderRadius: '11px', textTransform: 'none', fontWeight: 600 }}>
                      {item.label}
                    </Button>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>
    </Box>
  );
}
