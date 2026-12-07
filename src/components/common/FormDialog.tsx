import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Box, Typography, IconButton, Divider, CircularProgress } from '@mui/material';
import { Close } from '@mui/icons-material';
import type { ReactNode } from 'react';

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  formId: string;
  submitLabel?: string;
  isSubmitting?: boolean;
  children: ReactNode;
  maxWidth?: 'xs' | 'sm' | 'md';
}

export default function FormDialog({ open, onClose, title, formId, submitLabel = 'Lưu', isSubmitting, children, maxWidth = 'sm' }: Props) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={maxWidth}
      fullWidth
      PaperProps={{ sx: { borderRadius: '10px', overflow: 'hidden' } }}
    >
      <DialogTitle sx={{ p: 0, borderBottom: '1px solid #E4EAE5' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 3, py: 2.25 }}>
          <Typography fontWeight={700} fontSize={18} color="text.primary">{title}</Typography>
          <IconButton size="small" onClick={onClose} aria-label="Đóng" sx={{ color: 'text.secondary', bgcolor: '#F4F7F5', '&:hover': { bgcolor: '#EDF1EE' } }}>
            <Close fontSize="small" />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent sx={{ px: 3, pt: '24px !important', pb: 2.5 }}>
        {children}
      </DialogContent>
      <Divider />
      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        <Button onClick={onClose} disabled={isSubmitting} variant="outlined" color="inherit" sx={{ color: 'text.secondary' }}>
          Hủy
        </Button>
        <Button variant="contained" type="submit" form={formId} disabled={isSubmitting} sx={{ minWidth: 110 }}>
          {isSubmitting ? <><CircularProgress size={16} color="inherit" sx={{ mr: 0.75 }} />Đang lưu...</> : submitLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
