import { useEffect, useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  CalendarMonth,
  Edit,
  Email,
  Lock,
  Person,
  Phone,
  Save,
  ShieldOutlined,
  Visibility,
  VisibilityOff,
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../../hooks/redux';
import { setCredentials } from '../../store/slices/authSlice';
import { useChangePasswordMutation, useGetMeQuery, useUpdateProfileMutation } from '../../store/api/apiSlice';
import type { User } from '../../types';
import { useI18n } from '../../i18n';

const cardSx = {
  borderRadius: '16px',
  border: '1px solid #E4EAE5',
  boxShadow: '0 8px 24px rgba(36,53,46,0.05)',
  overflow: 'hidden',
} as const;

const inputSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    bgcolor: '#FBFCFA',
    '&.Mui-focused': { bgcolor: '#fff' },
  },
} as const;

const primaryBtnSx = {
  borderRadius: '12px',
  background: 'linear-gradient(135deg, #557C68 0%, #739886 100%)',
  fontWeight: 700,
  px: 3,
  py: 1.1,
  boxShadow: '0 8px 20px rgba(79,122,103,0.28)',
  '&:hover': {
    background: 'linear-gradient(135deg, #456857 0%, #5f8a76 100%)',
    boxShadow: '0 10px 24px rgba(79,122,103,0.34)',
  },
} as const;

