import type { NewsArticle } from '~/types'

function getApiErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message
  if (err && typeof err === 'object') {
    const d = (err as { data?: { message?: string }; statusMessage?: string }).data
    const statusMessage = (err as { statusMessage?: string }).statusMessage
    if (d && typeof d.message === 'string') return d.message
    if (typeof statusMessage === 'string') return statusMessage
  }
  return fallback
}

export interface FetchNewsListParams {
  page?: number
  nextPage?: string | null
  q?: string
  category?: string
  language?: string
  country?: string
}

export interface FetchNewsListResult {
  articles: NewsArticle[]
  nextPage: string | null
  totalResults: number | null
  error: Error | null
}

export interface FetchArticleDetailParams {
  articleId: string
}

export interface FetchArticleDetailResult {
  article: NewsArticle | null
  error: Error | null
}

/**
 * Composable that calls the server API proxy for news.
 * API key is never exposed to the client; all requests go through server routes
 * which use caching and retry/fallback for reliability.
 */
export function useNewsApi() {
  async function fetchNewsList(params: FetchNewsListParams): Promise<FetchNewsListResult> {
    try {
      const query: Record<string, string | number | undefined> = {}
      if (params.page != null) query.page = params.page
      if (params.nextPage != null && params.nextPage !== '') query.nextPage = params.nextPage!
      if (params.q) query.q = params.q
      if (params.category) query.category = params.category
      if (params.language) query.language = params.language
      if (params.country) query.country = params.country

      const data = await $fetch<{ articles: NewsArticle[]; nextPage: string | null; totalResults: number | null }>(
        '/api/news/list',
        { query },
      )
      return {
        articles: data.articles,
        nextPage: data.nextPage,
        totalResults: data.totalResults,
        error: null,
      }
    } catch (err: unknown) {
      const message = getApiErrorMessage(err, 'Failed to load news')
      return {
        articles: [],
        nextPage: null,
        totalResults: null,
        error: new Error(message),
      }
    }
  }

  async function fetchArticleDetail(params: FetchArticleDetailParams): Promise<FetchArticleDetailResult> {
    const { articleId } = params
    if (!articleId) {
      return { article: null, error: new Error('Article ID is required') }
    }
    try {
      const data = await $fetch<{ article: NewsArticle | null }>(`/api/news/article/${encodeURIComponent(articleId)}`)
      return {
        article: data.article,
        error: null,
      }
    } catch (err: unknown) {
      const message = getApiErrorMessage(err, 'Failed to load article')
      return {
        article: null,
        error: new Error(message),
      }
    }
  }

  return {
    fetchNewsList,
    fetchArticleDetail,
  }
}
