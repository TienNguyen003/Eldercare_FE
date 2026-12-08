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
import { useI18n } from '../../i18n';
import GlobalSearch from './GlobalSearch';
import AlertBell from '../alerts/AlertBell';
import LanguageSwitcher from '../common/LanguageSwitcher';
import { getPrimaryRole, ROLES, canAccessPath, type AppRole } from '../../utils/roles';

const DRAWER_WIDTH = 272;
const SIDEBAR_BG = '#1F332C';
const BRAND = '#557C68';
const BRAND_ACTIVE = '#8BB39D';

type NavChild = { key: string; label: string; path: string; icon?: any };
type NavItem = { key: string; label: string; icon: any; path?: string; children?: NavChild[] };
type NavGroup = { key: string; group: string; items: NavItem[] };

/** Menu dùng key i18n; nhãn được dịch tại render để đổi ngôn ngữ không ảnh hưởng state. */
function buildNavGroups(t: (key: string) => string): NavGroup[] {
  const L = (key: string) => t(key);
  return [
    { key: 'overview', group: L('nav.overview'), items: [
      { key: 'overview', label: L('nav.overview'), icon: Dashboard, path: '/' },
      { key: 'alerts', label: L('nav.alertCenter'), icon: WarningAmber, path: '/alerts' },
    ]},
    { key: 'care', group: L('nav.care'), items: [
      { key: 'elderly', label: L('nav.elderly'), icon: People, children: [
        { key: 'elderlyList', label: L('nav.elderlyList'), path: '/elderly', icon: GroupOutlined },
        { key: 'medicalRecords', label: L('nav.medicalRecords'), path: '/elderly/diseases', icon: Description },
      ]},
      { key: 'carePlans', label: L('nav.carePlans'), icon: Assignment, children: [
        { key: 'carePlanList', label: L('nav.carePlanList'), path: '/care-plans', icon: Assignment },
        { key: 'carePlanProposals', label: L('nav.carePlanProposals'), path: '/care-plans/proposals', icon: AssignmentTurnedIn },
      ]},
      { key: 'careSchedules', label: L('nav.careSchedules'), icon: CalendarMonth, path: '/care-schedules' },
      { key: 'careTasks', label: L('nav.careTasks'), icon: FactCheck, path: '/care-tasks' },
    ]},
    { key: 'health', group: L('nav.health'), items: [
      { key: 'vitalSigns', label: L('nav.vitalSigns'), icon: MonitorHeart, children: [
        { key: 'vitalSignsOverview', label: L('nav.vitalSignsOverview'), path: '/vital-signs', icon: MonitorHeart },
        { key: 'vitalSignsMonitor', label: L('nav.vitalSignsMonitor'), path: '/vital-signs/monitor', icon: HealthAndSafety },
        { key: 'thresholds', label: L('nav.thresholds'), path: '/vital-signs/thresholds', icon: Tune },
      ]},
      { key: 'medication', label: L('nav.medication'), icon: Medication, children: [
        { key: 'medications', label: L('nav.medications'), path: '/medications', icon: LocalPharmacy },
        { key: 'prescriptions', label: L('nav.prescriptions'), path: '/prescriptions', icon: Description },
        { key: 'drugInteractions', label: L('nav.drugInteractions'), path: '/drug-interactions', icon: Science },
      ]},
      { key: 'medicationSchedules', label: L('nav.medicationSchedules'), icon: EventNote, path: '/medication-schedules' },
      { key: 'adherence', label: L('nav.adherence'), icon: AssignmentTurnedIn, children: [
        { key: 'adherenceTracking', label: L('nav.adherenceTracking'), path: '/medications/adherence', icon: AssignmentTurnedIn },
        { key: 'adherenceReport', label: L('nav.adherenceReport'), path: '/medications/adherence/report', icon: Assessment },
      ]},
      { key: 'assessments', label: L('nav.assessments'), icon: HealthAndSafety, path: '/assessments' },
      { key: 'incidents', label: L('nav.incidents'), icon: WarningAmber, path: '/incidents' },
    ]},
    { key: 'staff', group: L('nav.staff'), items: [
      { key: 'caregivers', label: L('nav.caregivers'), icon: PersonOutlined, path: '/caregivers' },
      { key: 'caregiverSchedules', label: L('nav.caregiverSchedules'), icon: CalendarMonth, path: '/calendar' },
    ]},
    { key: 'family', group: L('nav.family'), items: [
      { key: 'familyPortal', label: L('nav.familyPortal'), icon: FamilyRestroom, path: '/family' },
      { key: 'familyRequests', label: L('nav.familyRequests'), icon: RateReview, path: '/family/requests' },
      { key: 'consents', label: L('nav.consents'), icon: Gavel, path: '/consents' },
    ]},
    { key: 'finance', group: L('nav.finance'), items: [
      { key: 'servicePackages', label: L('nav.servicePackages'), icon: Inventory, path: '/service-packages' },
      { key: 'bookings', label: L('nav.bookings'), icon: ReceiptLong, path: '/service-bookings' },
      { key: 'paymentsAndInvoices', label: L('nav.paymentsAndInvoices'), icon: Payment, children: [
        { key: 'payments', label: L('nav.payments'), path: '/billing/payments', icon: Payment },
        { key: 'invoices', label: L('nav.invoices'), path: '/billing/invoices', icon: ReceiptLong },
        { key: 'paymentHistory', label: L('nav.paymentHistory'), path: '/payments', icon: History },
      ]},
      { key: 'debts', label: L('nav.debts'), icon: AccountBalance, path: '/billing/debt' },
    ]},
    { key: 'reports', group: L('nav.reports'), items: [
      { key: 'analytics', label: L('nav.analytics'), icon: Assessment, path: '/reports' },
      { key: 'careReports', label: L('nav.careReports'), icon: Description, children: [
        { key: 'advancedReports', label: L('nav.advancedReports'), path: '/reports/advanced', icon: Assessment },
        { key: 'reportSchedules', label: L('nav.reportSchedules'), path: '/reports/schedules', icon: CalendarMonth },
      ]},
      { key: 'reportHistory', label: L('nav.reportHistory'), icon: History, path: '/reports/history' },
    ]},
    { key: 'system', group: L('nav.system'), items: [
      { key: 'documents', label: L('nav.documents'), icon: Description, path: '/documents' },
      { key: 'notifications', label: L('nav.notifications'), icon: Notifications, path: '/notifications' },
      { key: 'feedbacks', label: L('nav.feedbacks'), icon: RateReview, path: '/feedbacks' },
      { key: 'users', label: L('nav.users'), icon: BadgeOutlined, path: '/users' },
      { key: 'roles', label: L('nav.roles'), icon: AdminPanelSettings, path: '/roles' },
      { key: 'auditLogs', label: L('nav.auditLogs'), icon: Policy, path: '/audit-logs' },
      { key: 'security', label: L('nav.security'), icon: Security, path: '/settings/security' },
    ]},
  ];
}