function formatDate(value?: string) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export default function ProfilePage() {
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const { data, isLoading } = useGetMeQuery();
  const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation();
  const [changePassword, { isLoading: isChangingPassword }] = useChangePasswordMutation();
  const [editMode, setEditMode] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [profileForm, setProfileForm] = useState({
    username: user?.username || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const currentUser = data?.data || user;

  useEffect(() => {
    if (!currentUser || editMode) return;
    setProfileForm({
      username: currentUser.username || '',
      email: currentUser.email || '',
      phone: currentUser.phone || '',
    });
  }, [currentUser, editMode]);

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');
    try {
      const res = await updateProfile(profileForm).unwrap();
      // Máy chủ cấp lại token khi username thay đổi -> đồng bộ lại phiên đăng nhập
      dispatch(setCredentials({ user: res.data.user, accessToken: res.data.accessToken, refreshToken: res.data.refreshToken }));
      setSuccessMsg(t('pages.profile.updateSuccess'));
      setEditMode(false);
    } catch {
      setErrorMsg(t('pages.profile.updateError'));
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setErrorMsg(t('pages.profile.passwordMismatch'));
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      setErrorMsg(t('pages.profile.passwordMin'));
      return;
    }
    try {
      await changePassword({
        oldPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword,
      }).unwrap();
      setSuccessMsg(t('pages.profile.passwordSuccess'));
      setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch {
      setErrorMsg(t('pages.profile.passwordError'));
    }
  };

  if (isLoading) {
    return <ProfileSkeleton />;
  }

  return (
    <Box sx={{ minHeight: '100%', bgcolor: '#F6F8F5', pb: 5 }}>
      <Container maxWidth="lg" sx={{ pt: { xs: 2.5, md: 4 } }}>
        <PageHeader />
        <ProfileHero user={currentUser} />

        {successMsg && (
          <Alert
            severity="success"
            onClose={() => setSuccessMsg('')}
            sx={{ mb: 2.5, borderRadius: '12px', border: '1px solid rgba(55,133,104,0.2)' }}
          >
            {successMsg}
          </Alert>
        )}
        {errorMsg && (
          <Alert
            severity="error"
            onClose={() => setErrorMsg('')}
            sx={{ mb: 2.5, borderRadius: '12px', border: '1px solid rgba(214,92,92,0.2)' }}
          >
            {errorMsg}
          </Alert>
        )}

        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <AccountOverviewCard user={currentUser} />
          </Grid>
          <Grid item xs={12} md={8}>
            <ProfileForm
              editMode={editMode}
              setEditMode={setEditMode}
              form={profileForm}
              setForm={setProfileForm}
              onSubmit={handleProfileUpdate}
              loading={isUpdating}
            />
            <PasswordForm
              form={passwordForm}
              setForm={setPasswordForm}
              onSubmit={handlePasswordChange}
              loading={isChangingPassword}
            />
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}

function PageHeader() {
  const { t } = useI18n();
  return (
    <Box sx={{ mb: 3 }}>
      <Typography
        sx={{
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: '#6C8578',
          mb: 0.8,
        }}
      >
        {t('pages.profile.kicker')}
      </Typography>
      <Typography variant="h4" fontWeight={800} color="#24352E" sx={{ lineHeight: 1.2, mb: 0.6 }}>
        {t('pages.profile.title')}
      </Typography>
      <Typography color="text.secondary" fontSize={14.5}>
        {t('pages.profile.subtitle')}
      </Typography>
    </Box>
  );
}

function ProfileHero({ user }: { user: User | null }) {
  const { t } = useI18n();
  const roles = user?.roles ?? [];
  const initial = user?.username?.[0]?.toUpperCase() || 'U';

  return (
    <Card sx={{ ...cardSx, mb: 3, position: 'relative' }}>
      <Box
        sx={{
          position: 'relative',
          px: { xs: 2.5, sm: 3.5, md: 4 },
          py: { xs: 3, md: 3.5 },
          background: 'linear-gradient(120deg, #2F4A40 0%, #557C68 45%, #7FA792 100%)',
          color: '#fff',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            width: 260,
            height: 260,
            borderRadius: '50%',
            right: -60,
            top: -100,
            bgcolor: 'rgba(255,255,255,0.08)',
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            width: 180,
            height: 180,
            borderRadius: '50%',
            right: 160,
            bottom: -90,
            bgcolor: 'rgba(255,255,255,0.06)',
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            width: 120,
            height: 120,
            borderRadius: '28px',
            left: { xs: -30, md: '38%' },
            top: -40,
            bgcolor: 'rgba(255,255,255,0.05)',
            transform: 'rotate(18deg)',
          }}
        />

        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2.5}
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          sx={{ position: 'relative', zIndex: 1 }}
        >
          <Box
            sx={{
              p: '4px',
              borderRadius: '24px',
              background: 'linear-gradient(135deg, rgba(255,255,255,0.95), rgba(255,255,255,0.35))',
              boxShadow: '0 10px 30px rgba(0,0,0,0.18)',
              flexShrink: 0,
            }}
          >
            <Avatar
              sx={{
                width: { xs: 84, md: 96 },
                height: { xs: 84, md: 96 },
                borderRadius: '20px',
                background: 'linear-gradient(135deg, #F3F8F5 0%, #DCEAE2 100%)',
                color: '#3F6250',
                fontSize: { xs: 34, md: 40 },
                fontWeight: 800,
              }}
            >
              {initial}
            </Avatar>
          </Box>

          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mb: 0.8 }}>
              <Typography variant="h5" fontWeight={800} sx={{ color: '#fff', lineHeight: 1.2 }}>
                {user?.username || t('common.users')}
              </Typography>
              <Chip
                label={user?.active === false ? t('pages.profile.inactive') : t('pages.profile.active')}
                size="small"
                sx={{
                  bgcolor: user?.active === false ? 'rgba(255,255,255,0.18)' : 'rgba(183, 255, 219, 0.2)',
                  color: '#F3FBF7',
                  fontWeight: 700,
                  border: '1px solid rgba(255,255,255,0.22)',
                  backdropFilter: 'blur(4px)',
                }}
              />
            </Stack>

            <Typography sx={{ color: 'rgba(240,248,244,0.88)', fontSize: 14, mb: 1.6 }}>
              ElderCare
            </Typography>

            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {roles.length > 0 ? (
                roles.map((r) => (
                  <Chip
                    key={r.id}
                    label={r.name}
                    size="small"
                    icon={<ShieldOutlined sx={{ fontSize: 15, color: '#EAF6F0 !important' }} />}
                    sx={{
                      bgcolor: 'rgba(255,255,255,0.14)',
                      color: '#F6FBF8',
                      fontWeight: 600,
                      border: '1px solid rgba(255,255,255,0.2)',
                      '& .MuiChip-icon': { ml: '6px' },
                    }}
                  />
                ))
              ) : (
                <Chip
                  label={t('pages.profile.noRole')}
                  size="small"
                  sx={{ bgcolor: 'rgba(255,255,255,0.14)', color: '#F6FBF8', border: '1px solid rgba(255,255,255,0.2)' }}
                />
              )}
            </Stack>
          </Box>

          <Stack
            spacing={1}
            sx={{
              minWidth: { xs: '100%', sm: 240 },
              p: 1.5,
              borderRadius: '14px',
              bgcolor: 'rgba(255,255,255,0.1)',
              border: '1px solid rgba(255,255,255,0.16)',
              backdropFilter: 'blur(6px)',
            }}
          >
            <HeroMeta icon={<Email sx={{ fontSize: 17 }} />} label={t('common.email')} value={user?.email || '—'} />
            <HeroMeta icon={<Phone sx={{ fontSize: 17 }} />} label={t('common.phone')} value={user?.phone || '—'} />
          </Stack>
        </Stack>
      </Box>
    </Card>
  );
}

