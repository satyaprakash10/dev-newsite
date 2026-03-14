// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },

  runtimeConfig: {
    // Server-only: never exposed to client. Use NUXT_NEWS_API_KEY in .env
    newsApiKey: process.env.NUXT_NEWS_API_KEY ?? process.env.NUXT_PUBLIC_NEWS_API_KEY ?? '',
  },

  modules: [
    '@pinia/nuxt',
    '@nuxtjs/tailwindcss',
  ],

  nitro: {
    preset: 'netlify',
  },

  typescript: {
    strict: true,
    // Run typecheck separately: npx nuxi typecheck (CI/pre-deploy). Build skips it to avoid Nitro bundle TS context issues.
    typeCheck: false,
  },

  tailwindcss: {
    cssPath: '~/assets/css/main.css',
  },

  app: {
    head: {
      htmlAttrs: {
        lang: 'en',
        class: 'scroll-smooth',
      },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Modern news experience with dynamic homepage, filters, and responsive design.' },
        { name: 'theme-color', content: '#0f172a' },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: 'Nuxt News' },
        { property: 'og:title', content: 'Nuxt News – Latest stories and insights' },
        { property: 'og:description', content: 'Browse the latest news with a rich homepage, filters, and article details.' },
        { property: 'og:url', content: 'https://example.com' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: 'Nuxt News – Latest stories and insights' },
        { name: 'twitter:description', content: 'Browse the latest news with a rich homepage, filters, and article details.' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
      ],
    },
  },
})
