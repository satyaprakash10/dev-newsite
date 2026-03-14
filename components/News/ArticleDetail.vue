<script setup lang="ts">
import type { NewsArticle } from '~/types'
import { TransitionRoot } from '@headlessui/vue'
import { XMarkIcon, PlayIcon, LinkIcon } from '@heroicons/vue/24/outline'

const props = defineProps<{
  article: NewsArticle
}>()

const placeholderImage = '/img/news-placeholder.svg'
const videoModalOpen = ref(false)

function formatLong(pubDate?: string) {
  if (!pubDate) return ''
  const d = new Date(pubDate)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
}

function parseImageUrls(value: string | null) {
  if (!value) return []
  return value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .filter((s) => /^https?:\/\//.test(s))
}

/** Turn YouTube / youtu.be URLs into embed URLs; others return as-is for iframe */
function videoEmbedUrl(url: string | null | undefined): string | null {
  if (!url || typeof url !== 'string') return null
  const u = url.trim()
  const ytMatch = u.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]+)/)
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1`
  if (/^https?:\/\//.test(u)) return u
  return null
}

/** Split text into segments: plain text and URLs (for safe linkify) */
function linkifySegments(text: string): Array<{ type: 'text' | 'link'; value: string }> {
  if (!text) return []
  const urlRegex = /https?:\/\/[^\s<>"{}|\\^`[\]]+/gi
  const segments: Array<{ type: 'text' | 'link'; value: string }> = []
  let lastIndex = 0
  let m: RegExpExecArray | null
  const re = new RegExp(urlRegex.source, 'gi')
  while ((m = re.exec(text)) !== null) {
    if (m.index > lastIndex) {
      segments.push({ type: 'text', value: text.slice(lastIndex, m.index) })
    }
    segments.push({ type: 'link', value: m[0] })
    lastIndex = re.lastIndex
  }
  if (lastIndex < text.length) {
    segments.push({ type: 'text', value: text.slice(lastIndex) })
  }
  return segments.length ? segments : [{ type: 'text', value: text }]
}

const images = computed(() => parseImageUrls(props.article.image_url))
const descriptionSegments = computed(() =>
  props.article.description ? linkifySegments(props.article.description) : [],
)
const embedUrl = computed(() => videoEmbedUrl(props.article.video_url))
const hasVideo = computed(() => !!embedUrl.value)
const keywords = computed(() => {
  const k = props.article.keywords
  if (Array.isArray(k) && k.length) return k.filter((x) => typeof x === 'string' && x.trim())
  if (typeof k === 'string' && k.trim()) return k.split(',').map((s) => s.trim()).filter(Boolean)
  return []
})

const countries = computed(() => {
  const c = props.article.country
  if (!Array.isArray(c)) return []
  return c.filter((x) => typeof x === 'string' && x.trim())
})

const categories = computed(() => {
  const c = props.article.category
  if (!Array.isArray(c)) return []
  return c.filter((x) => typeof x === 'string' && x.trim())
})

const hasActionRow = computed(
  () => !!(props.article.link || props.article.source_url || embedUrl.value),
)

const hasMetaDetails = computed(
  () => keywords.value.length > 0 || countries.value.length > 0 || !!props.article.creator,
)

const contentSegments = computed(() =>
  props.article.content ? linkifySegments(props.article.content) : [],
)
const hasContent = computed(() => contentSegments.value.length > 0)

function closeVideoModal() {
  videoModalOpen.value = false
}

function openVideoModal() {
  videoModalOpen.value = true
}

function onEscape(e: KeyboardEvent) {
  if (e.key === 'Escape') closeVideoModal()
}

watch(videoModalOpen, (open) => {
  if (open) {
    document.body.style.overflow = 'hidden'
  } else {
    document.body.style.overflow = ''
  }
})

onMounted(() => {
  document.addEventListener('keydown', onEscape)
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onEscape)
  document.body.style.overflow = ''
})
</script>

