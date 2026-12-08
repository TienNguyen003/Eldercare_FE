import { useState } from 'react';
import {
  Box, IconButton, Tooltip, Typography, Grid, TextField, MenuItem, Alert
} from '@mui/material';
import { Edit, Delete } from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import {
  useGetCareTasksQuery, useGetCareSchedulesQuery,
  useCreateCareTaskMutation, useUpdateCareTaskMutation, useDeleteCareTaskMutation
} from '../../store/api/apiSlice';
import type { CareTask } from '../../types';
import { useI18n } from '../../i18n';
import PageHeader from '../../components/common/PageHeader';
import StatusChip, { useStatusLabel } from '../../components/common/StatusChip';
import DataTable from '../../components/common/DataTable';
import FormDialog from '../../components/common/FormDialog';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ErrorState from '../../components/common/ErrorState';

const TASK_TYPE_KEYS = ['FEEDING', 'BATHING', 'MEDICATION', 'CHECK_BP', 'EXERCISE'];
const TASK_STATUS = ['PENDING', 'IN_PROGRESS', 'DONE', 'SKIPPED', 'FAILED'];

export default function CareTasksPage() {
  const { t } = useI18n();
  const statusLabel = useStatusLabel();
  const COLUMNS = [
    { key: 'taskType', label: t('pages.careTasks.type') },
    { key: 'description', label: t('pages.careTasks.description'), width: 240 },
    { key: 'scheduleId', label: t('common.date') + ' (ID)', width: 120 },
    { key: 'status', label: t('common.status'), width: 140 },
    { key: 'actions', label: t('common.actions'), align: 'center' as const, width: 100 },
  ];
  const taskTypeLabel = (type: string) => {
    const key = `pages.careTasks.type.${type}`;
    const value = t(key);
    return value !== key ? value : type;
  };

  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<CareTask | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data, isLoading, isError, refetch } = useGetCareTasksQuery({ page, size: 10 });
  const { data: schedulesData } = useGetCareSchedulesQuery({ page: 0, size: 100 });
  const [create, { isLoading: isCreating }] = useCreateCareTaskMutation();
  const [update, { isLoading: isUpdating }] = useUpdateCareTaskMutation();
  const [remove] = useDeleteCareTaskMutation();
  const { register, handleSubmit, control, reset, formState: { isSubmitting } } = useForm();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const tasks = data?.data?.content ?? [];
  const total = data?.data?.totalElements ?? 0;
  const schedules = schedulesData?.data?.content ?? [];
  const filtered = tasks.filter((task) =>
    taskTypeLabel(task.taskType).toLowerCase().includes(search.toLowerCase()) ||
    String(task.scheduleId).includes(search)
  );

  const openCreate = () => { setEditing(null); reset({}); setSubmitError(null); setDialogOpen(true); };
  const openEdit = (task: CareTask) => { setEditing(task); reset(task); setSubmitError(null); setDialogOpen(true); };
  const onSubmit = async (values: any) => {
    setSubmitError(null);
    try {
      if (editing) await update({ id: editing.id, body: values }).unwrap();
      else await create(values).unwrap();
      setDialogOpen(false);
    } catch (err: any) {
      setSubmitError(err?.data?.message || t('pages.careTasks.saveError'));
    }
  };

  const renderCell = (row: CareTask, key: string) => {
    switch (key) {
      case 'taskType':
        return <Typography fontWeight={600} fontSize={13.5}>{taskTypeLabel(row.taskType)}</Typography>;
      case 'description':
        return <Typography fontSize={13.5}>{row.description || '—'}</Typography>;
      case 'scheduleId':
        return <Typography fontSize={13.5}>{row.scheduleId ? ('#' + String(row.scheduleId)) : '—'}</Typography>;
      case 'status':
        return <StatusChip status={row.status} />;
      case 'actions':
        return (
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
            <Tooltip title={t('common.edit')}>
              <IconButton size="small" onClick={() => openEdit(row)} sx={{ bgcolor: '#FBF7EE', color: '#C4852A', '&:hover': { bgcolor: '#FEF3C7' } }}>
                <Edit fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title={t('common.delete')}>
              <IconButton size="small" onClick={() => setDeleteId(row.id)} sx={{ bgcolor: '#FBF1F1', color: '#D65C5C', '&:hover': { bgcolor: '#FEE2E2' } }}>
                <Delete fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        );
      default: return (row as any)[key] ?? '—';
    }
  };

  return (
    <PageHeader title={t('pages.careTasks.title')} subtitle={t('pages.careTasks.subtitle', { count: total })}
      action={{ label: t('pages.careTasks.action'), onClick: openCreate }}>
      {isError ? (
        <ErrorState title={t('pages.careTasks.loadError')} description={t('common.errorDescription')} onRetry={refetch} minHeight={260} />
      ) : (
        <DataTable columns={COLUMNS} rows={filtered} total={total} page={page} onPageChange={setPage}
          isLoading={isLoading} search={search} onSearchChange={(value) => { setSearch(value); setPage(0); }}
          searchPlaceholder={t('pages.careTasks.search')} renderCell={renderCell} />
      )}

      <FormDialog open={dialogOpen} onClose={() => setDialogOpen(false)} formId="task-form"
        title={editing ? t('pages.careTasks.update') : t('common.create')}
        submitLabel={editing ? t('pages.careTasks.update') : t('pages.careTasks.create')}
        isSubmitting={isSubmitting || isCreating || isUpdating}>
        <form id="task-form" onSubmit={handleSubmit(onSubmit)}>
          {submitError && <Alert severity="error" sx={{ mb: 2 }}>{submitError}</Alert>}
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <Controller name="scheduleId" control={control} render={({ field }) => (
                <TextField select fullWidth label={t('pages.careTasks.schedule')} {...field} size="small">
                  {schedules.map((s) => <MenuItem key={s.id} value={s.id}>#{s.id} — {s.scheduledDate}</MenuItem>)}
                </TextField>
              )} />
            </Grid>
            <Grid item xs={6}>
              <Controller name="taskType" control={control} render={({ field }) => (
                <TextField select fullWidth label={t('pages.careTasks.typeRequired')} {...field} size="small">
                  {TASK_TYPE_KEYS.map((type) => <MenuItem key={type} value={type}>{taskTypeLabel(type)}</MenuItem>)}
                </TextField>
              )} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label={t('pages.careTasks.description')} multiline rows={2} {...register('description')} size="small" />
            </Grid>
            <Grid item xs={6}>
              <Controller name="status" control={control} defaultValue="PENDING" render={({ field }) => (
                <TextField select fullWidth label={t('common.status')} {...field} size="small">
                  {TASK_STATUS.map((st) => <MenuItem key={st} value={st}>{statusLabel(st)}</MenuItem>)}
                </TextField>
              )} />
            </Grid>
          </Grid>
        </form>
      </FormDialog>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)}
        onConfirm={async () => { await remove(deleteId!); setDeleteId(null); }} />
    </PageHeader>
  );
}
