import { useEffect, useRef, useState } from 'react';
import { API_BASE, refreshAccessToken, storage } from '../api/client';
import { alertStreamUrl } from '../api/alerts';
import type { Alert } from '../types/eldercare';

/**
 * Kết nối SSE cảnh báo bằng fetch + ReadableStream.
 * Không dùng EventSource vì cần header Authorization.
 */
export function useAlertStream(onAlert: (alert: Alert) => void, enabled = true) {
  const callbackRef = useRef(onAlert);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    callbackRef.current = onAlert;
  }, [onAlert]);

  useEffect(() => {
    if (!enabled) return;

    let aborted = false;
    let controller: AbortController | null = null;
    let retry = 0;
    let timer: number | undefined;
    const seen = new Set<string>();

    const schedule = () => {
      if (aborted) return;
      const delay = Math.min(30_000, 1_000 * 2 ** retry);
      retry += 1;
      timer = window.setTimeout(connect, delay);
    };

    const connect = async () => {
      if (aborted) return;
      controller = new AbortController();

      try {
        let token = storage.getAccessToken();
        if (!token) {
          schedule();
          return;
        }

        let res = await fetch(`${API_BASE}${alertStreamUrl()}`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });

        if (res.status === 401) {
          token = await refreshAccessToken();
          if (!token) throw new Error('Unauthenticated');
          res = await fetch(`${API_BASE}${alertStreamUrl()}`, {
            headers: { Authorization: `Bearer ${token}` },
            signal: controller.signal,
          });
        }

        if (!res.ok || !res.body) throw new Error(`SSE failed: ${res.status}`);

        setConnected(true);
        retry = 0;

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (!aborted) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const blocks = buffer.split(/\r?\n\r?\n/);
          buffer = blocks.pop() ?? '';

          for (const block of blocks) {
            const lines = block.split(/\r?\n/);
            let event = 'message';
            const data: string[] = [];

            for (const line of lines) {
              if (!line || line.startsWith(':')) continue;
              const idx = line.indexOf(':');
              const field = idx === -1 ? line : line.slice(0, idx);
              let val = idx === -1 ? '' : line.slice(idx + 1);
              if (val.startsWith(' ')) val = val.slice(1);
              if (field === 'event') event = val;
              else if (field === 'data') data.push(val);
            }

            if (event === 'alert' && data.length > 0) {
              try {
                const alert = JSON.parse(data.join('\n')) as Alert;
                const key = `${alert.id}:${alert.status}:${alert.readAt ?? ''}:${alert.resolvedAt ?? ''}`;
                if (!seen.has(key)) {
                  seen.add(key);
                  callbackRef.current(alert);
                }
              } catch {
                // Bỏ qua event lỗi định dạng, không làm gãy stream.
              }
            }
          }
        }
      } catch {
        // Mất kết nối: schedule() bên dưới sẽ thử lại với backoff.
      } finally {
        setConnected(false);
        if (!aborted) schedule();
      }
    };

    connect();

    return () => {
      aborted = true;
      controller?.abort();
      if (timer) window.clearTimeout(timer);
    };
  }, [enabled]);

  return { connected };
}