function HeroMeta({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, minWidth: 0 }}>
      <Box
        sx={{
          width: 30,
          height: 30,
          borderRadius: '9px',
          bgcolor: 'rgba(255,255,255,0.14)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#ECF7F1',
          flexShrink: 0,
        }}
      >
        {icon}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontSize: 10.5, color: 'rgba(236,247,241,0.72)', lineHeight: 1.2 }}>{label}</Typography>
        <Typography sx={{ fontSize: 13, fontWeight: 600, color: '#F7FBF9' }} noWrap title={value}>
          {value}
        </Typography>
      </Box>
    </Box>
  );
}

function AccountOverviewCard({ user }: { user: User | null }) {
  const { t } = useI18n();
  const rows = [
    { icon: <Person sx={{ fontSize: 18 }} />, label: t('pages.profile.username'), value: user?.username || '—' },
    { icon: <Email sx={{ fontSize: 18 }} />, label: t('common.email'), value: user?.email || '—' },
    { icon: <Phone sx={{ fontSize: 18 }} />, label: t('common.phone'), value: user?.phone || '—' },
    { icon: <CalendarMonth sx={{ fontSize: 18 }} />, label: t('pages.profile.joined'), value: formatDate(user?.createdAt) },
  ];

  return (
    <Card sx={{ ...cardSx, height: '100%' }}>
      <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
        <Typography variant="h6" fontWeight={800} color="#24352E" sx={{ mb: 0.5 }}>
          {t('pages.profile.accountStatus')}
        </Typography>
        <Typography color="text.secondary" fontSize={13.5} sx={{ mb: 2.5 }}>
          {t('pages.profile.personalInfoDesc')}
        </Typography>

        <Stack spacing={1.25}>
          {rows.map((row) => (
            <Box
              key={row.label}
              sx={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 1.5,
                p: 1.4,
                borderRadius: '14px',
                bgcolor: '#F7F9F7',
                border: '1px solid #EDF1EE',
                transition: 'all 0.18s ease',
                '&:hover': { bgcolor: '#F2F7F4', borderColor: '#DCE8E2' },
              }}
            >
              <Box
                sx={{
                  width: 38,
                  height: 38,
                  borderRadius: '12px',
                  bgcolor: 'rgba(85,124,104,0.1)',
                  color: '#557C68',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {row.icon}
              </Box>
              <Box sx={{ minWidth: 0, pt: 0.1 }}>
                <Typography
                  fontSize={11}
                  color="text.secondary"
                  textTransform="uppercase"
                  fontWeight={700}
                  letterSpacing="0.05em"
                >
                  {row.label}
                </Typography>
                <Typography fontSize={14} fontWeight={600} color="#24352E" sx={{ mt: 0.35, wordBreak: 'break-word' }}>
                  {row.value}
                </Typography>
              </Box>
            </Box>
          ))}
        </Stack>

        <Divider sx={{ my: 2.5 }} />

        <Box
          sx={{
            p: 1.6,
            borderRadius: '14px',
            background: 'linear-gradient(135deg, rgba(85,124,104,0.08), rgba(169,199,184,0.12))',
            border: '1px solid rgba(85,124,104,0.12)',
          }}
        >
          <Stack direction="row" spacing={1.2} alignItems="flex-start">
            <ShieldOutlined sx={{ color: '#557C68', fontSize: 20, mt: 0.1 }} />
            <Box>
              <Typography fontSize={13.5} fontWeight={700} color="#2F4A40">
                {t('pages.profile.changePassword')}
              </Typography>
              <Typography fontSize={12.5} color="text.secondary" sx={{ mt: 0.4, lineHeight: 1.6 }}>
                {t('pages.profile.changePasswordDesc')}
              </Typography>
            </Box>
          </Stack>
        </Box>
      </CardContent>
    </Card>
  );
}

function ProfileForm({
  editMode,
  setEditMode,
  form,
  setForm,
  onSubmit,
  loading,
}: {
  editMode: boolean;
  setEditMode: (v: boolean) => void;
  form: { username: string; email: string; phone: string };
  setForm: (v: { username: string; email: string; phone: string }) => void;
  onSubmit: (e: React.FormEvent) => void;
  loading: boolean;
}) {
  const { t } = useI18n();
  return (
    <Card sx={{ ...cardSx, mb: 3 }}>
      <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          spacing={2}
          sx={{ mb: 3 }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: '14px',
                background: 'linear-gradient(135deg, rgba(85,124,104,0.14), rgba(115,152,134,0.18))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#557C68',
              }}
            >
              <Person sx={{ fontSize: 22 }} />
            </Box>
            <Box>
              <Typography variant="h6" fontWeight={800} color="#24352E">
                {t('pages.profile.personalInfo')}
              </Typography>
              <Typography fontSize={13} color="text.secondary">
                {t('pages.profile.personalInfoDesc')}
              </Typography>
            </Box>
          </Box>

          {!editMode && (
            <Button
              variant="outlined"
              startIcon={<Edit />}
              onClick={() => setEditMode(true)}
              sx={{
                borderRadius: '12px',
                borderColor: '#D7E3DC',
                color: '#4E6A5D',
                fontWeight: 700,
                bgcolor: '#fff',
                px: 2.2,
                '&:hover': { borderColor: '#557C68', color: '#557C68', bgcolor: 'rgba(79,122,103,0.04)' },
              }}
            >
              {t('pages.profile.edit')}
            </Button>
          )}
        </Stack>

        <Box component="form" onSubmit={onSubmit}>
          <Grid container spacing={2.2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label={t('pages.profile.username')}
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                disabled={!editMode}
                placeholder={t('pages.profile.username')}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Person sx={{ fontSize: 20, color: '#7A8A83' }} />
                    </InputAdornment>
                  ),
                }}
                sx={inputSx}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label={t('common.email')}
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                disabled={!editMode}
                placeholder="name@example.com"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Email sx={{ fontSize: 20, color: '#7A8A83' }} />
                    </InputAdornment>
                  ),
                }}
                sx={inputSx}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label={t('common.phone')}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                disabled={!editMode}
                placeholder={t('common.phone')}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Phone sx={{ fontSize: 20, color: '#7A8A83' }} />
                    </InputAdornment>
                  ),
                }}
                sx={inputSx}
              />
            </Grid>

            {editMode && (
              <Grid item xs={12}>
                <Divider sx={{ mb: 2 }} />
                <Stack direction="row" spacing={1.5} justifyContent="flex-end">
                  <Button
                    variant="outlined"
                    onClick={() => setEditMode(false)}
                    sx={{ borderRadius: '12px', px: 2.5, color: '#5F6F68', borderColor: '#D7DFDA' }}
                  >
                    {t('common.cancel')}
                  </Button>
                  <Button type="submit" variant="contained" startIcon={<Save />} disabled={loading} sx={primaryBtnSx}>
                    {loading ? t('common.saving') : t('pages.profile.saveChanges')}
                  </Button>
                </Stack>
              </Grid>
            )}
          </Grid>
        </Box>
      </CardContent>
    </Card>
  );
}

