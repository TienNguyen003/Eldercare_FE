import { Box, IconButton, Tooltip } from '@mui/material';
import { Delete, Edit, Visibility } from '@mui/icons-material';
import { useI18n } from '../../i18n';

interface Props {
  onDetail?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  extra?: React.ReactNode;
}

const buttonSx = {
  detail: { bgcolor: '#EEF4F8', color: '#557C68', '&:hover': { bgcolor: '#DBEAFE' } },
  edit: { bgcolor: '#FBF7EE', color: '#C4852A', '&:hover': { bgcolor: '#FEF3C7' } },
  delete: { bgcolor: '#FBF1F1', color: '#D65C5C', '&:hover': { bgcolor: '#FEE2E2' } },
};

/** Cột "Thao tác" chuẩn của hệ thống: các IconButton có nền và tooltip đã dịch. */
export default function ActionCell({ onDetail, onEdit, onDelete, extra }: Props) {
  const { t } = useI18n();
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
      {onDetail && (
        <Tooltip title={t('common.details')}>
          <IconButton size="small" onClick={onDetail} sx={buttonSx.detail}>
            <Visibility fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
      {onEdit && (
        <Tooltip title={t('common.edit')}>
          <IconButton size="small" onClick={onEdit} sx={buttonSx.edit}>
            <Edit fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
      {onDelete && (
        <Tooltip title={t('common.delete')}>
          <IconButton size="small" onClick={onDelete} sx={buttonSx.delete}>
            <Delete fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
      {extra}
    </Box>
  );
}
