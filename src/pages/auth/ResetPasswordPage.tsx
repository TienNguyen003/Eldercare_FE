import { useState } from 'react';
import type { FormEvent } from 'react';
import { Alert, Button, CircularProgress, TextField } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AuthShell from '../../components/auth/AuthShell';
import { resetPassword } from '../../api/auth';
import { errorMessage, storage } from '../../api/client';

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Vui lòng nhập địa chỉ email hợp lệ.');
      return;
    }
    if (!/^\d{6}$/.test(otp.trim())) {
      setError('Mã OTP phải gồm 6 chữ số.');
      return;
    }
    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      setError('Mật khẩu mới phải có ít nhất 8 ký tự, gồm cả chữ và số.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }

    setLoading(true);
    try {
      await resetPassword({ email: email.trim(), otp: otp.trim(), newPassword });
      // Reset mật khẩu làm mọi token cũ mất hiệu lực → xóa phiên hiện tại.
      storage.clear();
      setSuccess('Đặt lại mật khẩu thành công. Vui lòng đăng nhập lại.');
      setTimeout(() => navigate('/login', { replace: true }), 1800);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Đặt lại mật khẩu"
      subtitle="Nhập mã OTP đã nhận qua email và mật khẩu mới của bạn."
    >
      {success && <Alert severity="success" sx={{ mb: 2, borderRadius: '10px' }}>{success}</Alert>}
      {error && <Alert severity="error" sx={{ mb: 2, borderRadius: '10px' }}>{error}</Alert>}

      <form onSubmit={onSubmit}>
        <TextField
          fullWidth
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoFocus
          sx={{ mb: 1.8, '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
        />
        <TextField
          fullWidth
          label="Mã OTP (6 số)"
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
          inputProps={{ inputMode: 'numeric', maxLength: 6 }}
          sx={{ mb: 1.8, '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
        />
        <TextField
          fullWidth
          label="Mật khẩu mới"
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          helperText="Tối thiểu 8 ký tự, có ít nhất 1 chữ và 1 số."
          sx={{ mb: 1.8, '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
        />
        <TextField
          fullWidth
          label="Xác nhận mật khẩu"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
        />
        <Button
          fullWidth
          type="submit"
          variant="contained"
          disabled={loading}
          sx={{ mt: 2.5, py: 1.5, borderRadius: '10px', background: 'linear-gradient(135deg,#557C68,#739886)', fontWeight: 700 }}
        >
          {loading ? <CircularProgress size={20} color="inherit" /> : 'Đặt lại mật khẩu'}
        </Button>
      </form>
    </AuthShell>
  );
}
