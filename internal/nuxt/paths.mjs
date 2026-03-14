export function baseURL() {
  // Used by Nuxt's server bundle as the base URL for $fetch.
  // Keep it deterministic for SSR.
  return process.env.NUXT_APP_BASE_URL || '/'
}

/** Public assets base URL; required by Nuxt when #internal/nuxt/paths is overridden. */
export function publicAssetsURL(...path) {
  const base = (process.env.NUXT_APP_BASE_URL || '/').replace(/\/$/, '') || ''
  if (path.length === 0) return base || '/'
  const joined = path.map((p) => String(p).replace(/^\/+|\/+$/g, '')).filter(Boolean).join('/')
  return base ? `${base}/${joined}` : `/${joined}`
}

