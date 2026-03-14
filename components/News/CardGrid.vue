<script setup lang="ts">
import type { NewsArticle } from "~/types";
import type { NewsViewMode } from "~/stores/news";
import NewsCard from "~/components/News/Card.vue";

const props = defineProps<{
  articles: NewsArticle[];
  loading?: boolean;
  mode?: NewsViewMode;
  /** Active category filter: matching card badges get gradient highlight */
  activeCategory?: string;
  activeQuery?: string;
}>();

const placeholderImage = "/img/news-placeholder.svg";

function formatMonthYear(pubDate?: string) {
  if (!pubDate) return "";
  const d = new Date(pubDate);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString(undefined, { month: "long", year: "numeric" });
}
</script>

<template>
  <!-- GRID VIEW: 3-column layout -->
  <TransitionGroup
    v-if="mode !== 'list'"
    tag="div"
    class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
    name="fade"
  >
    <template v-if="loading">
      <div
        v-for="i in 10"
        :key="`sg-${i}`"
        class="overflow-hidden border rounded-xl border-border bg-surface"
      >
        <div class="aspect-[16/9] bg-muted/20 animate-pulse" />
        <div class="p-5 space-y-3">
          <div class="w-24 h-4 rounded bg-muted/20 animate-pulse" />
          <div class="w-4/5 h-6 rounded bg-muted/30 animate-pulse" />
          <div class="w-2/3 h-6 rounded bg-muted/20 animate-pulse" />
        </div>
      </div>
    </template>

    <template v-else>
      <NewsCard
        v-for="a in props.articles"
        :key="a.article_id"
        :article="a"
        :active-category="activeCategory"
        :active-query="activeQuery"
      />
    </template>
  </TransitionGroup>

  <!-- LIST VIEW: on mobile = compact row (small thumb + details); sm+ = larger image + details -->
  <TransitionGroup v-else tag="div" class="space-y-0" name="fade">
    <template v-if="loading">
      <div
        v-for="i in 10"
        :key="`sl-${i}`"
        class="flex flex-row gap-3 py-4 border-b sm:flex-row sm:gap-4 sm:py-6 border-border items-center sm:items-stretch"
      >
        <div class="w-20 h-20 flex-shrink-0 rounded-lg sm:w-64 sm:h-auto sm:aspect-[16/9] md:w-80">
          <div class="w-full h-full bg-muted/20 animate-pulse rounded-lg sm:rounded-md" />
        </div>
        <div class="flex-1 min-w-0 space-y-2 sm:space-y-3">
          <div class="w-20 sm:w-24 h-3 rounded bg-muted/20 animate-pulse" />
          <div class="w-full sm:w-3/4 h-4 sm:h-6 rounded bg-muted/30 animate-pulse" />
          <div class="w-2/3 sm:w-1/2 h-4 sm:h-6 rounded bg-muted/20 animate-pulse" />
        </div>
      </div>
    </template>

    <template v-else>
      <article
        v-for="a in articles"
        :key="a.article_id"
        class="flex flex-row gap-3 py-4 border-b group sm:gap-4 sm:py-6 border-border items-center sm:items-stretch"
      >
        <NuxtLink
          :to="`/news/${a.article_id}`"
          class="flex flex-row w-full gap-3 sm:gap-4 items-center sm:items-stretch min-w-0"
        >
          <!-- Mobile: small square thumb; sm+: larger image like before -->
          <div
            class="w-20 h-20 flex-shrink-0 overflow-hidden rounded-lg bg-muted/20 sm:w-64 sm:h-auto sm:aspect-[16/9] md:w-80 sm:rounded-md"
          >
            <img
              :src="a.image_url || placeholderImage"
              :alt="a.title"
              class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              loading="lazy"
            />
          </div>

          <div class="flex flex-col justify-center flex-1 min-w-0 py-0.5 sm:py-0">
            <div class="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
              <div class="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs text-muted">
                <span
                  v-if="a.source_id"
                  class="rounded-full border border-border px-1.5 py-0.5 uppercase tracking-tight text-[10px] sm:text-xs"
                >
                  {{ a.source_id }}
                </span>
                <span
                  v-if="a.category?.[0]"
                  class="rounded-full border px-1.5 py-0.5 uppercase tracking-tight text-[10px] sm:text-xs font-medium"
                  :class="
                    activeCategory &&
                    String(a.category[0]).toLowerCase() === activeCategory.trim().toLowerCase()
                      ? 'border-amber-400/50 bg-gradient-to-r from-amber-100 to-orange-100 text-amber-800 dark:from-amber-950/60 dark:to-orange-950/60 dark:text-amber-200 dark:border-amber-500/40'
                      : 'border-border text-muted'
                  "
                >
                  {{ a.category[0] }}
                </span>
              </div>
              <div class="flex items-center gap-1 text-[10px] sm:text-xs text-muted shrink-0">
                <span>{{ formatMonthYear(a.pubDate) }}</span>
              </div>
            </div>

            <h2
              class="mt-1.5 sm:mt-3 text-sm font-semibold leading-snug text-on-surface line-clamp-3 group-hover:text-primary rounded-md -mx-1 px-1 py-0.5 transition-colors group-hover:bg-primary/5 dark:group-hover:bg-primary/10 sm:text-lg"
            >
              {{ a.title }}
            </h2>
          </div>
        </NuxtLink>
      </article>
    </template>
  </TransitionGroup>
</template>
