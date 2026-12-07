import { useCallback, useEffect, useState } from 'react';
import {
  Alert, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent,
  DialogTitle, Grid, MenuItem, TextField, Typography,
} from '@mui/material';
import {
  Add, CheckCircle, Description, Gavel, Lock, Refresh, Send,
} from '@mui/icons-material';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import { FormError } from '../../components/v1/ui';
import { createConsent, getConsentsByElderly, signConsent } from '../../api/family';
import { errorMessage } from '../../api/client';
import { useElderlyOptions } from '../../hooks/useElderlyOptions';
import { formatVnDateTime } from '../../utils/datetime';
import type { ConsentType, ElectronicConsent } from '../../types/eldercare';

const CONSENT_TYPES: Record<string, string> = {
  CARE_PLAN_CHANGE: 'Thay đổi kế hoạch chăm sóc',
  SERVICE_TERMS: 'Điều khoản dịch vụ',
  DATA_SHARING: 'Chia sẻ dữ liệu',
  MEDICAL_TREATMENT: 'Điều trị y tế',
  OTHER: 'Khác',
};

const STATUS_META: Record<string, { label: string; color: string; bg: string }> = {
  PENDING: { label: 'Chờ ký', color: '#D97706', bg: '#FFFBEB' },
  SIGNED: { label: 'Đã ký', color: '#059669', bg: '#ECFDF5' },
  EXPIRED: { label: 'Hết hạn', color: '#DC2626', bg: '#FEF2F2' },
  REVOKED: { label: 'Đã thu hồi', color: '#64748B', bg: '#F1F5F9' },
};

function ConsentStatusChip({ status }: { status: string }) {
  const meta = STATUS_META[status] ?? { label: status, color: '#64748B', bg: '#F1F5F9' };
  return <Chip size="small" label={meta.label} sx={{ bgcolor: meta.bg, color: meta.color, fontWeight: 700, fontSize: 11, borderRadius: '9px' }} />;
}

