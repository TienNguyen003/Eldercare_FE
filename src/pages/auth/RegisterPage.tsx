import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Box, Card, TextField, Button, Typography, Alert, CircularProgress,
  Grid, Divider, Stack,
} from '@mui/material';
import { Favorite, ArrowBack, Shield, MonitorHeart, LocalPharmacy, CheckCircle } from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useRegisterMutation } from '../../store/api/apiSlice';
import SmartImage from '../../components/public/SmartImage';
import { useI18n } from '../../i18n';

type Translate = (key: string) => string;

const makeSchema = (t: Translate) => yup.object({
  username: yup.string().min(3, t('auth.usernameMin3')).required(t('auth.required')),
  email: yup.string().email(t('common.invalidEmail')).required(t('auth.required')),
  phone: yup.string(),
  password: yup.string().min(6, t('auth.passwordMin6')).required(t('auth.required')),
  confirmPassword: yup.string().oneOf([yup.ref('password')], t('common.passwordMismatch')).required(t('auth.required')),
});

function getPerks(t: Translate) {
  return [
    { icon: <MonitorHeart />, text: t('auth.feature.health') },
    { icon: <LocalPharmacy />, text: t('auth.feature.reminder') },
    { icon: <Shield />, text: t('auth.feature.privacy') },
  ];
}

