import { useCallback, useEffect, useState } from 'react';
import {
  Alert, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent,
  DialogTitle, Divider, Grid, MenuItem, Table, TableBody, TableCell, TableContainer,
  TableHead, TablePagination, TableRow, TextField, Typography,
} from '@mui/material';
import { Download, PictureAsPdf, ReceiptLong, Refresh, Visibility } from '@mui/icons-material';
import PageHeader from '../../components/common/PageHeader';
import { FormError, StatCard } from '../../components/v1/ui';
import { getInvoices } from '../../api/payments';
import { errorMessage, openFileBlob } from '../../api/client';
import { useElderlyOptions } from '../../hooks/useElderlyOptions';
import { formatVnDate, formatVnd } from '../../utils/datetime';
import type { Invoice, InvoiceStatus, PagedData } from '../../types/eldercare';

const STATUS_META: Record<string, { label: string; color: string; bg: string }> = {
  DRAFT: { label: 'Nháp', color: '#64748B', bg: '#F1F5F9' },
  ISSUED: { label: 'Đã phát hành', color: '#0284C7', bg: '#EFF6FF' },
  PAID: { label: 'Đã thanh toán', color: '#059669', bg: '#ECFDF5' },
  CANCELLED: { label: 'Đã hủy', color: '#DC2626', bg: '#FEF2F2' },
  REFUNDED: { label: 'Đã hoàn tiền', color: '#7C3AED', bg: '#F5F3FF' },
};

function InvoiceStatusChip({ status }: { status: string }) {
  const meta = STATUS_META[status] ?? { label: status, color: '#64748B', bg: '#F1F5F9' };
  return <Chip size="small" label={meta.label} sx={{ bgcolor: meta.bg, color: meta.color, fontWeight: 700, fontSize: 11, borderRadius: '9px' }} />;
}

