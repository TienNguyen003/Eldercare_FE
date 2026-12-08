import { useState } from 'react';
import { Box, IconButton, Tooltip, Typography, Chip, alpha } from '@mui/material';
import { Delete, OpenInNew } from '@mui/icons-material';
import { useGetDocumentsQuery, useGetElderliesQuery, useDeleteDocumentMutation } from '../../store/api/apiSlice';
import type { Document } from '../../types';
import { useI18n } from '../../i18n';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ErrorState from '../../components/common/ErrorState';
import { useLabels } from '../../utils/labels';

const TYPE_COLORS: Record<string, string> = {
  LAB_RESULT: '#D65C5C',
  PRESCRIPTION: '#C4852A',
  REPORT: '#5485B8',
  ID_DOCUMENT: '#557C68',
  OTHER: '#68776F',
};

const fmtSize = (b?: number) =>
  b == null || b <= 0 ? '—' : b < 1024 ? `${b} B` : b < 1024 * 1024 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`;

export default function DocumentsPage() {
  const { t, language } = useI18n();
  const labels = useLabels();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data, isLoading, isError, refetch } = useGetDocumentsQuery({ page, size: 10, title: search || undefined });
  const { data: elderlyData } = useGetElderliesQuery({ page: 0, size: 500 });
  const [remove] = useDeleteDocumentMutation();

  const docs = data?.data?.content ?? [];
  const total = data?.data?.totalElements ?? 0;
  const elderlyMap = Object.fromEntries((elderlyData?.data?.content ?? []).map((e) => [e.id, e.fullName]));

  const COLUMNS = [
    { key: 'title', label: t('pages.documents.col.name') },
    { key: 'elderlyId', label: t('nav.elderly'), width: 200 },
    { key: 'type', label: t('pages.documents.col.type'), width: 140 },
    { key: 'fileSize', label: t('pages.documents.col.size'), width: 110 },
    { key: 'uploadedAt', label: t('pages.documents.col.uploadedAt') },
    { key: 'actions', label: t('common.actions'), align: 'center' as const, width: 110 },
  ];

  const renderCell = (row: Document, key: string) => {
    switch (key) {
      case 'title':
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, minWidth: 0 }}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography fontWeight={600} fontSize={13.5} noWrap>{row.title}</Typography>
              <Typography fontSize={11.5} color="text.disabled" noWrap>{row.fileName ?? ''}</Typography>
            </Box>
            {row.fileUrl && (
              <Tooltip title={t('pages.documents.openFile')}>
                <IconButton size="small" component="a" href={row.fileUrl} target="_blank" rel="noreferrer"
                  sx={{ width: 28, height: 28, bgcolor: alpha('#557C68', 0.1), color: '#557C68' }}>
                  <OpenInNew fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
          </Box>
        );
      case 'elderlyId':
        return (
          <Typography fontSize={13}>{elderlyMap[row.elderlyId] ?? `${t('nav.elderly')} #${row.elderlyId}`}</Typography>
        );
      case 'type':
        return (
          <Chip size="small" label={labels.docType(row.type || 'OTHER')} sx={{ bgcolor: `${(TYPE_COLORS[row.type] ?? '#E4EAE5')}22`, color: TYPE_COLORS[row.type] ?? '#68776F', fontWeight: 600, fontSize: 11, height: 22 }} />
        );
      case 'fileSize':
        return <Typography fontSize={12.5}>{fmtSize(row.fileSize)}</Typography>;
      case 'uploadedAt':
        return (
          <Typography fontSize={12.5} color="text.secondary">{row.uploadedAt ? new Date(row.uploadedAt).toLocaleDateString(language === 'en' ? 'en-US' : 'vi-VN') : '—'}</Typography>
        );
      case 'actions':
        return (
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
            <Tooltip title={t('common.delete')}>
              <IconButton size="small" onClick={() => setDeleteId(row.id)} sx={{ bgcolor: '#FBF1F1', color: '#D65C5C', '&:hover': { bgcolor: '#FEE2E2' } }}>
                <Delete fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        );
      default: return <Typography fontSize={13}>{(row as any)[key] || '—'}</Typography>;
    }
  };

  return (
    <PageHeader title={t('pages.documents.title')} subtitle={t('pages.documents.subtitle', { count: total })} badge="FILES">
      {isError ? (
        <ErrorState title={t('common.error')} description={t('common.errorDescription')} onRetry={refetch} minHeight={260} />
      ) : (
        <DataTable columns={COLUMNS} rows={docs} total={total} page={page} onPageChange={setPage}
          isLoading={isLoading} search={search} onSearchChange={(v) => { setSearch(v); setPage(0); }}
          searchPlaceholder={t('pages.documents.search')} renderCell={renderCell} />
      )}

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)}
        onConfirm={async () => { await remove(deleteId!); setDeleteId(null); }} />
    </PageHeader>
  );
}
