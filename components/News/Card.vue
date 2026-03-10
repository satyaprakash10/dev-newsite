<script setup lang="ts">
import type { NewsArticle } from "~/types";

const props = defineProps<{
  article: NewsArticle;
}>();

const a = computed(() => props.article);
const placeholderImage = "/img/news-placeholder.svg";
</script>

<template>
  <article
    class="group h-full flex flex-col rounded-xl border border-border bg-surface overflow-hidden hover:shadow-sm transition-all hover:-translate-y-[1px]"
  >
    <NuxtLink :to="`/news/${a.article_id}`" class="flex h-full flex-col">
      <div class="aspect-[16/9] bg-muted/20 overflow-hidden">
        <img
          :src="a.image_url || placeholderImage"
          :alt="a.title"
          class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          loading="lazy"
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
              class="rounded-full border border-border px-2 py-0.5"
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
