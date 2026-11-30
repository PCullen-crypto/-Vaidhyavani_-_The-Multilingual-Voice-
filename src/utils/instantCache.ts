export function clearAllSessionInquiryCaches(): void {
  try {
    const keys: string[] = [];
    for (let i = 0; i < sessionStorage.length; i++) {
      const k = sessionStorage.key(i);
      if (k && k.startsWith('vv_ic_')) keys.push(k);
    }
    for (const k of keys) {
      sessionStorage.removeItem(k);
    }
  } catch {
    // Ignore storage access errors
  }
}

export type NdjsonStreamEvent<T> =
  | { type: 'partial_summary'; summary: string }
  | { type: 'summary_done'; summary: string }
  | { type: 'result'; data: T }
  | { type: 'error'; error: string };

function parseFriendlyError(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return 'Request failed. Please try again.';
  const lower = trimmed.toLowerCase();
  if (
    lower.includes('api key not set') ||
    lower.includes('key not set') ||
    lower.includes('not configured') ||
    lower.includes('api_key_invalid')
  ) {
    return 'API key not set — add GEMINI_API_KEY to enable live AI inference. Local guides and offline tools remain available.';
  }
  if (lower.includes('503') || lower.includes('unavailable') || lower.includes('high demand')) {
    return 'The AI service is momentarily busy. Please tap retry in a moment.';
  }
  if (lower.includes('429') || lower.includes('resource_exhausted')) {
    return 'Temporary rate limit reached. Please wait a few seconds and try again.';
  }
  if (lower.includes('abort') || lower.includes('timed out') || lower.includes('timeout')) {
    return 'The AI service took too long to respond. Please tap retry in a moment.';
  }
  try {
    let parsed: unknown = JSON.parse(trimmed);
    for (let i = 0; i < 3 && parsed && typeof parsed === 'object'; i++) {
      const rec = parsed as Record<string, unknown>;
      const inner = rec.error && typeof rec.error === 'object' ? (rec.error as Record<string, unknown>) : rec;
      if (typeof inner.message === 'string') {
        const m = inner.message.trim();
        if (m.startsWith('{')) {
          parsed = JSON.parse(m);
          continue;
        }
        return m;
      }
      break;
    }
  } catch {
    // Keep plain string
  }
  return trimmed.length > 220 ? `${trimmed.slice(0, 217)}...` : trimmed;
}

export async function consumeNdjsonStream<T>(
  url: string,
  body: Record<string, unknown>,
  callbacks: {
    onPartialSummary?: (summary: string) => void;
    onSummaryDone?: (summary: string) => void;
    onResult: (data: T) => void;
  },
  signal?: AbortSignal,
  options?: { timeoutMs?: number }
): Promise<T> {
  const timeoutController = new AbortController();
  const timeoutMs = Math.max(2_000, options?.timeoutMs ?? 18_000);
  const timer = window.setTimeout(() => timeoutController.abort(), timeoutMs);
  const onExternalAbort = () => timeoutController.abort();
  signal?.addEventListener('abort', onExternalAbort, { once: true });

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: timeoutController.signal,
    });

    if (!res.ok || !res.body) {
      let errMsg = 'Request failed. Please try again.';
      try {
        const errJson = (await res.json()) as { error?: string };
        if (errJson.error) errMsg = parseFriendlyError(errJson.error);
      } catch {
        // Ignore parse error
      }
      throw new Error(errMsg);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let finalResult: T | null = null;

    const handleLine = (line: string) => {
      const trimmed = line.trim();
      if (!trimmed) return;
      let evt: NdjsonStreamEvent<T>;
      try {
        evt = JSON.parse(trimmed) as NdjsonStreamEvent<T>;
      } catch {
        return;
      }
      if (evt.type === 'partial_summary') {
        callbacks.onPartialSummary?.(evt.summary);
      } else if (evt.type === 'summary_done') {
        callbacks.onSummaryDone?.(evt.summary);
      } else if (evt.type === 'result') {
        finalResult = evt.data;
        callbacks.onResult(evt.data);
      } else if (evt.type === 'error') {
        throw new Error(parseFriendlyError(evt.error || 'Streaming failed.'));
      }
    };

    while (true) {
      const { done, value } = await reader.read();
      if (value) {
        buffer += decoder.decode(value, { stream: !done });
        let idx = buffer.indexOf('\n');
        while (idx !== -1) {
          const line = buffer.slice(0, idx);
          buffer = buffer.slice(idx + 1);
          handleLine(line);
          idx = buffer.indexOf('\n');
        }
      }
      if (done) break;
    }

    if (buffer.trim()) {
      handleLine(buffer);
    }

    if (!finalResult) {
      throw new Error('No response data received. Please try again.');
    }
    return finalResult;
  } catch (err) {
    if (timeoutController.signal.aborted && !signal?.aborted) {
      throw new Error('Request timed out. Please try again.');
    }
    throw err;
  } finally {
    window.clearTimeout(timer);
    signal?.removeEventListener('abort', onExternalAbort);
  }
}
