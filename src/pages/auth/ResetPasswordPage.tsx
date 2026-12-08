import { useState } from 'react';
import { Alert, Box, Button, TextField, Typography } from '@mui/material';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import AuthShell from '../../components/auth/AuthShell';
import { resetPassword } from '../../api/auth';
import { errorMessage } from '../../api/client';
import { useI18n } from '../../i18n';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

export default function ResetPasswordPage() {
  const { t } = useI18n();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [email, setEmail] = useState(params.get('email') || '');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    const normalizedEmail = email.trim();
    if (!emailRegex.test(normalizedEmail)) {
      setError(t('auth.invalidEmail'));
      return;
    }
    if (!/^\d{6}$/.test(otp.trim())) {
      setError(t('auth.invalidOtp'));
      return;
    }
    if (!passwordRegex.test(newPassword)) {
      setError(t('auth.weakPassword'));
      return;
    }
    if (newPassword !== confirmPassword) {
      setError(t('auth.confirmMismatch'));
      return;
    }
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await resetPassword({ email: normalizedEmail, otp: otp.trim(), newPassword });
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      setSuccess(t('auth.resetSuccess'));
      setTimeout(() => navigate('/login'), 1800);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title={t('auth.resetTitle')}
      subtitle={t('auth.resetSubtitle')}
    >
      {error && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: '12px', '& .MuiAlert-message': { width: '100%' } }}>
          <Typography fontSize={13} fontWeight={600}>{error}</Typography>
        </Alert>
      )}
      {success && <Alert severity="success" sx={{ mb: 2, borderRadius: '12px' }}>{success}</Alert>}

      <TextField
        fullWidth
        label={t('common.email')}
        margin="normal"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        autoComplete="email"
        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
      />
      <TextField
        fullWidth
        label={t('auth.otpLabel')}
        margin="normal"
        value={otp}
        onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
        inputProps={{ inputMode: 'numeric', maxLength: 6 }}
        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
      />
      <TextField
        fullWidth
        label={t('auth.newPassword')}
        type="password"
        margin="normal"
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
        helperText={t('auth.passwordHint')}
        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
      />
      <TextField
        fullWidth
        label={t('auth.confirmPasswordLabel')}
        type="password"
        margin="normal"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
      />
      <Button
        fullWidth
        variant="contained"
        onClick={onSubmit}
        disabled={loading}
        sx={{ mt: 2, py: 1.5, borderRadius: '12px', fontWeight: 700 }}
      >
        {loading ? t('common.loading') : t('auth.resetTitle')}
      </Button>

      <Box sx={{ mt: 2.5, textAlign: 'center' }}>
        <Typography fontSize={13} color="text.secondary">
          <Link to="/forgot-password" style={{ color: '#4F7A67', fontWeight: 700, textDecoration: 'none' }}>
            {t('auth.sendResetCode')}
          </Link>
        </Typography>
      </Box>
    </AuthShell>
  );
}
