<script setup lang="ts">
import { MoonIcon, SunIcon, Bars3Icon, XMarkIcon, HomeIcon, NewspaperIcon } from '@heroicons/vue/24/outline'

const { isDark, toggle } = useTheme()
const route = useRoute()
const isScrolled = ref(false)
const mobileOpen = ref(false)
const navRef = ref<HTMLElement | null>(null)

const handleScroll = () => {
  isScrolled.value = window.scrollY > 10
}

const handleDocumentClick = (event: MouseEvent) => {
  if (!mobileOpen.value) return
  const target = event.target as Node | null
  if (!target) return
  if (navRef.value && !navRef.value.contains(target)) {
    mobileOpen.value = false
  }
}

onMounted(() => {
  handleScroll()
  window.addEventListener('scroll', handleScroll, { passive: true })
  document.addEventListener('click', handleDocumentClick)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll)
  document.removeEventListener('click', handleDocumentClick)
})
</script>

<template>
  <header
    class="sticky top-0 z-[100] w-full border-b text-on-surface backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-300 ease-out"
    :class="[
      isScrolled
        ? 'border-border bg-surface/98 dark:bg-slate-950/98 shadow-md'
        : 'border-border/40 bg-surface/90 dark:bg-slate-950/90 shadow-none',
    ]"
  >
    <div
      ref="navRef"
      class="container-wide flex h-14 sm:h-16 items-center justify-between gap-4"
    >
      <NuxtLink to="/" class="no-underline hover:opacity-90 flex items-center">
        <AppLogo />
      </NuxtLink>

      <!-- Desktop navigation -->
      <nav
        class="hidden md:flex items-center gap-3 sm:gap-4 text-xs sm:text-sm font-semibold tracking-wide uppercase"
        aria-label="Main"
      >
        <NuxtLink
          to="/"
          class="px-3 py-2 transition-colors"
          :class="
            route.path === '/'
              ? 'text-primary'
              : 'text-muted hover:text-on-surface'
          "
        >
          Home
        </NuxtLink>
        <NuxtLink
          to="/news"
          class="px-3 py-2 transition-colors"
          :class="
            route.path.startsWith('/news')
              ? 'text-primary'
              : 'text-muted hover:text-on-surface'
          "
        >
          News
        </NuxtLink>
        <button
          type="button"
          class="ml-2 rounded-full p-2 border border-border/60 bg-surface/80 text-on-surface hover:bg-surface hover:border-border focus:outline-none focus:ring-2 focus:ring-primary transition-all hover:-translate-y-[1px]"
          aria-label="Toggle theme"
          @click="toggle"
        >
          <span class="sr-only">{{ isDark ? 'Switch to light' : 'Switch to dark' }}</span>
          <SunIcon v-if="isDark" class="h-5 w-5" aria-hidden="true" />
          <MoonIcon v-else class="h-5 w-5" aria-hidden="true" />
        </button>
      </nav>

      <!-- Mobile actions -->
      <div class="flex items-center gap-2 md:hidden">
        <button
          type="button"
          class="rounded-full p-2 border border-border/60 bg-surface/80 text-on-surface hover:bg-surface hover:border-border focus:outline-none focus:ring-2 focus:ring-primary transition-all hover:-translate-y-[1px]"
          aria-label="Toggle theme"
          @click.stop="toggle"
        >
          <span class="sr-only">{{ isDark ? 'Switch to light' : 'Switch to dark' }}</span>
          <SunIcon v-if="isDark" class="h-5 w-5" aria-hidden="true" />
          <MoonIcon v-else class="h-5 w-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          class="rounded-md p-2 border border-border/60 bg-surface/80 text-on-surface hover:bg-surface hover:border-border focus:outline-none focus:ring-2 focus:ring-primary transition-all"
          aria-label="Toggle navigation"
          @click.stop="mobileOpen = !mobileOpen"
        >
          <Bars3Icon v-if="!mobileOpen" class="h-5 w-5" aria-hidden="true" />
          <XMarkIcon v-else class="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>

    <!-- Mobile nav panel -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-2 scale-95"
      enter-to-class="opacity-100 translate-y-0 scale-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0 scale-100"
      leave-to-class="opacity-0 -translate-y-1 scale-95"
    >
      <div
        v-if="mobileOpen"
        class="md:hidden border-t border-border bg-surface/95 text-on-surface"
      >
        <nav
          class="container-wide py-4 flex flex-col gap-2 text-sm font-semibold tracking-wide uppercase"
        >
          <NuxtLink
            to="/"
            class="flex items-center gap-3 px-3 py-3 rounded-xl transition-colors"
            :class="route.path === '/' ? 'bg-muted/20 text-primary' : 'text-on-surface/80 hover:text-on-surface hover:bg-muted/10'"
            @click="mobileOpen = false"
          >
            <HomeIcon class="h-5 w-5" aria-hidden="true" />
            <span>Home</span>
          </NuxtLink>
          <NuxtLink
            to="/news"
            class="flex items-center gap-3 px-3 py-3 rounded-xl transition-colors"
            :class="route.path.startsWith('/news') ? 'bg-muted/20 text-primary' : 'text-on-surface/80 hover:text-on-surface hover:bg-muted/10'"
            @click="mobileOpen = false"
          >
            <NewspaperIcon class="h-5 w-5" aria-hidden="true" />
            <span>News</span>
          </NuxtLink>
        </nav>
      </div>
    </Transition>
  </header>
</template>

