import { useState } from 'react';
import { Box, IconButton, Tooltip, Typography, Grid, TextField, MenuItem, Card, CardContent, Alert } from '@mui/material';
import { Edit, Payment as PayIcon, TrendingUp, CheckCircle, PendingActions } from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { format } from 'date-fns';
import { useGetPaymentsQuery, useGetElderliesQuery, useGetServicePackagesQuery, useCreatePaymentMutation, useUpdatePaymentMutation } from '../../store/api/apiSlice';
import type { Payment } from '../../types';
import { useI18n } from '../../i18n';
import PageHeader from '../../components/common/PageHeader';
import StatusChip from '../../components/common/StatusChip';
import DataTable from '../../components/common/DataTable';
import FormDialog from '../../components/common/FormDialog';
import ErrorState from '../../components/common/ErrorState';

export default function PaymentsPage() {
  const { t, language } = useI18n();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Payment | null>(null);

  const { data, isLoading, isError, refetch } = useGetPaymentsQuery({ page, size: 10 });
  const { data: elderliesData } = useGetElderliesQuery({ page: 0, size: 100 });
  const { data: packagesData } = useGetServicePackagesQuery({ page: 0, size: 100 });
  const [create, { isLoading: isCreating }] = useCreatePaymentMutation();
  const [update, { isLoading: isUpdating }] = useUpdatePaymentMutation();
  const { register, handleSubmit, control, reset, formState: { isSubmitting } } = useForm();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const payments = data?.data?.content ?? [];
  const total = data?.data?.totalElements ?? 0;
  const elderlies = elderliesData?.data?.content ?? [];
  const packages = packagesData?.data?.content ?? [];

  const totalRevenue = payments.reduce((s, p) => s + (p.amount ?? 0), 0);
  const paidCount = payments.filter((p) => p.status === 'PAID').length;
  const pendingCount = payments.filter((p) => p.status === 'PENDING' || p.status === 'UNPAID').length;
  const fmt = (n: number) => new Intl.NumberFormat(language === 'en' ? 'en-US' : 'vi-VN').format(n);
  const methodLabel: Record<string, string> = { CASH: t('pages.payments.method.cash'), TRANSFER: t('pages.payments.method.transfer'), CARD: t('pages.payments.method.card') };

  const COLUMNS = [
    { key: 'elderlyName', label: t('pages.payments.col.elderly') },
    { key: 'amount', label: t('pages.payments.col.amount'), width: 150 },
    { key: 'paymentDate', label: t('pages.payments.col.date'), width: 140 },
    { key: 'method', label: t('pages.payments.col.method'), width: 130 },
    { key: 'status', label: t('common.status'), width: 150 },
    { key: 'actions', label: t('common.actions'), align: 'center' as const, width: 80 },
  ];

  const openCreate = () => { setEditing(null); reset({ paymentDate: new Date().toISOString().slice(0, 10) }); setSubmitError(null); setDialogOpen(true); };
  const openEdit = (p: Payment) => { setEditing(p); reset(p); setSubmitError(null); setDialogOpen(true); };
  const onSubmit = async (values: any) => {
    setSubmitError(null);
    try {
      if (editing) await update({ id: editing.id, body: values }).unwrap();
      else await create(values).unwrap();
      setDialogOpen(false);
    } catch (err: any) {
      setSubmitError(err?.data?.message || t('common.errorDescription'));
    }
  };

  const renderCell = (row: Payment, key: string) => {
    switch (key) {
      case 'elderlyName':
        return <Typography fontWeight={600} fontSize={13.5}>{row.elderlyName || `#${row.elderlyId}`}</Typography>;
      case 'amount':
        return <Typography fontWeight={700} fontSize={14} sx={{ color: '#378568' }}>{fmt(row.amount)} ₫</Typography>;
      case 'paymentDate':
        return row.paymentDate ? format(new Date(row.paymentDate), 'dd/MM/yyyy') : '—';
      case 'method':
        return <Typography fontSize={13}>{methodLabel[row.method] ?? row.method ?? '—'}</Typography>;
      case 'status':
        return <StatusChip status={row.status} />;
      case 'actions':
        return (
          <Tooltip title={t('common.edit')}>
            <IconButton size="small" onClick={() => openEdit(row)} sx={{ bgcolor: '#FBF7EE', color: '#C4852A', '&:hover': { bgcolor: '#FEF3C7' } }}>
              <Edit fontSize="small" />
            </IconButton>
          </Tooltip>
        );
      default: return (row as any)[key] ?? '—';
    }
  };

  const summaryCards = [
    { label: t('pages.payments.summary.revenue'), value: `${fmt(totalRevenue)} ₫`, icon: <TrendingUp />, color: '#378568', bg: '#EEF7F2' },
    { label: t('pages.payments.summary.paid'), value: paidCount, icon: <CheckCircle />, color: '#557C68', bg: '#EEF4F8' },
    { label: t('pages.payments.summary.pending'), value: pendingCount, icon: <PendingActions />, color: '#C4852A', bg: '#FBF7EE' },
    { label: t('pages.payments.summary.total'), value: total, icon: <PayIcon />, color: '#739886', bg: '#F3F5F7' },
  ];

  return (
    <PageHeader title={t('pages.payments.title')} subtitle={t('pages.payments.subtitle')} action={{ label: t('pages.payments.add'), onClick: openCreate }}>
      <Grid container spacing={2.5} mb={3}>
        {summaryCards.map((s) => (
          <Grid item xs={6} md={3} key={s.label}>
            <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', boxShadow: '0 2px 4px rgba(15,23,42,0.04), 0 12px 28px rgba(15,23,42,0.06)' }}>
              <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Box>
                    <Typography fontSize={12} color="text.secondary" mb={0.5}>{s.label}</Typography>
                    <Typography fontWeight={800} fontSize={s.label === t('pages.payments.summary.revenue') ? 14 : 22} sx={{ color: s.color, lineHeight: 1.2 }}>{s.value}</Typography>
                  </Box>
                  <Box sx={{ width: 38, height: 38, borderRadius: '10px', bgcolor: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Box sx={{ color: s.color, '& svg': { fontSize: 20 } }}>{s.icon}</Box>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {isError ? (
        <ErrorState title={t('common.error')} description={t('common.errorDescription')} onRetry={refetch} minHeight={260} />
      ) : (
        <DataTable columns={COLUMNS} rows={payments} total={total} page={page} onPageChange={setPage}
          isLoading={isLoading} search={search} onSearchChange={(v) => { setSearch(v); setPage(0); }}
          searchPlaceholder={t('pages.payments.search')} renderCell={renderCell} />
      )}

      <FormDialog open={dialogOpen} onClose={() => setDialogOpen(false)} formId="pay-form"
        title={editing ? t('pages.payments.edit') : t('pages.payments.add')} submitLabel={editing ? t('common.save') : t('common.add')} isSubmitting={isSubmitting || isCreating || isUpdating}>
        <form id="pay-form" onSubmit={handleSubmit(onSubmit)}>
          {submitError && <Alert severity="error" sx={{ mb: 2 }}>{submitError}</Alert>}
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Controller name="elderlyId" control={control} render={({ field }) => (
                <TextField select fullWidth label={`${t('pages.payments.col.elderly')} *`} {...field}>
                  {elderlies.map((e) => <MenuItem key={e.id} value={e.id}>{e.fullName}</MenuItem>)}
                </TextField>
              )} />
            </Grid>
            <Grid item xs={6}><TextField fullWidth label={t('pages.payments.amount')} type="number" {...register('amount')} /></Grid>
            <Grid item xs={6}><TextField fullWidth label={t('pages.payments.date')} type="date" InputLabelProps={{ shrink: true }} {...register('paymentDate')} /></Grid>
            <Grid item xs={6}>
              <Controller name="method" control={control} defaultValue="CASH" render={({ field }) => (
                <TextField select fullWidth label={t('pages.payments.col.method')} {...field}>
                  <MenuItem value="CASH">{t('pages.payments.method.cash')}</MenuItem>
                  <MenuItem value="TRANSFER">{t('pages.payments.method.transfer')}</MenuItem>
                  <MenuItem value="CARD">{t('pages.payments.method.card')}</MenuItem>
                </TextField>
              )} />
            </Grid>
            <Grid item xs={6}>
              <Controller name="status" control={control} defaultValue="PAID" render={({ field }) => (
                <TextField select fullWidth label={t('common.status')} {...field}>
                  <MenuItem value="PAID">{t('status.PAID')}</MenuItem>
                  <MenuItem value="UNPAID">{t('status.UNPAID')}</MenuItem>
                  <MenuItem value="PENDING">{t('status.PENDING')}</MenuItem>
                </TextField>
              )} />
            </Grid>
            <Grid item xs={12}>
              <Controller name="servicePackageId" control={control} render={({ field }) => (
                <TextField select fullWidth label={t('pages.payments.package')} {...field}>
                  <MenuItem value="">{t('pages.payments.noPackage')}</MenuItem>
                  {packages.map((p) => <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>)}
                </TextField>
              )} />
            </Grid>
            <Grid item xs={12}><TextField fullWidth label={t('common.description')} multiline rows={2} {...register('description')} /></Grid>
          </Grid>
        </form>
      </FormDialog>
    </PageHeader>
  );
}
