import { useState } from 'react';
import {
  Box, Container, Typography, Grid, Card, CardContent, Button, Chip,
  Stack, Divider, Alert, Rating, Avatar,
} from '@mui/material';
import {
  MonitorHeart, LocalPharmacy, Assignment, CalendarMonth, Groups, Report,
  CheckCircle, ArrowForward,
} from '@mui/icons-material';
import { format } from 'date-fns';
import { useI18n } from '../../i18n';
import PageHero from '../../components/public/PageHero';
import BookingDialog from '../../components/public/BookingDialog';
import FeedbackDialog from '../../components/public/FeedbackDialog';
import { useGetServicePackagesQuery, useGetFeedbacksQuery } from '../../store/api/apiSlice';

function getFeatures(t: (k: string) => string) {
  return [
    { icon: <MonitorHeart sx={{ fontSize: 36 }} />, color: '#5485B8', title: t('pages.services.feat1.title'), items: [t('pages.services.feat1.i1'), t('pages.services.feat1.i2'), t('pages.services.feat1.i3'), t('pages.services.feat1.i4')] },
    { icon: <LocalPharmacy sx={{ fontSize: 36 }} />, color: '#739886', title: t('pages.services.feat2.title'), items: [t('pages.services.feat2.i1'), t('pages.services.feat2.i2'), t('pages.services.feat2.i3'), t('pages.services.feat2.i4')] },
    { icon: <Assignment sx={{ fontSize: 36 }} />, color: '#D99736', title: t('pages.services.feat3.title'), items: [t('pages.services.feat3.i1'), t('pages.services.feat3.i2'), t('pages.services.feat3.i3'), t('pages.services.feat3.i4')] },
    { icon: <CalendarMonth sx={{ fontSize: 36 }} />, color: '#C4852A', title: t('pages.services.feat4.title'), items: [t('pages.services.feat4.i1'), t('pages.services.feat4.i2'), t('pages.services.feat4.i3'), t('pages.services.feat4.i4')] },
    { icon: <Groups sx={{ fontSize: 36 }} />, color: '#557C68', title: t('pages.services.feat5.title'), items: [t('pages.services.feat5.i1'), t('pages.services.feat5.i2'), t('pages.services.feat5.i3'), t('pages.services.feat5.i4')] },
    { icon: <Report sx={{ fontSize: 36 }} />, color: '#D65C5C', title: t('pages.services.feat6.title'), items: [t('pages.services.feat6.i1'), t('pages.services.feat6.i2'), t('pages.services.feat6.i3'), t('pages.services.feat6.i4')] },
  ];
}

