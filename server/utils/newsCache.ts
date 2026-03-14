/**
 * In-memory cache for News API responses.
 * Reduces API calls, speeds up page loads, and provides stale fallback on failure.
 */

const LIST_TTL_MS = 5 * 60 * 1000   // 5 minutes
const ARTICLE_TTL_MS = 10 * 60 * 1000  // 10 minutes

interface CacheEntry<T> {
  data: T
  expiresAt: number
}

const listCache = new Map<string, CacheEntry<{ articles: unknown[]; nextPage: string | null; totalResults: number | null }>>()
const articleCache = new Map<string, CacheEntry<{ article: unknown }>>()

function listCacheKey(params: Record<string, unknown>): string {
  return JSON.stringify({
    page: params.page ?? 1,
    nextPage: params.nextPage ?? null,
    q: params.q ?? '',
    category: params.category ?? '',
    language: params.language ?? '',
    country: params.country ?? '',
  })
}

export function getCachedList(params: Record<string, unknown>): { articles: unknown[]; nextPage: string | null; totalResults: number | null } | null {
  const key = listCacheKey(params)
  const entry = listCache.get(key)
  if (!entry) return null
  if (Date.now() > entry.expiresAt) {
    listCache.delete(key)
    return null
  }
  return entry.data
}

export function setCachedList(params: Record<string, unknown>, data: { articles: unknown[]; nextPage: string | null; totalResults: number | null }, ttlMs = LIST_TTL_MS): void {
  const key = listCacheKey(params)
  listCache.set(key, {
    data,
    expiresAt: Date.now() + ttlMs,
  })
}

export function getCachedArticle(id: string): { article: unknown } | null {
  const entry = articleCache.get(id)
  if (!entry) return null
  if (Date.now() > entry.expiresAt) {
    articleCache.delete(id)
    return null
  }
  return entry.data
}

export function setCachedArticle(id: string, data: { article: unknown }, ttlMs = ARTICLE_TTL_MS): void {
  articleCache.set(id, {
    data,
    expiresAt: Date.now() + ttlMs,
  })
}

/** Get stale list cache (no TTL check) for fallback on API failure */
export function getStaleList(params: Record<string, unknown>): { articles: unknown[]; nextPage: string | null; totalResults: number | null } | null {
  const key = listCacheKey(params)
  const entry = listCache.get(key)
  return entry ? entry.data : null
}

/** Get stale article cache for fallback on API failure */
export function getStaleArticle(id: string): { article: unknown } | null {
  const entry = articleCache.get(id)
  return entry ? entry.data : null
}
