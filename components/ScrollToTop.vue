<script setup lang="ts">
import { ChevronUpIcon } from '@heroicons/vue/24/outline'

const visible = ref(false)
const scrollThreshold = 300

function updateVisibility() {
  visible.value = window.scrollY > scrollThreshold
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => {
  updateVisibility()
  window.addEventListener('scroll', updateVisibility, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateVisibility)
})
</script>

<template>
  <Transition
    enter-active-class="transition duration-300 ease-out"
    enter-from-class="opacity-0 translate-y-2"
    enter-to-class="opacity-100 translate-y-0"
    leave-active-class="transition duration-200 ease-in"
    leave-from-class="opacity-100 translate-y-0"
    leave-to-class="opacity-0 translate-y-2"
  >
    <button
      v-show="visible"
      type="button"
      class="fixed bottom-6 right-6 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface/95 text-on-surface shadow-lg backdrop-blur-sm hover:bg-muted/20 hover:border-primary/40 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-surface"
      aria-label="Scroll to top"
      @click="scrollToTop"
    >
      <ChevronUpIcon class="h-5 w-5" aria-hidden="true" />
    </button>
  </Transition>
</template>
