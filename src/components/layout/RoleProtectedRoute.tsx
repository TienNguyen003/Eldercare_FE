import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Box, Button, Typography } from '@mui/material';
import { useAppSelector } from '../../hooks/redux';
import { canAccessPath, getDefaultRouteForRole, getPrimaryRole } from '../../utils/roles';

export default function RoleProtectedRoute() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAppSelector((s) => s.auth.user);
  const role = getPrimaryRole(user);

  if (canAccessPath(role, location.pathname)) {
    return <Outlet />;
  }

  const fallback = getDefaultRouteForRole(role);

  // Nếu route mặc định của chính vai trò cũng bị chặn (cấu hình lỗi) thì hiển thị thông báo.
  if (!canAccessPath(role, fallback) || fallback === location.pathname) {
    return (
      <Box sx={{ py: 8, textAlign: 'center' }}>
        <Typography variant="h5" fontWeight={700} gutterBottom>
          Không có quyền truy cập
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          Tài khoản của bạn không có quyền xem trang này.
        </Typography>
        <Button variant="contained" onClick={() => navigate('/profile', { replace: true })}>
          Về trang cá nhân
        </Button>
      </Box>
    );
  }

  return <Navigate to={fallback} replace />;
}