export default function InvoicesPage() {
  const { elderlies } = useElderlyOptions();
  const [elderlyId, setElderlyId] = useState<number | ''>('');
  const [status, setStatus] = useState<InvoiceStatus | ''>('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(0);
  const [data, setData] = useState<PagedData<Invoice> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [selected, setSelected] = useState<Invoice | null>(null);
  const [downloading, setDownloading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getInvoices({
        elderlyId: elderlyId || undefined,
        status: status || undefined,
        from: from || undefined,
        to: to || undefined,
        page,
        size: 10,
      });
      setData(res);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [elderlyId, status, from, to, page]);

  useEffect(() => {
    load();
  }, [load]);

  const download = async (invoice: Invoice) => {
    setDownloading(true);
    setError('');
    try {
      await openFileBlob(`/api/v1/invoices/${invoice.id}/pdf`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setDownloading(false);
    }
  };

  const rows = data?.content ?? [];
  const totalAmount = rows.reduce((s, r) => s + Number(r.totalAmount ?? 0), 0);
  const unpaid = rows.filter((r) => r.status !== 'PAID' && r.status !== 'CANCELLED').length;

  return (
    <PageHeader title="Hóa đơn điện tử" subtitle="Tra cứu hóa đơn, xem chi tiết và tải PDF có xác thực" badge="F04">
      <Grid container spacing={2.5} mb={3}>
        <Grid item xs={6} md={3}><StatCard label="Hóa đơn (trang này)" value={rows.length} icon={<ReceiptLong />} /></Grid>
        <Grid item xs={6} md={3}><StatCard label="Tổng giá trị" value={formatVnd(totalAmount)} icon={<Download />} color="#0284C7" bg="#EFF6FF" /></Grid>
        <Grid item xs={6} md={3}><StatCard label="Chưa thanh toán" value={unpaid} icon={<ReceiptLong />} color="#D97706" bg="#FFFBEB" /></Grid>
        <Grid item xs={6} md={3}><StatCard label="Tổng hóa đơn" value={data?.totalElements ?? 0} icon={<ReceiptLong />} color="#059669" bg="#ECFDF5" /></Grid>
      </Grid>

      <Card sx={{ borderRadius: '20px', border: '1px solid #E5E7EB', mb: 2.5 }}>
        <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
          <Grid container spacing={1.5} alignItems="center">
            <Grid item xs={12} sm={4} md={3}>
              <TextField select fullWidth label="Người cao tuổi" value={elderlyId} onChange={(e) => { setElderlyId(e.target.value ? Number(e.target.value) : ''); setPage(0); }}>
                <MenuItem value="">Tất cả</MenuItem>
                {elderlies.map((e) => <MenuItem key={e.id} value={e.id}>{e.fullName}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={6} sm={3} md={2}>
              <TextField select fullWidth label="Trạng thái" value={status} onChange={(e) => { setStatus(e.target.value as InvoiceStatus | ''); setPage(0); }}>
                <MenuItem value="">Tất cả</MenuItem>
                {Object.entries(STATUS_META).map(([key, meta]) => <MenuItem key={key} value={key}>{meta.label}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={6} sm={3} md={2}>
              <TextField fullWidth type="date" label="Từ ngày" InputLabelProps={{ shrink: true }} value={from} onChange={(e) => { setFrom(e.target.value); setPage(0); }} />
            </Grid>
            <Grid item xs={6} sm={3} md={2}>
              <TextField fullWidth type="date" label="Đến ngày" InputLabelProps={{ shrink: true }} value={to} onChange={(e) => { setTo(e.target.value); setPage(0); }} />
            </Grid>
            <Grid item xs={6} sm={3} md={2}>
              <Button fullWidth variant="outlined" startIcon={<Refresh />} onClick={load} sx={{ borderRadius: '11px', height: 56 }}>Làm mới</Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {error && <FormError error={error} />}
      {notice && <Alert severity="success" sx={{ mb: 2, borderRadius: '12px' }} onClose={() => setNotice('')}>{notice}</Alert>}

      <Card sx={{ borderRadius: '20px', border: '1px solid #E5E7EB', overflow: 'hidden' }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: '#F8FAFC' }}>
                {['Số hóa đơn', 'Người cao tuổi', 'Phát hành', 'Đến hạn', 'Tổng tiền', 'Trạng thái', 'Thao tác'].map((h) => (
                  <TableCell key={h} sx={{ fontWeight: 700, fontSize: 11.5, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={7} align="center" sx={{ py: 6 }}><Typography color="text.secondary">Đang tải…</Typography></TableCell></TableRow>
              ) : rows.length === 0 ? (
                <TableRow><TableCell colSpan={7} align="center" sx={{ py: 6 }}><Typography color="text.secondary">Không có hóa đơn</Typography></TableCell></TableRow>
              ) : rows.map((row) => (
                <TableRow key={row.id} hover>
                  <TableCell>
                    <Typography fontWeight={700} fontSize={13}>{row.invoiceNo}</Typography>
                    <Typography fontSize={11.5} color="text.disabled">#{row.id}</Typography>
                  </TableCell>
                  <TableCell><Typography fontSize={13}>{row.elderlyName}</Typography></TableCell>
                  <TableCell><Typography fontSize={12.5}>{formatVnDate(row.issuedDate)}</Typography></TableCell>
                  <TableCell><Typography fontSize={12.5}>{formatVnDate(row.dueDate)}</Typography></TableCell>
                  <TableCell><Typography fontWeight={700} fontSize={13}>{formatVnd(row.totalAmount)}</Typography></TableCell>
                  <TableCell><InvoiceStatusChip status={row.status} /></TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <Button size="small" startIcon={<Visibility sx={{ fontSize: 15 }} />} onClick={() => setSelected(row)} sx={{ textTransform: 'none', fontSize: 12 }}>Xem</Button>
                      <Button size="small" startIcon={<PictureAsPdf sx={{ fontSize: 15 }} />} disabled={downloading} onClick={() => download(row)} sx={{ textTransform: 'none', fontSize: 12 }}>PDF</Button>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={data?.totalElements ?? 0}
          page={page}
          rowsPerPage={10}
          rowsPerPageOptions={[10]}
          onPageChange={(_, p) => setPage(p)}
          labelDisplayedRows={({ from: a, to: b, count }) => `${a}–${b} / ${count} bản ghi`}
        />
      </Card>

      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} fullWidth maxWidth="md">
        <DialogTitle fontWeight={800}>Hóa đơn {selected?.invoiceNo}</DialogTitle>
        <DialogContent dividers>
          {selected && (
            <Box>
              <Grid container spacing={2} mb={2}>
                <Grid item xs={12} sm={6}>
                  <Typography fontSize={12} color="text.secondary">Người cao tuổi</Typography>
                  <Typography fontWeight={700}>{selected.elderlyName}</Typography>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Typography fontSize={12} color="text.secondary">Ngày phát hành</Typography>
                  <Typography fontWeight={600}>{formatVnDate(selected.issuedDate)}</Typography>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Typography fontSize={12} color="text.secondary">Đến hạn</Typography>
                  <Typography fontWeight={600}>{formatVnDate(selected.dueDate)}</Typography>
                </Grid>
              </Grid>
              <TableContainer sx={{ border: '1px solid #E5E7EB', borderRadius: '12px', mb: 2 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: '#F8FAFC' }}>
                      <TableCell sx={{ fontWeight: 700 }}>Mô tả</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>SL</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>Đơn giá</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>Thành tiền</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {(selected.items ?? []).map((item, idx) => (
                      <TableRow key={idx}>
                        <TableCell>{item.description}</TableCell>
                        <TableCell align="right">{item.quantity}</TableCell>
                        <TableCell align="right">{formatVnd(item.unitPrice)}</TableCell>
                        <TableCell align="right">{formatVnd(item.amount)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              <Box sx={{ ml: 'auto', maxWidth: 320 }}>
                {[
                  ['Tạm tính', selected.subtotal],
                  ['Thuế', selected.taxAmount],
                  ['Giảm giá', selected.discountAmount],
                ].map(([label, value]) => (
                  <Box key={String(label)} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.4 }}>
                    <Typography fontSize={13} color="text.secondary">{label}</Typography>
                    <Typography fontSize={13}>{formatVnd(Number(value))}</Typography>
                  </Box>
                ))}
                <Divider sx={{ my: 0.8 }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography fontWeight={800}>Tổng cộng</Typography>
                  <Typography fontWeight={800} color="#557C68">{formatVnd(selected.totalAmount)}</Typography>
                </Box>
              </Box>
              {selected.digitalSignature && (
                <Alert severity="success" sx={{ mt: 2, borderRadius: '12px' }}>
                  Đã ký số: <Typography component="span" fontSize={12} sx={{ wordBreak: 'break-all' }}>{selected.digitalSignature}</Typography>
                </Alert>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setSelected(null)} sx={{ color: '#64748B' }}>Đóng</Button>
          <Button
            variant="contained"
            startIcon={<PictureAsPdf />}
            disabled={!selected || downloading}
            onClick={() => selected && download(selected)}
            sx={{ borderRadius: '11px', background: 'linear-gradient(135deg,#557C68,#7FA38A)' }}
          >
            Tải PDF
          </Button>
        </DialogActions>
      </Dialog>
    </PageHeader>
  );
}
