import { Box, Grid, Card, CardContent, Typography, Stack, Button, alpha, Chip } from '@mui/material';
import { People, PersonOutlined, WarningAmber, Payment, Assignment, NotificationsActive, Favorite, ArrowForward, CalendarMonth, CheckCircleOutline, AccessTime } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '../hooks/redux';
import { useGetStatsQuery, useGetHealthAlertsQuery, useGetCareTasksQuery } from '../store/api/apiSlice';
import EmptyState from '../components/common/EmptyState';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import StatusChip from '../components/common/StatusChip';

const vnd = (v: number) => new Intl.NumberFormat('vi-VN').format(v);

function greetingByHour() {
  const h = new Date().getHours();
  if (h < 11) return 'Chào buổi sáng';
  if (h < 14) return 'Chào buổi trưa';
  if (h < 18) return 'Chào buổi chiều';
  return 'Chào buổi tối';
}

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
  const navigate = useNavigate();
  const user = useAppSelector((s) => s.auth.user);
  const roleNames = user?.roles?.map((r) => r.name) ?? [];
  const isAdmin = roleNames.some((r) => ['ADMIN', 'SUPER_ADMIN'].includes(r));
  const isCareStaff = roleNames.some((r) => ['CAREGIVER', 'DOCTOR', 'NURSE', 'STAFF'].includes(r));
  const isFamily = !isAdmin && !isCareStaff;

  const { data: statsData, isLoading: statsLoading, isError: statsError, refetch } = useGetStatsQuery();
  const { data: alertsData, isLoading: alertsLoading } = useGetHealthAlertsQuery();
  const { data: tasksData } = useGetCareTasksQuery({ page: 0, size: 6 }, { skip: isFamily });
  const stats = statsData?.data;
  const alerts = alertsData?.data ?? [];
  const tasks = tasksData?.data?.content ?? [];

  if (statsLoading || alertsLoading) return <LoadingState message="Đang tải tổng quan..." minHeight={320} />;
  if (statsError) return <ErrorState title="Không tải được tổng quan" description="Đã có lỗi khi tải dữ liệu. Vui lòng thử lại." onRetry={refetch} minHeight={320} />;

  const today = new Date();
  const dateStr = today.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
  const greeting = greetingByHour();

  const statCards: StatCardProps[] = [];
  if (!isFamily) {
    statCards.push({ title: 'Người cao tuổi', value: stats?.totalElderly ?? 0, icon: <People fontSize="small" />, color: '#557C68', note: 'Đang được theo dõi' });
    statCards.push({ title: 'Nhân viên chăm sóc', value: stats?.totalCaregivers ?? 0, icon: <PersonOutlined fontSize="small" />, color: '#5485B8', note: 'Trong hệ thống' });
    statCards.push({ title: 'Lịch chăm sóc hôm nay', value: stats?.todaySchedules ?? 0, icon: <CalendarMonth fontSize="small" />, color: '#739886', note: 'Cần theo dõi' });
    statCards.push({ title: 'Công việc đang chờ', value: stats?.pendingTasks ?? 0, icon: <Assignment fontSize="small" />, color: '#D99736', note: 'Chưa hoàn thành' });
  } else {
    statCards.push({ title: 'Thông báo chưa đọc', value: stats?.unreadNotifications ?? 0, icon: <NotificationsActive fontSize="small" />, color: '#D99736', note: 'Cần xem' });
  }
  if (isAdmin) {
    statCards.push({ title: 'Kế hoạch đang thực hiện', value: stats?.activeCarePlans ?? 0, icon: <CheckCircleOutline fontSize="small" />, color: '#378568', note: 'Kế hoạch hoạt động' });
    statCards.push({ title: 'Thông báo chưa đọc', value: stats?.unreadNotifications ?? 0, icon: <NotificationsActive fontSize="small" />, color: '#C4852A', note: 'Trong hệ thống' });
    statCards.push({ title: 'Doanh thu tháng này', value: `${vnd(stats?.monthlyRevenue ?? 0)}đ`, icon: <Payment fontSize="small" />, color: '#557C68', note: 'Tổng thu trong tháng' });
  }

  const quickActions = isFamily
    ? [
        { label: 'Xem người thân', path: '/my-family', icon: <Favorite fontSize="small" /> },
        { label: 'Thông báo', path: '/notifications', icon: <NotificationsActive fontSize="small" /> },
        { label: 'Yêu cầu hỗ trợ', path: '/family/requests', icon: <Assignment fontSize="small" /> },
      ]
    : isCareStaff
      ? [
          { label: 'Ngày làm việc của tôi', path: '/my-day', icon: <Assignment fontSize="small" /> },
          { label: 'Lịch chăm sóc', path: '/care-schedules', icon: <CalendarMonth fontSize="small" /> },
          { label: 'Chỉ số sức khỏe', path: '/vital-signs/monitor', icon: <AccessTime fontSize="small" /> },
          { label: 'Cảnh báo', path: '/alerts', icon: <WarningAmber fontSize="small" /> },
        ]
      : [
          { label: 'Người cao tuổi', path: '/elderly', icon: <People fontSize="small" /> },
          { label: 'Lịch chăm sóc', path: '/care-schedules', icon: <CalendarMonth fontSize="small" /> },
          { label: 'Báo cáo & thống kê', path: '/reports', icon: <AssessmentIcon /> },
          { label: 'Trung tâm cảnh báo', path: '/alerts', icon: <WarningAmber fontSize="small" /> },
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
              {greeting}, {user?.username ?? 'bạn'}
            </Typography>
            <Typography sx={{ color: 'rgba(255,255,255,0.82)', fontSize: 14.5, lineHeight: 1.75, maxWidth: 640 }}>
              {isFamily
                ? 'Theo dõi tình hình sức khỏe và hoạt động chăm sóc của người thân một cách rõ ràng, an tâm.'
                : isCareStaff
                  ? 'Xem nhanh công việc trong ngày, lịch chăm sóc và các cảnh báo cần ưu tiên xử lý.'
                  : 'Nắm bắt tình hình vận hành, sức khỏe và công việc chăm sóc trong ngày tại một nơi.'}
            </Typography>
          </Box>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.2}>
            {isFamily ? (
              <Button variant="contained" onClick={() => navigate('/my-family')} startIcon={<Favorite fontSize="small" />} sx={{ bgcolor: '#fff', color: '#2E4A40', '&:hover': { bgcolor: '#F4F7F5' } }}>
                Người thân của tôi
              </Button>
            ) : isCareStaff ? (
              <Button variant="contained" onClick={() => navigate('/my-day')} startIcon={<Assignment fontSize="small" />} sx={{ bgcolor: '#fff', color: '#2E4A40', '&:hover': { bgcolor: '#F4F7F5' } }}>
                Xem ngày làm việc
              </Button>
            ) : (
              <Button variant="contained" onClick={() => navigate('/reports')} startIcon={<ArrowForward fontSize="small" />} sx={{ bgcolor: '#fff', color: '#2E4A40', '&:hover': { bgcolor: '#F4F7F5' } }}>
                Xem báo cáo
              </Button>
            )}
            <Button variant="outlined" onClick={() => navigate('/notifications')} sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.35)', '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.06)' } }}>
              Thông báo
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
                    <Typography fontWeight={700} fontSize={16} color="text.primary">Cảnh báo sức khỏe</Typography>
                    <Typography color="text.secondary" fontSize={12.5}>Những dấu hiệu cần chú ý gần đây</Typography>
                  </Box>
                </Box>
                <Button size="small" endIcon={<ArrowForward fontSize="small" />} onClick={() => navigate('/alerts')} sx={{ fontWeight: 600 }}>
                  Xem trung tâm cảnh báo
                </Button>
              </Box>

              {alerts.length === 0 ? (
                <EmptyState icon={<WarningAmber />} title="Không có cảnh báo" description="Hiện chưa có cảnh báo sức khỏe nào cần xử lý." minHeight={180} />
              ) : (
                <Stack spacing={1.25}>
                  {alerts.slice(0, 6).map((a, i) => {
                    const tone = a.severity === 'HIGH'
                      ? { bg: '#FBF1F1', border: '#F0DADA', dot: '#D65C5C', label: 'Cao' }
                      : a.severity === 'MEDIUM'
                        ? { bg: '#FBF7EE', border: '#EFE6CC', dot: '#D99736', label: 'Trung bình' }
                        : { bg: '#F2F8F5', border: '#DCEAE3', dot: '#5F9A7C', label: 'Thấp' };
                    return (
                      <Box key={i} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25, p: 1.5, borderRadius: '10px', bgcolor: tone.bg, border: `1px solid ${tone.border}` }}>
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: tone.dot, mt: 0.75, flexShrink: 0 }} />
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Stack direction="row" spacing={1} alignItems="center" mb={0.25} flexWrap="wrap" useFlexGap>
                            <Typography fontSize={13.5} fontWeight={700} color="text.primary">{a.elderlyName}</Typography>
                            <Chip size="small" label={tone.label} sx={{ height: 22, fontSize: 11, bgcolor: 'rgba(255,255,255,0.7)', color: tone.dot, border: `1px solid ${alpha(tone.dot, 0.2)}` }} />
                          </Stack>
                          <Typography fontSize={13.5} lineHeight={1.65} color="#4D5E57">{a.message}</Typography>
                          <Typography fontSize={12} color="text.secondary" mt={0.5}>{new Date(a.recordedAt).toLocaleString('vi-VN')}</Typography>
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
                      <Typography fontWeight={700} fontSize={16} color="text.primary">Công việc gần đây</Typography>
                      <Typography color="text.secondary" fontSize={12.5}>Theo dõi tiến độ các công việc chăm sóc</Typography>
                    </Box>
                    <Button size="small" endIcon={<ArrowForward fontSize="small" />} onClick={() => navigate('/care-tasks')}>Xem tất cả</Button>
                  </Box>
                  {tasks.length === 0 ? (
                    <Typography fontSize={13.5} color="text.secondary" sx={{ py: 2 }}>Chưa có công việc nào để hiển thị.</Typography>
                  ) : (
                    <Stack spacing={1.1}>
                      {tasks.slice(0, 5).map((t: any) => (
                        <Box key={t.id} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, p: 1.25, borderRadius: '10px', bgcolor: '#FAFBFA', border: '1px solid #EDF1EE' }}>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography fontSize={13.5} fontWeight={600} color="text.primary" noWrap>{t.title || t.taskName || `Công việc #${t.id}`}</Typography>
                            <Typography fontSize={12} color="text.secondary" noWrap>
                              {t.elderlyName || t.elderly?.fullName || 'Người cao tuổi'}{t.scheduledTime ? ` • ${t.scheduledTime}` : ''}
                            </Typography>
                          </Box>
                          {t.status && <StatusChip status={t.status} />}
                        </Box>
                      ))}
                    </Stack>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardContent sx={{ p: { xs: 2.25, md: 3 } }}>
                  <Typography fontWeight={700} fontSize={16} color="text.primary" mb={0.5}>Truy cập nhanh</Typography>
                  <Typography color="text.secondary" fontSize={12.5} mb={2}>Các chức năng thường dùng</Typography>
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
                <Typography fontWeight={700} fontSize={16} color="text.primary" mb={0.5}>Bạn có thể làm gì?</Typography>
                <Typography color="text.secondary" fontSize={13} mb={2}>Truy cập nhanh các thông tin quan trọng cho người thân.</Typography>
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

function AssessmentIcon() {
  return <CheckCircleOutline fontSize="small" />;
}
