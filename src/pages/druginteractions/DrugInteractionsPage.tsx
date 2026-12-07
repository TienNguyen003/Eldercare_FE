import { useCallback, useEffect, useState } from 'react';
import {
  Alert, Box, Button, Card, CardContent, Chip, CircularProgress, Grid, MenuItem, Tab, Tabs,
  Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TextField, Typography,
} from '@mui/material';
import {
  CheckCircle, LocalPharmacy, Refresh, Science, Search, WarningAmber,
} from '@mui/icons-material';
import PageHeader from '../../components/common/PageHeader';
import { FormError, SeverityChip, StatCard } from '../../components/v1/ui';
import { checkDrugInteraction, getMedicationAlerts, searchDrugInteractions } from '../../api/drugInteractions';
import { errorMessage } from '../../api/client';
import { useElderlyOptions } from '../../hooks/useElderlyOptions';
import { formatVnDateTime } from '../../utils/datetime';
import type {
  DrugInteraction, DrugInteractionCheck, MedicationAlert, PagedData,
} from '../../types/eldercare';

export default function DrugInteractionsPage() {
  const { elderlies } = useElderlyOptions();
  const [tab, setTab] = useState(0);

  /* ---------------------------- Check ---------------------------- */
  const [elderlyId, setElderlyId] = useState<number | ''>('');
  const [medicationIds, setMedicationIds] = useState('');
  const [checking, setChecking] = useState(false);
  const [checkError, setCheckError] = useState('');
  const [result, setResult] = useState<DrugInteractionCheck | null>(null);

  /* ---------------------------- Alerts --------------------------- */
  const [alertElderlyId, setAlertElderlyId] = useState<number | ''>('');
  const [alertStatus, setAlertStatus] = useState('');
  const [alerts, setAlerts] = useState<MedicationAlert[]>([]);
  const [alertsLoading, setAlertsLoading] = useState(false);
  const [alertsError, setAlertsError] = useState('');

  /* ---------------------------- Library -------------------------- */
  const [query, setQuery] = useState('');
  const [library, setLibrary] = useState<PagedData<DrugInteraction> | null>(null);
  const [libraryPage, setLibraryPage] = useState(0);
  const [libraryLoading, setLibraryLoading] = useState(false);
  const [libraryError, setLibraryError] = useState('');

  useEffect(() => {
    if (elderlyId === '' && elderlies.length > 0) setElderlyId(elderlies[0].id);
    if (alertElderlyId === '' && elderlies.length > 0) setAlertElderlyId(elderlies[0].id);
  }, [elderlies, elderlyId, alertElderlyId]);

  const runCheck = async () => {
    if (!elderlyId) {
      setCheckError('Vui lòng chọn người cao tuổi.');
      return;
    }
    const ids = medicationIds.split(',').map((s) => Number(s.trim())).filter((n) => Number.isFinite(n) && n > 0);
    if (ids.length === 0) {
      setCheckError('Nhập ít nhất một mã thuốc (cách nhau bằng dấu phẩy).');
      return;
    }
    setChecking(true);
    setCheckError('');
    setResult(null);
    try {
      setResult(await checkDrugInteraction({ elderlyId: Number(elderlyId), medicationIds: ids }));
    } catch (err) {
      setCheckError(errorMessage(err));
    } finally {
      setChecking(false);
    }
  };

  const loadAlerts = useCallback(async () => {
    if (!alertElderlyId) return;
    setAlertsLoading(true);
    setAlertsError('');
    try {
      setAlerts((await getMedicationAlerts(Number(alertElderlyId), alertStatus || undefined)) ?? []);
    } catch (err) {
      setAlertsError(errorMessage(err));
    } finally {
      setAlertsLoading(false);
    }
  }, [alertElderlyId, alertStatus]);

  useEffect(() => {
    if (tab === 1) loadAlerts();
  }, [tab, loadAlerts]);

  const loadLibrary = useCallback(async () => {
    setLibraryLoading(true);
    setLibraryError('');
    try {
      setLibrary(await searchDrugInteractions({ q: query || undefined, page: libraryPage, size: 10 }));
    } catch (err) {
      setLibraryError(errorMessage(err));
    } finally {
      setLibraryLoading(false);
    }
  }, [query, libraryPage]);

  useEffect(() => {
    if (tab === 2) loadLibrary();
  }, [tab, loadLibrary]);

  return (
    <PageHeader title="Tương tác thuốc" subtitle="Kiểm tra tương tác, trùng lặp và cảnh báo liều dùng" badge="F09">
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2.5, '& .MuiTab-root': { textTransform: 'none', fontWeight: 700 } }}>
        <Tab label="Kiểm tra tương tác" icon={<Science sx={{ fontSize: 18 }} />} iconPosition="start" />
        <Tab label="Cảnh báo thuốc" icon={<WarningAmber sx={{ fontSize: 18 }} />} iconPosition="start" />
        <Tab label="Thư viện tương tác" icon={<Search sx={{ fontSize: 18 }} />} iconPosition="start" />
      </Tabs>

      {tab === 0 && (
        <Grid container spacing={2.5}>
          <Grid item xs={12} lg={5}>
            <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5' }}>
              <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <LocalPharmacy sx={{ color: '#557C68' }} />
                  <Typography fontWeight={800}>Thông tin kiểm tra</Typography>
                </Box>
                {checkError && <FormError error={checkError} />}
                <Grid container spacing={1.8}>
                  <Grid item xs={12}>
                    <TextField select fullWidth label="Người cao tuổi" value={elderlyId} onChange={(e) => setElderlyId(Number(e.target.value))}>
                      {elderlies.map((e) => <MenuItem key={e.id} value={e.id}>{e.fullName}{e.code ? ` (${e.code})` : ''}</MenuItem>)}
                    </TextField>
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Mã thuốc cần kiểm tra"
                      value={medicationIds}
                      onChange={(e) => setMedicationIds(e.target.value)}
                      placeholder="Ví dụ: 1, 2, 3"
                      helperText="Nhập ID thuốc, cách nhau bằng dấu phẩy. Hệ thống cũng tự đối chiếu với thuốc đang dùng."
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <Button
                      fullWidth
                      variant="contained"
                      startIcon={<Science />}
                      onClick={runCheck}
                      disabled={checking}
                      sx={{ borderRadius: '11px', py: 1.2, background: 'linear-gradient(135deg,#557C68,#739886)', fontWeight: 700 }}
                    >
                      {checking ? 'Đang kiểm tra…' : 'Kiểm tra tương tác'}
                    </Button>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} lg={7}>
            {checking ? (
              <Box sx={{ py: 8, display: 'flex', justifyContent: 'center' }}><CircularProgress sx={{ color: '#557C68' }} /></Box>
            ) : !result ? (
              <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', p: 5, textAlign: 'center' }}>
                <Science sx={{ fontSize: 42, color: '#7B8A84', mb: 1 }} />
                <Typography fontWeight={700}>Chưa có kết quả</Typography>
                <Typography fontSize={13} color="text.secondary">Chọn người cao tuổi và nhập mã thuốc để bắt đầu kiểm tra.</Typography>
              </Card>
            ) : (
              <>
                <Grid container spacing={2} mb={2}>
                  <Grid item xs={6} md={3}>
                    <StatCard
                      label="Kết luận"
                      value={result.safe ? 'An toàn' : 'Có rủi ro'}
                      icon={result.safe ? <CheckCircle /> : <WarningAmber />}
                      color={result.safe ? '#378568' : '#D65C5C'}
                      bg={result.safe ? '#EEF7F2' : '#FBF1F1'}
                    />
                  </Grid>
                  <Grid item xs={6} md={3}><StatCard label="Mức độ" value={<SeverityChip severity={result.overallSeverity} />} /></Grid>
                  <Grid item xs={6} md={3}><StatCard label="Tương tác" value={result.interactions.length} icon={<Science />} color="#C4852A" bg="#FBF7EE" /></Grid>
                  <Grid item xs={6} md={3}><StatCard label="Cảnh báo tạo mới" value={result.alertsCreated} icon={<WarningAmber />} color="#5485B8" bg="#EEF4F8" /></Grid>
                </Grid>

                {result.requiresReview && (
                  <Alert severity="warning" sx={{ mb: 2, borderRadius: '10px' }}>
                    Cần dược sĩ/bác sĩ xem xét trước khi kê đơn.
                  </Alert>
                )}

                <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', mb: 2 }}>
                  <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                    <Typography fontWeight={800} mb={1.5}>Chi tiết tương tác</Typography>
                    {result.interactions.length === 0 ? (
                      <Typography fontSize={13} color="text.secondary">Không phát hiện tương tác giữa các thuốc đã chọn.</Typography>
                    ) : result.interactions.map((item, idx) => (
                      <Box key={`${item.medicationAId}-${item.medicationBId}-${idx}`} sx={{ p: 1.5, border: '1px solid #E4EAE5', borderRadius: '10px', mb: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.4, flexWrap: 'wrap' }}>
                          <Typography fontWeight={700} fontSize={13.5}>{item.medicationAName} + {item.medicationBName}</Typography>
                          <SeverityChip severity={item.severity} />
                        </Box>
                        <Typography fontSize={12.5} color="text.secondary">{item.description}</Typography>
                        <Typography fontSize={12.5} color="#557C68" mt={0.4}><b>Khuyến nghị:</b> {item.recommendation}</Typography>
                      </Box>
                    ))}
                    {result.duplicates.length > 0 && (
                      <Box sx={{ mt: 1 }}>
                        <Typography fontWeight={700} fontSize={13} mb={0.5}>Trùng lặp hoạt chất</Typography>
                        {result.duplicates.map((d, idx) => (
                          <Typography key={idx} fontSize={12.5} color="#C4852A">• Thuốc #{d.medicationIds.join(', #')}: {d.reason}</Typography>
                        ))}
                      </Box>
                    )}
                    {result.dosageWarnings.length > 0 && (
                      <Box sx={{ mt: 1 }}>
                        <Typography fontWeight={700} fontSize={13} mb={0.5}>Cảnh báo liều dùng</Typography>
                        {result.dosageWarnings.map((d, idx) => (
                          <Typography key={idx} fontSize={12.5} color="#D65C5C">• Thuốc #{d.medicationId}: {d.message}</Typography>
                        ))}
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </>
            )}
          </Grid>
        </Grid>
      )}

      {tab === 1 && (
        <Box>
          <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', mb: 2.5 }}>
            <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
              <Grid container spacing={1.5} alignItems="center">
                <Grid item xs={12} sm={4} md={3}>
                  <TextField select fullWidth label="Người cao tuổi" value={alertElderlyId} onChange={(e) => setAlertElderlyId(Number(e.target.value))}>
                    {elderlies.map((e) => <MenuItem key={e.id} value={e.id}>{e.fullName}</MenuItem>)}
                  </TextField>
                </Grid>
                <Grid item xs={12} sm={4} md={3}>
                  <TextField select fullWidth label="Trạng thái" value={alertStatus} onChange={(e) => setAlertStatus(e.target.value)}>
                    <MenuItem value="">Tất cả</MenuItem>
                    <MenuItem value="OPEN">Đang mở</MenuItem>
                    <MenuItem value="ACKNOWLEDGED">Đã ghi nhận</MenuItem>
                    <MenuItem value="RESOLVED">Đã xử lý</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={6} sm={3} md={2}>
                  <Button fullWidth variant="outlined" startIcon={<Refresh />} onClick={loadAlerts} sx={{ borderRadius: '11px', height: 56 }}>Làm mới</Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {alertsError && <FormError error={alertsError} />}

          <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', overflow: 'hidden' }}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: '#F7F9F7' }}>
                    {['Thuốc', 'Liên quan', 'Loại', 'Mức độ', 'Nội dung', 'Trạng thái', 'Thời gian'].map((h) => (
                      <TableCell key={h} sx={{ fontWeight: 700, fontSize: 11.5, color: '#68776F', textTransform: 'uppercase' }}>{h}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {alertsLoading ? (
                    <TableRow><TableCell colSpan={7} align="center" sx={{ py: 6 }}><Typography color="text.secondary">Đang tải…</Typography></TableCell></TableRow>
                  ) : alerts.length === 0 ? (
                    <TableRow><TableCell colSpan={7} align="center" sx={{ py: 6 }}><Typography color="text.secondary">Không có cảnh báo thuốc</Typography></TableCell></TableRow>
                  ) : alerts.map((a) => (
                    <TableRow key={a.id} hover>
                      <TableCell><Typography fontSize={13} fontWeight={600}>{a.medicationName || (a.medicationId ? `#${a.medicationId}` : '—')}</Typography></TableCell>
                      <TableCell><Typography fontSize={12.5}>{a.relatedMedicationName || '—'}</Typography></TableCell>
                      <TableCell><Chip size="small" label={a.type} sx={{ bgcolor: '#F4F7F5', color: '#68776F', fontSize: 10.5, fontWeight: 700 }} /></TableCell>
                      <TableCell><SeverityChip severity={a.severity} /></TableCell>
                      <TableCell><Typography fontSize={12.5} sx={{ maxWidth: 280 }}>{a.message}</Typography></TableCell>
                      <TableCell><Chip size="small" label={a.status} sx={{ bgcolor: a.status === 'RESOLVED' ? '#EEF7F2' : '#FBF7EE', color: a.status === 'RESOLVED' ? '#378568' : '#C4852A', fontSize: 10.5, fontWeight: 700 }} /></TableCell>
                      <TableCell><Typography fontSize={12}>{formatVnDateTime(a.createdAt)}</Typography></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Box>
      )}

      {tab === 2 && (
        <Box>
          <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', mb: 2.5 }}>
            <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
              <Grid container spacing={1.5} alignItems="center">
                <Grid item xs={12} sm={8} md={6}>
                  <TextField
                    fullWidth
                    label="Tìm theo tên thuốc"
                    value={query}
                    onChange={(e) => { setQuery(e.target.value); setLibraryPage(0); }}
                    onKeyDown={(e) => { if (e.key === 'Enter') loadLibrary(); }}
                    InputProps={{ startAdornment: <Search sx={{ color: '#7B8A84', mr: 1, fontSize: 18 }} /> }}
                  />
                </Grid>
                <Grid item xs={6} sm={4} md={2}>
                  <Button fullWidth variant="outlined" startIcon={<Search />} onClick={loadLibrary} sx={{ borderRadius: '11px', height: 56 }}>Tìm</Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {libraryError && <FormError error={libraryError} />}

          <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', overflow: 'hidden' }}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: '#F7F9F7' }}>
                    {['Thuốc A', 'Thuốc B', 'Mức độ', 'Mô tả', 'Khuyến nghị', 'Nguồn'].map((h) => (
                      <TableCell key={h} sx={{ fontWeight: 700, fontSize: 11.5, color: '#68776F', textTransform: 'uppercase' }}>{h}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {libraryLoading ? (
                    <TableRow><TableCell colSpan={6} align="center" sx={{ py: 6 }}><Typography color="text.secondary">Đang tải…</Typography></TableCell></TableRow>
                  ) : (library?.content?.length ?? 0) === 0 ? (
                    <TableRow><TableCell colSpan={6} align="center" sx={{ py: 6 }}><Typography color="text.secondary">Không tìm thấy tương tác phù hợp</Typography></TableCell></TableRow>
                  ) : library?.content.map((item) => (
                    <TableRow key={item.id} hover>
                      <TableCell><Typography fontSize={13} fontWeight={600}>{item.medicationAName}</Typography></TableCell>
                      <TableCell><Typography fontSize={13} fontWeight={600}>{item.medicationBName}</Typography></TableCell>
                      <TableCell><SeverityChip severity={item.severity} /></TableCell>
                      <TableCell><Typography fontSize={12.5} sx={{ maxWidth: 260 }}>{item.description}</Typography></TableCell>
                      <TableCell><Typography fontSize={12.5} sx={{ maxWidth: 260 }}>{item.recommendation}</Typography></TableCell>
                      <TableCell><Typography fontSize={12} color="text.secondary">{item.source || item.evidenceLevel || '—'}</Typography></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              component="div"
              count={library?.totalElements ?? 0}
              page={libraryPage}
              rowsPerPage={10}
              rowsPerPageOptions={[10]}
              onPageChange={(_, p) => setLibraryPage(p)}
              labelDisplayedRows={({ from: a, to: b, count }) => `${a}–${b} / ${count} bản ghi`}
            />
          </Card>
        </Box>
      )}
    </PageHeader>
  );
}
