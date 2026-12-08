import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  Alert, Box, Button, CircularProgress, Divider, Grid, MenuItem, TextField, Typography,
} from '@mui/material';
import { LockOutlined, Security, VerifiedUser } from '@mui/icons-material';
import { useI18n } from '../../i18n';
import PageHeader from '../../components/common/PageHeader';
import { FormError, SectionCard } from '../../components/v1/ui';
import { disableTwoFactor, enableTwoFactor, verifyTwoFactor } from '../../api/auth';
import type { TwoFactorMethod, TwoFactorSetup } from '../../types/eldercare';
import { useAppDispatch, useAppSelector } from '../../hooks/redux';
import { setCredentials } from '../../store/slices/authSlice';

export default function SecuritySettingsPage() {
  const { t } = useI18n();
  const user = useAppSelector((s) => s.auth.user);
  const dispatch = useAppDispatch();

  const [method, setMethod] = useState<TwoFactorMethod>('EMAIL');
  const [enablePassword, setEnablePassword] = useState('');
  const [setup, setSetup] = useState<TwoFactorSetup | null>(null);
  const [verifyOtp, setVerifyOtp] = useState('');
  const [enableLoading, setEnableLoading] = useState(false);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [enableError, setEnableError] = useState<unknown>(null);
  const [enableSuccess, setEnableSuccess] = useState('');

  const [disablePassword, setDisablePassword] = useState('');
  const [disableOtp, setDisableOtp] = useState('');
  const [disableLoading, setDisableLoading] = useState(false);
  const [disableError, setDisableError] = useState<unknown>(null);
  const [disableSuccess, setDisableSuccess] = useState('');

  const onEnable = async (e: FormEvent) => {
    e.preventDefault();
    setEnableError(null);
    setEnableSuccess('');
    setSetup(null);
    setEnableLoading(true);
    try {
      const data = await enableTwoFactor({ password: enablePassword, method });
      setSetup(data);
      setVerifyOtp('');
    } catch (err) {
      setEnableError(err);
    } finally {
      setEnableLoading(false);
    }
  };

  const onVerify = async (e: FormEvent) => {
    e.preventDefault();
    if (!setup) return;
    setEnableError(null);
    setVerifyLoading(true);
    try {
      const auth = await verifyTwoFactor({ userId: setup.userId, otp: verifyOtp.trim() });
      if (auth.accessToken && auth.refreshToken) {
        dispatch(setCredentials({ user: auth.user, accessToken: auth.accessToken, refreshToken: auth.refreshToken }));
      }
      setSetup(null);
      setEnablePassword('');
      setVerifyOtp('');
      setEnableSuccess(t('pages.security.enabled'));
    } catch (err) {
      setEnableError(err);
    } finally {
      setVerifyLoading(false);
    }
  };

  const onDisable = async (e: FormEvent) => {
    e.preventDefault();
    setDisableError(null);
    setDisableSuccess('');
    setDisableLoading(true);
    try {
      await disableTwoFactor({ password: disablePassword, otp: disableOtp.trim() });
      setDisableSuccess(t('pages.security.disabled'));
      setDisablePassword('');
      setDisableOtp('');
    } catch (err) {
      setDisableError(err);
    } finally {
      setDisableLoading(false);
    }
  };

  return (
    <PageHeader title={t('pages.security.title')} subtitle={t('pages.security.subtitle')}>
      <Grid container spacing={3}>
        <Grid item xs={12} lg={7}>
          <SectionCard
            icon={<Security sx={{ color: '#557C68' }} />}
            title={t('pages.security.enableTitle')}
            subtitle={t('pages.security.enableDesc')}
          >
            <Alert severity="info" sx={{ mb: 2, borderRadius: '10px' }}>
              {t('pages.security.currentAccount')}: <strong>{user?.username}</strong>{user?.email ? ` — ${user.email}` : ''}
            </Alert>

            {enableSuccess && <Alert severity="success" sx={{ mb: 2, borderRadius: '10px' }}>{enableSuccess}</Alert>}
            <FormError error={enableError} />

            {!setup ? (
              <form onSubmit={onEnable}>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={5}>
                    <TextField select fullWidth label={t('pages.security.method')} value={method} onChange={(e) => setMethod(e.target.value as TwoFactorMethod)}>
                      <MenuItem value="EMAIL">{t('pages.security.method.email')}</MenuItem>
                      <MenuItem value="TOTP">{t('pages.security.method.totp')}</MenuItem>
                    </TextField>
                  </Grid>
                  <Grid item xs={12} sm={7}>
                    <TextField
                      fullWidth
                      label={t('pages.security.password')}
                      type="password"
                      value={enablePassword}
                      onChange={(e) => setEnablePassword(e.target.value)}
                      required
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <Button type="submit" variant="contained" disabled={enableLoading || !enablePassword}
                      sx={{ borderRadius: '10px', background: 'linear-gradient(135deg,#557C68,#739886)', fontWeight: 700 }}>
                      {enableLoading ? <CircularProgress size={20} color="inherit" /> : t('pages.security.continue')}
                    </Button>
                  </Grid>
                </Grid>
              </form>
            ) : (
              <Box>
                {setup.method === 'TOTP' ? (
                  <Grid container spacing={2.5} alignItems="center">
                    <Grid item xs={12} sm={5}>
                      {setup.qrCodeUrl ? (
                        <Box component="img" src={setup.qrCodeUrl} alt="QR 2FA" sx={{ width: '100%', maxWidth: 220, borderRadius: '10px', border: '1px solid #E4EAE5', bgcolor: '#fff', p: 1 }} />
                      ) : (
                        <Alert severity="warning">{t('pages.security.noQr')}</Alert>
                      )}
                    </Grid>
                    <Grid item xs={12} sm={7}>
                      <Typography fontSize={13} color="text.secondary" mb={1}>
                        {t('pages.security.scanHint')}
                      </Typography>
                      {setup.secret && (
                        <Box sx={{ p: 1.5, borderRadius: '10px', bgcolor: '#F7F9F7', border: '1px solid #E4EAE5', fontFamily: 'monospace', fontSize: 12.5, wordBreak: 'break-all', mb: 1.5 }}>
                          {setup.secret}
                        </Box>
                      )}
                    </Grid>
                  </Grid>
                ) : (
                  <Alert severity="info" sx={{ mb: 2, borderRadius: '10px' }}>
                    {t('pages.security.otpSent', { email: setup.otpSentTo || t('pages.security.otpSentFallback') })}
                  </Alert>
                )}

                <form onSubmit={onVerify}>
                  <TextField
                    fullWidth
                    label={t('pages.security.otpLabel')}
                    value={verifyOtp}
                    onChange={(e) => setVerifyOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    inputProps={{ inputMode: 'numeric', maxLength: 6, style: { letterSpacing: 5, fontSize: 18 } }}
                    sx={{ mt: 1, mb: 2 }}
                  />
                  <Box sx={{ display: 'flex', gap: 1.2 }}>
                    <Button type="submit" variant="contained" disabled={verifyLoading || verifyOtp.length < 6}
                      sx={{ borderRadius: '10px', background: 'linear-gradient(135deg,#557C68,#739886)', fontWeight: 700 }}>
                      {verifyLoading ? <CircularProgress size={20} color="inherit" /> : t('pages.security.confirmEnable')}
                    </Button>
                    <Button onClick={() => { setSetup(null); setEnableError(null); }} sx={{ borderRadius: '10px', color: '#68776F' }}>
                      {t('common.cancel')}
                    </Button>
                  </Box>
                </form>
              </Box>
            )}
          </SectionCard>
        </Grid>

        <Grid item xs={12} lg={5}>
          <SectionCard
            icon={<LockOutlined sx={{ color: '#C4852A' }} />}
            title={t('pages.security.disableTitle')}
            subtitle={t('pages.security.disableDesc')}
          >
            {disableSuccess && <Alert severity="success" sx={{ mb: 2, borderRadius: '10px' }}>{disableSuccess}</Alert>}
            <FormError error={disableError} />
            <form onSubmit={onDisable}>
              <TextField
                fullWidth
                label={t('pages.security.password')}
                type="password"
                value={disablePassword}
                onChange={(e) => setDisablePassword(e.target.value)}
                sx={{ mb: 1.8 }}
              />
              <TextField
                fullWidth
                label={t('pages.security.disableOtpLabel')}
                value={disableOtp}
                onChange={(e) => setDisableOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                helperText={t('pages.security.disableOtpHint')}
                sx={{ mb: 2 }}
              />
              <Button type="submit" variant="outlined" color="warning" disabled={disableLoading || !disablePassword || disableOtp.length < 6}
                sx={{ borderRadius: '10px', fontWeight: 700 }}>
                {disableLoading ? <CircularProgress size={20} /> : t('pages.security.disableAction')}
              </Button>
            </form>

            <Divider sx={{ my: 2.5 }} />
            <Box sx={{ display: 'flex', gap: 1.2, alignItems: 'flex-start' }}>
              <VerifiedUser sx={{ color: '#557C68', fontSize: 20, mt: 0.2 }} />
              <Typography fontSize={12.5} color="text.secondary">
                {t('pages.security.note')}
              </Typography>
            </Box>
          </SectionCard>
        </Grid>
      </Grid>
    </PageHeader>
  );
}
