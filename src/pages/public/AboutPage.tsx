import { Box, Container, Typography, Grid, Card, CardContent, Avatar, Chip, Stack } from '@mui/material';
import { Favorite, Verified, Groups, TrendingUp } from '@mui/icons-material';
import { useI18n } from '../../i18n';
import PageHero from '../../components/public/PageHero';
import SmartImage from '../../components/public/SmartImage';

function getValues(t: (k: string) => string) {
  return [
    { icon: <Favorite sx={{ fontSize: 32, color: '#D65C5C' }} />, title: t('pages.about.value.1.title'), desc: t('pages.about.value.1.desc') },
    { icon: <Verified sx={{ fontSize: 32, color: '#5485B8' }} />, title: t('pages.about.value.2.title'), desc: t('pages.about.value.2.desc') },
    { icon: <Groups sx={{ fontSize: 32, color: '#739886' }} />, title: t('pages.about.value.3.title'), desc: t('pages.about.value.3.desc') },
    { icon: <TrendingUp sx={{ fontSize: 32, color: '#D99736' }} />, title: t('pages.about.value.4.title'), desc: t('pages.about.value.4.desc') },
  ];
}

const team = [
  { name: 'TS. Nguyễn Minh Khoa', role: 'Giám đốc Y tế', roleEn: 'Medical Director', desc: 'Chuyên gia lão khoa 15 năm kinh nghiệm', descEn: 'Geriatric specialist with 15 years of experience', photo: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=240&q=75' },
  { name: 'ThS. Trần Thị Lan', role: 'Trưởng phòng Chăm sóc', roleEn: 'Head of Care', desc: 'Điều dưỡng chuyên khoa cấp cao', descEn: 'Senior specialist nurse', photo: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=240&q=75' },
  { name: 'Lê Văn Hùng', role: 'Giám đốc Công nghệ', roleEn: 'Technology Director', desc: '10 năm phát triển hệ thống y tế', descEn: '10 years building healthcare systems', photo: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=240&q=75' },
  { name: 'Phạm Thu Hà', role: 'Trưởng phòng Khách hàng', roleEn: 'Head of Customer Care', desc: 'Chuyên gia tư vấn dịch vụ chăm sóc', descEn: 'Care service consulting expert', photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=240&q=75' },
];

export default function AboutPage() {
  const { t, language } = useI18n();
  const values = getValues(t);
  return (
    <Box>
      <PageHero
        chip={t('pages.about.chip')}
        title={t('pages.about.title')}
        subtitle={t('pages.about.subtitle')}
        image="https://images.unsplash.com/photo-1516307365426-bea591f05011?auto=format&fit=crop&w=1600&q=75"
        fade="linear-gradient(to bottom, rgba(15,23,42,0.55) 0%, rgba(15,23,42,0.75) 100%)"
      />

      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Grid container spacing={5} alignItems="center">
          <Grid item xs={12} md={6}>
            <Chip label={t('pages.about.storyChip')} sx={{ bgcolor: '#EDF3EF', color: '#557C68', fontWeight: 700, mb: 2 }} />
            <Typography variant="h4" fontWeight={800} mb={2}>{t('pages.about.storyTitle')}</Typography>
            <Typography color="text.secondary" lineHeight={1.9} mb={2}>
              {t('pages.about.storyP1')}
            </Typography>
            <Typography color="text.secondary" lineHeight={1.9}>
              {t('pages.about.storyP2')}
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box sx={{ borderRadius: '10px', overflow: 'hidden', boxShadow: '0 20px 50px rgba(15,23,42,0.15)' }}>
              <SmartImage
                src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=75"
                alt={t('pages.home.alt.happy')}
                sx={{ height: 340 }}
              />
            </Box>
          </Grid>
        </Grid>

        <Grid container spacing={3} sx={{ mt: 6, mb: 8 }}>
          {[
            { value: '2020', label: t('pages.about.stats.founded') },
            { value: '500+', label: t('pages.about.stats.cared') },
            { value: '50+', label: t('pages.about.stats.staff') },
            { value: '10+', label: t('pages.about.stats.provinces') },
          ].map((s) => (
            <Grid item xs={6} md={3} key={s.label}>
              <Box textAlign="center" sx={{ p: 3, borderRadius: '10px', bgcolor: '#F7F8F5', border: '1px solid', borderColor: 'divider' }}>
                <Typography variant="h3" fontWeight={800} color="primary.main">{s.value}</Typography>
                <Typography color="text.secondary" fontSize={14} mt={0.5}>{s.label}</Typography>
              </Box>
            </Grid>
          ))}
        </Grid>

        <Box textAlign="center" mb={5}>
          <Typography variant="h4" fontWeight={800} mb={1}>{t('pages.about.valuesTitle')}</Typography>
          <Typography color="text.secondary">{t('pages.about.valuesSubtitle')}</Typography>
        </Box>
        <Grid container spacing={3} mb={8}>
          {values.map((v) => (
            <Grid item xs={12} sm={6} md={3} key={v.title}>
              <Card sx={{ height: '100%', borderRadius: '10px', textAlign: 'center', p: 2, border: '1px solid', borderColor: 'divider' }}>
                <CardContent>
                  <Box mb={2}>{v.icon}</Box>
                  <Typography fontWeight={700} fontSize={16} mb={1}>{v.title}</Typography>
                  <Typography color="text.secondary" fontSize={13.5} lineHeight={1.7}>{v.desc}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Box textAlign="center" mb={5}>
          <Typography variant="h4" fontWeight={800} mb={1}>{t('pages.about.teamTitle')}</Typography>
          <Typography color="text.secondary">{t('pages.about.teamSubtitle')}</Typography>
        </Box>
        <Grid container spacing={3}>
          {team.map((m) => (
            <Grid item xs={12} sm={6} md={3} key={m.name}>
              <Card sx={{ borderRadius: '10px', textAlign: 'center', p: 2, border: '1px solid', borderColor: 'divider' }}>
                <CardContent>
                  <Avatar src={m.photo} sx={{ width: 84, height: 84, mx: 'auto', mb: 2, border: '3px solid #EDF3EF' }} />
                  <Typography fontWeight={700} fontSize={15}>{m.name}</Typography>
                  <Chip label={language === 'en' ? m.roleEn : m.role} size="small" sx={{ my: 1, bgcolor: '#EDF3EF', color: '#557C68', fontWeight: 600 }} />
                  <Typography color="text.secondary" fontSize={12.5}>{language === 'en' ? m.descEn : m.desc}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
}
