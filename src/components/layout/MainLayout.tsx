import { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Box, Drawer, Typography, List, ListItemButton,
  IconButton, Badge, Avatar, Menu, MenuItem, Divider, Collapse,
  useTheme, useMediaQuery, Tooltip, Breadcrumbs, Link,
} from '@mui/material';
import {
  Dashboard, People, PersonOutlined, MedicalServices, CalendarMonth,
  Assignment, WarningAmber, Inventory, Payment, Notifications,
  ExpandLess, ExpandMore, Menu as MenuIcon, Logout, Assessment,
  AdminPanelSettings, MonitorHeart, LocalPharmacy, Description,
  Favorite, GroupOutlined, Person, FamilyRestroom, RateReview,
  Security, ReceiptLong, AccountBalance, Science, Insights, Tune,
  AssignmentTurnedIn, Gavel,
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../../hooks/redux';
import { logout } from '../../store/slices/authSlice';
import { logout as logoutV1 } from '../../api/auth';
import { useGetUnreadCountQuery, useGetNotificationsQuery, useMarkNotificationReadMutation } from '../../store/api/apiSlice';
import GlobalSearch from './GlobalSearch';
import AlertBell from '../alerts/AlertBell';

const DRAWER_WIDTH = 272;

const navGroups = [
  { group: 'Tổng quan', items: [
      { label: 'Dashboard', icon: Dashboard, path: '/' },
      { label: 'Trung tâm cảnh báo', icon: WarningAmber, path: '/alerts' },
    ] },
  { group: 'Cá nhân', items: [
      { label: 'Người thân của tôi', icon: FamilyRestroom, path: '/my-family' },
      { label: 'Ngày làm việc của tôi', icon: Assignment, path: '/my-day' },
    ] },
  { group: 'Quản lý', items: [
      { label: 'Người cao tuổi', icon: People, children: [
        { label: 'Danh sách', path: '/elderly', icon: GroupOutlined },
        { label: 'Hồ sơ bệnh', path: '/elderly/diseases', icon: Description },
      ] },
      { label: 'Nhân viên', icon: PersonOutlined, path: '/caregivers' },
      { label: 'Documents', icon: Description, path: '/documents' },
    ] },
  { group: 'Chăm sóc', items: [
      { label: 'Kế hoạch', icon: Assignment, children: [
        { label: 'Care Plans', path: '/care-plans', icon: Assignment },
        { label: 'Đề xuất kế hoạch', path: '/care-plans/proposals', icon: AssignmentTurnedIn },
        { label: 'Lịch chăm sóc', path: '/care-schedules', icon: CalendarMonth },
        { label: 'Lịch trực quan', path: '/calendar', icon: CalendarMonth },
        { label: 'Công việc trong ca', path: '/care-tasks', icon: Assignment },
      ] },
      { label: 'Y tế', icon: MedicalServices, children: [
        { label: 'Chỉ số sức khỏe', path: '/vital-signs', icon: MonitorHeart },
        { label: 'Nhập sinh hiệu (v1)', path: '/vital-signs/monitor', icon: MonitorHeart },
        { label: 'Ngưỡng sinh hiệu', path: '/vital-signs/thresholds', icon: Tune },
        { label: 'Thuốc', path: '/medications', icon: LocalPharmacy },
        { label: 'Đơn thuốc', path: '/prescriptions', icon: Description },
        { label: 'Lịch uống thuốc', path: '/medication-schedules', icon: CalendarMonth },
        { label: 'Tuân thủ thuốc', path: '/medications/adherence', icon: LocalPharmacy },
        { label: 'Báo cáo tuân thủ', path: '/medications/adherence/report', icon: Assessment },
        { label: 'Tương tác thuốc', path: '/drug-interactions', icon: Science },
      ] },
      { label: 'Đánh giá', icon: Assessment, children: [
        { label: 'Chức năng', path: '/functional-assessments', icon: Assessment },
        { label: 'Tâm thần', path: '/mental-health-assessments', icon: Assessment },
      ] },
      { label: 'Sự cố', icon: WarningAmber, path: '/incidents' },
    ] },
  { group: 'Tài chính', items: [
      { label: 'Gói dịch vụ', icon: Inventory, path: '/service-packages' },
      { label: 'Yêu cầu đặt dịch vụ', icon: Inventory, path: '/service-bookings' },
      { label: 'Thanh toán', icon: Payment, path: '/payments' },
      { label: 'Thanh toán (v1)', icon: Payment, path: '/billing/payments' },
      { label: 'Hóa đơn', icon: ReceiptLong, path: '/billing/invoices' },
      { label: 'Công nợ', icon: AccountBalance, path: '/billing/debt' },
    ] },
  { group: 'Gia đình', items: [
      { label: 'Yêu cầu gia đình', icon: FamilyRestroom, path: '/family/requests' },
      { label: 'Văn bản đồng ý', icon: Gavel, path: '/consents' },
    ] },
  { group: 'Hệ thống', items: [
      { label: 'Thông báo', icon: Notifications, path: '/notifications' },
      { label: 'Đánh giá dịch vụ', icon: RateReview, path: '/feedbacks' },
      { label: 'Bảo mật', icon: Security, path: '/settings/security' },
      { label: 'Quản trị', icon: AdminPanelSettings, children: [
        { label: 'Người dùng', path: '/users', icon: PersonOutlined },
        { label: 'Phân quyền', path: '/roles', icon: AdminPanelSettings },
        { label: 'Audit Logs', path: '/audit-logs', icon: Description },
      ] },
    ] },
  { group: 'Báo cáo', items: [
      { label: 'Phân tích & thống kê', icon: Assessment, path: '/reports' },
      { label: 'Báo cáo nâng cao', icon: Insights, path: '/reports/advanced' },
      { label: 'Lịch sử báo cáo', icon: Description, path: '/reports/history' },
      { label: 'Lịch gửi báo cáo', icon: CalendarMonth, path: '/reports/schedules' },
    ] },
];

// Menu tối giản cho tài khoản GIA ĐÌNH (không phải ADMIN/CAREGIVER)
const familyNavGroups = [
  { group: 'Cá nhân', items: [
      { label: 'Người thân của tôi', icon: FamilyRestroom, path: '/my-family' },
      { label: 'Cổng gia đình (v1)', icon: FamilyRestroom, path: '/family' },
      { label: 'Trung tâm cảnh báo', icon: WarningAmber, path: '/alerts' },
    ] },
  { group: 'Chăm sóc', items: [
      { label: 'Tuân thủ thuốc', icon: LocalPharmacy, path: '/medications/adherence' },
      { label: 'Báo cáo tuân thủ', icon: Assessment, path: '/medications/adherence/report' },
    ] },
  { group: 'Tài chính', items: [
      { label: 'Thanh toán', icon: Payment, path: '/billing/payments' },
      { label: 'Hóa đơn', icon: ReceiptLong, path: '/billing/invoices' },
      { label: 'Công nợ', icon: AccountBalance, path: '/billing/debt' },
    ] },
  { group: 'Gia đình', items: [
      { label: 'Yêu cầu gia đình', icon: FamilyRestroom, path: '/family/requests' },
      { label: 'Văn bản đồng ý', icon: Gavel, path: '/consents' },
    ] },
  { group: 'Hệ thống', items: [
      { label: 'Thông báo', icon: Notifications, path: '/notifications' },
      { label: 'Bảo mật', icon: Security, path: '/settings/security' },
    ] },
];

const routeTitleMap: Record<string, string> = {
  '/': 'Dashboard',
  '/elderly': 'Người cao tuổi',
  '/elderly/diseases': 'Hồ sơ bệnh',
  '/caregivers': 'Nhân viên chăm sóc',
  '/documents': 'Tài liệu',
  '/care-plans': 'Kế hoạch chăm sóc',
  '/care-plans/proposals': 'Đề xuất kế hoạch chăm sóc',
  '/care-schedules': 'Lịch chăm sóc',
  '/calendar': 'Lịch chăm sóc trực quan',
  '/care-tasks': 'Công việc trong ca',
  '/vital-signs': 'Chỉ số sức khỏe',
  '/vital-signs/monitor': 'Nhập sinh hiệu (v1)',
  '/vital-signs/thresholds': 'Ngưỡng sinh hiệu',
  '/medications': 'Thuốc',
  '/medications/adherence': 'Tuân thủ thuốc',
  '/medications/adherence/report': 'Báo cáo tuân thủ thuốc',
  '/drug-interactions': 'Tương tác thuốc',
  '/prescriptions': 'Đơn thuốc',
  '/medication-schedules': 'Lịch uống thuốc',
  '/alerts': 'Trung tâm cảnh báo',
  '/billing/payments': 'Thanh toán (v1)',
  '/billing/invoices': 'Hóa đơn',
  '/billing/debt': 'Công nợ',
  '/family': 'Cổng gia đình',
  '/family/requests': 'Yêu cầu gia đình',
  '/consents': 'Văn bản đồng ý điện tử',
  '/settings/security': 'Bảo mật tài khoản',
  '/reports/advanced': 'Báo cáo nâng cao',
  '/reports/history': 'Lịch sử báo cáo',
  '/reports/schedules': 'Lịch gửi báo cáo',
  '/functional-assessments': 'Đánh giá chức năng',
  '/mental-health-assessments': 'Đánh giá tâm thần',
  '/incidents': 'Sự cố',
  '/service-packages': 'Gói dịch vụ',
  '/service-bookings': 'Yêu cầu đặt dịch vụ',
  '/payments': 'Thanh toán',
  '/notifications': 'Thông báo',
  '/feedbacks': 'Đánh giá dịch vụ',
  '/users': 'Người dùng',
  '/roles': 'Phân quyền',
  '/audit-logs': 'Nhật ký hệ thống',
  '/reports': 'Báo cáo',
  '/my-day': 'Ngày làm việc của tôi',
  '/my-family': 'Người thân của tôi',
  '/profile': 'Thông tin cá nhân',
};

const routeTitle = (path: string): string => {
  if (path.startsWith('/elderly/')) return 'Chi tiết người cao tuổi';
  return routeTitleMap[path] ?? 'ElderCare';
};

export default function MainLayout() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenus, setOpenMenus] = useState<string[]>(['Quản lý', 'Chăm sóc']);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [notifAnchor, setNotifAnchor] = useState<null | HTMLElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const refreshToken = useAppSelector((s) => s.auth.refreshToken);
  const { data: unreadData } = useGetUnreadCountQuery(user?.id ?? 0, { skip: !user?.id });
  const unreadCount = unreadData?.data ?? 0;
  const { data: notificationsData } = useGetNotificationsQuery(user?.id ?? 0, { skip: !user?.id });
  const [markNotificationRead] = useMarkNotificationReadMutation();
  const recentNotifications = (notificationsData?.data ?? [])
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 6);
  const roleNames = user?.roles?.map((r) => r.name) ?? [];
  const isFamily = roleNames.length > 0 && !roleNames.includes('ADMIN') && !roleNames.includes('CAREGIVER');
  const visibleGroups = isFamily ? familyNavGroups : navGroups;

  useEffect(() => {
    document.title = `${routeTitle(location.pathname)} | ElderCare`;
  }, [location.pathname]);

  const toggleMenu = (label: string) =>
    setOpenMenus((p) => p.includes(label) ? p.filter((x) => x !== label) : [...p, label]);
  const handleNav = (path: string) => { navigate(path); if (isMobile) setMobileOpen(false); };
  const isActive = (path: string) => location.pathname === path;
  const isGroupActive = (children: { path: string }[]) => children.some((c) => isActive(c.path));

  const handleLogout = async () => {
    setAnchorEl(null);
    try {
      await logoutV1(refreshToken);
    } catch {
      // Dù API logout lỗi vẫn phải xóa phiên cục bộ.
    } finally {
      dispatch(logout());
      navigate('/login');
    }
  };

