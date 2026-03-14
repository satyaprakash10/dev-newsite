## NuxtNews – News Website

NuxtNews is a Nuxt 3 demo application that consumes the NewsData.io API and showcases:

- A curated homepage with hero slider, popular strip, and recent grid
- A dedicated news index with advanced filters and view modes
- Server-rendered article detail with image gallery
- Light/dark theming, responsive layout, and production-friendly UX

This README focuses on how the app is structured, how data flows, and what a new developer needs to know to extend it safely.

---

### Tech stack

- **Framework**: Nuxt 3 (Vue 3, `<script setup>`)
- **Language**: TypeScript throughout (`types/`, stores, services)
- **Styling**: Tailwind CSS + a small set of custom CSS utilities (`assets/css/main.css`)
- **State management**: Pinia store for news domain (`stores/news.ts`)
- **HTTP / API**: Typed service module (`services/newsApi.ts`) + composable wrapper (`composables/useNewsApi.ts`)
- **Date handling**: `date-fns` for formatting; `v-calendar` for custom date range picker
- **Testing**: Vitest unit tests for the news API service (`npm test`)

---

### High-level architecture

- **Pages**
  - `pages/index.vue` – Homepage:
    - Pulls news list via the Pinia store.
    - Derives hero, popular, and recent sections from the same dataset.
    - Manages hero slider state (auto-advance, drag/swipe) and "show more" logic for recent articles.
  - `pages/news/index.vue` – News index:
    - Provides a focused archive-style listing with filters and list/grid view toggle.
    - Uses `NewsHero` at the top, `NewsFiltersBar` for search/category/date, and `NewsCardGrid` for rendering.
  - `pages/news/[id].vue` – Article detail:
    - Fetches a single article by `article_id` from the store.
    - Renders a theme-aware hero banner and the `NewsArticleDetail` component for the main body.

- **Layout**
  - `layouts/default.vue` – Wraps pages with the global header and footer.
  - `components/Layout/Header.vue` – Sticky header with:
    - Global theme toggle via a `useTheme` composable.
    - Desktop nav and animated mobile nav (with icons and smooth scale/opacity transitions).
  - `components/Layout/Footer.vue` – Simple, theme-aware footer.

- **News components**
  - `components/News/Hero.vue` – Reusable hero banner for the news index:
    - Light theme: soft sky-blue to white gradient.
    - Dark theme: deep slate gradient that differs from main content background.
  - `components/News/FiltersBar.vue` – Combined search + category + date filters:
    - Uses Headless UI `Listbox` for category and date presets.
    - Uses `v-calendar` `VDatePicker` in range mode for custom date selection.
  - `components/News/Card.vue` – Single article card:
    - Responsive 16×9 image, with a branded SVG placeholder if `image_url` is empty.
    - Clean hover treatment for the title using the theme primary color.
  - `components/News/CardGrid.vue` – Grid/list switcher:
    - Grid: card-style layout using `NewsCard`.
    - List: compact rows optimized for scanning (title, source, category, date).
  - `components/News/ArticleDetail.vue` – Detail view content:
    - Uses the typed `NewsArticle` model.
    - Delegates image rendering to `NewsImageGallery` (see below).
    - Displays description text with sane fallbacks.
  - `components/News/ImageGallery.vue` – Image gallery + modal:
    - Accepts an array of image URLs and an `alt` string.
    - Shows a small preview (reduced height) in the detail view, suitable for use inside a modal.
    - Offers a full-screen lightbox experience using Headless UI `Dialog` with transitions.

---

### Data flow and composables

- **Types** (`types/index.ts`)
  - `NewsArticle` – Core shape for all article objects (includes id, title, description, `image_url`, `pubDate`, `source_id`, `country`, `category`).
  - `NewsListResponse`, `NewsDetailResponse` – API response envelopes from NewsData.io.
  - `AppConfig` – Minimal global app configuration shape.

