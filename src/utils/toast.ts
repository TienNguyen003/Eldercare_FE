export type ToastSeverity = 'success' | 'error' | 'info' | 'warning';

export interface ToastPayload {
  id: number;
  message: string;
  severity: ToastSeverity;
}

type Listener = (toast: ToastPayload) => void;

let listener: Listener | null = null;
let seq = 0;

export const toastBus = {
  subscribe(fn: Listener) {
    listener = fn;
    return () => {
      if (listener === fn) listener = null;
    };
  },
  emit(message: string, severity: ToastSeverity = 'info') {
    listener?.({ id: ++seq, message, severity });
  },
  success(message: string) {
    this.emit(message, 'success');
  },
  error(message: string) {
    this.emit(message, 'error');
  },
};