function buildFamilyNavGroups(t: (key: string) => string): NavGroup[] {
  const L = (key: string) => t(key);
  return [
    { key: 'overview', group: L('nav.overview'), items: [
      { key: 'myRelatives', label: L('nav.myRelatives'), icon: FamilyRestroom, path: '/my-family' },
      { key: 'alerts', label: L('nav.alertCenter'), icon: WarningAmber, path: '/alerts' },
      { key: 'notifications', label: L('nav.notifications'), icon: Notifications, path: '/notifications' },
      { key: 'feedbacks', label: L('nav.feedbacks'), icon: RateReview, path: '/feedbacks' },
    ]},
    { key: 'care', group: L('nav.care'), items: [
      { key: 'healthStatus', label: L('nav.healthStatus'), icon: MonitorHeart, path: '/vital-signs/monitor' },
      { key: 'adherence', label: L('nav.adherence'), icon: AssignmentTurnedIn, children: [
        { key: 'adherenceTracking', label: L('nav.adherenceTracking'), path: '/medications/adherence', icon: AssignmentTurnedIn },
        { key: 'adherenceReport', label: L('nav.adherenceReport'), path: '/medications/adherence/report', icon: Assessment },
      ]},
    ]},
    { key: 'familyAndFinance', group: L('nav.familyAndFinance'), items: [
      { key: 'supportRequests', label: L('nav.supportRequests'), icon: RateReview, path: '/family/requests' },
      { key: 'consents', label: L('nav.consents'), icon: Gavel, path: '/consents' },
      { key: 'payments', label: L('nav.payments'), icon: Payment, path: '/billing/payments' },
      { key: 'invoices', label: L('nav.invoices'), icon: ReceiptLong, path: '/billing/invoices' },
      { key: 'debts', label: L('nav.debts'), icon: AccountBalance, path: '/billing/debt' },
    ]},
    { key: 'account', group: L('nav.account'), items: [
      { key: 'security', label: L('nav.security'), icon: Security, path: '/settings/security' },
      { key: 'profile', label: L('nav.profile'), icon: Person, path: '/profile' },
    ]},
  ];
}

