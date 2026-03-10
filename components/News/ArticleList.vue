<script setup lang="ts">
import type { NewsArticle } from '~/types'

defineProps<{
  articles: NewsArticle[]
  loading?: boolean
}>()
</script>

<template>
  <ul class="divide-y divide-border" aria-label="News articles">
    <template v-if="loading">
      <li v-for="i in 10" :key="i" class="py-4 first:pt-0">
        <NewsArticleListSkeleton />
      </li>
    </template>
    <template v-else>
      <li
        v-for="article in articles"
        :key="article.article_id"
        class="py-4 first:pt-0"
      >
        <NuxtLink
          :to="`/news/${article.article_id}`"
          class="block text-on-surface hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-surface rounded"
        >
          <h2 class="text-lg font-semibold leading-snug">
            {{ article.title }}
          </h2>
        </NuxtLink>
      </li>
    </template>
  </ul>
</template>
