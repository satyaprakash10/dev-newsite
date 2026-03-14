import { fetchArticleDetail } from '../../../../services/newsApi'
import { getCachedArticle, setCachedArticle, getStaleArticle } from '../../../utils/newsCache'

const MAX_RETRIES = 2
const RETRY_DELAY_MS = 1000

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const apikey = config.newsApiKey as string

  if (!apikey) {
    throw createError({
      statusCode: 503,
      statusMessage: 'News API key is not configured',
    })
  }

  const id = getRouterParam(event, 'id')
  if (!id) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Article ID is required',
    })
  }

  const cached = getCachedArticle(id)
  if (cached) {
    return cached
  }

  let lastError: Error | null = null
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const result = await fetchArticleDetail({ apikey, articleId: id })

      if (result.error) {
        lastError = result.error
        if (attempt < MAX_RETRIES) {
          await sleep(RETRY_DELAY_MS)
          continue
        }
        break
      }

      if (result.article) {
        const payload = { article: result.article }
        setCachedArticle(id, payload)
        return payload
      }

      return { article: null }
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err))
      if (attempt < MAX_RETRIES) {
        await sleep(RETRY_DELAY_MS)
      }
    }
  }

  const stale = getStaleArticle(id)
  if (stale) {
    return stale
  }

  throw createError({
    statusCode: 502,
    statusMessage: lastError?.message ?? 'News API temporarily unavailable',
  })
})