<template>
  <article class="space-y-4">
    <header class="space-y-2">
      <div class="flex flex-wrap items-center gap-2 text-xs">
        <span
          v-if="article.source_id"
          class="rounded-full border border-primary/40 bg-primary/10 px-2.5 py-1 font-medium text-primary"
        >
          {{ article.source_id }}
        </span>
        <span
          v-for="cat in categories"
          :key="cat"
          class="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 font-medium text-emerald-700 dark:text-emerald-400"
        >
          {{ cat }}
        </span>
        <span
          v-if="article.pubDate"
          class="inline-flex items-center gap-1.5 text-muted"
        >
          <span class="h-1 w-1 rounded-full bg-muted" aria-hidden="true" />
          {{ formatLong(article.pubDate) }}
        </span>
      </div>

      <h1 class="text-2xl font-bold leading-tight text-on-surface sm:text-3xl">
        {{ article.title }}
      </h1>
    </header>

    <!-- Media: full width -->
    <div v-if="images.length" class="space-y-1">
      <NewsImageGallery :images="images" :alt="article.title" />
      <p v-if="images.length > 1" class="text-xs text-muted">
        Multiple images detected from the article feed.
      </p>
    </div>
    <div
      v-else-if="article.image_url && !parseImageUrls(article.image_url).length"
      class="overflow-hidden rounded-xl border border-border bg-muted/20"
    >
      <img
        :src="article.image_url"
        :alt="article.title || 'Article image'"
        class="h-56 w-full object-cover sm:h-72"
        loading="lazy"
      >
    </div>
    <div
      v-else
      class="overflow-hidden rounded-xl border border-border bg-black/80"
    >
      <img
        :src="placeholderImage"
        :alt="article.title || 'NuxtNews default image'"
        class="h-56 w-full object-cover sm:h-72"
        loading="lazy"
      >
    </div>

    <!-- Action row + Meta grid: one compact card (only when there is something to show) -->
    <div
      v-if="hasActionRow || hasMetaDetails"
      class="rounded-xl border border-border bg-muted/5 overflow-hidden"
    >
      <div
        v-if="hasActionRow"
        class="flex flex-wrap items-center gap-2 border-b border-border px-3 py-2.5"
      >
        <a
          v-if="article.link"
          :href="article.link"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-on-surface transition-colors hover:bg-muted/20 hover:border-primary/40"
        >
          <LinkIcon class="h-3.5 w-3.5" />
          Read original
        </a>
        <a
          v-if="article.source_url"
          :href="article.source_url"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-on-surface transition-colors hover:bg-muted/20 hover:border-primary/40"
        >
          View source
        </a>
        <button
          v-if="hasVideo"
          type="button"
          class="inline-flex items-center gap-1.5 rounded-lg border border-primary/50 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/20"
          @click="openVideoModal"
        >
          <PlayIcon class="h-3.5 w-3.5" />
          Watch video
        </button>
      </div>
      <!-- Meta grid: keywords, country, creator in one compact grid -->
      <div
        v-if="hasMetaDetails"
        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-2 px-3 py-2.5"
      >
        <div v-if="keywords.length" class="min-w-0">
          <span class="text-[10px] font-semibold uppercase tracking-wider text-muted">Keywords</span>
          <div class="mt-1 flex flex-wrap gap-1">
            <span
              v-for="kw in keywords"
              :key="kw"
              class="rounded-full border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[11px] font-medium text-sky-700 dark:text-sky-300"
            >
              {{ kw }}
            </span>
          </div>
        </div>
        <div v-if="countries.length" class="min-w-0">
          <span class="text-[10px] font-semibold uppercase tracking-wider text-muted">Country / Region</span>
          <div class="mt-1 flex flex-wrap gap-1">
            <span
              v-for="country in countries"
              :key="country"
              class="rounded-full border border-violet-500/30 bg-violet-500/10 px-2 py-0.5 text-[11px] font-medium text-violet-700 dark:text-violet-300"
            >
              {{ country }}
            </span>
          </div>
        </div>
        <div v-if="article.creator" class="min-w-0">
          <span class="text-[10px] font-semibold uppercase tracking-wider text-muted">Contributor</span>
          <p class="mt-1 text-xs text-on-surface truncate" :title="article.creator">
            {{ article.creator }}
          </p>
        </div>
      </div>
    </div>

    <!-- Description: full width -->
    <div v-if="article.description" class="w-full text-on-surface leading-relaxed">
      <p class="whitespace-pre-wrap">
        <template v-for="(seg, i) in descriptionSegments" :key="i">
          <span v-if="seg.type === 'text'">{{ seg.value }}</span>
          <a
            v-else
            :href="seg.value"
            target="_blank"
            rel="noopener noreferrer"
            class="text-primary underline decoration-primary/50 underline-offset-2 hover:decoration-primary"
          >
            {{ seg.value }}
          </a>
        </template>
      </p>
    </div>

    <!-- Full story: full width when present -->
    <div v-if="hasContent" class="w-full rounded-xl border border-border bg-muted/5 p-3 sm:p-4">
      <h3 class="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
        Full story
      </h3>
      <p class="whitespace-pre-wrap text-on-surface leading-relaxed text-sm">
        <template v-for="(seg, i) in contentSegments" :key="i">
          <span v-if="seg.type === 'text'">{{ seg.value }}</span>
          <a
            v-else
            :href="seg.value"
            target="_blank"
            rel="noopener noreferrer"
            class="text-primary underline decoration-primary/50 underline-offset-2 hover:decoration-primary"
          >
            {{ seg.value }}
          </a>
        </template>
      </p>
    </div>

    <!-- Video modal: iframe with autoplay, close on overlay or Escape -->
    <Teleport to="body">
      <TransitionRoot :show="videoModalOpen" as="template">
        <div class="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div
            class="absolute inset-0 bg-black/60 backdrop-blur-sm"
            aria-hidden="true"
            @click="closeVideoModal"
          />
          <div
            class="relative z-10 w-full max-w-4xl overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="video-modal-title"
          >
            <div class="flex items-center justify-between border-b border-border px-4 py-3">
              <h2 id="video-modal-title" class="text-sm font-semibold text-on-surface">
                Video
              </h2>
              <button
                type="button"
                class="rounded-lg p-2 text-muted transition-colors hover:bg-muted/20 hover:text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                aria-label="Close video"
                @click="closeVideoModal"
              >
                <XMarkIcon class="h-5 w-5" />
              </button>
            </div>
            <div class="aspect-video w-full bg-black">
              <iframe
                v-if="embedUrl"
                :src="videoModalOpen ? embedUrl : ''"
                title="Article video"
                class="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowfullscreen
              />
            </div>
          </div>
        </div>
      </TransitionRoot>
    </Teleport>
  </article>
</template>
