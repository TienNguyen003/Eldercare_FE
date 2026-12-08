import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Alert, Snackbar } from '@mui/material';
import { toastBus, type ToastPayload } from '../../utils/toast';

type ToastContextValue = {
  showSuccess: (message: string) => void;
  showError: (message: string) => void;
};

const ToastContext = createContext<ToastContextValue>({
  showSuccess: () => {},
  showError: () => {},
});

export const useToast = () => useContext(ToastContext);

export default function ToastProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<ToastPayload | null>(null);

  useEffect(() => {
    return toastBus.subscribe((toast) => {
      setCurrent(toast);
      setOpen(true);
    });
  }, []);

  const showSuccess = useCallback((message: string) => toastBus.success(message), []);
  const showError = useCallback((message: string) => toastBus.error(message), []);
  const value = useMemo(() => ({ showSuccess, showError }), [showSuccess, showError]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <Snackbar
        open={open}
        autoHideDuration={3000}
        onClose={() => setOpen(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setOpen(false)}
          severity={current?.severity ?? 'info'}
          variant="filled"
          sx={{ width: '100%', borderRadius: '10px', fontWeight: 500 }}
        >
          {current?.message}
        </Alert>
      </Snackbar>
    </ToastContext.Provider>
  );
}
