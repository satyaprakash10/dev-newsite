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

// Derived sections from the same API response
const heroArticles = computed(() => filteredArticles.value.slice(0, 5));
const popularArticles = computed(() => filteredArticles.value.slice(5, 15)); // 10 items
const recentArticles = computed(() => filteredArticles.value);

// Hero slider state
const heroIndex = ref(0);
const heroIntervalId = ref<ReturnType<typeof setInterval> | null>(null);

const currentHero = computed(() =>
  heroArticles.value.length
    ? heroArticles.value[heroIndex.value % heroArticles.value.length]
    : null,
);

function nextHero() {
  if (!heroArticles.value.length) return;
  heroIndex.value = (heroIndex.value + 1) % heroArticles.value.length;
}

function prevHero() {
  if (!heroArticles.value.length) return;
  heroIndex.value =
    (heroIndex.value - 1 + heroArticles.value.length) %
    heroArticles.value.length;
}

// basic pointer / touch drag for hero
const heroDrag = reactive({
  startX: 0,
  deltaX: 0,
  isDragging: false,
});

const heroTrackStyle = computed(() => {
  const n = heroArticles.value.length;
  if (!n) return {};
  const basePercent = (-heroIndex.value / n) * 100;
  return {
    width: `${n * 100}%`,
    minWidth: `${n * 100}%`,
    transform: `translateX(calc(${basePercent}% + ${heroDrag.deltaX}px))`,
    transition: heroDrag.isDragging ? 'none' : 'transform 500ms cubic-bezier(0.22, 0.61, 0.36, 1)',
  };
});

function startHeroDrag(event: PointerEvent | TouchEvent) {
  const clientX =
    "touches" in event ? (event.touches[0]?.clientX ?? 0) : event.clientX;
  heroDrag.startX = clientX;
  heroDrag.deltaX = 0;
  heroDrag.isDragging = true;
}

function moveHeroDrag(event: PointerEvent | TouchEvent) {
  if (!heroDrag.isDragging) return;
  const clientX =
    "touches" in event ? (event.touches[0]?.clientX ?? 0) : event.clientX;
  heroDrag.deltaX = clientX - heroDrag.startX;
}

function endHeroDrag() {
  if (!heroDrag.isDragging) return;
  const threshold = 60;
  if (heroDrag.deltaX > threshold) {
    prevHero();
  } else if (heroDrag.deltaX < -threshold) {
    nextHero();
  }
  heroDrag.isDragging = false;
  heroDrag.deltaX = 0;
}

onMounted(() => {
  if (!heroArticles.value.length) return;
  heroIntervalId.value = setInterval(nextHero, 7000);
});

onUnmounted(() => {
  if (heroIntervalId.value) {
    clearInterval(heroIntervalId.value);
  }
});

// Popular horizontal slider (10 items) with smooth slide + drag
const popularContainer = ref<HTMLElement | null>(null);
const popularDrag = reactive({
  startX: 0,
  startScrollLeft: 0,
  isDragging: false,
});

function scrollPopular(direction: 1 | -1) {
  const el = popularContainer.value;
  if (!el) return;
  const amount = el.clientWidth * 0.85;
  el.scrollTo({
    left: el.scrollLeft + direction * amount,
    behavior: "smooth",
  });
}

function startPopularDrag(e: PointerEvent | TouchEvent) {
  const el = popularContainer.value;
  if (!el) return;
  const x = "touches" in e ? e.touches[0]?.clientX ?? 0 : e.clientX;
  popularDrag.startX = x;
  popularDrag.startScrollLeft = el.scrollLeft;
  popularDrag.isDragging = true;
}

function movePopularDrag(e: PointerEvent | TouchEvent) {
  if (!popularDrag.isDragging) return;
  const el = popularContainer.value;
  if (!el) return;
  const x = "touches" in e ? e.touches[0]?.clientX ?? 0 : e.clientX;
  el.scrollLeft = popularDrag.startScrollLeft + (popularDrag.startX - x);
}

function endPopularDrag() {
  popularDrag.isDragging = false;
}

// Recent grid with "show more / show less" and loading placeholders
const initialRecentCount = 3;
const visibleRecentCount = ref(initialRecentCount);
const loadingMoreRecent = ref(false);

const visibleRecentArticles = computed(() =>
  recentArticles.value.slice(0, visibleRecentCount.value),
);

const canShowMoreRecent = computed(
  () => visibleRecentCount.value < recentArticles.value.length,
);

const canShowLessRecent = computed(
  () => visibleRecentCount.value > initialRecentCount,
);

async function showMoreRecent() {
  if (!canShowMoreRecent.value || loadingMoreRecent.value) return;
  loadingMoreRecent.value = true;

  // Simulate smooth loading state before revealing more items
  await new Promise((resolve) => setTimeout(resolve, 600));

  visibleRecentCount.value = Math.min(
    visibleRecentCount.value + 6,
    recentArticles.value.length,
  );
  loadingMoreRecent.value = false;
}

