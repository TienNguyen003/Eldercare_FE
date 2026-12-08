import { useState } from 'react';
import { Box, Container, Typography, Grid, TextField, Button, Card, CardContent, Alert } from '@mui/material';
import { Phone, Email, LocationOn, AccessTime } from '@mui/icons-material';
import { useSubmitContactMessageMutation } from '../../store/api/apiSlice';
import { useI18n } from '../../i18n';
import PageHero from '../../components/public/PageHero';

function getContactInfo(t: (k: string) => string) {
  return [
    { icon: <Phone />, label: t('pages.contact.info.phone'), value: t('pages.contact.info.phoneValue'), sub: t('pages.contact.info.phoneHint'), href: 'tel:18001234' },
    { icon: <Email />, label: t('pages.contact.info.email'), value: t('pages.contact.info.emailValue'), sub: t('pages.contact.info.emailHint'), href: 'mailto:support@eldercare.vn' },
    { icon: <LocationOn />, label: t('pages.contact.info.address'), value: t('pages.contact.info.addressValue'), sub: t('pages.contact.info.addressHint'), href: undefined as string | undefined },
    { icon: <AccessTime />, label: t('pages.contact.info.hours'), value: t('pages.contact.info.hoursValue'), sub: t('pages.contact.info.hoursHint'), href: undefined as string | undefined },
  ];
}

export default function ContactPage() {
  const { t } = useI18n();
  const contactInfo = getContactInfo(t);
  const [form, setForm] = useState({ fullName: '', phone: '', email: '', content: '' });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [submit, { isLoading }] = useSubmitContactMessageMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await submit({
        name: form.fullName,
        phone: form.phone,
        email: form.email,
        message: form.content,
      }).unwrap();
      setSent(true);
      setForm({ fullName: '', phone: '', email: '', content: '' });
    } catch {
      setError(t('pages.contact.error'));
    }
  };

  return (
    <Box>
      <PageHero
        chip={t('pages.contact.chip')}
        title={t('pages.contact.title')}
        subtitle={t('pages.contact.subtitle')}
        image="https://images.unsplash.com/photo-1516733968668-dbdce39c4651?auto=format&fit=crop&w=1600&q=75"
        fallback="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1600&q=75"
        fade="linear-gradient(to bottom, rgba(15,23,42,0.55) 0%, rgba(15,23,42,0.72) 100%)"
      />

      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Grid container spacing={4}>
          <Grid item xs={12} md={5}>
            <Typography fontWeight={700} fontSize={18} mb={2.5}>{t('pages.contact.infoTitle')}</Typography>
            <Typography color="text.secondary" fontSize={14} lineHeight={1.8} mb={3}>
              {t('pages.contact.infoDesc')}
            </Typography>
            <Grid container spacing={2} mb={3}>
              {contactInfo.map((info) => (
                <Grid item xs={12} sm={6} key={info.label}>
                  <Card sx={{ borderRadius: '10px', border: '1px solid', borderColor: 'divider', height: '100%' }}>
                    <CardContent sx={{ p: 2.5 }}>
                      <Box sx={{ color: 'primary.main', mb: 1 }}>{info.icon}</Box>
                      <Typography fontWeight={700} fontSize={13.5} mb={0.3}>{info.label}</Typography>
                      {info.href ? (
                        <Typography component="a" href={info.href} fontWeight={600} fontSize={14} color="primary.main" sx={{ textDecoration: 'none', display: 'block' }}>{info.value}</Typography>
                      ) : (
                        <Typography fontWeight={600} fontSize={14} color="text.primary">{info.value}</Typography>
                      )}
                      <Typography fontSize={11.5} color="text.secondary">{info.sub}</Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            <Box sx={{ borderRadius: 2.5, overflow: 'hidden', border: '1px solid', borderColor: 'divider', height: 220 }}>
              <iframe
                title={t('pages.contact.mapTitle')}
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3919.4326278622!2d106.69930731533443!3d10.776565992319!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752f4a987d0e6b%3A0x9c5a5f5e5e5e5e5e!2zTmf1eeG7hW4gSHXhu4csIFF14bqtbiAxLCBUUC5IQ00!5e0!3m2!1svi!2s!4v1234567890"
                width="100%" height="100%" style={{ border: 0 }} loading="lazy" referrerPolicy="no-referrer-when-downgrade"
              />
            </Box>
          </Grid>

          <Grid item xs={12} md={7}>
            <Card sx={{ borderRadius: '10px', border: '1px solid', borderColor: 'divider' }}>
              <CardContent sx={{ p: 3.5 }}>
                <Typography fontWeight={700} fontSize={20} mb={0.5}>{t('pages.contact.formTitle')}</Typography>
                <Typography color="text.secondary" fontSize={13.5} mb={3}>{t('pages.contact.formDesc')}</Typography>

                {sent && <Alert severity="success" sx={{ mb: 2.5 }} onClose={() => setSent(false)}>
                  {t('pages.contact.success')}
                </Alert>}
                {error && <Alert severity="error" sx={{ mb: 2.5 }}>{error}</Alert>}

                <form onSubmit={handleSubmit}>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth label={t('pages.contact.fullName')} value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth label={t('pages.contact.phone')} value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField fullWidth label={t('pages.contact.email')} type="email" value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })} />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField fullWidth label={t('pages.contact.content')} multiline rows={4}
                        value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })}
                        placeholder={t('pages.contact.contentPlaceholder')} required />
                    </Grid>
                    <Grid item xs={12}>
                      <Button type="submit" variant="contained" size="large" disabled={isLoading}
                        sx={{ background: 'linear-gradient(135deg,#557C68,#739886)', px: 4, py: 1.4, fontWeight: 700 }}>
                        {isLoading ? t('common.loading') : t('pages.contact.submit')}
                      </Button>
                    </Grid>
                  </Grid>
                </form>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
