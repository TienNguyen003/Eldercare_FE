import { Button, Tooltip } from '@mui/material';
import TranslateIcon from '@mui/icons-material/Translate';
import { LANGUAGES, useI18n } from '../../i18n';

interface Props {
  /** 'icon' cho toolbar compact, 'full' cho menu/full header */
  variant?: 'icon' | 'full';
  color?: 'inherit' | 'primary' | 'secondary';
}

/** Nút chuyển đổi Tiếng Việt / English. Dùng chung cho public và admin. */
export default function LanguageSwitcher({ variant = 'icon', color = 'inherit' }: Props) {
  const { language, toggleLanguage, t } = useI18n();
  const next = LANGUAGES.find((l) => l.code !== language)!;

  return (
    <Tooltip title={`${t('common.language')}: ${next.label}`}>
      <Button
        onClick={toggleLanguage}
        color={color}
        size="small"
        aria-label={t('common.language')}
        startIcon={<TranslateIcon fontSize="small" />}
        sx={
          variant === 'icon'
            ? { minWidth: 0, px: 1, gap: 0.5 }
            : { textTransform: 'none', fontWeight: 600 }
        }
      >
        {next.short}
      </Button>
    </Tooltip>
  );
}
