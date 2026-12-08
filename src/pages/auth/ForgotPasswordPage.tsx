import { useState } from 'react';
import { Alert, Box, Button, TextField, Typography } from '@mui/material';
import { useNavigate, Link } from 'react-router-dom';
import AuthShell from '../../components/auth/AuthShell';
import { forgotPassword } from '../../api/auth';
import { errorMessage } from '../../api/client';
import { useI18n } from '../../i18n';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    const normalizedEmail = email.trim();
    if (!emailRegex.test(normalizedEmail)) {
      setError(t('auth.invalidEmail'));
      return;
    }
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await forgotPassword({ email: normalizedEmail });
      setSuccess(t('auth.resetCodeSent'));
      setTimeout(() => navigate(`/reset-password?email=${encodeURIComponent(normalizedEmail)}`), 1200);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title={t('auth.forgotTitle')}
      subtitle={t('auth.forgotSubtitle')}
    >
      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2, borderRadius: '12px', '& .MuiAlert-message': { width: '100%' } }}
        >
          <Typography fontSize={13} fontWeight={600}>{error}</Typography>
        </Alert>
      )}
      {success && <Alert severity="success" sx={{ mb: 2, borderRadius: '12px' }}>{success}</Alert>}

      <TextField
        fullWidth
        label={t('common.email')}
        margin="normal"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          if (error) setError('');
        }}
        error={Boolean(error) && !success}
        autoComplete="email"
        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
      />
      <Button
        fullWidth
        variant="contained"
        onClick={onSubmit}
        disabled={loading}
        sx={{ mt: 2, py: 1.5, borderRadius: '12px', fontWeight: 700 }}
      >
        {loading ? t('common.loading') : t('auth.sendResetCode')}
      </Button>

      <Box sx={{ mt: 2.5, textAlign: 'center' }}>
        <Typography fontSize={13} color="text.secondary">
          {t('auth.haveOtp')}{' '}
          <Link to="/reset-password" style={{ color: '#4F7A67', fontWeight: 700, textDecoration: 'none' }}>
            {t('auth.resetTitle')}
          </Link>
        </Typography>
      </Box>
    </AuthShell>
  );
}
