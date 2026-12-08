import {
  Card, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  CircularProgress, Chip
} from '@mui/material';
import { useGetRolesQuery } from '../../store/api/apiSlice';
import { useI18n } from '../../i18n';
import PageHeader from '../../components/common/PageHeader';
import ErrorState from '../../components/common/ErrorState';

export default function RolesPage() {
  const { t } = useI18n();
  const { data, isLoading, isError, refetch } = useGetRolesQuery();
  const roles = data?.data?.content ?? [];

  return (
    <PageHeader title={t('nav.roles')}>
      {isError ? (
        <ErrorState title={t('common.error')} description={t('common.errorDescription')} onRetry={refetch} minHeight={220} />
      ) : (
        <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', boxShadow: '0 2px 4px rgba(15,23,42,0.04), 0 12px 28px rgba(15,23,42,0.06)', overflow: 'hidden' }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>ID</TableCell>
                  <TableCell>{t('pages.roles.name')}</TableCell>
                  <TableCell>{t('pages.roles.description')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {isLoading ? <TableRow><TableCell colSpan={3} align="center" sx={{ py: 7 }}><CircularProgress size={30} sx={{ color: '#557C68' }} /></TableCell></TableRow>
                  : roles.map((r) => (
                    <TableRow key={r.id} sx={{ '& td': { borderBottom: '1px solid #E4EAE5', py: 1.7, fontSize: 13.5 }, '&:hover td': { bgcolor: 'rgba(79,122,103,0.045)' } }}>
                      <TableCell>{r.id}</TableCell>
                      <TableCell><Chip label={r.name} color="primary" size="small" /></TableCell>
                      <TableCell>{r.description || '-'}</TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}
    </PageHeader>
  );
}