function PasswordForm({
  form,
  setForm,
  onSubmit,
  loading,
}: {
  form: { oldPassword: string; newPassword: string; confirmPassword: string };
  setForm: (v: { oldPassword: string; newPassword: string; confirmPassword: string }) => void;
  onSubmit: (e: React.FormEvent) => void;
  loading: boolean;
}) {
  const { t } = useI18n();
  const [show, setShow] = useState({ old: false, new: false, confirm: false });

  const toggle = (key: 'old' | 'new' | 'confirm') => setShow((s) => ({ ...s, [key]: !s[key] }));

  const adornment = (key: 'old' | 'new' | 'confirm', visible: boolean) => (
    <InputAdornment position="end">
      <IconButton onClick={() => toggle(key)} edge="end" aria-label={visible ? 'Hide password' : 'Show password'}>
        {visible ? <VisibilityOff sx={{ fontSize: 20 }} /> : <Visibility sx={{ fontSize: 20 }} />}
      </IconButton>
    </InputAdornment>
  );

  return (
    <Card sx={cardSx}>
      <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: '14px',
              background: 'linear-gradient(135deg, rgba(85,124,104,0.14), rgba(115,152,134,0.18))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#557C68',
            }}
          >
            <Lock sx={{ fontSize: 22 }} />
          </Box>
          <Box>
            <Typography variant="h6" fontWeight={800} color="#24352E">
              {t('pages.profile.changePassword')}
            </Typography>
            <Typography fontSize={13} color="text.secondary">
              {t('pages.profile.changePasswordDesc')}
            </Typography>
          </Box>
        </Box>

        <Box
          sx={{
            mt: 2.5,
            mb: 2.5,
            p: 1.5,
            borderRadius: '12px',
            bgcolor: '#F7F9F7',
            border: '1px dashed #D7E3DC',
          }}
        >
          <Typography fontSize={12.5} color="text.secondary">
            {t('pages.profile.passwordHint')}
          </Typography>
        </Box>

        <Box component="form" onSubmit={onSubmit}>
          <Grid container spacing={2.2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label={t('pages.profile.currentPassword')}
                type={show.old ? 'text' : 'password'}
                value={form.oldPassword}
                onChange={(e) => setForm({ ...form, oldPassword: e.target.value })}
                required
                placeholder={t('pages.profile.currentPassword')}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock sx={{ fontSize: 20, color: '#7A8A83' }} />
                    </InputAdornment>
                  ),
                  endAdornment: adornment('old', show.old),
                }}
                sx={inputSx}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label={t('pages.profile.newPassword')}
                type={show.new ? 'text' : 'password'}
                value={form.newPassword}
                onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
                required
                inputProps={{ minLength: 6 }}
                placeholder={t('pages.profile.passwordHint')}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock sx={{ fontSize: 20, color: '#7A8A83' }} />
                    </InputAdornment>
                  ),
                  endAdornment: adornment('new', show.new),
                }}
                sx={inputSx}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label={t('pages.profile.confirmNewPassword')}
                type={show.confirm ? 'text' : 'password'}
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                required
                placeholder={t('pages.profile.confirmNewPassword')}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock sx={{ fontSize: 20, color: '#7A8A83' }} />
                    </InputAdornment>
                  ),
                  endAdornment: adornment('confirm', show.confirm),
                }}
                sx={inputSx}
              />
            </Grid>
            <Grid item xs={12}>
              <Divider sx={{ mb: 2 }} />
              <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', sm: 'center' }} spacing={1.5}>
                <Typography fontSize={12.5} color="text.secondary">
                  {t('pages.profile.changePasswordDesc')}
                </Typography>
                <Button type="submit" variant="contained" startIcon={<Lock />} disabled={loading} sx={primaryBtnSx}>
                  {loading ? t('common.saving') : t('pages.profile.updatePassword')}
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </Box>
      </CardContent>
    </Card>
  );
}

function ProfileSkeleton() {
  return (
    <Box sx={{ minHeight: '100%', bgcolor: '#F6F8F5', pb: 5 }}>
      <Container maxWidth="lg" sx={{ pt: { xs: 2.5, md: 4 } }}>
        <Skeleton variant="text" width={120} height={24} />
        <Skeleton variant="text" width={280} height={48} sx={{ mb: 0.5 }} />
        <Skeleton variant="text" width={420} height={24} sx={{ mb: 3 }} />
        <Skeleton variant="rounded" height={180} sx={{ borderRadius: '16px', mb: 3 }} />
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Skeleton variant="rounded" height={420} sx={{ borderRadius: '16px' }} />
          </Grid>
          <Grid item xs={12} md={8}>
            <Skeleton variant="rounded" height={280} sx={{ borderRadius: '16px', mb: 3 }} />
            <Skeleton variant="rounded" height={340} sx={{ borderRadius: '16px' }} />
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
