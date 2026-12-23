export interface ExplorerMove {
  uci: string;
  san?: string;
  white?: number;
  draws?: number;
  black?: number;
  category?: string;
  dtz?: number;
  dtm?: number;
}

export interface OpeningResponse {
  white?: number;
  draws?: number;
  black?: number;
  moves?: ExplorerMove[];
}

export interface TablebaseResponse {
  category?: string;
  dtz?: number;
  dtm?: number;
  moves?: ExplorerMove[];
}

/** `code` is a message key below ChessSidebar.explorer.errors. */
export class ExplorerError extends Error {
  constructor(public code: 'rateLimited' | 'tooManyRequests' | 'api', public values: Record<string, number> = {}) {
    super(code);
  }
}

export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE || process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';
const CACHE_TTL_MS = 90_000;

const responseCache = new Map<string, { ts: number; data: unknown }>();
let rateLimitedUntil = 0;

export async function fetchWithCache(url: string, signal: AbortSignal): Promise<unknown> {
  const now = Date.now();
  if (rateLimitedUntil > now) {
    throw new ExplorerError('rateLimited', { seconds: Math.ceil((rateLimitedUntil - now) / 1000) });
  }

  const cached = responseCache.get(url);
  if (cached && now - cached.ts < CACHE_TTL_MS) return cached.data;

  const res = await fetch(url, { signal });
  if (!res.ok) {
    if (res.status === 429) {
      const retryAfter = Number(res.headers.get('retry-after') || '20');
      const waitMs = Number.isFinite(retryAfter) ? retryAfter * 1000 : 20_000;
      rateLimitedUntil = Date.now() + Math.max(5_000, waitMs);
      throw new ExplorerError('tooManyRequests');
    }
    throw new ExplorerError('api', { status: res.status });
  }

  const data = await res.json();
  responseCache.set(url, { ts: now, data });
  return data;
}
