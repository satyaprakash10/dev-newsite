<script setup lang="ts">
import { storeToRefs } from "pinia";
import type { DatePreset } from "~/stores/news";
import { useNewsStore } from "~/stores/news";

const route = useRoute();
const router = useRouter();
const news = useNewsStore();

const {
  filters,
  page,
  filteredArticles,
  nextPageCursor,
  loadingList,
  errorList,
  viewMode,
} = storeToRefs(news);

// Fetch list for current /news route (SSR-friendly)
await news.fetchListForCurrentRoute(route.query as Record<string, unknown>);

async function applyFilters() {
  const query = {
    page: 1,
    q: filters.value.q || undefined,
    category: filters.value.category || undefined,
    preset: filters.value.preset !== "any" ? filters.value.preset : undefined,
    from:
      filters.value.preset === "custom"
        ? (filters.value.from ?? undefined)
        : undefined,
    to:
      filters.value.preset === "custom"
        ? (filters.value.to ?? undefined)
        : undefined,
  };

  await router.push({
    path: "/news",
    query,
  });

  await news.fetchListForCurrentRoute(query as Record<string, unknown>);
}

watch(
  () => route.query,
  async (q) => {
    await news.fetchListForCurrentRoute(q as Record<string, unknown>);
  },
);

const pageTitle = computed(() =>
  page.value > 1
    ? `All news – Page ${page.value} | NuxtNews`
    : "All news | NuxtNews",
);

useHead({
  title: pageTitle,
  meta: [
    {
      name: "description",
      content:
        "Browse the full news archive with powerful filters, list and grid views, and server-side pagination.",
    },
    {
      property: "og:title",
      content: pageTitle.value,
    },
  ],
});
</script>

<template>
  <div>
    <NewsHero
      title="News &amp; insights"
      subtitle="Deep dive into all the latest stories. Use filters to narrow down by topic, category, or date range."
    >
      <div class="space-y-3 lg:space-y-4">
        <NewsFiltersBar
          v-model:q="filters.q"
          v-model:category="filters.category"
          v-model:preset="filters.preset as DatePreset"
          v-model:from="filters.from"
          v-model:to="filters.to"
          @apply="applyFilters"
        />
        <div class="flex justify-start lg:justify-end">
          <NewsViewToggle
            :model-value="viewMode"
            @update:model-value="news.setViewMode"
          />
        </div>
      </div>
    </NewsHero>

    <div
      class="container-wide py-8 sm:py-12 bg-white/95 dark:bg-slate-900/95 rounded-2xl shadow-sm"
    >
      <div
        v-if="errorList"
        class="rounded-xl border border-red-500/50 bg-red-500/10 p-4 text-red-600 dark:text-red-400"
      >
        <p class="font-medium">Could not load articles</p>
        <p class="mt-1 text-sm">{{ errorList }}</p>
        <p
          v-if="
            errorList.toLowerCase().includes('not valid') ||
            errorList.toLowerCase().includes('unauthorized')
          "
          class="mt-3 text-sm opacity-90"
        >
          Check that
          <code class="rounded bg-black/10 dark:bg-white/10 px-1"
            >NUXT_PUBLIC_NEWS_API_KEY</code
          >
          in your
          <code class="rounded bg-black/10 dark:bg-white/10 px-1">.env</code>
          matches your key at
          <a
            href="https://newsdata.io"
            target="_blank"
            rel="noopener"
            class="underline"
            >newsdata.io</a
          >. Restart the dev server after updating
          <code class="rounded bg-black/10 dark:bg-white/10 px-1">.env</code>.
        </p>
      </div>

      <NewsCardGrid
        v-else
        :articles="filteredArticles"
        :loading="loadingList"
        :mode="viewMode"
      />

      <NewsPagination
        v-if="!errorList"
        class="mt-6"
        :current-page="page"
        :has-next="!!nextPageCursor"
        :next-page-cursor="nextPageCursor"
      />
    </div>
  </div>
</template>

