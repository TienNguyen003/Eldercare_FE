import { useCallback, useEffect, useState } from 'react';
import {
  Alert, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent,
  DialogTitle, Grid, MenuItem, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, TextField, Typography,
} from '@mui/material';
import {
  AccountBalanceWallet, Add, OpenInNew, Payment, ReceiptLong, Refresh,
} from '@mui/icons-material';
import PageHeader from '../../components/common/PageHeader';
import { FormError, StatCard } from '../../components/v1/ui';
import { createInvoice, createPayment, getPayments } from '../../api/payments';
import { useElderlyOptions } from '../../hooks/useElderlyOptions';
import { formatVnDateTime, formatVnd } from '../../utils/datetime';
import type { Payment as PaymentModel, PaymentMethod } from '../../types/eldercare';

const METHOD_LABELS: Record<string, string> = {
  CASH: 'Tiền mặt',
  BANK_TRANSFER: 'Chuyển khoản',
  CARD: 'Thẻ',
  MOMO: 'MoMo',
  ZALOPAY: 'ZaloPay',
  VNPAY: 'VNPay',
};

const STATUS_META: Record<string, { label: string; color: string; bg: string }> = {
  PENDING: { label: 'Chờ thanh toán', color: '#D97706', bg: '#FFFBEB' },
  PAID: { label: 'Đã thanh toán', color: '#059669', bg: '#ECFDF5' },
  FAILED: { label: 'Thất bại', color: '#DC2626', bg: '#FEF2F2' },
  REFUNDED: { label: 'Đã hoàn tiền', color: '#0284C7', bg: '#EFF6FF' },
};

function PaymentStatusChip({ status }: { status: string }) {
  const meta = STATUS_META[status] ?? { label: status, color: '#64748B', bg: '#F1F5F9' };
  return <Chip size="small" label={meta.label} sx={{ bgcolor: meta.bg, color: meta.color, fontWeight: 700, fontSize: 11, borderRadius: '9px' }} />;
}