export default function ServicesPage() {
  const { t, language } = useI18n();
  const [bookingOpen, setBookingOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [selectedPackageId, setSelectedPackageId] = useState<number | undefined>();
  const { data: pkgData, isError: isPkgError } = useGetServicePackagesQuery({ page: 0, size: 10 });
  const { data: feedbackData } = useGetFeedbacksQuery({ page: 0, size: 6 });
  const packages = pkgData?.data?.content ?? [];
  const feedbacks = feedbackData?.data?.content ?? [];
  const features = getFeatures(t);
  const moneyLocale = language === 'en' ? 'en-US' : 'vi-VN';

  return (
    <Box>
      <PageHero
        chip={t('pages.services.chip')}
        title={t('pages.services.title')}
        subtitle={t('pages.services.subtitle')}
        image="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1600&q=75"
        fade="linear-gradient(to bottom, rgba(15,23,42,0.55) 0%, rgba(15,23,42,0.72) 100%)"
      />

      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Grid container spacing={3} mb={8}>
          {features.map((f) => (
            <Grid item xs={12} sm={6} md={4} key={f.title}>
              <Card sx={{ height: '100%', borderRadius: '10px', border: '1px solid', borderColor: 'divider', transition: 'all 0.2s', '&:hover': { transform: 'translateY(-3px)', boxShadow: 3 } }}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ color: f.color, mb: 2 }}>{f.icon}</Box>
                  <Typography fontWeight={700} fontSize={17} mb={2}>{f.title}</Typography>
                  <Stack spacing={1}>
                    {f.items.map((item) => (
                      <Box key={item} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                        <CheckCircle sx={{ fontSize: 16, color: f.color, mt: 0.2, flexShrink: 0 }} />
                        <Typography fontSize={13.5} color="text.secondary">{item}</Typography>
                      </Box>
                    ))}
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Box textAlign="center" mb={5}>
          <Typography variant="h4" fontWeight={800} mb={1}>{t('pages.services.pricing')}</Typography>
          <Typography color="text.secondary">{t('pages.services.pricingDesc')}</Typography>
        </Box>

        {isPkgError ? (
          <Alert severity="warning" sx={{ mb: 3 }}>
            {t('pages.services.loadError')}
          </Alert>
        ) : null}

        <Grid container spacing={3} justifyContent="center">
          {packages.map((pkg, i) => {
            const isPopular = i === 1;
            return (
              <Grid item xs={12} sm={6} md={4} key={pkg.id}>
                <Card sx={{ borderRadius: '10px', height: '100%', border: '2px solid', borderColor: isPopular ? 'primary.main' : 'divider', position: 'relative', transition: 'all 0.2s', '&:hover': { transform: 'translateY(-4px)', boxShadow: 4 } }}>
                  {isPopular && (
                    <Chip label={t('pages.services.popular')} color="primary" size="small"
                      sx={{ position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)', fontWeight: 700 }} />
                  )}
                  <CardContent sx={{ p: 3.5, textAlign: 'center' }}>
                    <Typography fontWeight={700} fontSize={20} mb={1}>{pkg.name}</Typography>
                    <Box sx={{ mb: 2 }}>
                      <Typography fontWeight={800} fontSize={28} color="primary.main" component="span">
                        {new Intl.NumberFormat(moneyLocale).format(pkg.price)}đ
                      </Typography>
                      <Typography fontSize={13} color="text.secondary" component="span">
                        {pkg.duration ? t('pages.services.perDays', { days: pkg.duration }) : t('pages.services.perMonth')}
                      </Typography>
                    </Box>
                    <Divider sx={{ my: 2 }} />
                    <Typography fontSize={13.5} color="text.secondary" lineHeight={1.8} mb={3} sx={{ minHeight: 48 }}>
                      {pkg.description || t('pages.services.fullFeatures')}
                    </Typography>
                    <Button fullWidth variant={isPopular ? 'contained' : 'outlined'} endIcon={<ArrowForward />}
                      onClick={() => { setSelectedPackageId(pkg.id); setBookingOpen(true); }}
                      sx={isPopular ? { background: 'linear-gradient(135deg,#557C68,#739886)', fontWeight: 700 } : { fontWeight: 700 }}>
                      {t('pages.services.bookNow')}
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>

        {packages.length === 0 && (
          <Box textAlign="center" py={4}>
            <Typography color="text.secondary">{t('pages.services.empty')}</Typography>
          </Box>
        )}

        <Box sx={{ mt: 10 }}>
          <Box textAlign="center" mb={5}>
            <Typography variant="h4" fontWeight={800} mb={1}>{t('pages.services.reviewsTitle')}</Typography>
            <Typography color="text.secondary">{t('pages.services.reviewsDesc')}</Typography>
          </Box>
          {feedbacks.length === 0 ? (
            <Alert severity="info" sx={{ maxWidth: 600, mx: 'auto' }}>
              {t('pages.services.noReviews')}
            </Alert>
          ) : (
            <Grid container spacing={3}>
              {feedbacks.map((fb) => (
                <Grid item xs={12} sm={6} md={4} key={fb.id}>
                  <Card sx={{ height: '100%', borderRadius: '10px', border: '1px solid', borderColor: 'divider' }}>
                    <CardContent sx={{ p: 3 }}>
                      <Rating value={fb.rating} readOnly size="small" sx={{ mb: 1.5 }} />
                      <Typography fontSize={14} color="text.secondary" lineHeight={1.8} mb={2} fontStyle="italic">
                        "{fb.comment || t('pages.services.defaultReview')}"
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar sx={{ bgcolor: '#557C68', width: 34, height: 34, fontSize: 13 }}>
                          {(fb.authorName ?? 'K')[0].toUpperCase()}
                        </Avatar>
                        <Box>
                          <Typography fontWeight={600} fontSize={13.5}>{fb.authorName ?? (language === 'en' ? 'Customer' : 'Khách hàng')}</Typography>
                          <Typography fontSize={11.5} color="text.secondary">
                            {fb.caregiverName ? t('pages.services.aboutCaregiver', { name: fb.caregiverName }) : ''}{fb.createdAt ? ` · ${format(new Date(fb.createdAt), 'dd/MM/yyyy')}` : ''}
                          </Typography>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
          <Box textAlign="center" mt={4}>
            <Button variant="outlined" onClick={() => setFeedbackOpen(true)} sx={{ fontWeight: 700 }}>
              {t('pages.services.sendReview')}
            </Button>
          </Box>
        </Box>
      </Container>

      <BookingDialog open={bookingOpen} onClose={() => setBookingOpen(false)} preselectedPackageId={selectedPackageId} />
      <FeedbackDialog open={feedbackOpen} onClose={() => setFeedbackOpen(false)} />
    </Box>
  );
}