export default function ConsentsPage() {
  const [searchParams] = useSearchParams();
  const queryElderlyId = Number(searchParams.get('elderlyId') ?? '');
  const { elderlies } = useElderlyOptions();
  const [elderlyId, setElderlyId] = useState<number | ''>(Number.isFinite(queryElderlyId) && queryElderlyId > 0 ? queryElderlyId : '');
  const [consents, setConsents] = useState<ElectronicConsent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    consentType: 'CARE_PLAN_CHANGE',
    title: '',
    content: '',
    carePlanId: '',
    expiresAt: '',
    requireOtp: true,
  });
  const [createError, setCreateError] = useState('');
  const [creating, setCreating] = useState(false);

  const [signTarget, setSignTarget] = useState<ElectronicConsent | null>(null);
  const [otp, setOtp] = useState('');
  const [signedName, setSignedName] = useState('');
  const [signError, setSignError] = useState('');
  const [signing, setSigning] = useState(false);

  useEffect(() => {
    if (elderlyId === '' && elderlies.length > 0) setElderlyId(elderlies[0].id);
  }, [elderlies, elderlyId]);

  const load = useCallback(async () => {
    if (!elderlyId) return;
    setLoading(true);
    setError('');
    try {
      setConsents((await getConsentsByElderly(Number(elderlyId))) ?? []);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [elderlyId]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setCreateForm({
      consentType: 'CARE_PLAN_CHANGE',
      title: '',
      content: '',
      carePlanId: '',
      expiresAt: '',
      requireOtp: true,
    });
    setCreateError('');
    setCreateOpen(true);
  };

  const submitCreate = async () => {
    if (!elderlyId) {
      setCreateError('Vui lòng chọn người cao tuổi.');
      return;
    }
    if (!createForm.title.trim() || !createForm.content.trim()) {
      setCreateError('Vui lòng nhập tiêu đề và nội dung văn bản.');
      return;
    }
    setCreating(true);
    setCreateError('');
    try {
      const created = await createConsent({
        elderlyId: Number(elderlyId),
        consentType: createForm.consentType as ConsentType,
        title: createForm.title.trim(),
        content: createForm.content.trim(),
        carePlanId: createForm.carePlanId ? Number(createForm.carePlanId) : null,
        expiresAt: createForm.expiresAt ? `${createForm.expiresAt}T23:59:59` : undefined,
        requireOtp: createForm.requireOtp,
      });
      setCreateOpen(false);
      setNotice(
        created.otpSentTo
          ? `Đã tạo văn bản và gửi OTP tới ${created.otpSentTo}.`
          : 'Đã tạo văn bản đồng ý điện tử.',
      );
      await load();
    } catch (err) {
      setCreateError(errorMessage(err));
    } finally {
      setCreating(false);
    }
  };

  const openSign = (consent: ElectronicConsent) => {
    setSignTarget(consent);
    setOtp('');
    setSignedName(consent.signedName || '');
    setSignError('');
  };

  const submitSign = async () => {
    if (!signTarget) return;
    if (!otp.trim()) {
      setSignError('Vui lòng nhập mã OTP được gửi tới email/số điện thoại.');
      return;
    }
    setSigning(true);
    setSignError('');
    try {
      await signConsent(signTarget.id, { otp: otp.trim(), signedName: signedName || undefined });
      setSignTarget(null);
      setNotice(`Đã ký văn bản "${signTarget.title}".`);
      await load();
    } catch (err) {
      setSignError(errorMessage(err));
    } finally {
      setSigning(false);
    }
  };

  return (
    <PageHeader
      title="Văn bản đồng ý điện tử"
      subtitle="Tạo, gửi OTP và ký số văn bản đồng ý của gia đình"
      badge="F07"
      action={{ label: 'Tạo văn bản', onClick: openCreate, icon: <Add /> }}
    >
      <Card sx={{ borderRadius: '20px', border: '1px solid #E5E7EB', mb: 2.5 }}>
        <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
          <Grid container spacing={1.5} alignItems="center">
            <Grid item xs={12} sm={5} md={4}>
              <TextField select fullWidth label="Người cao tuổi" value={elderlyId} onChange={(e) => setElderlyId(Number(e.target.value))}>
                {elderlies.map((e) => <MenuItem key={e.id} value={e.id}>{e.fullName}{e.code ? ` (${e.code})` : ''}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={6} sm={3} md={2}>
              <Button fullWidth variant="outlined" startIcon={<Refresh />} onClick={load} sx={{ borderRadius: '11px', height: 56 }}>Làm mới</Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {error && <FormError error={error} />}
      {notice && <Alert severity="success" sx={{ mb: 2, borderRadius: '12px' }} onClose={() => setNotice('')}>{notice}</Alert>}

      <Grid container spacing={2.5}>
        {loading ? (
          <Grid item xs={12}><Typography color="text.secondary" py={4} textAlign="center">Đang tải…</Typography></Grid>
        ) : consents.length === 0 ? (
          <Grid item xs={12}>
            <Card sx={{ borderRadius: '20px', border: '1px solid #E5E7EB', p: 5, textAlign: 'center' }}>
              <Gavel sx={{ fontSize: 42, color: '#94A3B8', mb: 1 }} />
              <Typography fontWeight={700}>Chưa có văn bản đồng ý</Typography>
              <Typography fontSize={13} color="text.secondary">Tạo văn bản mới để gửi tới gia đình xác nhận.</Typography>
            </Card>
          </Grid>
        ) : consents.map((c) => (
          <Grid item xs={12} md={6} key={c.id}>
            <Card sx={{ borderRadius: '18px', border: '1px solid #E5E7EB', height: '100%' }}>
              <CardContent sx={{ p: 2.2, '&:last-child': { pb: 2.2 } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 0.6 }}>
                  <Description sx={{ fontSize: 18, color: '#557C68' }} />
                  <Typography fontWeight={800} fontSize={14} sx={{ flex: 1 }}>{c.title}</Typography>
                  <ConsentStatusChip status={c.status} />
                </Box>
                <Typography fontSize={12} color="text.disabled" mb={1}>
                  {CONSENT_TYPES[c.consentType] ?? c.consentType} · phiên bản {c.version} · {formatVnDateTime(c.createdAt)}
                </Typography>
                <Typography
                  fontSize={12.5}
                  color="text.secondary"
                  sx={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', mb: 1 }}
                >
                  {c.contentSnapshot}
                </Typography>
                {c.expiresAt && <Typography fontSize={11.5} color="text.disabled">Hết hạn: {formatVnDateTime(c.expiresAt)}</Typography>}
                {c.signedName && <Typography fontSize={12} color="#059669">Đã ký bởi {c.signedName} · {formatVnDateTime(c.signedAt)}</Typography>}
                {c.signatureHash && (
                  <Typography fontSize={10.5} color="text.disabled" sx={{ wordBreak: 'break-all', mt: 0.4 }}>
                    Hash: {c.signatureHash}
                  </Typography>
                )}
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 1.5 }}>
                  {c.status === 'PENDING' && (
                    <Button size="small" variant="contained" startIcon={<Lock sx={{ fontSize: 15 }} />} onClick={() => openSign(c)} sx={{ textTransform: 'none', borderRadius: '10px', background: 'linear-gradient(135deg,#557C68,#7FA38A)' }}>
                      Ký OTP
                    </Button>
                  )}
                  {c.status === 'SIGNED' && <Chip size="small" icon={<CheckCircle sx={{ fontSize: 14 }} />} label="Hoàn tất" sx={{ bgcolor: '#ECFDF5', color: '#059669', fontWeight: 700 }} />}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle fontWeight={800}>Tạo văn bản đồng ý</DialogTitle>
        <DialogContent dividers>
          {createError && <FormError error={createError} />}
          <Grid container spacing={1.8} sx={{ pt: 0.5 }}>
            <Grid item xs={12} sm={6}>
              <TextField select fullWidth label="Người cao tuổi" value={elderlyId} onChange={(e) => setElderlyId(Number(e.target.value))}>
                {elderlies.map((e) => <MenuItem key={e.id} value={e.id}>{e.fullName}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField select fullWidth label="Loại văn bản" value={createForm.consentType} onChange={(e) => setCreateForm((p) => ({ ...p, consentType: e.target.value }))}>
                {Object.entries(CONSENT_TYPES).map(([key, label]) => <MenuItem key={key} value={key}>{label}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Tiêu đề" value={createForm.title} onChange={(e) => setCreateForm((p) => ({ ...p, title: e.target.value }))} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth multiline minRows={4} label="Nội dung văn bản" value={createForm.content} onChange={(e) => setCreateForm((p) => ({ ...p, content: e.target.value }))} />
            </Grid>
            <Grid item xs={6} sm={4}>
              <TextField fullWidth type="number" label="Mã kế hoạch (tùy chọn)" value={createForm.carePlanId} onChange={(e) => setCreateForm((p) => ({ ...p, carePlanId: e.target.value }))} />
            </Grid>
            <Grid item xs={6} sm={4}>
              <TextField fullWidth type="date" label="Hết hạn" InputLabelProps={{ shrink: true }} value={createForm.expiresAt} onChange={(e) => setCreateForm((p) => ({ ...p, expiresAt: e.target.value }))} />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField select fullWidth label="Xác thực OTP" value={createForm.requireOtp ? 'yes' : 'no'} onChange={(e) => setCreateForm((p) => ({ ...p, requireOtp: e.target.value === 'yes' }))}>
                <MenuItem value="yes">Có (gửi OTP)</MenuItem>
                <MenuItem value="no">Không</MenuItem>
              </TextField>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setCreateOpen(false)} sx={{ color: '#64748B' }}>Hủy</Button>
          <Button variant="contained" startIcon={<Send />} onClick={submitCreate} disabled={creating} sx={{ borderRadius: '11px', background: 'linear-gradient(135deg,#557C68,#7FA38A)' }}>
            {creating ? 'Đang tạo…' : 'Tạo & gửi OTP'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(signTarget)} onClose={() => setSignTarget(null)} fullWidth maxWidth="xs">
        <DialogTitle fontWeight={800}>Ký văn bản đồng ý</DialogTitle>
        <DialogContent dividers>
          {signError && <FormError error={signError} />}
          <Typography fontSize={13} fontWeight={700} mb={0.5}>{signTarget?.title}</Typography>
          <Typography fontSize={12} color="text.secondary" mb={2}>
            {signTarget?.otpSentTo ? `Mã OTP đã được gửi tới ${signTarget.otpSentTo}.` : 'Nhập mã OTP đã được gửi tới email/số điện thoại đăng ký.'}
          </Typography>
          <TextField
            fullWidth
            label="Mã OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            inputProps={{ inputMode: 'numeric', maxLength: 8 }}
            sx={{ mb: 1.5 }}
            autoFocus
          />
          <TextField
            fullWidth
            label="Họ tên người ký"
            value={signedName}
            onChange={(e) => setSignedName(e.target.value)}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setSignTarget(null)} sx={{ color: '#64748B' }}>Hủy</Button>
          <Button variant="contained" startIcon={<Lock />} onClick={submitSign} disabled={signing} sx={{ borderRadius: '11px', background: 'linear-gradient(135deg,#557C68,#7FA38A)' }}>
            {signing ? 'Đang ký…' : 'Xác nhận ký'}
          </Button>
        </DialogActions>
      </Dialog>
    </PageHeader>
  );
}