- **Composable**: `useNewsApi` (`composables/useNewsApi.ts`)
  - Wraps `services/newsApi.ts` and injects the API key from runtime config.
  - Exposes:
    - `fetchNewsList` – Searches for news by filters.
    - `fetchArticleDetail` – Fetches a single article by `articleId`.
  - All functions are fully typed; callers get typed return values and error states.

- **Pinia store**: `useNewsStore` (`stores/news.ts`)
  - Holds:
    - `filters` – `q` (search), `category`, `preset`, `from`, `to`.
    - `viewMode` – `'grid' | 'list'`.
    - `page` and `nextPageCursor` for pagination.
    - `list` and `detail` states (articles, loading flags, and error messages).
  - Provides actions:
    - `fetchListForCurrentRoute` – Used by both `/` and `/news` pages; parses route query into filters and fetches.
    - `fetchDetail` – Loads a specific article and caches it.
  - Exposes derived helpers like `filteredArticles` and `getDetailState`.

---

### Filters and date range handling

- **Presets** (`DatePreset` in the store)
  - `any`, `this_week`, `last_3_months`, `custom`.
  - When preset is `custom`, the inline `VDatePicker` is shown under the preset selector.

- **Date range + `v-calendar` integration**
  - `FiltersBar` maintains a local `dateRange` ref:
    - Always `{ start: Date | null; end: Date | null }`.
    - Keeps it in sync with `props.from` / `props.to`.
  - `VDatePicker` is bound with `v-model="dateRange"` in `is-range` mode.
  - On `@update:model-value`, `FiltersBar`:
    - Normalizes dates to ISO `YYYY-MM-DD`.
    - Emits `update:from` and `update:to`.
  - This guarded approach prevents invalid values from leaking into `v-calendar` and avoids runtime errors like `dayIndex` access on `undefined`.

---

### Theming and layout

- **CSS variables** are defined in `assets/css/main.css`:
  - `--color-surface`, `--color-on-surface`, `--color-primary`, `--color-muted`, `--color-border`.
  - `.dark` overrides these for dark mode.
  - The `body` uses `bg-surface text-on-surface` with smooth transitions between themes.

- **Layout containers**
  - `container-tight` – Narrower content (e.g. detail pages).
  - `container-wide` – Wider content (e.g. landing sections, grids, strips).

- **Hero vs main content**
  - News hero sections use gradients distinct from the body background:
    - Light: soft sky gradient.
    - Dark: deep slate gradient.
  - Main content panels on news index/detail use:
    - `bg-white/95 dark:bg-slate-900/95 rounded-2xl shadow-sm`
    - This ensures strong, consistent separation between hero and main content in both themes.

---

### Performance and UX considerations

- **Server-side rendering**:
  - Both list and detail routes fetch their data in `setup` via the Pinia store, which is Nuxt-SSR aware.
  - This ensures fast first paint and SEO-friendly HTML.

- **Image loading**:
  - Cards and gallery images use `loading="lazy"` to avoid blocking initial render.
  - Article cards use `object-cover` with fixed aspect ratio or height to minimize layout shift.
  - When `image_url` is missing, cards fall back to `/img/news-placeholder.svg`, keeping card sizes uniform in the popular and recent sections.

- **Hero performance**:
  - The homepage hero slider maintains a simple drag state (`heroDrag`) and throttled transform only on the hero background image.
  - Auto-advancing uses a moderate 7s interval.

- **Navigation & accessibility**:
  - Mobile nav uses small but smooth scale/opacity transitions.
  - Focus states and `sr-only` labels are provided for theme toggles and close buttons.
  - Links and buttons use consistent focus rings (`focus:ring-primary`).

---

### Testing and quality

- **Unit tests**
  - `tests/services/newsApi.test.ts` covers:
    - Successful list fetches.
    - Error handling and bad input scenarios.
    - Detail fetch behavior.
  - Run with:
    - `npm test`

- **Linting / formatting**
  - There is no dedicated `npm run lint` script at present.
  - The codebase follows standard Nuxt + TypeScript + Tailwind conventions and passes TypeScript compilation as used by Nuxt.