function buildDoctorNavGroups(t: (key: string) => string): NavGroup[] {
  const L = (key: string) => t(key);
  return [
    { key: 'overview', group: L('nav.overview'), items: [
      { key: 'overview', label: L('nav.overview'), icon: Dashboard, path: '/' },
      { key: 'myDay', label: L('nav.myDay'), icon: Assignment, path: '/my-day' },
      { key: 'alerts', label: L('nav.alertCenter'), icon: WarningAmber, path: '/alerts' },
    ]},
    { key: 'care', group: L('nav.care'), items: [
      { key: 'elderly', label: L('nav.elderly'), icon: People, children: [
        { key: 'elderlyList', label: L('nav.elderlyList'), path: '/elderly', icon: GroupOutlined },
        { key: 'medicalRecords', label: L('nav.medicalRecords'), path: '/elderly/diseases', icon: Description },
      ]},
      { key: 'carePlans', label: L('nav.carePlans'), icon: Assignment, children: [
        { key: 'carePlanList', label: L('nav.carePlanList'), path: '/care-plans', icon: Assignment },
        { key: 'carePlanProposals', label: L('nav.carePlanProposals'), path: '/care-plans/proposals', icon: AssignmentTurnedIn },
      ]},
      { key: 'careSchedules', label: L('nav.careSchedules'), icon: CalendarMonth, path: '/care-schedules' },
      { key: 'careTasks', label: L('nav.careTasks'), icon: FactCheck, path: '/care-tasks' },
    ]},
    { key: 'health', group: L('nav.health'), items: [
      { key: 'vitalSigns', label: L('nav.vitalSigns'), icon: MonitorHeart, children: [
        { key: 'vitalSignsOverview', label: L('nav.vitalSignsOverview'), path: '/vital-signs', icon: MonitorHeart },
        { key: 'vitalSignsMonitor', label: L('nav.vitalSignsMonitor'), path: '/vital-signs/monitor', icon: HealthAndSafety },
        { key: 'thresholds', label: L('nav.thresholds'), path: '/vital-signs/thresholds', icon: Tune },
      ]},
      { key: 'medication', label: L('nav.medication'), icon: Medication, children: [
        { key: 'medications', label: L('nav.medications'), path: '/medications', icon: LocalPharmacy },
        { key: 'prescriptions', label: L('nav.prescriptions'), path: '/prescriptions', icon: Description },
        { key: 'drugInteractions', label: L('nav.drugInteractions'), path: '/drug-interactions', icon: Science },
      ]},
      { key: 'medicationSchedules', label: L('nav.medicationSchedules'), icon: EventNote, path: '/medication-schedules' },
      { key: 'adherence', label: L('nav.adherence'), icon: AssignmentTurnedIn, children: [
        { key: 'adherenceTracking', label: L('nav.adherenceTracking'), path: '/medications/adherence', icon: AssignmentTurnedIn },
        { key: 'adherenceReport', label: L('nav.adherenceReport'), path: '/medications/adherence/report', icon: Assessment },
      ]},
      { key: 'assessments', label: L('nav.assessments'), icon: HealthAndSafety, path: '/assessments' },
      { key: 'incidents', label: L('nav.incidents'), icon: WarningAmber, path: '/incidents' },
    ]},
    { key: 'staff', group: L('nav.staff'), items: [
      { key: 'caregivers', label: L('nav.caregivers'), icon: PersonOutlined, path: '/caregivers' },
      { key: 'caregiverSchedules', label: L('nav.caregiverSchedules'), icon: CalendarMonth, path: '/calendar' },
    ]},
    { key: 'reports', group: L('nav.reports'), items: [
      { key: 'analytics', label: L('nav.analytics'), icon: Assessment, path: '/reports' },
    ]},
    { key: 'system', group: L('nav.system'), items: [
      { key: 'documents', label: L('nav.documents'), icon: Description, path: '/documents' },
      { key: 'notifications', label: L('nav.notifications'), icon: Notifications, path: '/notifications' },
      { key: 'feedbacks', label: L('nav.feedbacks'), icon: RateReview, path: '/feedbacks' },
      { key: 'security', label: L('nav.security'), icon: Security, path: '/settings/security' },
    ]},
  ];
}

