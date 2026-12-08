import { useState } from 'react';
import { Box, IconButton, Tooltip, Typography, Grid, TextField, Avatar, Chip, Autocomplete, Alert } from '@mui/material';
import { Edit, Delete, AdminPanelSettings } from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { useGetUsersQuery, useGetRolesQuery, useCreateUserMutation, useUpdateUserMutation, useDeleteUserMutation } from '../../store/api/apiSlice';
import type { User, Role } from '../../types';
import { useI18n } from '../../i18n';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import FormDialog from '../../components/common/FormDialog';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ErrorState from '../../components/common/ErrorState';

const COLORS = ['#557C68', '#739886', '#378568', '#D65C5C', '#C4852A'];

export default function UsersPage() {
  const { t } = useI18n();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data, isLoading, isError, refetch } = useGetUsersQuery({ page, size: 10 });
  const { data: rolesData } = useGetRolesQuery();
  const roles = rolesData?.data?.content ?? [];
  const [selectedRoles, setSelectedRoles] = useState<Role[]>([]);
  const [create, { isLoading: isCreating }] = useCreateUserMutation();
  const [update, { isLoading: isUpdating }] = useUpdateUserMutation();
  const [remove] = useDeleteUserMutation();
  const { register, handleSubmit, control, reset, formState: { isSubmitting } } = useForm();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const users = data?.data?.content ?? [];
  const total = data?.data?.totalElements ?? 0;
  const filtered = users.filter((u) =>
    u.username?.toLowerCase().includes(search.toLowerCase()) || u.email?.includes(search)
  );

  const COLUMNS = [
    { key: 'username', label: t('pages.users.col.user') },
    { key: 'email', label: t('common.email'), width: 200 },
    { key: 'phone', label: t('pages.users.col.phone'), width: 130 },
    { key: 'roles', label: t('pages.users.col.roles'), width: 160 },
    { key: 'actions', label: t('common.actions'), align: 'center' as const, width: 100 },
  ];

  const openCreate = () => { setEditing(null); setSelectedRoles([]); reset({}); setSubmitError(null); setDialogOpen(true); };
  const openEdit = (u: User) => { setEditing(u); setSelectedRoles(u.roles ?? []); reset(u); setSubmitError(null); setDialogOpen(true); };
  const onSubmit = async (values: any) => {
    setSubmitError(null);
    try {
      const body = { ...values, roleIds: selectedRoles.map((r) => r.id) };
      if (editing) await update({ id: editing.id, body }).unwrap();
      else await create(body).unwrap();
      setDialogOpen(false);
    } catch (err: any) {
      setSubmitError(err?.data?.message || t('pages.users.saveError'));
    }
  };

  const renderCell = (row: User, key: string) => {
    switch (key) {
      case 'username':
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar sx={{ width: 34, height: 34, bgcolor: COLORS[row.id % COLORS.length], fontSize: 13, fontWeight: 700 }}>
              {row.username?.[0]?.toUpperCase()}
            </Avatar>
            <Typography fontWeight={600} fontSize={13.5}>{row.username}</Typography>
          </Box>
        );
      case 'roles':
        return (
          <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
            {row.roles?.map((r) => (
              <Chip key={r.id} label={r.name} size="small" icon={<AdminPanelSettings sx={{ fontSize: '12px !important' }} />}
                sx={{ bgcolor: '#F3F5F7', color: '#739886', fontWeight: 600, fontSize: 11, borderRadius: '8px', height: 22 }} />
            )) ?? '—'}
          </Box>
        );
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
      default:
        return (row as any)[key] ?? '—';
    }
  };

  return (
    <PageHeader title={t('pages.users.title')} subtitle={t('pages.users.subtitle', { count: total })} action={{ label: t('common.add'), onClick: openCreate }}>
      {isError ? (
        <ErrorState title={t('common.error')} description={t('common.errorDescription')} onRetry={refetch} minHeight={260} />
      ) : (
        <DataTable columns={COLUMNS} rows={filtered} total={total} page={page} onPageChange={setPage}
          isLoading={isLoading} search={search} onSearchChange={(v) => { setSearch(v); setPage(0); }}
          searchPlaceholder={t('pages.users.search')} renderCell={renderCell} />
      )}

      <FormDialog open={dialogOpen} onClose={() => setDialogOpen(false)} formId="user-form"
        title={editing ? t('pages.users.edit') : t('pages.users.create')}
        submitLabel={editing ? t('common.save') : t('common.create')} isSubmitting={isSubmitting || isCreating || isUpdating}>
        <form id="user-form" onSubmit={handleSubmit(onSubmit)}>
          {submitError && <Alert severity="error" sx={{ mb: 2 }}>{submitError}</Alert>}
          <Grid container spacing={2}>
            <Grid item xs={6}><TextField fullWidth label={t('auth.usernameLabel')} {...register('username')} /></Grid>
            <Grid item xs={6}><TextField fullWidth label={t('common.email')} {...register('email')} /></Grid>
            <Grid item xs={6}><TextField fullWidth label={t('common.phone')} {...register('phone')} /></Grid>
            {!editing && <Grid item xs={6}><TextField fullWidth label={t('pages.users.password')} type="password" {...register('password')} /></Grid>}
            <Grid item xs={12}>
              <Autocomplete
                multiple options={roles} value={selectedRoles}
                getOptionLabel={(o) => o.name}
                onChange={(_, v) => setSelectedRoles(v)}
                renderInput={(params) => <TextField {...params} label={t('pages.users.col.roles')} />}
              />
            </Grid>
          </Grid>
        </form>
      </FormDialog>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)}
        onConfirm={async () => { await remove(deleteId!); setDeleteId(null); }} />
    </PageHeader>
  );
}
