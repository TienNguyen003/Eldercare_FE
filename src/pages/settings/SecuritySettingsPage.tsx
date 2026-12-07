import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  Alert, Box, Button, CircularProgress, Divider, Grid, MenuItem, TextField, Typography,
} from '@mui/material';
import { LockOutlined, Security, VerifiedUser } from '@mui/icons-material';
import PageHeader from '../../components/common/PageHeader';
import { FormError, SectionCard } from '../../components/v1/ui';
import { disableTwoFactor, enableTwoFactor, verifyTwoFactor } from '../../api/auth';
import type { TwoFactorMethod, TwoFactorSetup } from '../../types/eldercare';
import { useAppDispatch, useAppSelector } from '../../hooks/redux';
import { setCredentials } from '../../store/slices/authSlice';

export default function SecuritySettingsPage() {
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
      setEnableSuccess('Đã bật xác thực 2 lớp thành công.');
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
      setDisableSuccess('Đã tắt xác thực 2 lớp.');
      setDisablePassword('');
      setDisableOtp('');
    } catch (err) {
      setDisableError(err);
    } finally {
      setDisableLoading(false);
    }
  };

  return (
    <PageHeader title="Bảo mật tài khoản" subtitle="Quản lý xác thực 2 lớp (2FA) cho tài khoản của bạn">
      <Grid container spacing={3}>
        <Grid item xs={12} lg={7}>
          <SectionCard
            icon={<Security sx={{ color: '#557C68' }} />}
            title="Bật xác thực 2 lớp"
            subtitle="Bảo vệ tài khoản bằng OTP qua email hoặc ứng dụng Authenticator"
          >
            <Alert severity="info" sx={{ mb: 2, borderRadius: '12px' }}>
              Tài khoản hiện tại: <strong>{user?.username}</strong>{user?.email ? ` — ${user.email}` : ''}
            </Alert>

            {enableSuccess && <Alert severity="success" sx={{ mb: 2, borderRadius: '12px' }}>{enableSuccess}</Alert>}
            <FormError error={enableError} />

            {!setup ? (
              <form onSubmit={onEnable}>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={5}>
                    <TextField select fullWidth label="Phương thức" value={method} onChange={(e) => setMethod(e.target.value as TwoFactorMethod)}>
                      <MenuItem value="EMAIL">OTP qua email</MenuItem>
                      <MenuItem value="TOTP">Ứng dụng Authenticator (TOTP)</MenuItem>
                    </TextField>
                  </Grid>
                  <Grid item xs={12} sm={7}>
                    <TextField
                      fullWidth
                      label="Mật khẩu hiện tại"
                      type="password"
                      value={enablePassword}
                      onChange={(e) => setEnablePassword(e.target.value)}
                      required
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <Button type="submit" variant="contained" disabled={enableLoading || !enablePassword}
                      sx={{ borderRadius: '12px', background: 'linear-gradient(135deg,#557C68,#7FA38A)', fontWeight: 700 }}>
                      {enableLoading ? <CircularProgress size={20} color="inherit" /> : 'Tiếp tục'}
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
                        <Box component="img" src={setup.qrCodeUrl} alt="QR 2FA" sx={{ width: '100%', maxWidth: 220, borderRadius: '12px', border: '1px solid #E5E7EB', bgcolor: '#fff', p: 1 }} />
                      ) : (
                        <Alert severity="warning">Không có mã QR. Hãy nhập secret thủ công.</Alert>
                      )}
                    </Grid>
                    <Grid item xs={12} sm={7}>
                      <Typography fontSize={13} color="text.secondary" mb={1}>
                        Quét mã QR bằng Google Authenticator / Microsoft Authenticator, sau đó nhập mã 6 số.
                      </Typography>
                      {setup.secret && (
                        <Box sx={{ p: 1.5, borderRadius: '10px', bgcolor: '#F8FAFC', border: '1px solid #E5E7EB', fontFamily: 'monospace', fontSize: 12.5, wordBreak: 'break-all', mb: 1.5 }}>
                          {setup.secret}
                        </Box>
                      )}
                    </Grid>
                  </Grid>
                ) : (
                  <Alert severity="info" sx={{ mb: 2, borderRadius: '12px' }}>
                    Mã xác nhận đã được gửi tới email <strong>{setup.otpSentTo || 'của bạn'}</strong>.
                  </Alert>
                )}

                <form onSubmit={onVerify}>
                  <TextField
                    fullWidth
                    label="Mã xác nhận 6 số"
                    value={verifyOtp}
                    onChange={(e) => setVerifyOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    inputProps={{ inputMode: 'numeric', maxLength: 6, style: { letterSpacing: 5, fontSize: 18 } }}
                    sx={{ mt: 1, mb: 2 }}
                  />
                  <Box sx={{ display: 'flex', gap: 1.2 }}>
                    <Button type="submit" variant="contained" disabled={verifyLoading || verifyOtp.length < 6}
                      sx={{ borderRadius: '12px', background: 'linear-gradient(135deg,#557C68,#7FA38A)', fontWeight: 700 }}>
                      {verifyLoading ? <CircularProgress size={20} color="inherit" /> : 'Xác nhận & bật 2FA'}
                    </Button>
                    <Button onClick={() => { setSetup(null); setEnableError(null); }} sx={{ borderRadius: '12px', color: '#64748B' }}>
                      Hủy
                    </Button>
                  </Box>
                </form>
              </Box>
            )}
          </SectionCard>
        </Grid>

        <Grid item xs={12} lg={5}>
          <SectionCard
            icon={<LockOutlined sx={{ color: '#D97706' }} />}
            title="Tắt xác thực 2 lớp"
            subtitle="Cần mật khẩu và mã OTP hiện tại"
          >
            {disableSuccess && <Alert severity="success" sx={{ mb: 2, borderRadius: '12px' }}>{disableSuccess}</Alert>}
            <FormError error={disableError} />
            <form onSubmit={onDisable}>
              <TextField
                fullWidth
                label="Mật khẩu"
                type="password"
                value={disablePassword}
                onChange={(e) => setDisablePassword(e.target.value)}
                sx={{ mb: 1.8 }}
              />
              <TextField
                fullWidth
                label="Mã OTP hiện tại"
                value={disableOtp}
                onChange={(e) => setDisableOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                helperText="Với TOTP: mã từ ứng dụng Authenticator. Với EMAIL: OTP đăng nhập gần nhất."
                sx={{ mb: 2 }}
              />
              <Button type="submit" variant="outlined" color="warning" disabled={disableLoading || !disablePassword || disableOtp.length < 6}
                sx={{ borderRadius: '12px', fontWeight: 700 }}>
                {disableLoading ? <CircularProgress size={20} /> : 'Tắt 2FA'}
              </Button>
            </form>

            <Divider sx={{ my: 2.5 }} />
            <Box sx={{ display: 'flex', gap: 1.2, alignItems: 'flex-start' }}>
              <VerifiedUser sx={{ color: '#557C68', fontSize: 20, mt: 0.2 }} />
              <Typography fontSize={12.5} color="text.secondary">
                Khi bật 2FA, mỗi lần đăng nhập bạn cần thêm một mã xác nhận. Nếu mất thiết bị TOTP, hãy liên hệ quản trị viên.
              </Typography>
            </Box>
          </SectionCard>
        </Grid>
      </Grid>
    </PageHeader>
  );
}