export default function PaymentsV1Page() {
  const { elderlies, isFamily } = useElderlyOptions();
  const [elderlyId, setElderlyId] = useState<number | ''>('');
  const [rows, setRows] = useState<PaymentModel[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [notice, setNotice] = useState('');

  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ amount: '', method: 'CASH' as PaymentMethod, description: '', servicePackageId: '' });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<unknown>(null);
  const [invoiceBusy, setInvoiceBusy] = useState<number | null>(null);

  useEffect(() => {
    if (elderlyId === '' && elderlies.length > 0) setElderlyId(elderlies[0].id);
  }, [elderlies, elderlyId]);

  const load = useCallback(async () => {
    if (!elderlyId) return;
    setLoading(true);
    setError(null);
    try {
      setRows((await getPayments(Number(elderlyId))) ?? []);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [elderlyId]);

  useEffect(() => {
    load();
  }, [load]);

  const totalPaid = rows.filter((r) => r.status === 'PAID').reduce((s, r) => s + Number(r.amount ?? 0), 0);
  const totalPending = rows.filter((r) => r.status === 'PENDING').reduce((s, r) => s + Number(r.amount ?? 0), 0);

  const openCreate = () => {
    setForm({ amount: '', method: 'CASH', description: '', servicePackageId: '' });
    setFormError(null);
    setDialogOpen(true);
  };

  const save = async () => {
    if (!elderlyId) {
      setFormError('Vui lòng chọn người cao tuổi.');
      return;
    }
    if (!form.amount || Number(form.amount) <= 0) {
      setFormError('Số tiền phải lớn hơn 0.');
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      const created = await createPayment({
        elderlyId: Number(elderlyId),
        amount: Number(form.amount),
        method: form.method,
        description: form.description || undefined,
        servicePackageId: form.servicePackageId ? Number(form.servicePackageId) : null,
      });
      setDialogOpen(false);
      setNotice(`Đã tạo thanh toán ${created.paymentCode ? `#${created.paymentCode}` : `#${created.id}`} (${formatVnd(created.amount)}).`);
      await load();
    } catch (err) {
      setFormError(err);
    } finally {
      setSaving(false);
    }
  };

  const makeInvoice = async (payment: PaymentModel) => {
    setInvoiceBusy(payment.id);
    setError(null);
    try {
      const invoice = await createInvoice(payment.id);
      setNotice(`Đã tạo hóa đơn ${invoice.invoiceNo} cho thanh toán #${payment.id}.`);
      await load();
    } catch (err) {
      setError(err);
    } finally {
      setInvoiceBusy(null);
    }
  };

  return (
    <PageHeader
      title="Thanh toán (v1)"
      subtitle="Tạo thanh toán, theo dõi trạng thái và xuất hóa đơn điện tử"
      badge="F04"
      action={isFamily ? undefined : { label: 'Tạo thanh toán', onClick: openCreate, icon: <Add /> }}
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

      <Grid container spacing={2.5} mb={3}>
        <Grid item xs={6} md={3}><StatCard label="Tổng thanh toán" value={rows.length} icon={<Payment />} /></Grid>
        <Grid item xs={6} md={3}><StatCard label="Đã thanh toán" value={formatVnd(totalPaid)} icon={<AccountBalanceWallet />} color="#059669" bg="#ECFDF5" /></Grid>
        <Grid item xs={6} md={3}><StatCard label="Chờ thanh toán" value={formatVnd(totalPending)} icon={<Payment />} color="#D97706" bg="#FFFBEB" /></Grid>
        <Grid item xs={6} md={3}><StatCard label="Hóa đơn" value={rows.filter((r) => r.invoiceId).length} icon={<ReceiptLong />} color="#0284C7" bg="#EFF6FF" /></Grid>
      </Grid>

      {error !== null && <FormError error={error} />}
      {notice && <Alert severity="success" sx={{ mb: 2, borderRadius: '12px' }} onClose={() => setNotice('')}>{notice}</Alert>}

      <Card sx={{ borderRadius: '20px', border: '1px solid #E5E7EB', overflow: 'hidden' }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: '#F8FAFC' }}>
                {['Mã', 'Số tiền', 'Phương thức', 'Trạng thái', 'Ngày tạo', 'Hóa đơn', 'Liên kết'].map((h) => (
                  <TableCell key={h} sx={{ fontWeight: 700, fontSize: 11.5, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={7} align="center" sx={{ py: 6 }}><Typography color="text.secondary">Đang tải…</Typography></TableCell></TableRow>
              ) : rows.length === 0 ? (
                <TableRow><TableCell colSpan={7} align="center" sx={{ py: 6 }}><Typography color="text.secondary">Chưa có thanh toán</Typography></TableCell></TableRow>
              ) : rows.map((row) => (
                <TableRow key={row.id} hover>
                  <TableCell>
                    <Typography fontWeight={700} fontSize={13}>{row.paymentCode || `#${row.id}`}</Typography>
                    {row.description && <Typography fontSize={11.5} color="text.secondary" noWrap sx={{ maxWidth: 220 }}>{row.description}</Typography>}
                  </TableCell>
                  <TableCell><Typography fontWeight={700} fontSize={13}>{formatVnd(row.amount)}</Typography></TableCell>
                  <TableCell><Typography fontSize={13}>{METHOD_LABELS[row.method] ?? row.method}</Typography></TableCell>
                  <TableCell><PaymentStatusChip status={row.status} /></TableCell>
                  <TableCell><Typography fontSize={12.5}>{formatVnDateTime(row.paymentDate || row.paidAt)}</Typography></TableCell>
                  <TableCell>
                    {row.invoiceId ? (
                      <Chip size="small" label={`#${row.invoiceId}`} sx={{ bgcolor: '#EDF4EF', color: '#557C68', fontWeight: 700 }} />
                    ) : isFamily ? (
                      <Typography fontSize={12} color="text.disabled">—</Typography>
                    ) : (
                      <Button size="small" disabled={invoiceBusy === row.id} onClick={() => makeInvoice(row)} sx={{ textTransform: 'none', fontSize: 12 }}>
                        {invoiceBusy === row.id ? 'Đang tạo…' : 'Tạo hóa đơn'}
                      </Button>
                    )}
                  </TableCell>
                  <TableCell>
                    {row.paymentUrl ? (
                      <Button size="small" endIcon={<OpenInNew sx={{ fontSize: 14 }} />} href={row.paymentUrl} target="_blank" rel="noopener noreferrer" sx={{ textTransform: 'none', fontSize: 12 }}>
                        Thanh toán
                      </Button>
                    ) : <Typography fontSize={12} color="text.disabled">—</Typography>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle fontWeight={800}>Tạo thanh toán</DialogTitle>
        <DialogContent dividers>
          {formError !== null && <FormError error={formError} />}
          <Grid container spacing={1.8} sx={{ pt: 0.5 }}>
            <Grid item xs={12} sm={6}>
              <TextField select fullWidth label="Người cao tuổi" value={elderlyId} onChange={(e) => setElderlyId(Number(e.target.value))}>
                {elderlies.map((e) => <MenuItem key={e.id} value={e.id}>{e.fullName}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth type="number" label="Số tiền (VND)" value={form.amount} onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))} inputProps={{ min: 0 }} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField select fullWidth label="Phương thức" value={form.method} onChange={(e) => setForm((p) => ({ ...p, method: e.target.value as PaymentMethod }))}>
                {Object.entries(METHOD_LABELS).map(([key, label]) => <MenuItem key={key} value={key}>{label}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth type="number" label="Mã gói dịch vụ (tùy chọn)" value={form.servicePackageId} onChange={(e) => setForm((p) => ({ ...p, servicePackageId: e.target.value }))} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth multiline minRows={2} label="Mô tả" value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDialogOpen(false)} sx={{ color: '#64748B' }}>Hủy</Button>
          <Button variant="contained" onClick={save} disabled={saving} sx={{ borderRadius: '11px', background: 'linear-gradient(135deg,#557C68,#7FA38A)' }}>
            {saving ? 'Đang tạo…' : 'Tạo thanh toán'}
          </Button>
        </DialogActions>
      </Dialog>
    </PageHeader>
  );
}
