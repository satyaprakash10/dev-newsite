<script setup lang="ts">
import { storeToRefs } from "pinia";

const route = useRoute();
const id = computed(() => String(route.params.id || ""));
const news = useNewsStore();

await news.fetchDetail(id.value);
const detail = computed(() => news.getDetailState(id.value));

const { filters } = storeToRefs(news);

const readingProgress = ref(0);
const articleBodyEl = ref<HTMLElement | null>(null);
const heroBannerEl = ref<HTMLElement | null>(null);
const isHeroSticky = ref(false);

function updateReadingProgress() {
  const el = articleBodyEl.value;
  if (!el) {
    readingProgress.value = 0;
    return;
  }

  const rect = el.getBoundingClientRect();
  const viewportHeight =
    window.innerHeight || document.documentElement.clientHeight;

  if (rect.height <= 0) {
    readingProgress.value = 0;
    return;
  }

  const totalScrollable = rect.height - viewportHeight * 0.4;
  const distanceScrolled = Math.min(
    Math.max(viewportHeight * 0.4 - rect.top, 0),
    totalScrollable,
  );

  readingProgress.value =
    totalScrollable > 0 ? (distanceScrolled / totalScrollable) * 100 : 0;
}

let progressRafId: number | null = null;

function handleScroll() {
  if (progressRafId !== null) return;
  progressRafId = window.requestAnimationFrame(() => {
    updateReadingProgress();
    const hero = heroBannerEl.value;
    isHeroSticky.value = hero ? hero.getBoundingClientRect().top <= 0 : false;
    progressRafId = null;
  });
}

const articleTitle = computed(() =>
  detail.value.article
    ? `${detail.value.article.title} | NuxtNews`
    : "Article | NuxtNews",
);

useHead({
  title: articleTitle,
  meta: [
    {
      name: "description",
      content:
        detail.value.article?.description?.slice(0, 160) ??
        "Read this news article.",
    },
    {
      property: "og:title",
      content: articleTitle.value,
    },
  ],
});

onMounted(() => {
  updateReadingProgress();
  window.addEventListener("scroll", handleScroll, { passive: true });
  window.addEventListener("resize", handleScroll);
});

onBeforeUnmount(() => {
  window.removeEventListener("scroll", handleScroll);
  window.removeEventListener("resize", handleScroll);
  if (progressRafId !== null) {
    window.cancelAnimationFrame(progressRafId);
    progressRafId = null;
  }
});
</script>

<template>
  <div class="min-h-screen w-full min-w-0 max-w-full overflow-x-hidden">
    <!-- Article hero banner: sticky below site header, compact when scrolled -->
    <section
      v-if="detail.article"
      ref="heroBannerEl"
      class="sticky z-20 overflow-hidden border-b border-border bg-gradient-to-b from-sky-100 via-sky-50 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 transition-all duration-300 ease-out top-14 sm:top-16"
      :class="[
        isHeroSticky ? 'py-3 sm:py-4 shadow-md' : 'py-8 sm:py-10',
      ]"
    >
      <div class="absolute inset-0 pointer-events-none">
        <div
          class="absolute rounded-full -top-32 -right-32 h-72 w-72 bg-primary/10 blur-3xl"
        />
        <div
          class="absolute rounded-full -bottom-40 -left-40 h-96 w-96 bg-primary/10 blur-3xl"
        />
      </div>

      <div class="relative z-10 container-wide flex items-center gap-4">
        <NuxtLink
          to="/news"
          class="shrink-0 rounded-lg p-2 text-muted hover:bg-black/5 hover:text-on-surface focus:outline-none focus:ring-2 focus:ring-primary transition-opacity duration-300"
          :class="{ 'opacity-0 pointer-events-none w-0 overflow-hidden': !isHeroSticky }"
          aria-label="Back to news"
        >
          <span class="text-lg leading-none" aria-hidden="true">←</span>
        </NuxtLink>
        <h1
          class="min-w-0 flex-1 text-on-surface font-bold leading-snug transition-all duration-300"
          :class="
            isHeroSticky
              ? 'text-base sm:text-lg line-clamp-2'
              : 'text-2xl sm:text-3xl md:text-4xl'
          "
        >
          {{ detail.article.title }}
        </h1>
      </div>
    </section>

    <div
      ref="articleBodyEl"
      class="relative py-8 shadow-sm container-tight sm:py-12 bg-white/95 dark:bg-slate-900/95 rounded-2xl overflow-hidden"
    >
      <div
        class="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-primary/70 via-emerald-400/80 to-sky-400/80 origin-left transform transition-transform duration-200 ease-out"
        :style="{
          transform: `scaleX(${Math.max(0, Math.min(readingProgress, 100)) / 100})`,
        }"
        aria-hidden="true"
      />
      <div class="mb-6">
        <NuxtLink
          to="/news"
          class="inline-flex items-center gap-2 rounded text-muted hover:text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <span aria-hidden="true">←</span>
          Back to news
        </NuxtLink>
      </div>

      <div v-if="detail.loading" class="space-y-6">
        <div class="w-3/4 h-8 rounded bg-muted/30 animate-pulse" />
        <div class="rounded-lg aspect-video bg-muted/20 animate-pulse" />
        <div class="space-y-2">
          <div class="w-full h-4 rounded bg-muted/20 animate-pulse" />
          <div class="w-full h-4 rounded bg-muted/20 animate-pulse" />
          <div class="w-2/3 h-4 rounded bg-muted/20 animate-pulse" />
        </div>
      </div>

      <div
        v-else-if="detail.error"
        class="p-4 text-red-600 border rounded-lg border-red-500/50 bg-red-500/10 dark:text-red-400"
      >
        <p class="font-medium">Could not load article</p>
        <p class="mt-1 text-sm">{{ detail.error }}</p>
        <NuxtLink
          to="/"
          class="inline-block mt-4 text-sm font-medium underline"
        >
          Return to news list
        </NuxtLink>
      </div>

      <NewsArticleDetail v-else-if="detail.article" :article="detail.article" />

      <div
        v-else
        class="flex flex-col items-center justify-center gap-4 py-10 text-center"
      >
        <img
          src="/img/news-placeholder.svg"
          alt="No news found"
          class="w-40 h-auto opacity-80"
          loading="lazy"
        />
        <div class="space-y-2">
          <p class="text-base font-medium text-on-surface">No news found</p>
          <p class="text-sm text-muted max-w-sm">
            We couldn&apos;t find any article for this link. It may have been
            removed or is temporarily unavailable.
          </p>
        </div>
        <NuxtLink
          to="/"
          class="inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary"
        >
          Back to latest news
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
