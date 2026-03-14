<script setup lang="ts">
import { storeToRefs } from "pinia";
import type { DatePreset } from "~/stores/news";
import { useNewsStore } from "~/stores/news";
import { ArrowPathIcon } from "@heroicons/vue/24/outline";

const route = useRoute();
const router = useRouter();
const news = useNewsStore();

const showCompactFilters = ref(false);
const scrollThreshold = 120;

function onScroll() {
  showCompactFilters.value = typeof window !== "undefined" && window.scrollY > scrollThreshold;
}

onMounted(() => {
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
});

onBeforeUnmount(() => {
  window.removeEventListener("scroll", onScroll);
});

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

async function reloadNews() {
  await news.fetchListForCurrentRoute(route.query as Record<string, unknown>);
}

const pageTitle = computed(() =>
  page.value > 1
    ? `All news – Page ${page.value} | NuxtNews`
    : "All news | NuxtNews",
);

const categoryLabels: Record<string, string> = {
  top: "Top",
  business: "Business",
  technology: "Technology",
  sports: "Sports",
  entertainment: "Entertainment",
  health: "Health",
  science: "Science",
  world: "World",
};

const filterChips = computed(() => {
  const chips: { label: string; type: "category" | "date" | "search" }[] = [];
  const cat = filters.value.category?.trim();
  if (cat) {
    chips.push({
      label: categoryLabels[cat.toLowerCase()] ?? cat,
      type: "category",
    });
  }
  if (filters.value.q?.trim()) {
    chips.push({
      label: `"${filters.value.q.trim()}"`,
      type: "search",
    });
  }
  const preset = filters.value.preset;
  if (preset && preset !== "any") {
    const labels: Record<string, string> = {
      this_week: "This week",
      last_3_months: "Last 3 months",
      custom: "Custom date",
    };
    chips.push({
      label: labels[preset] ?? preset,
      type: "date",
    });
  }
  return chips;
});