const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: '#0B1220', position: 'relative', overflow: 'hidden' }}>
      <Box sx={{ position: 'absolute', top: '-80px', left: '-60px', width: 280, height: 280, borderRadius: '50%', background: 'radial-gradient(circle, rgba(13,148,136,0.16) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <Box sx={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', height: '100%' }}>
        <Box sx={{ px: 3, py: 2.4, display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{ width: 38, height: 38, borderRadius: '12px', background: 'linear-gradient(135deg,#557C68,#7FA38A)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(13,148,136,0.45)', flexShrink: 0 }}>
            <Favorite sx={{ color: '#fff', fontSize: 19 }} />
          </Box>
          <Box>
            <Typography sx={{ color: '#F1F5F9', fontWeight: 800, fontSize: 15.5, lineHeight: 1.1 }}>ElderCare</Typography>
            <Typography sx={{ color: '#A8C5B5', fontSize: 10, letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 600 }}>Admin Panel</Typography>
          </Box>
        </Box>
        <Box sx={{ mx: 3, height: '1px', bgcolor: 'rgba(255,255,255,0.07)', mb: 1 }} />

        <Box sx={{ flex: 1, overflowY: 'auto', px: 1.5, pb:  2, '&::-webkit-scrollbar': { width: 4 }, '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(255,255,255,0.1)', borderRadius: 2 } }}>
          {visibleGroups.map((group) => (
            <Box key={group.group}>
              <Typography sx={{ color: '#3E5B6E', fontSize: 9.5, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', px: 1.5, pt:  2.5, pb:  0.9 }}>
                {group.group}
              </Typography>
              {group.items.map((item: any) => {
                const IconComp = item.icon;
                if (item.children) {
                  const open = openMenus.includes(item.label);
                  const active = isGroupActive(item.children);
                  return (
                    <Box key={item.label}>
                      <ListItemButton onClick={() => toggleMenu(item.label)} sx={{ borderRadius: '12px', mb: 0.3, py: 0.85, px: 1.5, gap:  1.5, color: active ? '#E5E7EB' : '#64748B', bgcolor: active ? 'rgba(13,148,136,0.16)' : 'transparent', position: 'relative', overflow: 'hidden', '&:hover': { bgcolor: 'rgba(255,255,255,0.06)', color: '#CBD5E1' }, transition: 'all 0.18s', ...(active && { '&::before': { content: '""', position: 'absolute', left: 0, top: '24%', bottom: '24%', width: 3, borderRadius: '4px', background: 'linear-gradient(180deg, #7FA38A, #7FA38A)' } }) }}>
                        <Box sx={{ width: 30, height:  30, borderRadius: '9px', bgcolor: active ? 'rgba(13,148,136,0.3)' : 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <IconComp sx={{ fontSize: 16, color: active ? '#A8C5B5' : 'inherit' }} />
                        </Box>
                        <Typography sx={{ flex: 1, fontSize: 13, fontWeight: active ? 600 : 400 }}>{item.label}</Typography>
                        {open ? <ExpandLess sx={{ fontSize: 15, color: '#475569' }} /> : <ExpandMore sx={{ fontSize: 15, color: '#475569' }} />}
                      </ListItemButton>
                      <Collapse in={open} unmountOnExit>
                        <List disablePadding sx={{ pl: 1.5, mb:  0.6 }}>
                          {item.children.map((child: any) => {
                            const active = isActive(child.path);
                            return (
                              <ListItemButton key={child.path} onClick={() => handleNav(child.path)} sx={{ borderRadius: '10px', py: 0.6, px: 1.5, mb:  0.2, gap:  1, color: active ? '#E5E7EB' : '#64748B', bgcolor: active ? 'rgba(13,148,136,0.22)' : 'transparent', position: 'relative', overflow: 'hidden', '&:hover': { bgcolor: 'rgba(255,255,255,0.06)', color: '#CBD5E1' }, transition: 'all 0.18s', ...(active && { '&::before': { content: '""', position: 'absolute', left: 0, top: '26%', bottom: '26%', width: 2.5, borderRadius: '4px', background: '#7FA38A' } }) }}>
                                <Box sx={{ width: 5, height:  5, borderRadius: '50%', bgcolor: active ? '#A8C5B5' : '#1E293B', ml: 0.5, flexShrink: 0 }} />
                                <Typography sx={{ fontSize: 12.5, fontWeight: active ? 600 : 400 }}>{child.label}</Typography>
                              </ListItemButton>
                            );
                          })}
                        </List>
                      </Collapse>
                    </Box>
                  );
                }
const active = isActive(item.path);
                return (
                  <ListItemButton key={item.path} onClick={() => handleNav(item.path)} sx={{ borderRadius: '12px', mb: 0.3, py: 0.85, px:  1.5, gap:  1.5, color: active ? '#fff' : '#64748B', background: active ? 'linear-gradient(135deg,rgba(13,148,136,0.55),rgba(16,185,129,0.3))' : 'transparent', '&:hover': { bgcolor: 'rgba(255,255,255,0.06)', color: '#CBD5E1' }, transition: 'all 0.18s' }}>
                    <Box sx={{ width: 30, height: 30, borderRadius: '9px', bgcolor: active ? 'rgba(16,185,129,0.35)' : 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <IconComp sx={{ fontSize: 16, color: active ? '#A8C5B5' : 'inherit' }} />
                    </Box>
                    <Typography sx={{ flex: 1, fontSize: 13, fontWeight: active ? 600 : 400 }}>{item.label}</Typography>
                    {active && <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#A8C5B5', boxShadow: '0 0 10px rgba(94,234,212,0.8)' }} />}
                  </ListItemButton>
                );
              })}
            </Box>
          ))}
        </Box>

        <Box sx={{ mx: 3, height: '1px', bgcolor: 'rgba(255,255,255,0.07)' }} />
        <Box sx={{ p: 2 }}>
          <Box onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.5, borderRadius: '12px', bgcolor: 'rgba(255,255,255,0.04)', cursor: 'pointer', border: '1px solid rgba(255,255,255,0.07)', '&:hover': { bgcolor: 'rgba(255,255,255,0.07)' }, transition: 'all 0.18s' }}>
            <Avatar sx={{ width: 34, height: 34, background: 'linear-gradient(135deg,#557C68,#7FA38A)', fontSize: 13, fontWeight: 700 }}>
              {user?.username?.[0]?.toUpperCase()}
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography sx={{ color: '#E5E7EB', fontSize: 12.5, fontWeight: 600 }} noWrap>{user?.username}</Typography>
              <Typography sx={{ color: '#475569', fontSize: 11 }} noWrap>{user?.email || 'Admin'}</Typography>
            </Box>
            <IconButton size="small" onClick={(e) => { e.stopPropagation(); handleLogout(); }} title="Đăng xuất" sx={{ width: 28, height: 28, color: '#334155', '&:hover': { color: '#F87171', bgcolor: 'rgba(239,68,68,0.15)' } }}>
              <Logout sx={{ fontSize: 14 }} />
            </IconButton>
          </Box>
        </Box>
      </Box>
    </Box>
  );

return (
    <Box sx={{ display: 'flex', bgcolor: '#F1F5F9', minHeight: '100vh' }}>
      <Box component="a" href="#main-content" sx={{ position: 'absolute', left: '-9999px', top: 0, zIndex: 9999, bgcolor: '#557C68', color: '#fff', px: 2, py: 1, borderRadius: '0 0 8px 0', '&:focus': { left: 0 } }}>
        Bỏ qua điều hướng
      </Box>
      {isMobile ? (
        <Drawer variant="temporary" open={mobileOpen} onClose={() => setMobileOpen(false)} ModalProps={{ keepMounted: true }} sx={{ '& .MuiDrawer-paper': { width: DRAWER_WIDTH, border: 'none', backgroundImage: 'none' } }}>
          {drawerContent}
        </Drawer>
      ) : (
        <Drawer variant="permanent" sx={{ width: DRAWER_WIDTH, flexShrink: 0, '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box', border: 'none', backgroundImage: 'none' } }}>
          {drawerContent}
        </Drawer>
      )}

      <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh', overflow: 'hidden' }}>
        <Box sx={{ position: 'sticky', top: 0, zIndex: 100, bgcolor: 'rgba(255,255,255,0.88)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', borderBottom: '1px solid #E5E7EB', display: 'flex', alignItems: 'center', gap: 1.5, px: { xs: 2, sm:  3 }, height:  64, flexShrink: 0 }}>
          {isMobile && <IconButton size="small" aria-label="Mở menu điều hướng" onClick={() => setMobileOpen(true)}><MenuIcon /></IconButton>}
          <GlobalSearch />
          <Box sx={{ flex: { xs: 1, sm:  0 } }} />
          <AlertBell />
          <Tooltip title="Thông báo">
            <IconButton size="small" aria-label="Mở trung tâm thông báo" onClick={(e) => setNotifAnchor(e.currentTarget)} sx={{ width: 38, height: 38, bgcolor: '#F1F5F9', border: '1px solid #E5E7EB', borderRadius: '11px', '&:hover': { bgcolor: '#EDF5F3', borderColor: '#557C68' } }}>
              <Badge badgeContent={unreadCount || 0} color="error" max={99}>
                <Notifications sx={{ fontSize: 18, color: '#64748B' }} />
              </Badge>
            </IconButton>
          </Tooltip>
          <Box sx={{ width: '1px', height: 26, bgcolor: '#E5E7EB', flexShrink: 0 }} />
          <Box onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer', p: 0.5, borderRadius: '11px', '&:hover': { bgcolor: '#F1F5F9' } }}>
            <Avatar sx={{ width: 34, height: 34, background: 'linear-gradient(135deg,#557C68,#7FA38A)', fontSize: 12, fontWeight: 700 }}>
              {user?.username?.[0]?.toUpperCase()}
            </Avatar>
            <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
              <Typography sx={{ fontSize: 13, fontWeight: 600, lineHeight: 1.2, color: '#243B53' }}>{user?.username}</Typography>
              <Typography sx={{ fontSize: 11, color: '#94A3B8' }}>{user?.roles?.[0]?.name ?? 'Admin'}</Typography>
            </Box>
          </Box>
        </Box>

        <Box component="main" id="main-content" tabIndex={-1} sx={{ flexGrow: 1, p: { xs: 2, sm:  3 }, overflow: 'auto', outline: 'none' }}>
          <Box key={location.pathname} className="fade-in" sx={{ animationDuration: '0.35s' }}>
            <Breadcrumbs sx={{ mb: 2, fontSize: 13 }} separator="›">
              <Link underline="hover" color="inherit" sx={{ cursor: 'pointer', fontWeight: 500 }} onClick={() => navigate('/')}>Trang chủ</Link>
              {location.pathname !== '/' && (
                <Typography color="text.primary" fontWeight={600} fontSize={13}>
                  {routeTitle(location.pathname)}
                </Typography>
              )}
            </Breadcrumbs>
            <Outlet />
          </Box>
        </Box>
      </Box>

      <Menu anchorEl={notifAnchor} open={Boolean(notifAnchor)} onClose={() => setNotifAnchor(null)} transformOrigin={{ horizontal: 'right', vertical: 'top' }} anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }} PaperProps={{ sx: { mt: 1, minWidth: 320, maxWidth: 380 } }}>
        <Box sx={{ px: 2.5, py: 2, borderBottom: '1px solid #E5E7EB', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography fontWeight={700} fontSize={14}>Thông báo</Typography>
          {unreadCount > 0 && <Badge badgeContent={unreadCount} color="error" max={99} />}
        </Box>
        {recentNotifications.length === 0 ? (
          <Box sx={{ px: 2.5, py: 3, textAlign: 'center' }}>
            <Typography fontSize={13} color="text.secondary">Không có thông báo mới</Typography>
          </Box>
        ) : (
          recentNotifications.map((n) => (
            <MenuItem key={n.id} onClick={() => { if (!n.isRead) markNotificationRead(n.id); setNotifAnchor(null); navigate('/notifications'); }} sx={{ alignItems: 'flex-start', py: 1.2, px: 2, gap: 1.2, borderBottom: '1px solid #F1F5F9' }}>
              <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: n.isRead ? '#CBD5E1' : '#557C68', mt: 0.7, flexShrink: 0 }} />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography fontSize={13} fontWeight={n.isRead ? 500 : 700} noWrap>{n.title}</Typography>
                <Typography fontSize={12} color="text.secondary" noWrap>{n.message}</Typography>
              </Box>
            </MenuItem>
          ))
        )}
        <MenuItem onClick={() => { setNotifAnchor(null); navigate('/notifications'); }} sx={{ justifyContent: 'center', py: 1.2 }}>
          <Typography fontSize={13} color="primary.main" fontWeight={600}>Xem tất cả</Typography>
        </MenuItem>
      </Menu>
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)} transformOrigin={{ horizontal: 'right', vertical: 'top' }} anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }} PaperProps={{ sx: { mt:  1, minWidth:  200 } }}>
        <Box sx={{ px: 2.5, py:  2, borderBottom: '1px solid #E5E7EB' }}>
          <Typography fontWeight={700} fontSize={14}>{user?.username}</Typography>
          <Typography fontSize={12} color="text.secondary">{user?.email}</Typography>
        </Box>
        <MenuItem onClick={() => { navigate('/profile'); setAnchorEl(null); }} sx={{ gap: 1.5, py: 1.3, mx: 1, my: 0.5 }}>
          <Person fontSize="small" sx={{ color: '#64748B' }} />
          <Typography fontSize={13}>Thông tin cá nhân</Typography>
        </MenuItem>
        <MenuItem onClick={() => { navigate('/notifications'); setAnchorEl(null); }} sx={{ gap: 1.5, py: 1.3, mx: 1, my: 0.5 }}>
          <Notifications fontSize="small" sx={{ color: '#64748B' }} />
          <Typography fontSize={13}>Thông báo</Typography>
          {unreadCount > 0 && <Badge badgeContent={unreadCount} color="error" sx={{ ml: 'auto' }} />}
        </MenuItem>
        <Divider sx={{ mx: 1 }} />
        <MenuItem onClick={handleLogout} sx={{ gap: 1.5, py: 1.3, mx: 1, my: 0.5, color: '#EF4444' }}>
          <Logout fontSize="small" />
          <Typography fontSize={13}>Đăng xuất</Typography>
        </MenuItem>
      </Menu>
    </Box>
  );
}