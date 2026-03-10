<script setup lang="ts">
import { storeToRefs } from 'pinia'

const route = useRoute()
const id = computed(() => String(route.params.id || ''))
const news = useNewsStore()

await news.fetchDetail(id.value)
const detail = computed(() => news.getDetailState(id.value))

const { filters } = storeToRefs(news)

const articleTitle = computed(() =>
  detail.value.article
    ? `${detail.value.article.title} | NuxtNews`
    : 'Article | NuxtNews'
)

useHead({
  title: articleTitle,
  meta: [
    {
      name: 'description',
      content: detail.value.article?.description?.slice(0, 160) ?? 'Read this news article.',
    },
    {
      property: 'og:title',
      content: articleTitle.value,
    },
  ],
})
</script>

<template>
  <div>
    <!-- Article hero banner -->
    <section
      v-if="detail.article"
      class="relative border-b border-border bg-gradient-to-b from-sky-100 via-sky-50 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 overflow-hidden"
    >
      <div class="absolute inset-0 pointer-events-none">
        <div
          class="absolute -top-32 -right-32 h-72 w-72 rounded-full bg-primary/10 blur-3xl"
        />
        <div
          class="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-primary/10 blur-3xl"
        />
      </div>

      <div class="container-wide py-8 sm:py-10 relative z-10">
        <p class="text-xs font-semibold tracking-[0.2em] uppercase text-primary/80">
          News detail
        </p>
        <h1
          class="mt-3 text-2xl sm:text-3xl md:text-4xl font-bold leading-snug text-on-surface max-w-3xl"
        >
          {{ detail.article.title }}
        </h1>

        <div
          class="mt-4 flex flex-wrap items-center gap-2 text-xs sm:text-sm text-muted"
        >
          <span
            v-if="detail.article.source_id"
            class="inline-flex items-center rounded-full border border-border bg-surface/60 px-2.5 py-1 uppercase tracking-tight"
          >
            {{ detail.article.source_id }}
          </span>
          <span
            v-if="detail.article.category?.[0]"
            class="inline-flex items-center rounded-full border border-border bg-surface/60 px-2.5 py-1 uppercase tracking-tight"
          >
            {{ detail.article.category[0] }}
          </span>
          <span
            v-if="detail.article.pubDate"
            class="inline-flex items-center rounded-full border border-border bg-surface/60 px-2.5 py-1"
          >
            {{ new Date(detail.article.pubDate).toLocaleString() }}
          </span>
          <span
            v-if="detail.article.country?.[0]"
            class="inline-flex items-center rounded-full border border-border bg-surface/60 px-2.5 py-1 uppercase tracking-tight"
          >
            {{ detail.article.country[0] }}
          </span>
        </div>
      </div>
    </section>

    <div
      class="container-tight py-8 sm:py-12 bg-white/95 dark:bg-slate-900/95 rounded-2xl shadow-sm"
    >
      <div class="mb-6">
        <NuxtLink
          to="/"
          class="inline-flex items-center gap-2 text-muted hover:text-on-surface focus:outline-none focus:ring-2 focus:ring-primary rounded"
        >
          <span aria-hidden="true">←</span>
          Back to news
        </NuxtLink>
      </div>

      <div v-if="detail.loading" class="space-y-6">
        <div class="h-8 w-3/4 rounded bg-muted/30 animate-pulse" />
        <div class="aspect-video rounded-lg bg-muted/20 animate-pulse" />
        <div class="space-y-2">
          <div class="h-4 rounded bg-muted/20 animate-pulse w-full" />
          <div class="h-4 rounded bg-muted/20 animate-pulse w-full" />
          <div class="h-4 rounded bg-muted/20 animate-pulse w-2/3" />
        </div>
      </div>

      <div
        v-else-if="detail.error"
        class="rounded-lg border border-red-500/50 bg-red-500/10 p-4 text-red-600 dark:text-red-400"
      >
        <p class="font-medium">Could not load article</p>
        <p class="mt-1 text-sm">{{ detail.error }}</p>
        <NuxtLink to="/" class="mt-4 inline-block text-sm font-medium underline">
          Return to news list
        </NuxtLink>
      </div>

      <NewsArticleDetail v-else-if="detail.article" :article="detail.article" />

      <div v-else class="text-muted">
        <p>Article not found.</p>
        <NuxtLink
          to="/"
          class="mt-4 inline-block text-sm font-medium text-primary hover:underline"
        >
          Return to news list
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