const hasActiveFilters = computed(() => filterChips.value.length > 0);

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
  <div class="min-h-screen w-full min-w-0 max-w-full overflow-x-hidden">
    <!-- Full hero: scrolls away with page (no sticky) -->
    <div class="border-b border-border bg-gradient-to-b from-sky-100 via-sky-50 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <NewsHero
        title="News &amp; insights"
        subtitle="Deep dive into all the latest stories. Use filters to narrow down by topic, category, or date range."
      >
        <!-- Hide main filter section as soon as compact sticky bar is visible -->
        <Transition
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="opacity-0"
          enter-to-class="opacity-100"
          leave-active-class="transition duration-150 ease-in"
          leave-from-class="opacity-100"
          leave-to-class="opacity-0"
        >
          <div v-show="!showCompactFilters" class="space-y-3 lg:space-y-4">
            <NewsFiltersBar
              v-model:q="filters.q"
              v-model:category="filters.category"
              v-model:preset="filters.preset as DatePreset"
              v-model:from="filters.from"
              v-model:to="filters.to"
              @apply="applyFilters"
            />
            <div class="flex flex-wrap items-center justify-start gap-2 lg:justify-end">
              <NewsViewToggle
                :model-value="viewMode"
                @update:model-value="news.setViewMode"
              />
              <button
                type="button"
                class="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface/90 text-muted transition-colors hover:bg-muted/20 hover:text-on-surface focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
                :disabled="loadingList"
                aria-label="Reload latest news"
                @click="reloadNews"
              >
                <ArrowPathIcon
                  class="h-5 w-5"
                  :class="{ 'animate-spin': loadingList }"
                />
              </button>
            </div>
          </div>
        </Transition>
      </NewsHero>
    </div>

    <!-- Compact sticky filters bar: only when scrolled (categories, search, date, grid, refresh) -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div
        v-show="showCompactFilters"
        class="sticky top-14 sm:top-16 z-20 border-b border-border bg-surface/95 dark:bg-slate-950/95 backdrop-blur-md shadow-sm"
      >
        <div class="container-wide py-2.5 flex flex-wrap items-center gap-2 sm:gap-3">
          <div class="flex-1 min-w-0">
            <NewsFiltersBar
              v-model:q="filters.q"
              v-model:category="filters.category"
              v-model:preset="filters.preset as DatePreset"
              v-model:from="filters.from"
              v-model:to="filters.to"
              @apply="applyFilters"
            />
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <NewsViewToggle
              :model-value="viewMode"
              @update:model-value="news.setViewMode"
            />
            <button
              type="button"
              class="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface text-muted transition-colors hover:bg-muted/20 hover:text-on-surface focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
              :disabled="loadingList"
              aria-label="Reload latest news"
              @click="reloadNews"
            >
              <ArrowPathIcon
                class="h-4 w-4"
                :class="{ 'animate-spin': loadingList }"
              />
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <div
      class="container-wide py-8 sm:py-12 bg-white/95 dark:bg-slate-900/95 rounded-2xl shadow-sm"
    >
      <!-- Active filters summary: gradient chips when filters are applied -->
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0 -translate-y-1"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="opacity-0 -translate-y-1"
      >
        <div
          v-if="hasActiveFilters && !errorList && (loadingList || filteredArticles.length > 0)"
          class="mb-6 flex flex-wrap items-center gap-2"
        >
          <span class="text-xs font-medium text-muted mr-1">Showing:</span>
          <span
            v-for="(chip, i) in filterChips"
            :key="`${chip.type}-${i}`"
            class="inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-semibold shadow-sm"
            :class="{
              'border-amber-400/50 bg-gradient-to-r from-amber-100 to-orange-100 text-amber-800 dark:from-amber-950/50 dark:to-orange-950/50 dark:text-amber-200 dark:border-amber-500/40':
                chip.type === 'category',
              'border-sky-400/50 bg-gradient-to-r from-sky-100 to-cyan-100 text-sky-800 dark:from-sky-950/50 dark:to-cyan-950/50 dark:text-sky-200 dark:border-sky-500/40':
                chip.type === 'date',
              'border-emerald-400/50 bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-800 dark:from-emerald-950/50 dark:to-teal-950/50 dark:text-emerald-200 dark:border-emerald-500/40':
                chip.type === 'search',
            }"
          >
            <span v-if="chip.type === 'search'" class="opacity-90 mr-1">Search</span>
            {{ chip.label }}
          </span>
        </div>
      </Transition>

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

      <div v-else>
        <template v-if="loadingList">
          <NewsCardGrid
            :articles="filteredArticles"
            :loading="loadingList"
            :mode="viewMode"
            :active-category="filters.category || undefined"
            :active-query="filters.q || undefined"
          />
        </template>

        <template v-else-if="filteredArticles.length === 0">
          <div
            class="flex flex-col items-center justify-center gap-4 py-12 text-center"
          >
            <img
              src="/img/news-placeholder.svg"
              alt="No matching news"
              class="w-40 h-auto opacity-90"
              loading="lazy"
            />
            <div class="space-y-2 max-w-md">
              <p class="text-base font-medium text-on-surface">
                No news found for these filters
              </p>
              <p class="text-sm text-muted">
                Try adjusting your search keywords, choosing a different
                category, or widening the date range to see more results.
              </p>
            </div>
            <button
              type="button"
              class="inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary"
              @click="
                news.resetFilters();
                applyFilters();
              "
            >
              Reset filters
            </button>
          </div>
        </template>

        <template v-else>
          <NewsCardGrid
            :articles="filteredArticles"
            :loading="loadingList"
            :mode="viewMode"
            :active-category="filters.category || undefined"
            :active-query="filters.q || undefined"
          />

          <NewsPagination
            class="mt-6"
            :current-page="page"
            :has-next="!!nextPageCursor"
            :next-page-cursor="nextPageCursor"
          />
        </template>
      </div>
    </div>
  </div>
</template>