function buildCaregiverNavGroups(t: (key: string) => string): NavGroup[] {
  const L = (key: string) => t(key);
  return [
    { key: 'overview', group: L('nav.overview'), items: [
      { key: 'myDay', label: L('nav.myDay'), icon: Assignment, path: '/my-day' },
      { key: 'overview', label: L('nav.overview'), icon: Dashboard, path: '/' },
      { key: 'alerts', label: L('nav.alertCenter'), icon: WarningAmber, path: '/alerts' },
    ]},
    { key: 'care', group: L('nav.care'), items: [
      { key: 'elderly', label: L('nav.elderly'), icon: People, children: [
        { key: 'elderlyList', label: L('nav.elderlyList'), path: '/elderly', icon: GroupOutlined },
        { key: 'medicalRecords', label: L('nav.medicalRecords'), path: '/elderly/diseases', icon: Description },
      ]},
      { key: 'carePlans', label: L('nav.carePlans'), icon: Assignment, children: [
        { key: 'carePlanList', label: L('nav.carePlanList'), path: '/care-plans', icon: Assignment },
        { key: 'carePlanProposals', label: L('nav.carePlanProposals'), path: '/care-plans/proposals', icon: AssignmentTurnedIn },
      ]},
      { key: 'careSchedules', label: L('nav.careSchedules'), icon: CalendarMonth, path: '/care-schedules' },
      { key: 'careTasks', label: L('nav.careTasks'), icon: FactCheck, path: '/care-tasks' },
    ]},
    { key: 'health', group: L('nav.health'), items: [
      { key: 'vitalSigns', label: L('nav.vitalSigns'), icon: MonitorHeart, children: [
        { key: 'vitalSignsOverview', label: L('nav.vitalSignsOverview'), path: '/vital-signs', icon: MonitorHeart },
        { key: 'vitalSignsMonitor', label: L('nav.vitalSignsMonitor'), path: '/vital-signs/monitor', icon: HealthAndSafety },
        { key: 'thresholds', label: L('nav.thresholds'), path: '/vital-signs/thresholds', icon: Tune },
      ]},
      { key: 'medication', label: L('nav.medication'), icon: Medication, children: [
        { key: 'medications', label: L('nav.medications'), path: '/medications', icon: LocalPharmacy },
        { key: 'prescriptions', label: L('nav.prescriptions'), path: '/prescriptions', icon: Description },
        { key: 'drugInteractions', label: L('nav.drugInteractions'), path: '/drug-interactions', icon: Science },
      ]},
      { key: 'medicationSchedules', label: L('nav.medicationSchedules'), icon: EventNote, path: '/medication-schedules' },
      { key: 'adherence', label: L('nav.adherence'), icon: AssignmentTurnedIn, children: [
        { key: 'adherenceTracking', label: L('nav.adherenceTracking'), path: '/medications/adherence', icon: AssignmentTurnedIn },
        { key: 'adherenceReport', label: L('nav.adherenceReport'), path: '/medications/adherence/report', icon: Assessment },
      ]},
      { key: 'assessments', label: L('nav.assessments'), icon: HealthAndSafety, path: '/assessments' },
      { key: 'incidents', label: L('nav.incidents'), icon: WarningAmber, path: '/incidents' },
    ]},
    { key: 'staff', group: L('nav.staff'), items: [
      { key: 'caregiverSchedules', label: L('nav.caregiverSchedules'), icon: CalendarMonth, path: '/calendar' },
    ]},
    { key: 'family', group: L('nav.family'), items: [
      { key: 'familyRequests', label: L('nav.familyRequests'), icon: RateReview, path: '/family/requests' },
      { key: 'consents', label: L('nav.consents'), icon: Gavel, path: '/consents' },
    ]},
    { key: 'system', group: L('nav.system'), items: [
      { key: 'documents', label: L('nav.documents'), icon: Description, path: '/documents' },
      { key: 'notifications', label: L('nav.notifications'), icon: Notifications, path: '/notifications' },
      { key: 'security', label: L('nav.security'), icon: Security, path: '/settings/security' },
    ]},
  ];
}

