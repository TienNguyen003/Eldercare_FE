import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar, Toolbar, Box, Button, Container, IconButton, Drawer,
  List, ListItemButton, ListItemText, Typography, Divider,
  Avatar, Menu, MenuItem,
} from '@mui/material';
import { Menu as MenuIcon, Favorite, Close, AdminPanelSettings, Logout, Dashboard, Person } from '@mui/icons-material';
import PublicFooter from './PublicFooter';
import { useAppDispatch, useAppSelector } from '../../hooks/redux';
import { logout } from '../../store/slices/authSlice';
import { useI18n } from '../../i18n';
import LanguageSwitcher from '../common/LanguageSwitcher';

const BRAND = '#557C68';
const BRAND_LIGHT = '#739886';

const NAV_LINKS = [
  { key: 'public.nav.home', path: '/home' },
  { key: 'public.nav.services', path: '/services' },
  { key: 'public.nav.blog', path: '/blog' },
  { key: 'public.nav.faq', path: '/faq' },
  { key: 'public.nav.about', path: '/about' },
  { key: 'public.nav.contact', path: '/contact' },
];

export default function PublicLayout() {
  const { t } = useI18n();
  const navLinks = NAV_LINKS.map((link) => ({ ...link, label: t(link.key) }));
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const user = useAppSelector((s) => s.auth.user);
  const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated);

  const handleLogout = () => {
    dispatch(logout());
    setAnchorEl(null);
    navigate('/home');
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: '#F7F8F5' }}>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          bgcolor: 'rgba(255,255,255,0.92)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          borderBottom: '1px solid rgba(230,235,232,0.9)',
          color: '#24352E',
        }}
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ gap: 2, minHeight: { xs: 68, md: 76 } }}>
            <Box onClick={() => navigate('/home')} sx={{ display: 'flex', alignItems: 'center', gap: 1.2, cursor: 'pointer', flexGrow: { xs: 1, md: 0 }, mr: { md: 2 } }}>
              <Box sx={{ width: 40, height: 40, borderRadius: '10px', background: `linear-gradient(135deg, ${BRAND}, ${BRAND_LIGHT})`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 18px rgba(79,122,103,0.28)' }}>
                <Favorite sx={{ color: '#fff', fontSize: 20 }} />
              </Box>
              <Box>
                <Typography sx={{ fontWeight: 800, fontSize: 19, lineHeight: 1, color: '#24352E', letterSpacing: '-0.01em' }}>ElderCare</Typography>
                <Typography sx={{ display: { xs: 'none', sm: 'block' }, fontSize: 10.5, color: '#68776F', fontWeight: 600, mt: 0.3, letterSpacing: '0.04em' }}>{t('public.brandTagline')}</Typography>
              </Box>
            </Box>

            <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 0.5, flex: 1, justifyContent: 'center' }}>
              {navLinks.map((link) => {
                const active = location.pathname === link.path;
                return (
                  <Button
                    key={link.path}
                    onClick={() => navigate(link.path)}
                    sx={{
                      color: active ? BRAND : '#68776F',
                      fontWeight: active ? 700 : 500,
                      fontSize: 14,
                      borderRadius: '10px',
                      px: 1.6,
                      py: 0.9,
                      position: 'relative',
                      bgcolor: 'transparent',
                      '&:hover': { bgcolor: '#F4F7F5', color: BRAND },
                      ...(active && {
                        '&::after': {
                          content: '""',
                          position: 'absolute',
                          left: 14,
                          right: 14,
                          bottom: 6,
                          height: 2,
                          borderRadius: 2,
                          bgcolor: BRAND,
                        },
                      }),
                    }}
                  >
                    {link.label}
                  </Button>
                );
              })}
            </Box>

            <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 1, alignItems: 'center' }}>
              <LanguageSwitcher color="primary" />
              {isAuthenticated ? (
                <>
                  <Button variant="text" startIcon={<Dashboard fontSize="small" />} onClick={() => navigate('/')} sx={{ color: '#68776F', fontSize: 13.5, '&:hover': { color: BRAND, bgcolor: '#F4F7F5' } }}>{t('common.dashboard')}</Button>
                  <Box onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer', pl: 0.5, pr: 1.2, py: 0.5, borderRadius: '10px', border: '1px solid #E4EAE5', bgcolor: '#fff', '&:hover': { bgcolor: '#F7F9F7' } }}>
                    <Avatar sx={{ width: 32, height: 32, background: `linear-gradient(135deg, ${BRAND}, ${BRAND_LIGHT})`, fontSize: 12, fontWeight: 700 }}>
                      {user?.username?.[0]?.toUpperCase()}
                    </Avatar>
                    <Typography sx={{ fontSize: 13, fontWeight: 600, color: '#24352E', maxWidth: 120 }} noWrap>{user?.username}</Typography>
                  </Box>
                </>
              ) : (
                <>
                  <Button variant="text" startIcon={<AdminPanelSettings fontSize="small" />} onClick={() => navigate('/login')} sx={{ color: '#68776F', fontSize: 13.5, '&:hover': { color: BRAND, bgcolor: '#F4F7F5' } }}>{t('public.adminPortal')}</Button>
                  <Button variant="outlined" onClick={() => navigate('/login')} sx={{ borderColor: '#D5DED9', color: '#24352E', borderRadius: '10px', px: 2.2 }}>{t('common.login')}</Button>
                  <Button variant="contained" onClick={() => navigate('/register')} sx={{ borderRadius: '10px', px: 2.4, boxShadow: '0 8px 18px rgba(79,122,103,0.24)' }}>{t('public.getStarted')}</Button>
                </>
              )}
            </Box>

            <IconButton sx={{ display: { xs: 'inline-flex', md: 'none' }, border: '1px solid #E4EAE5', bgcolor: '#fff' }} onClick={() => setMobileOpen(true)} aria-label={t('public.openMenu')}>
              <MenuIcon />
            </IconButton>
          </Toolbar>
        </Container>
      </AppBar>

      <Drawer anchor="right" open={mobileOpen} onClose={() => setMobileOpen(false)} PaperProps={{ sx: { width: 300, p: 2.5 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ width: 36, height: 36, borderRadius: '10px', background: `linear-gradient(135deg, ${BRAND}, ${BRAND_LIGHT})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Favorite sx={{ color: '#fff', fontSize: 18 }} />
            </Box>
            <Typography fontWeight={800} fontSize={17} color="#24352E">ElderCare</Typography>
          </Box>
          <IconButton onClick={() => setMobileOpen(false)} sx={{ border: '1px solid #E4EAE5' }}><Close /></IconButton>
        </Box>
        <List sx={{ px: 0 }}>
          {navLinks.map((link) => {
            const active = location.pathname === link.path;
            return (
              <ListItemButton key={link.path} onClick={() => { navigate(link.path); setMobileOpen(false); }} sx={{ borderRadius: '10px', mb: 0.5, py: 1.1, bgcolor: active ? '#EDF3EF' : 'transparent' }}>
                <ListItemText primary={link.label} primaryTypographyProps={{ fontWeight: active ? 700 : 500, color: active ? BRAND : '#24352E', fontSize: 14 }} />
              </ListItemButton>
            );
          })}
        </List>
        <Divider sx={{ my: 2 }} />
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'center' }}><LanguageSwitcher variant="full" color="primary" /></Box>
          {isAuthenticated ? (
            <>
              <Button fullWidth variant="outlined" startIcon={<Dashboard fontSize="small" />} onClick={() => { navigate('/'); setMobileOpen(false); }}>{t('public.enterSystem')}</Button>
              <Button fullWidth variant="text" color="error" startIcon={<Logout fontSize="small" />} onClick={() => { handleLogout(); setMobileOpen(false); }}>{t('common.logout')}</Button>
            </>
          ) : (
            <>
              <Button fullWidth variant="outlined" onClick={() => { navigate('/login'); setMobileOpen(false); }}>{t('common.login')}</Button>
              <Button fullWidth variant="contained" onClick={() => { navigate('/register'); setMobileOpen(false); }}>{t('public.getStarted')}</Button>
            </>
          )}
        </Box>
      </Drawer>

      <Box component="main" sx={{ pt: { xs: '68px', md: '76px' }, flex: 1 }}>
        <Box key={location.pathname} className="fade-in" sx={{ animationDuration: '0.35s' }}>
          <Outlet />
        </Box>
      </Box>
      <PublicFooter />

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        PaperProps={{ sx: { mt: 1, minWidth: 210 } }}
      >
        <Box sx={{ px: 2, py: 1.5, borderBottom: '1px solid #E4EAE5' }}>
          <Typography fontWeight={700} fontSize={14}>{user?.username}</Typography>
          <Typography fontSize={12} color="text.secondary" noWrap>{user?.email}</Typography>
        </Box>
        <MenuItem onClick={() => { navigate('/profile'); setAnchorEl(null); }} sx={{ gap: 1.2 }}>
          <Person fontSize="small" sx={{ color: '#68776F' }} />
          <Typography fontSize={13}>{t('common.profile')}</Typography>
        </MenuItem>
        <MenuItem onClick={() => { navigate('/'); setAnchorEl(null); }} sx={{ gap: 1.2 }}>
          <Dashboard fontSize="small" sx={{ color: '#68776F' }} />
          <Typography fontSize={13}>{t('common.dashboard')}</Typography>
        </MenuItem>
        <Divider sx={{ my: 0.5 }} />
        <MenuItem onClick={handleLogout} sx={{ gap: 1.2, color: '#D65C5C' }}>
          <Logout fontSize="small" />
          <Typography fontSize={13}>{t('common.logout')}</Typography>
        </MenuItem>
      </Menu>
    </Box>
  );
}
