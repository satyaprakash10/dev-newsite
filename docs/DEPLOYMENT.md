# Deployment & API Caching Guidelines

Short reference for production deploy (Netlify), app overview, and API cache maintenance.

---

## Pre-deploy checklist

- **Tests:** `npm run test` (Vitest – 7 unit tests for `services/newsApi.ts`)
- **Build:** `npm run build` (no errors; type-check is off during build – run `npx nuxi typecheck` in CI if needed)
- **Preview:** `npm run preview` then smoke-test `/`, `/news`, `/news/[id]`, filters, theme, scroll-to-top
- **Env:** Set `NUXT_NEWS_API_KEY` in Netlify (server-only; never commit)

---

## Netlify production build

- **Build command:** `npm run build`
- **Publish directory:** `.output/public`
- **Functions (SSR):** Use Nitro’s Netlify preset so the app runs as serverless. In `nuxt.config.ts` add:
  ```ts
  nitro: { preset: 'netlify' }
  ```
  Then build; Netlify will deploy the generated serverless functions and serve the app with SSR.
- **Environment:** In Netlify dashboard → Site → Environment variables, add:
  - `NUXT_NEWS_API_KEY` = your NewsData.io API key (sensitive; do not use `NUXT_PUBLIC_*` for the key)

No hardcoded secrets; the key is read from `runtimeConfig.newsApiKey` (server-only). Optional: set `NUXT_APP_BASE_URL` if the app is served from a subpath.

---

## App overview & latest features

- **Homepage:** Hero slider, “popular” strip (horizontal scroll), recent-articles grid; all from one store-backed list. Sticky header, scroll-to-top button.
- **News index (`/news`):** Hero, filters (search, category, date presets + custom range via v-calendar), list/grid toggle, filter-summary chips, pagination.
- **Article (`/news/[id]):** SSR detail with image gallery/lightbox, theme-aware hero, back nav.
- **Global:** Light/dark theme (useTheme + cookie), responsive layout, horizontal overflow fixed (no horizontal scroll on mobile/tablet).

---

## Improvements made

- **Layout:** `overflow-x: hidden` and `min-w-0` on body, main, and key containers to prevent horizontal overflow.
- **Hero strip:** Popular section uses a scrollable strip (no negative margins) for stable layout.
- **Build:** TypeScript type-check disabled during `nuxt build` to avoid Nitro bundle TS context errors; run `npx nuxi typecheck` in CI for type safety.

---

## API caching – manage & maintain

**Where:** Server-side in-memory cache in `server/utils/newsCache.ts`. Used by `server/api/news/list.get.ts` and `server/api/news/article/[id].get.ts`.

**Behavior:**

- **List:** TTL 5 minutes; key = `page`, `nextPage`, `q`, `category`, `language`, `country`.
- **Article:** TTL 10 minutes; key = article `id`.
- **On API failure:** Handlers retry up to 2 times, then return **stale** cache if present (no TTL check), else 502.

**Maintain / improve API calls:**

1. **TTL:** Adjust `LIST_TTL_MS` / `ARTICLE_TTL_MS` in `newsCache.ts` (e.g. increase for fewer calls, decrease for fresher data).
2. **Invalidation:** No explicit invalidation today; entries expire by TTL only. To invalidate on demand, add small helpers that delete by key from `listCache` / `articleCache` and call them from an admin or webhook handler if needed.
3. **Memory:** Cache is in-memory; on serverless (e.g. Netlify) each invocation may have a cold cache. For multi-instance or serverless, consider a shared store (e.g. Redis) later; until then, in-memory is fine and reduces calls per instance.
4. **Monitoring:** Log cache hit/miss in dev if needed; in production you can add lightweight metrics (e.g. hit ratio) to tune TTLs.

---

## One-line summary

Run `npm run test` and `npm run build`, set `NUXT_NEWS_API_KEY` on Netlify, use `nitro.preset: 'netlify'` for SSR; cache is server-side in-memory with 5/10 min TTL and stale fallback on API errors.