function buildStaffNavGroups(t: (key: string) => string): NavGroup[] {
  const L = (key: string) => t(key);
  return [
    { key: 'overview', group: L('nav.overview'), items: [
      { key: 'overview', label: L('nav.overview'), icon: Dashboard, path: '/' },
      { key: 'alerts', label: L('nav.alertCenter'), icon: WarningAmber, path: '/alerts' },
    ]},
    { key: 'care', group: L('nav.care'), items: [
      { key: 'elderly', label: L('nav.elderly'), icon: People, path: '/elderly' },
      { key: 'careSchedules', label: L('nav.careSchedules'), icon: CalendarMonth, path: '/care-schedules' },
    ]},
    { key: 'staff', group: L('nav.staff'), items: [
      { key: 'caregivers', label: L('nav.caregivers'), icon: PersonOutlined, path: '/caregivers' },
      { key: 'caregiverSchedules', label: L('nav.caregiverSchedules'), icon: CalendarMonth, path: '/calendar' },
    ]},
    { key: 'family', group: L('nav.family'), items: [
      { key: 'familyRequests', label: L('nav.familyRequests'), icon: RateReview, path: '/family/requests' },
      { key: 'consents', label: L('nav.consents'), icon: Gavel, path: '/consents' },
    ]},
    { key: 'finance', group: L('nav.finance'), items: [
      { key: 'servicePackages', label: L('nav.servicePackages'), icon: Inventory, path: '/service-packages' },
      { key: 'bookings', label: L('nav.bookings'), icon: ReceiptLong, path: '/service-bookings' },
      { key: 'paymentsAndInvoices', label: L('nav.paymentsAndInvoices'), icon: Payment, children: [
        { key: 'payments', label: L('nav.payments'), path: '/billing/payments', icon: Payment },
        { key: 'invoices', label: L('nav.invoices'), path: '/billing/invoices', icon: ReceiptLong },
        { key: 'paymentHistory', label: L('nav.paymentHistory'), path: '/payments', icon: History },
      ]},
      { key: 'debts', label: L('nav.debts'), icon: AccountBalance, path: '/billing/debt' },
    ]},
    { key: 'system', group: L('nav.system'), items: [
      { key: 'documents', label: L('nav.documents'), icon: Description, path: '/documents' },
      { key: 'notifications', label: L('nav.notifications'), icon: Notifications, path: '/notifications' },
      { key: 'feedbacks', label: L('nav.feedbacks'), icon: RateReview, path: '/feedbacks' },
      { key: 'security', label: L('nav.security'), icon: Security, path: '/settings/security' },
    ]},
  ];
}

function buildElderlyNavGroups(t: (key: string) => string): NavGroup[] {
  const L = (key: string) => t(key);
  return [
    { key: 'overview', group: L('nav.overview'), items: [
      { key: 'alerts', label: L('nav.alertCenter'), icon: WarningAmber, path: '/alerts' },
      { key: 'notifications', label: L('nav.notifications'), icon: Notifications, path: '/notifications' },
    ]},
    { key: 'health', group: L('nav.health'), items: [
      { key: 'healthStatus', label: L('nav.healthStatus'), icon: MonitorHeart, path: '/vital-signs/monitor' },
      { key: 'adherence', label: L('nav.adherence'), icon: AssignmentTurnedIn, children: [
        { key: 'adherenceTracking', label: L('nav.adherenceTracking'), path: '/medications/adherence', icon: AssignmentTurnedIn },
        { key: 'adherenceReport', label: L('nav.adherenceReport'), path: '/medications/adherence/report', icon: Assessment },
      ]},
      { key: 'medicationSchedules', label: L('nav.medicationSchedules'), icon: EventNote, path: '/medication-schedules' },
      { key: 'prescriptions', label: L('nav.prescriptions'), icon: Description, path: '/prescriptions' },
      { key: 'consents', label: L('nav.consents'), icon: Gavel, path: '/consents' },
    ]},
    { key: 'account', group: L('nav.account'), items: [
      { key: 'security', label: L('nav.security'), icon: Security, path: '/settings/security' },
      { key: 'profile', label: L('nav.profile'), icon: Person, path: '/profile' },
    ]},
  ];
}

