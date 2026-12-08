import { Dialog, DialogContent, DialogActions, Button, Box, Typography, CircularProgress, alpha } from '@mui/material';
import { WarningAmberRounded } from '@mui/icons-material';
import { useI18n } from '../../i18n';

interface Props {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  message?: string;
  isDeleting?: boolean;
}

export default function ConfirmDialog({ open, onClose, onConfirm, message, isDeleting }: Props) {
  const { t } = useI18n();
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: '10px' } }}>
      <DialogContent sx={{ textAlign: 'center', pt: '32px !important', pb: 2, px: 3.5 }}>
        <Box sx={{ width: 64, height: 64, borderRadius: '10px', bgcolor: alpha('#D65C5C', 0.10), border: `1px solid ${alpha('#D65C5C', 0.18)}`, display: 'flex', alignItems: 'center', justifyContent: 'center', mx: 'auto', mb: 2.5 }}>
          <WarningAmberRounded sx={{ color: '#D65C5C', fontSize: 30 }} />
        </Box>
        <Typography fontWeight={700} fontSize={18} mb={1} color="text.primary">{t('common.confirmDeleteTitle')}</Typography>
        <Typography color="text.secondary" fontSize={14} lineHeight={1.7}>{message ?? t('common.confirmDelete')}</Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, gap: 1, justifyContent: 'center' }}>
        <Button onClick={onClose} variant="outlined" color="inherit" disabled={isDeleting} sx={{ minWidth: 100, color: 'text.secondary' }}>{t('common.cancel')}</Button>
        <Button onClick={onConfirm} variant="contained" color="error" disabled={isDeleting} autoFocus sx={{ minWidth: 100 }}>
          {isDeleting ? <><CircularProgress size={16} color="inherit" sx={{ mr: 0.75 }} />{t('common.deleting')}</> : t('common.delete')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
