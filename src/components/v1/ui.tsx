import { Alert, Box, Card, CardContent, Chip, CircularProgress, Typography, alpha } from '@mui/material';
import type { ReactNode } from 'react';
import { errorMessage, fieldErrors } from '../../api/client';

const severityMap: Record<string, { label: string; color: string; bg: string }> = {
  HIGH: { label: 'Cao', color: '#D65C5C', bg: '#FBF1F1' },
  MEDIUM: { label: 'Trung bình', color: '#C4852A', bg: '#FBF7EE' },
  LOW: { label: 'Thấp', color: '#557C68', bg: '#EDF3EF' },
  MAJOR: { label: 'Nghiêm trọng', color: '#D65C5C', bg: '#FBF1F1' },
  MODERATE: { label: 'Trung bình', color: '#C4852A', bg: '#FBF7EE' },
  MINOR: { label: 'Nhẹ', color: '#5485B8', bg: '#EEF4F8' },
  NONE: { label: 'An toàn', color: '#378568', bg: '#EEF7F2' },
};

export function severityConfig(severity?: string | null) {
  return (
    (severity && severityMap[severity]) || {
      label: severity || '—',
      color: '#68776F',
      bg: '#F4F7F5',
    }
  );
}

export function SeverityChip({ severity, label }: { severity?: string | null; label?: string | null }) {
  const cfg = severityConfig(severity);
  return (
    <Chip
      size="small"
      label={label || cfg.label}
      sx={{
        bgcolor: cfg.bg,
        color: cfg.color,
        fontWeight: 700,
        fontSize: 11,
        border: `1px solid ${alpha(cfg.color, 0.25)}`,
        borderRadius: '9px',
      }}
    />
  );
}

export function SectionCard({
  icon,
  title,
  subtitle,
  action,
  children,
  loading,
}: {
  icon?: ReactNode;
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  loading?: boolean;
}) {
  return (
    <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', height: '100%' }}>
      <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          {icon}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography fontWeight={800} fontSize={15}>{title}</Typography>
            {subtitle && <Typography fontSize={12} color="text.secondary">{subtitle}</Typography>}
          </Box>
          {action}
        </Box>
        {loading ? (
          <Box sx={{ py: 4, display: 'flex', justifyContent: 'center' }}>
            <CircularProgress size={26} sx={{ color: '#557C68' }} />
          </Box>
        ) : (
          children
        )}
      </CardContent>
    </Card>
  );
}

export function StatCard({
  label,
  value,
  icon,
  color = '#557C68',
  bg = '#EDF3EF',
  hint,
}: {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
  color?: string;
  bg?: string;
  hint?: string;
}) {
  return (
    <Card sx={{ borderRadius: '10px', border: '1px solid #E4EAE5', boxShadow: '0 2px 4px rgba(15,23,42,0.04), 0 12px 28px rgba(15,23,42,0.06)' }}>
      <CardContent sx={{ p: 2.3, '&:last-child': { pb: 2.3 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
          <Box sx={{ minWidth: 0 }}>
            <Typography fontSize={12} color="text.secondary" mb={0.5}>{label}</Typography>
            <Typography fontWeight={800} fontSize={21} sx={{ color, lineHeight: 1.2 }}>{value}</Typography>
            {hint && <Typography fontSize={11} color="text.disabled" mt={0.4}>{hint}</Typography>}
          </Box>
          {icon && (
            <Box sx={{ width: 38, height: 38, borderRadius: '10px', bgcolor: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Box sx={{ color, '& svg': { fontSize: 20 } }}>{icon}</Box>
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}

export function FormError({ error }: { error: unknown }) {
  if (!error) return null;
  const fields = fieldErrors(error);
  return (
    <Alert severity="error" sx={{ mb: 2, borderRadius: '10px' }}>
      <Typography fontWeight={700} fontSize={13}>{errorMessage(error)}</Typography>
      {Object.keys(fields).length > 0 && (
        <Box component="ul" sx={{ m: 0, mt: 0.7, pl: 2.2 }}>
          {Object.entries(fields).map(([field, message]) => (
            <li key={field}>
              <Typography fontSize={12.5}>{message}</Typography>
            </li>
          ))}
        </Box>
      )}
    </Alert>
  );
}

export function FieldErrorText({ error, field }: { error: unknown; field: string }) {
  const message = fieldErrors(error)[field];
  if (!message) return null;
  return <Typography fontSize={11.5} color="error.main" mt={0.4}>{message}</Typography>;
}