function showLessRecent() {
  visibleRecentCount.value = initialRecentCount;
}

// SSR-friendly: fetch via Pinia action in setup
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
    path: "/",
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

const homeTitle = computed(() =>
  page.value > 1 ? `News – Page ${page.value} | NuxtNews` : "News | NuxtNews",
);

useHead({
  title: homeTitle,
  meta: [
    {
      name: "description",
      content:
        "Latest news homepage with hero slider, popular stories, and recent articles.",
    },
    {
      property: "og:title",
      content: homeTitle.value,
    },
  ],
});
</script>

<template>
  <div class="w-full min-w-0 max-w-full overflow-x-hidden space-y-12 sm:space-y-16">
    <!-- SECTION 1: Hero slider with smooth slide transition + cursor grab -->
    <section class="relative overflow-hidden">
      <div
        v-if="heroArticles.length"
        class="relative min-h-[360px] sm:min-h-[460px] lg:min-h-[560px] cursor-grab active:cursor-grabbing select-none"
        :class="{ 'cursor-grabbing': heroDrag.isDragging }"
        @pointerdown.prevent="startHeroDrag"
        @pointermove.prevent="moveHeroDrag"
        @pointerup.prevent="endHeroDrag"
        @pointercancel.prevent="endHeroDrag"
        @touchstart.passive="startHeroDrag"
        @touchmove.prevent="moveHeroDrag"
        @touchend.prevent="endHeroDrag"
      >
        <div
          class="absolute top-0 left-0 h-full flex will-change-transform"
          :style="heroTrackStyle"
        >
          <div
            v-for="item in heroArticles"
            :key="item.article_id"
            class="flex-shrink-0 bg-cover bg-center h-full"
            :style="{
              width: `${100 / heroArticles.length}%`,
              minWidth: `${100 / heroArticles.length}%`,
              backgroundImage: item.image_url
                ? `url(${item.image_url})`
                : 'linear-gradient(135deg, #020617, #0f172a)',
            }"
          />
        </div>
        <div
          class="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/80 via-black/40 to-black/40"
        />

        <div
          class="relative z-10 container-wide h-full flex flex-col justify-center py-10 sm:py-14 pointer-events-none"
        >
          <div class="pointer-events-auto max-w-xl space-y-4 sm:space-y-6">
            <p
              class="inline-flex items-center gap-2 text-xs sm:text-sm text-white/80"
            >
              <span
                class="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/10 ring-2 ring-white/20"
              >
                <span
                  class="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"
                />
              </span>
              <span
                class="uppercase tracking-[0.2em] text-[0.65rem] sm:text-[0.7rem]"
              >
                Top story
              </span>
              <span v-if="currentHero?.source_id" class="text-white/60">
                • {{ currentHero.source_id }}
              </span>
            </p>

            <h1
              class="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white"
            >
              {{ currentHero?.title }}
            </h1>

            <p class="text-sm sm:text-base text-white/80 line-clamp-3">
              {{
                currentHero?.description ||
                "Stay ahead with the latest breaking stories from around the world."
              }}
            </p>

            <div class="flex flex-wrap items-center gap-3 sm:gap-4">
              <NuxtLink
                v-if="currentHero"
                :to="`/news/${currentHero.article_id}`"
                class="inline-flex items-center gap-2 rounded-full bg-white text-slate-900 px-4 sm:px-5 py-2 text-sm font-medium shadow-lg shadow-black/40 hover:shadow-xl hover:-translate-y-[1px] transition-all cursor-pointer"
              >
                Read full story
                <span aria-hidden="true">→</span>
              </NuxtLink>

              <button
                type="button"
                class="inline-flex items-center gap-2 rounded-full bg-white/10 text-white px-3 sm:px-4 py-2 text-xs sm:text-sm backdrop-blur hover:bg-white/15 cursor-pointer"
                @click="applyFilters"
              >
                Refine homepage feed
              </button>
            </div>
          </div>

          <!-- Slider controls + dots -->
          <div class="pointer-events-auto mt-8 flex items-center justify-between gap-4">
            <div class="flex items-center gap-2">
              <button
                type="button"
                class="inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-white hover:bg-black/60 border border-white/10 cursor-pointer transition-colors"
                aria-label="Previous slide"
                @click="prevHero"
              >
                ‹
              </button>
              <button
                type="button"
                class="inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-white hover:bg-black/60 border border-white/10 cursor-pointer transition-colors"
                aria-label="Next slide"
                @click="nextHero"
              >
                ›
              </button>
            </div>

            <div class="flex items-center gap-1.5">
              <span
                v-for="(item, idx) in heroArticles"
                :key="item.article_id"
                class="h-1.5 rounded-full transition-all duration-300 cursor-pointer"
                :class="[
                  idx === heroIndex
                    ? 'w-6 bg-white'
                    : 'w-2 bg-white/40 hover:bg-white/70',
                ]"
                @click="heroIndex = idx"
              />
            </div>
          </div>
        </div>
      </div>

      <div v-else class="container-wide py-16 text-center text-muted">
        Loading top stories...
      </div>
    </section>

    <!-- Error banner (shared for all sections) -->
    <section v-if="errorList" class="container-wide">
      <div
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
    </section>

    <!-- SECTION 2: Top popular news slider -->
    <section class="container-wide space-y-4 sm:space-y-6 border-t border-border/70 pt-10 sm:pt-12">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 class="text-xl sm:text-2xl font-semibold tracking-tight">
            Top popular news
          </h2>
          <p class="mt-1 text-sm text-muted">
            A curated strip of standout stories from your current filters.
          </p>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            class="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface hover:bg-muted/40 cursor-pointer transition-colors"
            aria-label="Previous"
            @click="scrollPopular(-1)"
          >
            ‹
          </button>
          <button
            type="button"
            class="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface hover:bg-muted/40 cursor-pointer transition-colors"
            aria-label="Next"
            @click="scrollPopular(1)"
          >
            ›
          </button>
        </div>
      </div>

      <div
        ref="popularContainer"
        class="flex gap-4 overflow-x-auto overflow-y-hidden py-2 min-w-0 scroll-smooth cursor-grab active:cursor-grabbing select-none [-ms-overflow-style:none] [scrollbar-width:none]"
        :class="{ 'cursor-grabbing': popularDrag.isDragging }"
        style="scrollbar-width: none; scroll-behavior: smooth; scroll-snap-type: x proximity"
        @pointerdown.prevent="startPopularDrag"
        @pointermove.prevent="movePopularDrag"
        @pointerup.prevent="endPopularDrag"
        @pointerleave.prevent="endPopularDrag"
        @touchstart.passive="startPopularDrag"
        @touchmove.prevent="movePopularDrag"
        @touchend.prevent="endPopularDrag"
      >
        <div
          v-if="loadingList"
          v-for="i in 10"
          :key="`ph-${i}`"
          class="w-[260px] sm:w-[300px] flex-shrink-0 snap-start rounded-xl border border-border bg-surface overflow-hidden"
        >
          <div class="aspect-[16/9] bg-muted/20 animate-pulse" />
          <div class="p-4 space-y-3">
            <div class="h-3 w-16 rounded bg-muted/20 animate-pulse" />
            <div class="h-4 w-4/5 rounded bg-muted/30 animate-pulse" />
            <div class="h-4 w-2/3 rounded bg-muted/20 animate-pulse" />
          </div>
        </div>

        <div
          v-else
          v-for="a in popularArticles"
          :key="a.article_id"
          class="w-[260px] sm:w-[300px] flex-shrink-0 snap-start"
        >
          <NewsCard :article="a" />
        </div>
      </div>
    </section>

    <!-- SECTION 3: Most recent grid with "Show more" -->
    <section class="container-wide space-y-6 border-t border-border/70 pt-10 sm:pt-12">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 class="text-xl sm:text-2xl font-semibold tracking-tight">
            Latest &amp; most relevant
          </h2>
          <p class="mt-1 text-sm text-muted">
            Fresh stories straight from the feed, optimised for quick scanning.
          </p>
        </div>
      </div>

      <div
        class="rounded-2xl border border-border/80 bg-surface/60 backdrop-blur-sm p-4 sm:p-6 space-y-5"
      >
        <div class="mt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <div
            v-if="loadingList || loadingMoreRecent"
            v-for="i in 3"
            :key="`rg-s-${i}`"
            class="rounded-xl border border-border bg-surface overflow-hidden"
          >
            <div class="aspect-[16/9] bg-muted/20 animate-pulse" />
            <div class="p-5 space-y-3">
              <div class="h-4 w-24 rounded bg-muted/20 animate-pulse" />
              <div class="h-6 w-4/5 rounded bg-muted/30 animate-pulse" />
              <div class="h-6 w-2/3 rounded bg-muted/20 animate-pulse" />
            </div>
          </div>

          <NewsCard
            v-else
            v-for="(a, idx) in visibleRecentArticles"
            :key="a.article_id"
            :article="a"
            :step-label="String(idx + 1)"
          />
        </div>

        <!-- Show more / Show less with smooth loading -->
        <div class="mt-6 flex justify-center gap-3">
          <button
            v-if="canShowMoreRecent"
            type="button"
            class="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-medium bg-surface hover:bg-muted/40 disabled:opacity-60 disabled:cursor-not-allowed"
            :disabled="loadingMoreRecent"
            @click="showMoreRecent"
          >
            <span v-if="!loadingMoreRecent">Show more news</span>
            <span v-else class="inline-flex items-center gap-2">
              <span
                class="h-3 w-3 rounded-full border-2 border-muted border-t-transparent animate-spin"
              />
              Loading more
            </span>
          </button>

          <button
            v-if="canShowLessRecent"
            type="button"
            class="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-medium bg-surface hover:bg-muted/40"
            @click="showLessRecent"
          >
            Show less
          </button>
        </div>
      </div>
    </section>
  </div>
</template>
