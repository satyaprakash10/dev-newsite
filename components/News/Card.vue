<script setup lang="ts">
import type { NewsArticle } from "~/types";

const props = defineProps<{
  article: NewsArticle;
  stepLabel?: string;
  /** When set, the card's category badge matching this filter is highlighted with gradient */
  activeCategory?: string;
  /** When set, the card is considered "filtered by search" for optional highlight */
  activeQuery?: string;
}>();

const a = computed(() => props.article);
const isCategoryMatch = computed(() => {
  const ac = props.activeCategory?.trim().toLowerCase();
  if (!ac) return false;
  const cats = props.article.category ?? [];
  return cats.some((c) => String(c).toLowerCase() === ac);
});
const placeholderImage = "/img/news-placeholder.svg";

function handleImageError(event: Event) {
  const target = event.target as HTMLImageElement | null;
  if (!target) return;
  if (target.src.endsWith(placeholderImage)) return;
  target.src = placeholderImage;
}
</script>

<template>
  <article
    class="group relative h-full flex flex-col rounded-xl border border-border bg-surface/95 backdrop-blur-sm overflow-hidden hover:shadow-lg hover:border-primary/40 transition-all duration-300 hover:-translate-y-[2px]"
  >
    <NuxtLink :to="`/news/${a.article_id}`" class="flex h-full flex-col">
      <div class="relative aspect-[16/9] bg-muted/20 overflow-hidden">
        <div
          v-if="props.stepLabel"
          class="absolute left-3 top-3 z-10 inline-flex items-center gap-1 rounded-full bg-black/70 text-white/90 px-2.5 py-1 text-[11px] font-medium tracking-tight shadow-md backdrop-blur-sm"
        >
          <span
            class="inline-flex h-4 w-4 items-center justify-center rounded-full bg-emerald-400/90 text-[10px] font-semibold text-slate-950"
          >
            {{ props.stepLabel }}
          </span>
          <span class="uppercase">Step</span>
        </div>
        <img
          :src="a.image_url || placeholderImage"
          :alt="a.title"
          class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
          loading="lazy"
          @error="handleImageError"
        />
        <div
          class="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-black/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />
      </div>

      <div class="flex flex-1 flex-col p-5">
        <div class="flex items-center justify-between gap-4">
          <div class="flex items-center gap-2 text-xs text-muted">
            <span
              v-if="a.source_id"
              class="rounded-full border border-border px-2 py-0.5"
            >
              {{ a.source_id }}
            </span>
            <span
              v-if="a.category?.[0]"
              class="rounded-full border px-2 py-0.5 text-xs font-medium transition-colors"
              :class="
                isCategoryMatch
                  ? 'border-amber-400/50 bg-gradient-to-r from-amber-100 to-orange-100 text-amber-800 dark:from-amber-950/60 dark:to-orange-950/60 dark:text-amber-200 dark:border-amber-500/40'
                  : 'border-border text-muted'
              "
            >
              {{ a.category[0] }}
            </span>
          </div>
          <div class="text-xs text-muted">
            {{ a.pubDate ? new Date(a.pubDate).toLocaleDateString() : "" }}
          </div>
        </div>

        <h2
          class="mt-3 flex-1 text-lg font-semibold leading-snug text-on-surface group-hover:text-primary line-clamp-3 rounded-md -mx-1.5 px-1.5 py-0.5 transition-colors group-hover:bg-primary/5 dark:group-hover:bg-primary/10"
        >
          {{ a.title }}
        </h2>
      </div>
    </NuxtLink>
  </article>
</template>