- **Recommended checks before production**
  - `npm run build` – Verify the app builds without warnings or errors.
  - `npm run preview` – Smoke test the built app locally:
    - Navigate through `/`, `/news`, and `/news/:id`.
    - Check light/dark switching, filters, and date picker interactions.

---

### Extending the app

For a new developer, common extension points are:

- **New filters**:
  - Extend `DatePreset` and `filters` in the Pinia store.
  - Add new listbox options in `FiltersBar.vue`.
  - Extend the API parameter mapping in `services/newsApi.ts`.

- **New sections on the homepage**:
  - Compute another derived list from `filteredArticles` in `pages/index.vue`.
  - Create a new `components/News/*` renderer and add a new `<section>` using `container-wide`.

- **Additional article metadata**:
  - Add fields to `NewsArticle` (keeping them optional).
  - Surface them in `Card.vue` / `ArticleDetail.vue` as needed.

Always favor:

- Typed interfaces in `types/`.
- API access via `useNewsApi` composable.
- Shared state via `useNewsStore`.

This keeps the app predictable, testable, and easy to reason about for future contributors.

# News Website

A simple news website built with Nuxt 3 and TypeScript. It fetches articles from the [NewsData.io](https://newsdata.io) API and renders them with server-side rendering (SSR) for SEO.

## Tech stack

- **Nuxt 3** (SSR) + **TypeScript**
- **Pinia** (state)
- **Tailwind CSS** (styling)
- **NewsData.io** API for articles

## Project structure

- `pages/` – Home (news list) and detail page `news/[id]`
- `components/` – `News/` (ArticleList, ArticleDetail, Pagination, skeleton), `Layout/`, `App/`
- `composables/` – `useNewsApi` (API with runtime config), `useTheme`
- `services/` – `newsApi.ts` (fetch list and article by ID)
- `types/` – API and app types
- `assets/css/` – Global styles and Tailwind

## Install and run

### 1. Install dependencies

```bash
npm install
```

### 2. Configure the API key

Create a `.env` file in the project root (see `.env.example`):

```bash
NUXT_PUBLIC_NEWS_API_KEY=your_newsdata_io_api_key
```

Get a free API key at [NewsData.io](https://newsdata.io/register).

### 3. Run locally

- **Development:** `npm run dev` — app at http://localhost:3000  
- **Production build:** `npm run build` then `npm run preview`

## Environment variables

| Variable | Description |
|----------|-------------|
| `NUXT_PUBLIC_NEWS_API_KEY` | Your NewsData.io API key. Required for the app to load articles. |

Without this key, the list and detail pages will show a “News API key is not configured” (or similar) error.

## Behaviour and assumptions

- **Homepage (`/`)**  
  - Fetches the latest 10 articles from NewsData.io.  
  - Titles are links to `/news/:id`.  
  - **Pagination:** “Previous” / “Next” use query params. Page 1 is `/?page=1` (no cursor). Page 2+ is `/?page=2&nextPage=<cursor>` where `nextPage` is the cursor returned by the API for the next page. This keeps pagination SSR-friendly and crawlable.

- **Detail page (`/news/:id`)**  
  - Fetches a single article by ID.  
  - Shows title, image (or placeholder if missing), and description.  
  - “Back to news” goes to `/`.

- **SSR**  
  - List and detail data are fetched on the server so the initial HTML is ready for crawlers and fast first paint.

- **API**  
  - List: `https://newsdata.io/api/1/latest?size=10&apikey=...` (and `&page=<cursor>` for next page).  
  - Detail: `https://newsdata.io/api/1/latest?apikey=...&id=<ARTICLE_ID>`.

- **Errors**  
  - Missing or invalid API key, network errors, or API errors are shown in the UI with a short message; no silent failures.

## Tests

Unit tests for the news API service live in `tests/services/newsApi.test.ts` (Vitest).

- Run once: `npm run test`
- Watch mode: `npm run test:watch`

## Deploy to Netlify

See **[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)** for: pre-deploy checklist, Netlify build/publish settings, app overview, latest features, and **API caching** (TTL, stale fallback, how to maintain and improve API calls). Use `NUXT_NEWS_API_KEY` in Netlify env (server-only).