function getNavGroupsForRole(role: AppRole | null, t: (key: string) => string): NavGroup[] {
  switch (role) {
    case ROLES.SUPER_ADMIN:
    case ROLES.ADMIN:
      return buildNavGroups(t);
    case ROLES.DOCTOR:
      return buildDoctorNavGroups(t);
    case ROLES.CAREGIVER:
      return buildCaregiverNavGroups(t);
    case ROLES.STAFF:
      return buildStaffNavGroups(t);
    case ROLES.FAMILY:
      return buildFamilyNavGroups(t);
    case ROLES.ELDERLY:
      return buildElderlyNavGroups(t);
    default:
      // Vai trò không xác định: chỉ hiển thị mục tài khoản tối thiểu.
      return [{
        key: 'account', group: t('nav.account'), items: [
          { key: 'notifications', label: t('nav.notifications'), icon: Notifications, path: '/notifications' },
          { key: 'security', label: t('nav.security'), icon: Security, path: '/settings/security' },
          { key: 'profile', label: t('nav.profile'), icon: Person, path: '/profile' },
        ],
      }];
  }
}

const ROUTE_TITLE_KEYS: Record<string, string> = {
  '/': 'nav.overview',
  '/elderly': 'nav.elderly',
  '/elderly/diseases': 'nav.medicalRecords',
  '/caregivers': 'nav.caregivers',
  '/documents': 'nav.documents',
  '/care-plans': 'nav.carePlans',
  '/care-plans/proposals': 'nav.carePlanProposalsLong',
  '/care-schedules': 'nav.careSchedules',
  '/calendar': 'nav.caregiverSchedules',
  '/care-tasks': 'nav.careTasks',
  '/vital-signs': 'nav.vitalSigns',
  '/vital-signs/monitor': 'nav.vitalSignsMonitorLong',
  '/vital-signs/thresholds': 'nav.thresholdsLong',
  '/medications': 'nav.medication',
  '/medications/adherence': 'nav.adherence',
  '/medications/adherence/report': 'nav.adherenceReportLong',
  '/drug-interactions': 'nav.drugInteractions',
  '/prescriptions': 'nav.prescriptions',
  '/medication-schedules': 'nav.medicationSchedules',
  '/alerts': 'nav.alertCenter',
  '/billing/payments': 'nav.payments',
  '/billing/invoices': 'nav.invoices',
  '/billing/debt': 'nav.debts',
  '/family': 'nav.familyPortal',
  '/family/requests': 'nav.familyRequests',
  '/consents': 'nav.consents',
  '/settings/security': 'nav.securityAccount',
  '/reports/advanced': 'nav.advancedReports',
  '/reports/history': 'nav.reportHistory',
  '/reports/schedules': 'nav.reportSchedules',
  '/assessments': 'nav.assessments',
  '/incidents': 'nav.incidents',
  '/service-packages': 'nav.servicePackages',
  '/service-bookings': 'nav.bookings',
  '/payments': 'nav.paymentHistory',
  '/notifications': 'nav.notifications',
  '/feedbacks': 'nav.feedbacks',
  '/users': 'nav.users',
  '/roles': 'nav.roles',
  '/audit-logs': 'nav.auditLogs',
  '/reports': 'nav.analytics',
  '/my-day': 'nav.myDay',
  '/my-family': 'nav.myRelatives',
  '/profile': 'nav.profile',
};

