import { Box, MenuItem, Select, FormControl, InputLabel, IconButton, Tooltip, Typography } from '@mui/material';
import { CheckCircle, Cancel, Delete, Done } from '@mui/icons-material';
import { format } from 'date-fns';
import { useState } from 'react';
import { useGetServiceBookingsQuery, useUpdateBookingStatusMutation, useDeleteServiceBookingMutation } from '../../store/api/apiSlice';
import type { ServiceBooking } from '../../types';
import { useI18n } from '../../i18n';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import StatusChip from '../../components/common/StatusChip';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ErrorState from '../../components/common/ErrorState';

export default function ServiceBookingsPage() {
  const { t } = useI18n();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data, isLoading, isError, refetch } = useGetServiceBookingsQuery({ page, size: 10, status: statusFilter || undefined });
  const [updateStatus] = useUpdateBookingStatusMutation();
  const [remove] = useDeleteServiceBookingMutation();

  const bookings = data?.data?.content ?? [];
  const total = data?.data?.totalElements ?? 0;

  const COLUMNS = [
    { key: 'fullName', label: t('pages.bookings.col.customer'), width: 200 },
    { key: 'phone', label: t('pages.bookings.col.phone'), width: 130 },
    { key: 'package', label: t('pages.bookings.col.package'), width: 180 },
    { key: 'preferredDate', label: t('pages.bookings.col.preferred'), width: 130 },
    { key: 'createdAt', label: t('pages.bookings.col.created'), width: 120 },
    { key: 'status', label: t('common.status'), width: 140 },
    { key: 'actions', label: t('common.actions'), align: 'center' as const, width: 170 },
  ];

  const renderCell = (row: ServiceBooking, key: string) => {
    switch (key) {
      case 'fullName':
        return (
          <Box>
            <Typography fontWeight={600} fontSize={13.5}>{row.fullName}</Typography>
            <Typography fontSize={12} color="text.secondary" noWrap>{row.address || row.email || '—'}</Typography>
          </Box>
        );
      case 'package':
        return row.servicePackageName || (row.servicePackageId ? `#${row.servicePackageId}` : '—');
      case 'preferredDate':
        return row.preferredDate ? format(new Date(row.preferredDate), 'dd/MM/yyyy') : '—';
      case 'createdAt':
        return row.createdAt ? format(new Date(row.createdAt), 'dd/MM/yyyy') : '—';
      case 'status':
        return <StatusChip status={row.status} />;
      case 'actions':
        return (
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
            {row.status === 'NEW' && (
              <>
                <Tooltip title={t('pages.bookings.confirm')}>
                  <IconButton size="small" onClick={() => updateStatus({ id: row.id, status: 'CONFIRMED' })}
                    sx={{ bgcolor: '#EEF7F2', color: '#378568' }}><CheckCircle fontSize="small" /></IconButton>
                </Tooltip>
                <Tooltip title={t('pages.bookings.cancel')}>
                  <IconButton size="small" onClick={() => updateStatus({ id: row.id, status: 'CANCELLED' })}
                    sx={{ bgcolor: '#FBF7EE', color: '#C4852A' }}><Cancel fontSize="small" /></IconButton>
                </Tooltip>
              </>
            )}
            {row.status === 'CONFIRMED' && (
              <Tooltip title={t('pages.bookings.complete')}>
                <IconButton size="small" onClick={() => updateStatus({ id: row.id, status: 'DONE' })}
                  sx={{ bgcolor: '#EEF4F8', color: '#5485B8' }}><Done fontSize="small" /></IconButton>
              </Tooltip>
            )}
            <Tooltip title={t('common.delete')}>
              <IconButton size="small" onClick={() => setDeleteId(row.id)}
                sx={{ bgcolor: '#FBF1F1', color: '#D65C5C' }}><Delete fontSize="small" /></IconButton>
            </Tooltip>
          </Box>
        );
      default:
        return (row as any)[key] || '—';
    }
  };

  return (
    <PageHeader title={t('pages.bookings.title')} subtitle={t('pages.bookings.subtitle', { count: total })}>
      {isError ? (
        <ErrorState title={t('common.error')} description={t('common.errorDescription')} onRetry={refetch} minHeight={260} />
      ) : (
        <DataTable
          columns={COLUMNS} rows={bookings} total={total} page={page}
          onPageChange={setPage} isLoading={isLoading}
          search={search} onSearchChange={(v) => { setSearch(v); setPage(0); }}
          searchPlaceholder={t('pages.bookings.search')}
          renderCell={renderCell}
          extraToolbar={
            <FormControl size="small" sx={{ minWidth: 160 }}>
              <InputLabel>{t('common.status')}</InputLabel>
              <Select value={statusFilter} label={t('common.status')} onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }}>
                <MenuItem value="">{t('common.all')}</MenuItem>
                <MenuItem value="NEW">{t('status.NEW')}</MenuItem>
                <MenuItem value="CONFIRMED">{t('status.CONFIRMED')}</MenuItem>
                <MenuItem value="DONE">{t('status.DONE')}</MenuItem>
                <MenuItem value="CANCELLED">{t('status.CANCELLED')}</MenuItem>
              </Select>
            </FormControl>
          }
        />
      )}
      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)}
        onConfirm={async () => { await remove(deleteId!); setDeleteId(null); }} />
    </PageHeader>
  );
}