export default function RegisterPage() {
  const { t } = useI18n();
  const perks = getPerks(t);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();
  const [registerUser, { isLoading }] = useRegisterMutation();
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: yupResolver(makeSchema(t)) });

  const onSubmit = async (values: any) => {
    setError('');
    try {
      await registerUser({ username: values.username, email: values.email, phone: values.phone, password: values.password }).unwrap();
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2000);
    } catch {
      setError(t('auth.registerFailed'));
    }
  };

  return (
    <Box sx={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(140deg,#1F332C 0%,#243D35 55%,#1F332C 100%)',
      p:  3, position: 'relative', overflow: 'hidden',
    }}>
      <Box sx={{ position: 'absolute', top: '-6%', right: '10%', width: 340, height: 340, borderRadius: '50%', background: 'radial-gradient(circle, rgba(79,122,103,0.2) 0%, transparent 70%)', pointerEvents: 'none', animation: 'pulseGlow 9s ease-in-out infinite' }} />
      <Box sx={{ position: 'absolute', bottom: '-8%', left: '8%', width: 300, height:  300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(245,158,11,0.1) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <Card sx={{
        width: '100%', maxWidth: 900, borderRadius: '28px', overflow: 'hidden',
        boxShadow: '0 50px 120px rgba(0,0,0,0.55)',
        border: '1px solid rgba(255,255,255,0.12)',
        display: 'flex', position: 'relative', zIndex: 1,
      }}>
        <Box sx={{
          display: { xs: 'none', md: 'flex' }, flexDirection: 'column', justifyContent: 'center',
          flex: 1, p:  4.5, background: 'linear-gradient(150deg,#557C68 0%,#3F6250 55%,#0F766C 100%)',
          color: '#fff', position: 'relative', overflow: 'hidden',
        }}>
          <Stack direction="row" spacing={1.5} alignItems="center" mb={4}>
            <Box sx={{ width: 44, height: 44, borderRadius: '13px', background: 'rgba(255,255,255,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.25)' }}>
              <Favorite sx={{ color: '#fff', fontSize: 22 }} />
            </Box>
            <Typography fontWeight={800} fontSize={20}>ElderCare</Typography>
          </Stack>
          <Typography variant="h4" fontWeight={800} mb={1.5} sx={{ lineHeight: 1.25 }}>
            {t('auth.register.hero.line1')}
            <Box component="span" sx={{ display: 'block', color: '#B7F0E7' }}>{t('auth.register.hero.line2')}</Box>
          </Typography>
          <Typography sx={{ color: 'rgba(255,255,255,0.8)', fontSize:  13.5, lineHeight:  1.7, mb:  3, maxWidth:  320 }}>
            {t('auth.registerDescription')}
          </Typography>

          <Stack spacing={1.5} mb={4}>
            {perks.map((p) => (
              <Stack key={p.text} direction="row" spacing={1.5} alignItems="center">
                <Box sx={{ width: 32, height: 32, borderRadius: '10px', background: 'rgba(255,255,255,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{p.icon}</Box>
                <Typography sx={{ color: '#fff', fontSize: 13 }}>{p.text}</Typography>
                <CheckCircle sx={{ color: '#A7F3E5', fontSize: 16, ml: 'auto' }} />
              </Stack>
            ))}
          </Stack>

          <Box sx={{ borderRadius: '10px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.2)', boxShadow: '0 20px 44px rgba(0,0,0,0.35)' }}>
            <SmartImage
              src="https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=700&q=75"
              alt={t('pages.home.alt.caregiver')}
              sx={{ height: 150 }}
            />
          </Box>
        </Box>

        <Box sx={{ flex: 1.2, bgcolor: '#fff', p: { xs:  3, sm:  4 } }}>
          <Box sx={{ display: { xs: 'flex', md: 'none' }, alignItems: 'center', gap:  1, mb:  2 }}>
            <Box sx={{ width: 36, height: 36, borderRadius: '10px', background: 'linear-gradient(135deg,#557C68,#739886)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Favorite sx={{ color: '#fff', fontSize: 18 }} />
            </Box>
            <Typography sx={{ fontWeight: 800, fontSize: 16, background: 'linear-gradient(135deg,#557C68,#739886)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>ElderCare</Typography>
          </Box>
          <Typography variant="h5" fontWeight={800} mb={0.5}>{t('auth.createAccount')}</Typography>
          <Typography color="text.secondary" fontSize={13.5} mb={3}>{t('auth.createAccountDesc')}</Typography>

          {success && <Alert severity="success" sx={{ mb: 2, borderRadius: '10px' }}>{t('auth.registerSuccess')}</Alert>}
          {error && <Alert severity="error" sx={{ mb: 2, borderRadius: '10px' }}>{error}</Alert>}

          <form onSubmit={handleSubmit(onSubmit)}>
            <Grid container spacing={1.5}>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label={`${t('auth.usernameLabel')} *`} size="small" {...register('username')} error={!!errors.username} helperText={errors.username?.message} sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label={t('auth.phoneLabel')} size="small" {...register('phone')} sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }} />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label={`${t('auth.emailLabel')} *`} size="small" {...register('email')} error={!!errors.email} helperText={errors.email?.message} sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label={`${t('auth.passwordLabel')} *`} type="password" size="small" {...register('password')} error={!!errors.password} helperText={errors.password?.message} sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label={t('auth.confirmPassword')} type="password" size="small" {...register('confirmPassword')} error={!!errors.confirmPassword} helperText={errors.confirmPassword?.message} sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }} />
              </Grid>
              <Grid item xs={12}>
                <Button fullWidth variant="contained" type="submit" size="large" disabled={isLoading}
                  sx={{ py:  1.6, fontWeight: 700, fontSize: 15, borderRadius: '13px', background: 'linear-gradient(135deg,#557C68,#739886)', boxShadow: '0 8px 24px rgba(79,122,103,0.35)', '&:hover': { transform: 'translateY(-1px)', background: 'linear-gradient(135deg,#3F6250,#378568)' } }}>
                  {isLoading ? <CircularProgress size={22} color="inherit" /> : t('auth.createAccount')}
                </Button>
              </Grid>
            </Grid>
          </form>

          <Divider sx={{ my: 2 }}>
            <Typography fontSize={12} color="text.secondary">{t('common.or')}</Typography>
          </Divider>

          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              {t('auth.haveAccount')}{' '}
              <Link to="/login" style={{ color: '#557C68', fontWeight: 700, textDecoration: 'none' }}>{t('common.login')}</Link>
            </Typography>
          </Box>
          <Box sx={{ textAlign: 'center', mt:  1.5 }}>
            <Button startIcon={<ArrowBack fontSize="small" />} onClick={() => navigate('/home')}
              sx={{ color: '#7B8A84', fontSize: 13, '&:hover': { color: '#68776F' } }}>
              {t('auth.backHome')}
            </Button>
          </Box>
        </Box>
      </Card>
    </Box>
  );
}
