import { fetchNewsList } from '../../../services/newsApi'
import { getCachedList, setCachedList, getStaleList } from '../../utils/newsCache'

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

  const query = getQuery(event)
  const page = Math.max(1, Number(query.page) || 1)
  const nextPage = typeof query.nextPage === 'string' ? query.nextPage : undefined
  const q = typeof query.q === 'string' ? query.q : undefined
  const category = typeof query.category === 'string' ? query.category : undefined
  const language = typeof query.language === 'string' ? query.language : undefined
  const country = typeof query.country === 'string' ? query.country : undefined

  const params = { page, nextPage: nextPage ?? null, q, category, language, country }

  const cached = getCachedList(params)
  if (cached) {
    return cached
  }

  let lastError: Error | null = null
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const result = await fetchNewsList({
        apikey,
        page,
        nextPage: nextPage ?? undefined,
        q,
        category,
        language,
        country,
      })

      if (result.error) {
        lastError = result.error
        if (attempt < MAX_RETRIES) {
          await sleep(RETRY_DELAY_MS)
          continue
        }
        break
      }

      const payload = {
        articles: result.articles,
        nextPage: result.nextPage,
        totalResults: result.totalResults,
      }
      setCachedList(params, payload)
      return payload
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err))
      if (attempt < MAX_RETRIES) {
        await sleep(RETRY_DELAY_MS)
      }
    }
  }

  const stale = getStaleList(params)
  if (stale) {
    return stale
  }

  throw createError({
    statusCode: 502,
    statusMessage: lastError?.message ?? 'News API temporarily unavailable',
  })
})
