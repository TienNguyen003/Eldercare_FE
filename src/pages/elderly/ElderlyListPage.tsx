import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, IconButton, Tooltip, Avatar, Typography, Grid, TextField, MenuItem, Alert } from '@mui/material';
import { Edit, Delete, Visibility } from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { format } from 'date-fns';
import { useGetElderliesQuery, useCreateElderlyMutation, useUpdateElderlyMutation, useDeleteElderlyMutation } from '../../store/api/apiSlice';
import type { Elderly } from '../../types';
import { useI18n } from '../../i18n';
import PageHeader from '../../components/common/PageHeader';
import StatusChip from '../../components/common/StatusChip';
import DataTable from '../../components/common/DataTable';
import FormDialog from '../../components/common/FormDialog';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ErrorState from '../../components/common/ErrorState';

export default function ElderlyListPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Elderly | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const schema = yup.object({
    fullName: yup.string().required(t('pages.elderly.required')),
    dateOfBirth: yup.string().required(t('pages.elderly.required')),
    gender: yup.string().required(t('pages.elderly.required')),
    phone: yup.string(),
    address: yup.string(),
    status: yup.string(),
  });

  const { data, isLoading, isError, refetch } = useGetElderliesQuery({ page, size: 10, q: search || undefined });
  const [createElderly, { isLoading: isCreating }] = useCreateElderlyMutation();
  const [updateElderly, { isLoading: isUpdating }] = useUpdateElderlyMutation();
  const [deleteElderly] = useDeleteElderlyMutation();
  const { register, handleSubmit, control, reset, formState: { errors, isSubmitting } } = useForm({ resolver: yupResolver(schema) });
  const [submitError, setSubmitError] = useState<string | null>(null);

  const elderlies = data?.data?.content ?? [];
  const total = data?.data?.totalElements ?? 0;

  const COLUMNS = [
    { key: 'fullName', label: t('pages.elderly.col.name') },
    { key: 'code', label: t('pages.elderly.col.code'), width: 100 },
    { key: 'dateOfBirth', label: t('pages.elderly.col.dob'), width: 120 },
    { key: 'gender', label: t('pages.elderly.col.gender'), width: 100 },
    { key: 'phone', label: t('pages.elderly.col.phone'), width: 140 },
    { key: 'status', label: t('common.status'), width: 130 },
    { key: 'actions', label: t('common.actions'), align: 'center' as const, width: 120 },
  ];

  const openCreate = () => { setEditing(null); reset({}); setSubmitError(null); setDialogOpen(true); };
  const openEdit = (e: Elderly) => { setEditing(e); reset(e as any); setSubmitError(null); setDialogOpen(true); };
  const onSubmit = async (values: any) => {
    setSubmitError(null);
    try {
      if (editing) await updateElderly({ id: editing.id, body: values }).unwrap();
      else await createElderly(values).unwrap();
      setDialogOpen(false);
    } catch (err: any) {
      setSubmitError(err?.data?.message || t('pages.elderly.saveError'));
    }
  };

  const renderCell = (row: Elderly, key: string) => {
    switch (key) {
      case 'fullName':
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar src={row.avatarUrl} sx={{ width: 34, height: 34, background: 'linear-gradient(135deg, #557C68, #739886)', fontSize: 13, fontWeight: 700 }}>
              {row.fullName?.[0]}
            </Avatar>
            <Typography fontWeight={600} fontSize={13.5}>{row.fullName}</Typography>
          </Box>
        );
      case 'dateOfBirth':
        return row.dateOfBirth ? format(new Date(row.dateOfBirth), 'dd/MM/yyyy') : '-';
      case 'gender':
        return row.gender === 'MALE' ? t('common.male') : row.gender === 'FEMALE' ? t('common.female') : row.gender || '-';
      case 'phone':
        return <Typography fontSize={13.5}>{row.phone || '-'}</Typography>;
      case 'status':
        return <StatusChip status={row.status ?? 'ACTIVE'} />;
      case 'actions':
        return (
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
            <Tooltip title={t('common.details')}>
              <IconButton size="small" onClick={() => navigate(`/elderly/${row.id}`)} sx={{ bgcolor: '#EEF4F8', color: '#5485B8', '&:hover': { bgcolor: '#DBEAFE' } }}><Visibility fontSize="small" /></IconButton>
            </Tooltip>
            <Tooltip title={t('common.edit')}>
              <IconButton size="small" onClick={() => openEdit(row)} sx={{ bgcolor: '#FBF7EE', color: '#C4852A', '&:hover': { bgcolor: '#FEF3C7' } }}><Edit fontSize="small" /></IconButton>
            </Tooltip>
            <Tooltip title={t('common.delete')}>
              <IconButton size="small" onClick={() => setDeleteId(row.id)} sx={{ bgcolor: '#FBF1F1', color: '#D65C5C', '&:hover': { bgcolor: '#FEE2E2' } }}><Delete fontSize="small" /></IconButton>
            </Tooltip>
          </Box>
        );
      default:
        return (row as any)[key] ?? '-';
    }
  };

  return (
    <PageHeader title={t('pages.elderly.title')} subtitle={t('pages.elderly.subtitle', { count: total })} action={{ label: t('pages.elderly.add'), onClick: openCreate }}>
      {isError ? (
        <ErrorState title={t('common.error')} description={t('common.errorDescription')} onRetry={refetch} minHeight={260} />
      ) : (
        <DataTable columns={COLUMNS} rows={elderlies} total={total} page={page} onPageChange={setPage}
          isLoading={isLoading} search={search} onSearchChange={(v) => { setSearch(v); setPage(0); }}
          searchPlaceholder={t('pages.elderly.search')} renderCell={renderCell} />
      )}

      <FormDialog open={dialogOpen} onClose={() => setDialogOpen(false)} formId="elderly-form"
        title={editing ? t('pages.elderly.edit') : t('pages.elderly.add')}
        submitLabel={editing ? t('common.save') : t('common.create')} isSubmitting={isSubmitting || isCreating || isUpdating}>
        <form id="elderly-form" onSubmit={handleSubmit(onSubmit)}>
          {submitError && <Alert severity="error" sx={{ mb: 2 }}>{submitError}</Alert>}
          <Grid container spacing={2}>
            <Grid item xs={12}><TextField fullWidth label={`${t('pages.elderly.col.name')} *`} {...register('fullName')} error={!!errors.fullName} helperText={errors.fullName?.message as string} /></Grid>
            <Grid item xs={6}><TextField fullWidth label={`${t('pages.elderly.col.dob')} *`} type="date" InputLabelProps={{ shrink: true }} {...register('dateOfBirth')} error={!!errors.dateOfBirth} helperText={errors.dateOfBirth?.message as string} /></Grid>
            <Grid item xs={6}>
              <Controller name="gender" control={control} defaultValue="" render={({ field }) => (
                <TextField select fullWidth label={`${t('pages.elderly.col.gender')} *`} {...field} error={!!errors.gender} helperText={errors.gender?.message as string}>
                  <MenuItem value="MALE">{t('common.male')}</MenuItem>
                  <MenuItem value="FEMALE">{t('common.female')}</MenuItem>
                </TextField>
              )} />
            </Grid>
            <Grid item xs={6}><TextField fullWidth label={t('common.phone')} {...register('phone')} /></Grid>
            <Grid item xs={6}>
              <Controller name="status" control={control} defaultValue="ACTIVE" render={({ field }) => (
                <TextField select fullWidth label={t('common.status')} {...field}>
                  <MenuItem value="ACTIVE">{t('status.ACTIVE')}</MenuItem>
                  <MenuItem value="INACTIVE">{t('status.INACTIVE')}</MenuItem>
                  <MenuItem value="IN_CARE">{t('status.IN_CARE')}</MenuItem>
                  <MenuItem value="HOSPITALIZED">{t('status.HOSPITALIZED')}</MenuItem>
                  <MenuItem value="DECEASED">{t('status.DECEASED')}</MenuItem>
                </TextField>
              )} />
            </Grid>
            <Grid item xs={12}><TextField fullWidth label={t('common.address')} {...register('address')} /></Grid>
          </Grid>
        </form>
      </FormDialog>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)}
        onConfirm={async () => { await deleteElderly(deleteId!); setDeleteId(null); }} />
    </PageHeader>
  );
}
