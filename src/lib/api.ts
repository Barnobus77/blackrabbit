import { API_URL, BEARER_TOKEN_KEY, tokenStorage } from '@/lib/auth';

/** A failed request that carries the backend's own error code. */
export class ApiError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export class StreamError extends ApiError {
  constructor(code: string) {
    super(code, code, 200);
  }
}

/** The backend's codes that mean "the model cannot answer right now". */
export function isOutOfCredits(error: unknown): boolean {
  return error instanceof ApiError && error.code === 'insufficient_balance';
}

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
    const code = body.error ?? 'request_failed';
    throw new ApiError(code, code, response.status);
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
    const code = body.error ?? 'request_failed';
    throw new ApiError(code, code, response.status);
  }
  if (!response.body) throw new ApiError('stream_unavailable', 'stream_unavailable', 503);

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
        const rest = pending.slice(markerAt + MARKER.length);
        const code = rest.slice(0, rest.indexOf(']')).trim() || 'unknown';
        throw new StreamError(code);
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
