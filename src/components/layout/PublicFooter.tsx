import { Box, Container, Typography, IconButton, Divider } from '@mui/material';
import { Favorite, Facebook, YouTube, Twitter, Phone, Email, LocationOn } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../../i18n';

const QUICK_LINKS = [
  { key: 'public.nav.home', path: '/home' },
  { key: 'public.nav.services', path: '/services' },
  { key: 'public.nav.about', path: '/about' },
  { key: 'public.nav.blog', path: '/blog' },
  { key: 'public.nav.faq', path: '/faq' },
  { key: 'public.nav.contact', path: '/contact' },
];

const SERVICE_LINK_KEYS = [
  'public.footer.service.health',
  'public.footer.service.medication',
  'public.footer.service.carePlan',
  'public.footer.service.schedule',
  'public.footer.service.team',
];

function NavButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Box onClick={onClick} sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.9, py: 0.5, cursor: 'pointer', color: '#B8C7C1', transition: 'all 0.18s ease', '&:hover': { color: '#DDF1E8', transform: 'translateX(2px)' } }}>
      <Box sx={{ width: 4, height: 4, borderRadius: '50%', bgcolor: '#8BB39D', flexShrink: 0 }} />
      <Typography fontSize={13.5} color="inherit">{label}</Typography>
    </Box>
  );
}

export default function PublicFooter() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const quickLinks = QUICK_LINKS.map((link) => ({ ...link, label: t(link.key) }));
  const serviceLinks = SERVICE_LINK_KEYS.map((key) => t(key));

  return (
    <Box component="footer" sx={{ bgcolor: '#1F332C', color: '#B8C7C1', position: 'relative', overflow: 'hidden' }}>
      <Box sx={{ position: 'absolute', top: -120, right: -80, width: 320, height: 320, borderRadius: '50%', background: 'radial-gradient(circle, rgba(127,181,154,0.18) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1, pt: { xs: 6, md: 7 }, pb: 3 }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1.4fr 1fr 1fr 1.2fr' }, gap: { xs: 4, md: 5 } }}>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, mb: 2 }}>
              <Box sx={{ width: 42, height: 42, borderRadius: '10px', background: 'linear-gradient(135deg, #557C68, #739886)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 20px rgba(79,122,103,0.35)' }}>
                <Favorite sx={{ color: '#fff', fontSize: 20 }} />
              </Box>
              <Box>
                <Typography sx={{ color: '#F4F7F5', fontWeight: 800, fontSize: 20, lineHeight: 1.1 }}>ElderCare</Typography>
                <Typography sx={{ color: '#93A59D', fontSize: 11, mt: 0.3 }}>{t('public.brandTagline')}</Typography>
              </Box>
            </Box>
            <Typography fontSize={14} lineHeight={1.8} mb={2.5} sx={{ maxWidth: 320, color: '#AAB7B1' }}>
              {t('public.footer.description')}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              {[{ Icon: Facebook, label: 'Facebook' }, { Icon: YouTube, label: 'YouTube' }, { Icon: Twitter, label: 'Twitter' }].map(({ Icon, label }) => (
                <IconButton key={label} aria-label={label} size="small" sx={{ width: 38, height: 38, bgcolor: 'rgba(255,255,255,0.05)', color: '#C9D6D1', border: '1px solid rgba(255,255,255,0.08)', '&:hover': { bgcolor: 'rgba(127,181,154,0.18)', color: '#fff', borderColor: 'rgba(127,181,154,0.35)' } }}>
                  <Icon sx={{ fontSize: 18 }} />
                </IconButton>
              ))}
            </Box>
          </Box>

          <Box>
            <Typography sx={{ color: '#F4F7F5', fontWeight: 700, fontSize: 15, mb: 2 }}>{t('public.footer.quickLinks')}</Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              {quickLinks.map((link) => <NavButton key={link.path} label={link.label} onClick={() => navigate(link.path)} />)}
            </Box>
          </Box>

          <Box>
            <Typography sx={{ color: '#F4F7F5', fontWeight: 700, fontSize: 15, mb: 2 }}>{t('public.footer.services')}</Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              {serviceLinks.map((label) => <NavButton key={label} label={label} onClick={() => navigate('/services')} />)}
            </Box>
          </Box>

          <Box>
            <Typography sx={{ color: '#F4F7F5', fontWeight: 700, fontSize: 15, mb: 2 }}>{t('public.footer.contact')}</Typography>
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.2, mb: 1.5 }}>
              <LocationOn sx={{ fontSize: 18, color: '#8BB39D', mt: 0.3 }} />
              <Typography fontSize={13.5} lineHeight={1.7} color="#AAB7B1">{t('public.footer.address')}</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, mb: 1.5 }}>
              <Phone sx={{ fontSize: 17, color: '#8BB39D' }} />
              <Typography fontSize={13.5} color="#AAB7B1">(028) 3822 3456</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
              <Email sx={{ fontSize: 17, color: '#8BB39D' }} />
              <Typography fontSize={13.5} color="#AAB7B1">hello@eldercare.vn</Typography>
            </Box>
          </Box>
        </Box>

        <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)', mt: 5, mb: 2.5 }} />
        <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5 }}>
          <Typography fontSize={12.5} color="#8FA29A">{t('public.footer.copyright', { year: new Date().getFullYear() })}</Typography>
          <Typography fontSize={12.5} color="#8FA29A">{t('public.footer.madeWith')}</Typography>
        </Box>
      </Container>
    </Box>
  );
}
