import { useState } from 'react';
import type { FormEvent } from 'react';
import { Alert, Button, CircularProgress, TextField, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import AuthShell from '../../components/auth/AuthShell';
import { forgotPassword } from '../../api/auth';
import { errorMessage } from '../../api/client';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Vui lòng nhập địa chỉ email hợp lệ.');
      return;
    }
    setLoading(true);
    try {
      await forgotPassword({ email: email.trim() });
      // Backend luôn trả 200 để chống dò email → hiển thị thông báo trung tính.
      setMessage('Nếu email tồn tại, mã đặt lại mật khẩu đã được gửi. Vui lòng kiểm tra hộp thư.');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Quên mật khẩu"
      subtitle="Nhập email đã đăng ký. Chúng tôi sẽ gửi mã OTP để đặt lại mật khẩu."
    >
      {message && (
        <Alert severity="success" sx={{ mb: 2, borderRadius: '12px' }}>
          {message}
        </Alert>
      )}
      {error && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: '12px' }}>
          {error}
        </Alert>
      )}

      <form onSubmit={onSubmit}>
        <TextField
          fullWidth
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoFocus
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
        />
        <Button
          fullWidth
          type="submit"
          variant="contained"
          disabled={loading}
          sx={{ mt: 2.5, py: 1.5, borderRadius: '12px', background: 'linear-gradient(135deg,#557C68,#7FA38A)', fontWeight: 700 }}
        >
          {loading ? <CircularProgress size={20} color="inherit" /> : 'Gửi mã đặt lại'}
        </Button>
      </form>

      <Typography fontSize={13} color="text.secondary" mt={2.5} textAlign="center">
        Đã có mã OTP?{' '}
        <Link to="/reset-password" style={{ color: '#557C68', fontWeight: 700, textDecoration: 'none' }}>
          Đặt lại mật khẩu
        </Link>
      </Typography>
    </AuthShell>
  );
}