export default function MainLayout() {
  const { t, language } = useI18n();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  // Lưu theo key i18n, không theo nhãn — đổi ngôn ngữ không làm lệch menu đang mở.
  const [openMenus, setOpenMenus] = useState<string[]>(['elderly', 'carePlans']);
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
  const primaryRole = getPrimaryRole(user);
  const visibleGroups: NavGroup[] = getNavGroupsForRole(primaryRole, t);

  const routeTitle = (path: string): string =>
    path.startsWith('/elderly/')
      ? t('nav.elderlyDetail')
      : t(ROUTE_TITLE_KEYS[path] ?? 'common.brand');

  useEffect(() => {
    document.title = `${routeTitle(location.pathname)} | ElderCare`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, language]);

  useEffect(() => {
    visibleGroups.forEach((group) => {
      group.items.forEach((item) => {
        if (item.children?.some((child) => child.path === location.pathname)) {
          setOpenMenus((prev) => (prev.includes(item.key) ? prev : [...prev, item.key]));
        }
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  const toggleMenu = (key: string) =>
    setOpenMenus((prev) => prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]);
  const handleNav = (path: string) => { navigate(path); if (isMobile) setMobileOpen(false); };
  const isActive = (path: string) => location.pathname === path;
  const isGroupActive = (children: NavChild[]) => children.some((child) => isActive(child.path));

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

  const displayName = user?.username || t('common.users');
  const roleLabelMap: Record<string, string> = {
    SUPER_ADMIN: t('nav.role.superAdmin'),
    ADMIN: t('nav.role.admin'),
    DOCTOR: t('nav.role.doctor'),
    CAREGIVER: t('nav.role.caregiver'),
    STAFF: t('nav.role.staff'),
    FAMILY: t('nav.role.family'),
    ELDERLY: t('nav.role.elderly'),
  };
  const roleLabel = (primaryRole && roleLabelMap[primaryRole]) || t('nav.role.user');

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: SIDEBAR_BG, color: '#D7E2DC' }}>
      <Box sx={{ px: 2.25, py: 2.25, display: 'flex', alignItems: 'center', gap: 1.4 }}>
        <Box sx={{ width: 40, height: 40, borderRadius: '10px', background: 'linear-gradient(135deg, #739886 0%, #557C68 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 18px rgba(0,0,0,0.18)', flexShrink: 0 }}>
          <Favorite sx={{ color: '#fff', fontSize: 20 }} />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ color: '#F4F7F5', fontWeight: 800, fontSize: 17, lineHeight: 1.1, letterSpacing: '-0.01em' }}>ElderCare</Typography>
          <Typography sx={{ color: '#93A8A0', fontSize: 11, mt: 0.35, fontWeight: 500 }}>{t('nav.platform')}</Typography>
        </Box>
      </Box>
      <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)' }} />

      <Box sx={{ flex: 1, overflowY: 'auto', px: 1.5, py: 1.25, '&::-webkit-scrollbar': { width: 4 }, '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(255,255,255,0.14)', borderRadius: 2 } }}>
        {visibleGroups.map((group) => (
          <Box key={group.key} sx={{ mb: 0.5 }}>
            <Typography sx={{ color: '#9AAEA5', fontSize: 10.5, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', px: 1.25, pt: 1.75, pb: 0.75 }}>
              {group.group}
            </Typography>
            {group.items.map((item) => {
              const IconComp = item.icon;
              if (item.children) {
                const open = openMenus.includes(item.key);
                const active = isGroupActive(item.children);
                return (
                  <Box key={item.key}>
                    <ListItemButton onClick={() => toggleMenu(item.key)} sx={{ borderRadius: '10px', mb: 0.35, py: 0.9, px: 1.25, gap: 1.1, color: active ? '#F2F7F4' : '#AAB7B1', bgcolor: active ? 'rgba(139,179,157,0.10)' : 'transparent', '&:hover': { bgcolor: 'rgba(255,255,255,0.06)', color: '#EDF5F2' } }}>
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
                <ListItemButton key={item.path || item.key} onClick={() => item.path && handleNav(item.path)} sx={{ borderRadius: '10px', mb: 0.35, py: 0.9, px: 1.25, gap: 1.1, color: active ? '#F4FAF7' : '#AAB7B1', bgcolor: active ? 'rgba(139,179,157,0.16)' : 'transparent', position: 'relative', '&:hover': { bgcolor: 'rgba(255,255,255,0.06)', color: '#EDF5F2' }, ...(active && { '&::before': { content: '""', position: 'absolute', left: 0, top: '22%', bottom: '22%', width: 3, borderRadius: 2, bgcolor: BRAND_ACTIVE } }) }}>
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
          <Tooltip title={t('common.logout')}>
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
        {t('common.skipToContent')}
      </Box>
      {isMobile ? (
        <Drawer variant="temporary" open={mobileOpen} onClose={() => setMobileOpen(false)} ModalProps={{ keepMounted: true }} sx={{ '& .MuiDrawer-paper': { width: DRAWER_WIDTH, border: 'none', bgcolor: SIDEBAR_BG, color: '#D7E2DC' } }}>
          {drawerContent}
        </Drawer>
      ) : (
        <Drawer variant="permanent" sx={{ width: DRAWER_WIDTH, flexShrink: 0, '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box', border: 'none' } }}>
          {drawerContent}
        </Drawer>
      )}

      <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh', minWidth: 0 }}>
        <Box sx={{ position: 'sticky', top: 0, zIndex: 100, bgcolor: 'rgba(247,248,245,0.88)', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)', borderBottom: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 1.5, px: { xs: 2, md: 3 }, height: 68, flexShrink: 0 }}>
          {isMobile && <IconButton aria-label={t('common.openMenu')} onClick={() => setMobileOpen(true)} sx={{ border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}><MenuIcon /></IconButton>}
          <GlobalSearch />
          <Box sx={{ flex: 1 }} />
          <LanguageSwitcher />
          <AlertBell />
          <Tooltip title={t('common.notifications')}>
            <IconButton aria-label={t('nav.openNotifications')} onClick={(e) => setNotifAnchor(e.currentTarget)} sx={{ width: 40, height: 40, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', '&:hover': { bgcolor: '#F4F7F5', borderColor: '#C9D9D0' } }}>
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
              <Link underline="hover" color="inherit" sx={{ cursor: 'pointer', fontWeight: 500, color: 'text.secondary' }} onClick={() => navigate('/')}>{t('common.home')}</Link>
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
          <Typography fontWeight={700} fontSize={14}>{t('common.notifications')}</Typography>
          {unreadCount > 0 && <Typography fontSize={12} color="primary.main" fontWeight={600}>{t('common.unread', { count: unreadCount })}</Typography>}
        </Box>
        {recentNotifications.length === 0 ? (
          <Box sx={{ px: 2.5, py: 4, textAlign: 'center' }}>
            <NotificationsActive sx={{ fontSize: 28, color: '#B7C5BE', mb: 1 }} />
            <Typography fontSize={13} color="text.secondary">{t('nav.noNotifications')}</Typography>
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
          <Typography fontSize={13} color="primary.main" fontWeight={600}>{t('nav.viewAllNotifications')}</Typography>
        </MenuItem>
      </Menu>

      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)} transformOrigin={{ horizontal: 'right', vertical: 'top' }} anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }} PaperProps={{ sx: { mt: 1, minWidth: 220 } }}>
        <Box sx={{ px: 2, py: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Typography fontWeight={700} fontSize={14} color="text.primary">{displayName}</Typography>
          <Typography fontSize={12} color="text.secondary" noWrap>{user?.email}</Typography>
        </Box>
        <MenuItem onClick={() => { navigate('/profile'); setAnchorEl(null); }} sx={{ gap: 1.2, py: 1.1 }}>
          <Person fontSize="small" sx={{ color: 'text.secondary' }} />
          <Typography fontSize={13}>{t('common.profile')}</Typography>
        </MenuItem>
        <MenuItem onClick={() => { navigate('/notifications'); setAnchorEl(null); }} sx={{ gap: 1.2, py: 1.1 }}>
          <Notifications fontSize="small" sx={{ color: 'text.secondary' }} />
          <Typography fontSize={13}>{t('common.notifications')}</Typography>
          {unreadCount > 0 && <Badge badgeContent={unreadCount} color="error" sx={{ ml: 'auto' }} />}
        </MenuItem>
        <Divider sx={{ my: 0.5 }} />
        <MenuItem onClick={handleLogout} sx={{ gap: 1.2, py: 1.1, color: 'error.main' }}>
          <Logout fontSize="small" />
          <Typography fontSize={13}>{t('common.logout')}</Typography>
        </MenuItem>
      </Menu>
    </Box>
  );
}
