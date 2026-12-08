import {
  Box, Card, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, TablePagination, TextField, InputAdornment, Typography,
  IconButton, Tooltip,
} from '@mui/material';
import { Search, InboxOutlined, Close } from '@mui/icons-material';
import type { ReactNode } from 'react';
import { useI18n } from '../../i18n';

interface Column { key: string; label: string; align?: 'left' | 'center' | 'right'; width?: number }

interface Props {
  columns: Column[];
  rows: any[];
  total: number;
  page: number;
  onPageChange: (p: number) => void;
  isLoading?: boolean;
  search?: string;
  onSearchChange?: (v: string) => void;
  searchPlaceholder?: string;
  renderCell: (row: any, key: string) => ReactNode;
  extraToolbar?: ReactNode;
  rowsPerPage?: number;
}

export default function DataTable({
  columns, rows, total, page, onPageChange, isLoading,
  search, onSearchChange, searchPlaceholder,
  renderCell, extraToolbar, rowsPerPage = 10,
}: Props) {
  const { t } = useI18n();
  const showToolbar = Boolean(onSearchChange || extraToolbar);

  return (
    <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', boxShadow: '0 1px 2px rgba(36,53,46,0.04), 0 4px 12px rgba(36,53,46,0.03)', overflow: 'hidden' }}>
      {showToolbar && (
        <Box sx={{ px: 2.5, py: 1.75, display: 'flex', gap: 1.5, alignItems: 'center', borderBottom: '1px solid #E4EAE5', flexWrap: 'wrap', bgcolor: '#FFFFFF' }}>
          {onSearchChange && (
            <TextField
              size="small"
              placeholder={searchPlaceholder ?? t('common.search')}
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              InputProps={{
                startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 18, color: '#7B8A84' }} /></InputAdornment>,
                endAdornment: search ? (
                  <InputAdornment position="end">
                    <Tooltip title={t('common.clearSearch')}>
                      <IconButton size="small" onClick={() => onSearchChange('')} sx={{ width: 26, height: 26, color: '#7B8A84' }}>
                        <Close sx={{ fontSize: 15 }} />
                      </IconButton>
                    </Tooltip>
                  </InputAdornment>
                ) : undefined,
              }}
              sx={{ width: { xs: '100%', sm: 300 }, '& .MuiOutlinedInput-root': { bgcolor: '#FAFBFA' } }}
            />
          )}
          <Box sx={{ flex: 1 }} />
          {extraToolbar && <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>{extraToolbar}</Box>}
        </Box>
      )}

      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              {columns.map((col) => (
                <TableCell key={col.key} align={col.align} width={col.width} sx={{ fontSize: 11.5 }}>
                  {col.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 6 }, (_, i) => (
                <TableRow key={i}>
                  {columns.map((col) => (
                    <TableCell key={col.key} align={col.align} sx={{ py: 2 }}>
                      <Box className="skeleton" sx={{ height: 12, width: col.width && col.width < 130 ? '60%' : `${55 + (i % 3) * 15}%`, borderRadius: '6px' }} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} align="center" sx={{ py: 7, borderBottom: 0 }}>
                  <Box sx={{ width: 72, height: 72, borderRadius: '10px', bgcolor: '#F4F7F5', border: '1px solid #E4EAE5', display: 'flex', alignItems: 'center', justifyContent: 'center', mx: 'auto' }}>
                    <InboxOutlined sx={{ fontSize: 34, color: '#8A9A93' }} />
                  </Box>
                  <Typography fontWeight={700} fontSize={15} mt={2} color="text.primary">{t('common.noData')}</Typography>
                  <Typography color="text.secondary" fontSize={13} mt={0.5}>{t('common.noDataHint')}</Typography>
                </TableCell>
              </TableRow>
            ) : rows.map((row, i) => (
              <TableRow key={row.id ?? i} hover>
                {columns.map((col) => (
                  <TableCell key={col.key} align={col.align}>
                    {renderCell(row, col.key)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Box sx={{ px: 1, borderTop: '1px solid #E4EAE5', bgcolor: '#FAFAF8' }}>
        <TablePagination
          component="div"
          count={total}
          page={page}
          rowsPerPage={rowsPerPage}
          rowsPerPageOptions={[rowsPerPage]}
          onPageChange={(_, p) => onPageChange(p)}
          labelDisplayedRows={({ from, to, count }) => t('common.pagination', { from, to, count })}
          sx={{ '& .MuiTablePagination-toolbar': { minHeight: 52, fontSize: 13 }, '& .MuiTablePagination-displayedRows': { fontSize: 13, fontWeight: 500, color: '#68776F' } }}
        />
      </Box>
    </Card>
  );
}
