import { Box, Card, Typography, IconButton, Chip, CircularProgress, Avatar, Divider } from '@mui/material';
import { Notifications as NotifIcon, Delete, DoneAll, Circle, NotificationsNone } from '@mui/icons-material';
import { format } from 'date-fns';
import { useGetNotificationsQuery, useMarkNotificationReadMutation, useDeleteNotificationMutation } from '../../store/api/apiSlice';
import { useAppSelector } from '../../hooks/redux';
import { useI18n } from '../../i18n';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';

export default function NotificationsPage() {
  const { t } = useI18n();
  const user = useAppSelector((s) => s.auth.user);
  const { data, isLoading, isError, refetch } = useGetNotificationsQuery(user?.id ?? 0, { skip: !user?.id });
  const [markRead] = useMarkNotificationReadMutation();
  const [deleteNotif] = useDeleteNotificationMutation();

  const notifications = data?.data ?? [];
  const unread = notifications.filter((n) => !n.isRead).length;

  return (
    <PageHeader title={t('nav.notifications')} subtitle={unread > 0 ? t('common.unread', { count: unread }) : t('pages.notifications.allRead')}>
      <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', boxShadow: '0 2px 4px rgba(15,23,42,0.04), 0 12px 28px rgba(15,23,42,0.06)', overflow: 'hidden' }}>
        <Box sx={{ px: 3, py: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #F4F7F5', bgcolor: '#FAFBFC' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ width: 36, height: 36, borderRadius: '10px', bgcolor: '#EEF4F8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <NotifIcon sx={{ fontSize: 18, color: '#557C68' }} />
            </Box>
            <Typography fontWeight={700} fontSize={15}>{t('nav.notifications')}</Typography>
            {unread > 0 && (
              <Chip label={unread} size="small" sx={{ bgcolor: '#D65C5C', color: '#fff', fontWeight: 700, height: 20, fontSize: 11 }} />
            )}
          </Box>
        </Box>

        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : isError ? (
          <ErrorState title={t('common.error')} description={t('common.errorDescription')} onRetry={refetch} minHeight={260} />
        ) : notifications.length === 0 ? (
          <EmptyState
            icon={<NotificationsNone />}
            title={t('pages.notifications.emptyTitle')}
            description={t('pages.notifications.emptyDesc')}
            minHeight={260}
          />
        ) : (
          <Box>
            {notifications.map((n, idx) => (
              <Box key={n.id}>
                <Box sx={{
                  display: 'flex', gap: 2, px: 3, py: 2.5, alignItems: 'flex-start',
                  bgcolor: n.isRead ? 'transparent' : 'rgba(79,122,103,0.03)',
                  borderLeft: n.isRead ? '3px solid transparent' : '3px solid #557C68',
                  transition: 'all 0.15s',
                  '&:hover': { bgcolor: '#F7F9F7' },
                }}>
                  <Avatar sx={{ width: 38, height: 38, bgcolor: n.isRead ? '#F4F7F5' : '#EEF4F8', mt: 0.3, flexShrink: 0 }}>
                    <NotifIcon sx={{ fontSize: 18, color: n.isRead ? '#7B8A84' : '#557C68' }} />
                  </Avatar>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.3 }}>
                      <Typography fontWeight={n.isRead ? 500 : 700} fontSize={14} color={n.isRead ? 'text.primary' : '#24352E'}>
                        {n.title}
                      </Typography>
                      {!n.isRead && <Circle sx={{ fontSize: 8, color: '#557C68' }} />}
                    </Box>
                    <Typography fontSize={13} color="text.secondary" sx={{ mb: 0.5, lineHeight: 1.6 }}>{n.message}</Typography>
                    <Typography fontSize={11.5} color="text.disabled">
                      {n.createdAt ? format(new Date(n.createdAt), 'HH:mm · dd/MM/yyyy') : ''}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 0.5, flexShrink: 0 }}>
                    {!n.isRead && (
                      <IconButton size="small" onClick={() => markRead(n.id)}
                        sx={{ width: 30, height: 30, bgcolor: '#EEF4F8', color: '#557C68', '&:hover': { bgcolor: '#DBEAFE' } }}>
                        <DoneAll sx={{ fontSize: 14 }} />
                      </IconButton>
                    )}
                    <IconButton size="small" onClick={() => deleteNotif(n.id)}
                      sx={{ width: 30, height: 30, bgcolor: '#FBF1F1', color: '#D65C5C', '&:hover': { bgcolor: '#FEE2E2' } }}>
                      <Delete sx={{ fontSize: 14 }} />
                    </IconButton>
                  </Box>
                </Box>
                {idx < notifications.length - 1 && <Divider sx={{ mx: 3 }} />}
              </Box>
            ))}
          </Box>
        )}
      </Card>
    </PageHeader>
  );
}
