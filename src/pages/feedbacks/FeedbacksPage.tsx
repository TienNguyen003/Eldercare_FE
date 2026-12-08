import { useState } from 'react';
import { Box, IconButton, Tooltip, Typography, Rating } from '@mui/material';
import { Delete } from '@mui/icons-material';
import { format, parseISO } from 'date-fns';
import { useGetFeedbacksQuery, useDeleteFeedbackMutation } from '../../store/api/apiSlice';
import type { Feedback } from '../../types';
import { useI18n } from '../../i18n';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ErrorState from '../../components/common/ErrorState';

export default function FeedbacksPage() {
  const { t } = useI18n();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data, isLoading, isError, refetch } = useGetFeedbacksQuery({ page, size: 10 });
  const [remove, { isLoading: isDeleting }] = useDeleteFeedbackMutation();

  const rows = data?.data?.content ?? [];
  const total = data?.data?.totalElements ?? 0;
  const filtered = rows.filter((f) =>
    (f.caregiverName ?? '').toLowerCase().includes(search.toLowerCase()) ||
    (f.authorName ?? '').toLowerCase().includes(search.toLowerCase())
  );

  const avg = rows.length
    ? (rows.reduce((s, f) => s + (f.rating ?? 0), 0) / rows.length).toFixed(1)
    : '—';

  const COLUMNS = [
    { key: 'authorName', label: t('pages.feedbacks.author'), width: 200 },
    { key: 'caregiverName', label: t('pages.feedbacks.caregiver'), width: 200 },
    { key: 'rating', label: t('pages.feedbacks.rating'), width: 150 },
    { key: 'comment', label: t('pages.feedbacks.comment') },
    { key: 'createdAt', label: t('common.date'), width: 120 },
    { key: 'actions', label: t('common.actions'), align: 'center' as const, width: 90 },
  ];

  const renderCell = (row: Feedback, key: string) => {
    switch (key) {
      case 'authorName':
        return (
          <Box>
            <Typography fontWeight={600} fontSize={13.5}>{row.authorName}</Typography>
            {row.elderlyName && <Typography fontSize={12} color="text.secondary">{t('pages.feedbacks.about')}: {row.elderlyName}</Typography>}
          </Box>
        );
      case 'caregiverName':
        return <Typography fontSize={13.5}>{row.caregiverName ?? `#${row.caregiverId}`}</Typography>;
      case 'rating':
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Rating value={row.rating} readOnly size="small" sx={{ color: '#D99736' }} />
            <Typography fontSize={12} fontWeight={700} color="#D99736">{row.rating}/5</Typography>
          </Box>
        );
      case 'comment':
        return <Typography fontSize={13} color="text.secondary" sx={{ maxWidth: 340 }}>{row.comment || '—'}</Typography>;
      case 'createdAt':
        return row.createdAt ? format(parseISO(row.createdAt), 'dd/MM/yyyy') : '—';
      case 'actions':
        return (
          <Tooltip title={t('common.delete')}>
            <IconButton size="small" onClick={() => setDeleteId(row.id)}
              sx={{ bgcolor: '#FBF1F1', color: '#D65C5C' }}><Delete fontSize="small" /></IconButton>
          </Tooltip>
        );
      default:
        return (row as any)[key] || '—';
    }
  };

  return (
    <PageHeader
      title={t('nav.feedbacks')}
      subtitle={t('pages.feedbacks.subtitle', { count: total, avg })}
      badge={rows.length ? `${avg} ★` : undefined}
    >
      {isError ? (
        <ErrorState title={t('common.error')} description={t('common.errorDescription')} onRetry={refetch} minHeight={260} />
      ) : (
        <DataTable
          columns={COLUMNS} rows={filtered} total={total} page={page}
          onPageChange={setPage} isLoading={isLoading}
          search={search} onSearchChange={setSearch}
          searchPlaceholder={t('pages.feedbacks.search')}
          renderCell={renderCell}
        />
      )}
      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={async () => { await remove(deleteId!); setDeleteId(null); }}
        isDeleting={isDeleting}
        message={t('pages.feedbacks.deleteConfirm')}
      />
    </PageHeader>
  );
}
