import { API_URL, BEARER_TOKEN_KEY, tokenStorage } from '@/lib/auth';

export const getBearerToken = async (): Promise<string | null> => {
  try {
    return await tokenStorage.getItem(BEARER_TOKEN_KEY);
  } catch {
    return null;
  }
};

/** POST JSON to the project backend with the bearer injected. */
export async function apiPost<T>(endpoint: string, data: unknown, signal?: AbortSignal): Promise<T> {
  const token = await getBearerToken();
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(data),
    ...(signal ? { signal } : {}),
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error ?? `request_failed_${response.status}`);
  }
  return response.json() as Promise<T>;
}

/**
 * POST and read a streamed plain-text reply chunk by chunk. The backend ends a
 * broken stream with a `[chat-error:code]` sentinel because the body is already
 * committed by then.
 */
export async function streamPost(
  endpoint: string,
  data: unknown,
  onChunk: (text: string) => void,
  signal: AbortSignal,
): Promise<void> {
  const token = await getBearerToken();
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(data),
    signal,
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error ?? `request_failed_${response.status}`);
  }
  if (!response.body) throw new Error('stream_unavailable');

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  const MARKER = '\n[chat-error:';
  let pending = '';
  try {
    for (;;) {
      const part = await reader.read();
      if (part.done) break;
      pending += decoder.decode(part.value, { stream: true });

      const markerAt = pending.indexOf(MARKER);
      if (markerAt >= 0) {
        const visible = pending.slice(0, markerAt);
        if (visible) onChunk(visible);
        throw new Error('chat_failed');
      }

      // The marker can straddle two chunks: keep back only as much tail as
      // could be its beginning, and emit the rest.
      const safeLength = pending.length - (MARKER.length - 1);
      if (safeLength > 0) {
        onChunk(pending.slice(0, safeLength));
        pending = pending.slice(safeLength);
      }
    }
    if (pending) onChunk(pending);
  } finally {
    await reader.cancel().catch(() => {});
  }
}
