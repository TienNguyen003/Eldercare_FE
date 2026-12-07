import { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Box, Drawer, Typography, List, ListItemButton,
  IconButton, Badge, Avatar, Menu, MenuItem, Divider, Collapse,
  useTheme, useMediaQuery, Tooltip, Breadcrumbs, Link,
} from '@mui/material';
import {
  Dashboard, People, PersonOutlined, CalendarMonth,
  Assignment, WarningAmber, Inventory, Payment, Notifications,
  ExpandLess, ExpandMore, Menu as MenuIcon, Logout, Assessment,
  AdminPanelSettings, MonitorHeart, LocalPharmacy, Description,
  Favorite, GroupOutlined, Person, FamilyRestroom, RateReview,
  Security, ReceiptLong, AccountBalance, Science, Tune,
  AssignmentTurnedIn, Gavel, Medication, EventNote, HealthAndSafety,
  History, FactCheck, BadgeOutlined, Policy, NotificationsActive,
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../../hooks/redux';
import { logout } from '../../store/slices/authSlice';
import { logout as logoutV1 } from '../../api/auth';
import { useGetUnreadCountQuery, useGetNotificationsQuery, useMarkNotificationReadMutation } from '../../store/api/apiSlice';
import GlobalSearch from './GlobalSearch';
import AlertBell from '../alerts/AlertBell';

const DRAWER_WIDTH = 272;
const SIDEBAR_BG = '#1F332C';
const SIDEBAR_BG_2 = '#1A2D27';
const BRAND = '#557C68';
const BRAND_ACTIVE = '#8BB39D';

type NavChild = { label: string; path: string; icon?: any };
type NavItem = { label: string; icon: any; path?: string; children?: NavChild[] };
type NavGroup = { group: string; items: NavItem[] };

const navGroups: NavGroup[] = [
  { group: 'Tổng quan', items: [
    { label: 'Tổng quan', icon: Dashboard, path: '/' },
    { label: 'Trung tâm cảnh báo', icon: WarningAmber, path: '/alerts' },
  ]},
  { group: 'Chăm sóc', items: [
    { label: 'Người cao tuổi', icon: People, children: [
      { label: 'Danh sách người cao tuổi', path: '/elderly', icon: GroupOutlined },
      { label: 'Hồ sơ bệnh lý', path: '/elderly/diseases', icon: Description },
    ]},
    { label: 'Kế hoạch chăm sóc', icon: Assignment, children: [
      { label: 'Danh sách kế hoạch', path: '/care-plans', icon: Assignment },
      { label: 'Đề xuất kế hoạch', path: '/care-plans/proposals', icon: AssignmentTurnedIn },
    ]},
    { label: 'Lịch chăm sóc', icon: CalendarMonth, path: '/care-schedules' },
    { label: 'Công việc trong ca', icon: FactCheck, path: '/care-tasks' },
  ]},
  { group: 'Sức khỏe', items: [
    { label: 'Chỉ số sức khỏe', icon: MonitorHeart, children: [
      { label: 'Tổng quan chỉ số', path: '/vital-signs', icon: MonitorHeart },
      { label: 'Theo dõi & nhập liệu', path: '/vital-signs/monitor', icon: HealthAndSafety },
      { label: 'Ngưỡng cảnh báo', path: '/vital-signs/thresholds', icon: Tune },
    ]},
    { label: 'Quản lý thuốc', icon: Medication, children: [
      { label: 'Danh mục thuốc', path: '/medications', icon: LocalPharmacy },
      { label: 'Đơn thuốc', path: '/prescriptions', icon: Description },
      { label: 'Tương tác thuốc', path: '/drug-interactions', icon: Science },
    ]},
    { label: 'Lịch uống thuốc', icon: EventNote, path: '/medication-schedules' },
    { label: 'Tuân thủ điều trị', icon: AssignmentTurnedIn, children: [
      { label: 'Theo dõi tuân thủ', path: '/medications/adherence', icon: AssignmentTurnedIn },
      { label: 'Báo cáo tuân thủ', path: '/medications/adherence/report', icon: Assessment },
    ]},
    { label: 'Đánh giá sức khỏe', icon: HealthAndSafety, path: '/assessments' },
    { label: 'Sự cố', icon: WarningAmber, path: '/incidents' },
  ]},
  { group: 'Nhân sự', items: [
    { label: 'Nhân viên', icon: PersonOutlined, path: '/caregivers' },
    { label: 'Lịch trực nhân viên', icon: CalendarMonth, path: '/calendar' },
  ]},
  { group: 'Gia đình', items: [
    { label: 'Cổng gia đình', icon: FamilyRestroom, path: '/family' },
    { label: 'Yêu cầu gia đình', icon: RateReview, path: '/family/requests' },
    { label: 'Văn bản đồng ý', icon: Gavel, path: '/consents' },
  ]},
  { group: 'Tài chính', items: [
    { label: 'Gói dịch vụ', icon: Inventory, path: '/service-packages' },
    { label: 'Đặt dịch vụ', icon: ReceiptLong, path: '/service-bookings' },
    { label: 'Thanh toán & hóa đơn', icon: Payment, children: [
      { label: 'Thanh toán', path: '/billing/payments', icon: Payment },
      { label: 'Hóa đơn', path: '/billing/invoices', icon: ReceiptLong },
      { label: 'Lịch sử thanh toán', path: '/payments', icon: History },
    ]},
    { label: 'Công nợ', icon: AccountBalance, path: '/billing/debt' },
  ]},
  { group: 'Báo cáo', items: [
    { label: 'Phân tích & thống kê', icon: Assessment, path: '/reports' },
    { label: 'Báo cáo chăm sóc', icon: Description, children: [
      { label: 'Báo cáo nâng cao', path: '/reports/advanced', icon: Assessment },
      { label: 'Lịch gửi báo cáo', path: '/reports/schedules', icon: CalendarMonth },
    ]},
    { label: 'Lịch sử báo cáo', icon: History, path: '/reports/history' },
  ]},
  { group: 'Hệ thống', items: [
    { label: 'Tài liệu', icon: Description, path: '/documents' },
    { label: 'Thông báo', icon: Notifications, path: '/notifications' },
    { label: 'Đánh giá dịch vụ', icon: RateReview, path: '/feedbacks' },
    { label: 'Quản lý người dùng', icon: BadgeOutlined, path: '/users' },
    { label: 'Phân quyền', icon: AdminPanelSettings, path: '/roles' },
    { label: 'Nhật ký hoạt động', icon: Policy, path: '/audit-logs' },
    { label: 'Bảo mật', icon: Security, path: '/settings/security' },
  ]},
];

const familyNavGroups: NavGroup[] = [
  { group: 'Tổng quan', items: [
    { label: 'Người thân của tôi', icon: FamilyRestroom, path: '/my-family' },
    { label: 'Trung tâm cảnh báo', icon: WarningAmber, path: '/alerts' },
    { label: 'Thông báo', icon: Notifications, path: '/notifications' },
    { label: 'Đánh giá dịch vụ', icon: RateReview, path: '/feedbacks' },
  ]},
  { group: 'Chăm sóc', items: [
    { label: 'Tình trạng sức khỏe', icon: MonitorHeart, path: '/vital-signs/monitor' },
    { label: 'Tuân thủ điều trị', icon: AssignmentTurnedIn, children: [
      { label: 'Theo dõi tuân thủ', path: '/medications/adherence', icon: AssignmentTurnedIn },
      { label: 'Báo cáo tuân thủ', path: '/medications/adherence/report', icon: Assessment },
    ]},
  ]},
  { group: 'Gia đình & tài chính', items: [
    { label: 'Yêu cầu hỗ trợ', icon: RateReview, path: '/family/requests' },
    { label: 'Văn bản đồng ý', icon: Gavel, path: '/consents' },
    { label: 'Thanh toán', icon: Payment, path: '/billing/payments' },
    { label: 'Hóa đơn', icon: ReceiptLong, path: '/billing/invoices' },
    { label: 'Công nợ', icon: AccountBalance, path: '/billing/debt' },
  ]},
  { group: 'Tài khoản', items: [
    { label: 'Bảo mật', icon: Security, path: '/settings/security' },
    { label: 'Thông tin cá nhân', icon: Person, path: '/profile' },
  ]},
];

const caregiverExtraGroup: NavGroup = {
  group: 'Công việc của tôi',
  items: [
    { label: 'Ngày làm việc của tôi', icon: Assignment, path: '/my-day' },
  ],
};

const routeTitleMap: Record<string, string> = {
  '/': 'Tổng quan',
  '/elderly': 'Người cao tuổi',
  '/elderly/diseases': 'Hồ sơ bệnh lý',
  '/caregivers': 'Nhân viên',
  '/documents': 'Tài liệu',
  '/care-plans': 'Kế hoạch chăm sóc',
  '/care-plans/proposals': 'Đề xuất kế hoạch chăm sóc',
  '/care-schedules': 'Lịch chăm sóc',
  '/calendar': 'Lịch trực nhân viên',
  '/care-tasks': 'Công việc trong ca',
  '/vital-signs': 'Chỉ số sức khỏe',
  '/vital-signs/monitor': 'Theo dõi & nhập liệu sinh hiệu',
  '/vital-signs/thresholds': 'Ngưỡng cảnh báo sinh hiệu',
  '/medications': 'Quản lý thuốc',
  '/medications/adherence': 'Tuân thủ điều trị',
  '/medications/adherence/report': 'Báo cáo tuân thủ điều trị',
  '/drug-interactions': 'Tương tác thuốc',
  '/prescriptions': 'Đơn thuốc',
  '/medication-schedules': 'Lịch uống thuốc',
  '/alerts': 'Trung tâm cảnh báo',
  '/billing/payments': 'Thanh toán',
  '/billing/invoices': 'Hóa đơn',
  '/billing/debt': 'Công nợ',
  '/family': 'Cổng gia đình',
  '/family/requests': 'Yêu cầu gia đình',
  '/consents': 'Văn bản đồng ý',
  '/settings/security': 'Bảo mật tài khoản',
  '/reports/advanced': 'Báo cáo nâng cao',
  '/reports/history': 'Lịch sử báo cáo',
  '/reports/schedules': 'Lịch gửi báo cáo',
  '/assessments': 'Đánh giá sức khỏe',
  '/incidents': 'Sự cố',
  '/service-packages': 'Gói dịch vụ',
  '/service-bookings': 'Đặt dịch vụ',
  '/payments': 'Lịch sử thanh toán',
  '/notifications': 'Thông báo',
  '/feedbacks': 'Đánh giá dịch vụ',
  '/users': 'Quản lý người dùng',
  '/roles': 'Phân quyền',
  '/audit-logs': 'Nhật ký hoạt động',
  '/reports': 'Phân tích & thống kê',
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
  const [openMenus, setOpenMenus] = useState<string[]>(['Người cao tuổi', 'Kế hoạch chăm sóc']);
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
  const isAdmin = roleNames.some((r) => ['ADMIN', 'SUPER_ADMIN'].includes(r));
  const isCareStaff = roleNames.some((r) => ['CAREGIVER', 'DOCTOR', 'NURSE', 'STAFF'].includes(r));
  const isFamily = !isAdmin && !isCareStaff;

  let visibleGroups: NavGroup[] = isFamily ? familyNavGroups : navGroups;
  if (!isFamily && isCareStaff) visibleGroups = [caregiverExtraGroup, ...visibleGroups];

  useEffect(() => {
    document.title = `${routeTitle(location.pathname)} | ElderCare`;
  }, [location.pathname]);

  useEffect(() => {
    // auto-open group containing active route
    visibleGroups.forEach((g) => {
      g.items.forEach((item) => {
        if (item.children?.some((c) => c.path === location.pathname)) {
          setOpenMenus((p) => (p.includes(item.label) ? p : [...p, item.label]));
        }
      });
    });
  }, [location.pathname]);

  const toggleMenu = (label: string) =>
    setOpenMenus((p) => p.includes(label) ? p.filter((x) => x !== label) : [...p, label]);
  const handleNav = (path: string) => { navigate(path); if (isMobile) setMobileOpen(false); };
  const isActive = (path: string) => location.pathname === path;
  const isGroupActive = (children: NavChild[]) => children.some((c) => isActive(c.path));

  const handleLogout = async () => {
    setAnchorEl(null);
    try {
      await logoutV1(refreshToken);
    } catch {
      // vẫn xóa phiên cục bộ
    } finally {
      dispatch(logout());
      navigate('/login');
    }
  };

  const displayName = user?.username || 'Người dùng';
  const roleLabel = user?.roles?.[0]?.name === 'SUPER_ADMIN' ? 'Quản trị cấp cao'
    : user?.roles?.[0]?.name === 'ADMIN' ? 'Quản trị viên'
    : isCareStaff ? 'Nhân viên chăm sóc'
    : isFamily ? 'Người thân gia đình'
    : (user?.roles?.[0]?.name ?? 'Người dùng');

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: SIDEBAR_BG, color: '#D7E2DC' }}>
      <Box sx={{ px: 2.25, py: 2.25, display: 'flex', alignItems: 'center', gap: 1.4 }}>
        <Box sx={{ width: 40, height: 40, borderRadius: '10px', background: 'linear-gradient(135deg, #739886 0%, #557C68 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 18px rgba(0,0,0,0.18)', flexShrink: 0 }}>
          <Favorite sx={{ color: '#fff', fontSize: 20 }} />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ color: '#F4F7F5', fontWeight: 800, fontSize: 17, lineHeight: 1.1, letterSpacing: '-0.01em' }}>ElderCare</Typography>
          <Typography sx={{ color: '#93A8A0', fontSize: 11, mt: 0.35, fontWeight: 500 }}>Nền tảng chăm sóc người cao tuổi</Typography>
        </Box>
      </Box>
      <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)' }} />

      <Box sx={{ flex: 1, overflowY: 'auto', px: 1.5, py: 1.25, '&::-webkit-scrollbar': { width: 4 }, '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(255,255,255,0.14)', borderRadius: 2 } }}>
        {visibleGroups.map((group) => (
          <Box key={group.group} sx={{ mb: 0.5 }}>
            <Typography sx={{ color: '#9AAEA5', fontSize: 10.5, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', px: 1.25, pt: 1.75, pb: 0.75 }}>
              {group.group}
            </Typography>
            {group.items.map((item) => {
              const IconComp = item.icon;
              if (item.children) {
                const open = openMenus.includes(item.label);
                const active = isGroupActive(item.children);
                return (
                  <Box key={item.label}>
                    <ListItemButton onClick={() => toggleMenu(item.label)} sx={{ borderRadius: '10px', mb: 0.35, py: 0.9, px: 1.25, gap: 1.1, color: active ? '#F2F7F4' : '#AAB7B1', bgcolor: active ? 'rgba(139,179,157,0.10)' : 'transparent', '&:hover': { bgcolor: 'rgba(255,255,255,0.06)', color: '#EDF5F2' } }}>
                      <Box sx={{ width: 30, height: 30, borderRadius: '8px', bgcolor: active ? 'rgba(139,179,157,0.16)' : 'rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <IconComp sx={{ fontSize: 18, color: active ? BRAND_ACTIVE : 'inherit' }} />
                      </Box>
                      <Typography sx={{ flex: 1, fontSize: 13.5, fontWeight: active ? 600 : 500, color: 'inherit' }}>{item.label}</Typography>
                      {open ? <ExpandLess sx={{ fontSize: 17, color: '#7F9389' }} /> : <ExpandMore sx={{ fontSize: 17, color: '#7F9389' }} />}
                    </ListItemButton>
                    <Collapse in={open} unmountOnExit>
                      <List disablePadding sx={{ pl: 1.1, mb: 0.5 }}>
                        {item.children.map((child) => {
                          const childActive = isActive(child.path);
                          return (
                            <ListItemButton key={child.path} onClick={() => handleNav(child.path)} sx={{ borderRadius: '8px', py: 0.72, px: 1.25, mb: 0.2, gap: 1, color: childActive ? '#F2F7F4' : '#9AA9A3', bgcolor: childActive ? 'rgba(139,179,157,0.16)' : 'transparent', position: 'relative', '&:hover': { bgcolor: 'rgba(255,255,255,0.05)', color: '#EDF5F2' }, ...(childActive && { '&::before': { content: '""', position: 'absolute', left: 6, top: '28%', bottom: '28%', width: 3, borderRadius: 2, bgcolor: BRAND_ACTIVE } }) }}>
                              <Box sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: childActive ? BRAND_ACTIVE : 'rgba(255,255,255,0.20)', ml: 1.1, flexShrink: 0 }} />
                              <Typography sx={{ fontSize: 13, fontWeight: childActive ? 600 : 400, color: 'inherit' }}>{child.label}</Typography>
                            </ListItemButton>
                          );
                        })}
                      </List>
                    </Collapse>
                  </Box>
                );
              }
              const active = item.path ? isActive(item.path) : false;
              return (
                <ListItemButton key={item.path || item.label} onClick={() => item.path && handleNav(item.path)} sx={{ borderRadius: '10px', mb: 0.35, py: 0.9, px: 1.25, gap: 1.1, color: active ? '#F4FAF7' : '#AAB7B1', bgcolor: active ? 'rgba(139,179,157,0.16)' : 'transparent', position: 'relative', '&:hover': { bgcolor: 'rgba(255,255,255,0.06)', color: '#EDF5F2' }, ...(active && { '&::before': { content: '""', position: 'absolute', left: 0, top: '22%', bottom: '22%', width: 3, borderRadius: 2, bgcolor: BRAND_ACTIVE } }) }}>
                  <Box sx={{ width: 30, height: 30, borderRadius: '8px', bgcolor: active ? 'rgba(139,179,157,0.20)' : 'rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <IconComp sx={{ fontSize: 18, color: active ? BRAND_ACTIVE : 'inherit' }} />
                  </Box>
                  <Typography sx={{ flex: 1, fontSize: 13.5, fontWeight: active ? 600 : 500, color: 'inherit' }}>{item.label}</Typography>
                </ListItemButton>
              );
            })}
          </Box>
        ))}
      </Box>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)' }} />
      <Box sx={{ p: 1.5 }}>
        <Box onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ display: 'flex', alignItems: 'center', gap: 1.2, p: 1.1, borderRadius: '10px', cursor: 'pointer', border: '1px solid rgba(255,255,255,0.08)', bgcolor: 'rgba(255,255,255,0.03)', '&:hover': { bgcolor: 'rgba(255,255,255,0.06)' }, transition: 'all 0.18s' }}>
          <Avatar sx={{ width: 36, height: 36, bgcolor: '#557C68', fontSize: 13, fontWeight: 700 }}>
            {displayName[0]?.toUpperCase()}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ color: '#EDF5F2', fontSize: 13, fontWeight: 600 }} noWrap>{displayName}</Typography>
            <Typography sx={{ color: '#8EA39A', fontSize: 11 }} noWrap>{roleLabel}</Typography>
          </Box>
          <Tooltip title="Đăng xuất">
            <IconButton size="small" onClick={(e) => { e.stopPropagation(); handleLogout(); }} sx={{ width: 30, height: 30, color: '#8EA39A', '&:hover': { color: '#F28B8B', bgcolor: 'rgba(214,92,92,0.14)' } }}>
              <Logout sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', bgcolor: 'background.default', minHeight: '100vh' }}>
      <Box component="a" href="#main-content" sx={{ position: 'absolute', left: '-9999px', top: 0, zIndex: 9999, bgcolor: BRAND, color: '#fff', px: 2, py: 1, borderRadius: '0 0 8px 0', '&:focus': { left: 0 } }}>
        Bỏ qua điều hướng
      </Box>
      {isMobile ? (
        <Drawer variant="temporary" open={mobileOpen} onClose={() => setMobileOpen(false)} ModalProps={{ keepMounted: true }} sx={{ '& .MuiDrawer-paper': { width: DRAWER_WIDTH, border: 'none', bgcolor: '#1F332C', color: '#D7E2DC' } }}>
          {drawerContent}
        </Drawer>
      ) : (
        <Drawer variant="permanent" sx={{ width: DRAWER_WIDTH, flexShrink: 0, '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box', border: 'none' } }}>
          {drawerContent}
        </Drawer>
      )}

      <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh', minWidth: 0 }}>
        <Box sx={{ position: 'sticky', top: 0, zIndex: 100, bgcolor: 'rgba(247,248,245,0.88)', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)', borderBottom: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 1.5, px: { xs: 2, md: 3 }, height: 68, flexShrink: 0 }}>
          {isMobile && <IconButton aria-label="Mở menu điều hướng" onClick={() => setMobileOpen(true)} sx={{ border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}><MenuIcon /></IconButton>}
          <GlobalSearch />
          <Box sx={{ flex: 1 }} />
          <AlertBell />
          <Tooltip title="Thông báo">
            <IconButton aria-label="Mở trung tâm thông báo" onClick={(e) => setNotifAnchor(e.currentTarget)} sx={{ width: 40, height: 40, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', '&:hover': { bgcolor: '#F4F7F5', borderColor: '#C9D9D0' } }}>
              <Badge badgeContent={unreadCount || 0} color="error" max={99}>
                <Notifications sx={{ fontSize: 20, color: 'text.secondary' }} />
              </Badge>
            </IconButton>
          </Tooltip>
          <Divider orientation="vertical" flexItem sx={{ my: 1.5, mx: 0.5, display: { xs: 'none', sm: 'block' } }} />
          <Box onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ display: 'flex', alignItems: 'center', gap: 1.2, cursor: 'pointer', py: 0.6, px: 1, borderRadius: '10px', '&:hover': { bgcolor: '#F1F5F3' } }}>
            <Avatar sx={{ width: 36, height: 36, bgcolor: '#557C68', fontSize: 13, fontWeight: 700 }}>
              {displayName[0]?.toUpperCase()}
            </Avatar>
            <Box sx={{ display: { xs: 'none', sm: 'block' }, minWidth: 0 }}>
              <Typography sx={{ fontSize: 13.5, fontWeight: 700, lineHeight: 1.2, color: 'text.primary' }} noWrap>{displayName}</Typography>
              <Typography sx={{ fontSize: 11.5, color: 'text.secondary' }} noWrap>{roleLabel}</Typography>
            </Box>
          </Box>
        </Box>

        <Box component="main" id="main-content" tabIndex={-1} sx={{ flexGrow: 1, p: { xs: 2, sm: 2.5, md: 3.5 }, overflow: 'auto', outline: 'none' }}>
          <Box key={location.pathname} className="fade-in" sx={{ animationDuration: '0.3s', maxWidth: 1560, mx: 'auto', width: '100%' }}>
            <Breadcrumbs sx={{ mb: 2, fontSize: 13 }} separator="›">
              <Link underline="hover" color="inherit" sx={{ cursor: 'pointer', fontWeight: 500, color: 'text.secondary' }} onClick={() => navigate('/')}>Trang chủ</Link>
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

      <Menu anchorEl={notifAnchor} open={Boolean(notifAnchor)} onClose={() => setNotifAnchor(null)} transformOrigin={{ horizontal: 'right', vertical: 'top' }} anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }} PaperProps={{ sx: { mt: 1, minWidth: 340, maxWidth: 400 } }}>
        <Box sx={{ px: 2, py: 1.5, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography fontWeight={700} fontSize={14}>Thông báo</Typography>
          {unreadCount > 0 && <Typography fontSize={12} color="primary.main" fontWeight={600}>{unreadCount} chưa đọc</Typography>}
        </Box>
        {recentNotifications.length === 0 ? (
          <Box sx={{ px: 2.5, py: 4, textAlign: 'center' }}>
            <NotificationsActive sx={{ fontSize: 28, color: '#B7C5BE', mb: 1 }} />
            <Typography fontSize={13} color="text.secondary">Không có thông báo mới</Typography>
          </Box>
        ) : (
          recentNotifications.map((n) => (
            <MenuItem key={n.id} onClick={() => { if (!n.isRead) markNotificationRead(n.id); setNotifAnchor(null); navigate('/notifications'); }} sx={{ alignItems: 'flex-start', py: 1.2, px: 1.5, gap: 1.2, borderRadius: 0, mx: 0, my: 0, borderBottom: '1px solid #F1F4F2' }}>
              <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: n.isRead ? '#CBD7D1' : BRAND, mt: 0.8, flexShrink: 0 }} />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography fontSize={13} fontWeight={n.isRead ? 500 : 700} noWrap color="text.primary">{n.title}</Typography>
                <Typography fontSize={12} color="text.secondary" noWrap>{n.message}</Typography>
              </Box>
            </MenuItem>
          ))
        )}
        <MenuItem onClick={() => { setNotifAnchor(null); navigate('/notifications'); }} sx={{ justifyContent: 'center', py: 1.2 }}>
          <Typography fontSize={13} color="primary.main" fontWeight={600}>Xem tất cả thông báo</Typography>
        </MenuItem>
      </Menu>

      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)} transformOrigin={{ horizontal: 'right', vertical: 'top' }} anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }} PaperProps={{ sx: { mt: 1, minWidth: 220 } }}>
        <Box sx={{ px: 2, py: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Typography fontWeight={700} fontSize={14} color="text.primary">{displayName}</Typography>
          <Typography fontSize={12} color="text.secondary" noWrap>{user?.email}</Typography>
        </Box>
        <MenuItem onClick={() => { navigate('/profile'); setAnchorEl(null); }} sx={{ gap: 1.2, py: 1.1 }}>
          <Person fontSize="small" sx={{ color: 'text.secondary' }} />
          <Typography fontSize={13}>Thông tin cá nhân</Typography>
        </MenuItem>
        <MenuItem onClick={() => { navigate('/notifications'); setAnchorEl(null); }} sx={{ gap: 1.2, py: 1.1 }}>
          <Notifications fontSize="small" sx={{ color: 'text.secondary' }} />
          <Typography fontSize={13}>Thông báo</Typography>
          {unreadCount > 0 && <Badge badgeContent={unreadCount} color="error" sx={{ ml: 'auto' }} />}
        </MenuItem>
        <Divider sx={{ my: 0.5 }} />
        <MenuItem onClick={handleLogout} sx={{ gap: 1.2, py: 1.1, color: 'error.main' }}>
          <Logout fontSize="small" />
          <Typography fontSize={13}>Đăng xuất</Typography>
        </MenuItem>
      </Menu>
    </Box>
  );
}

