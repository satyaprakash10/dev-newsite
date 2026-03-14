<script setup lang="ts">
useTheme();
</script>

<template>
  <div class="min-h-screen flex flex-col overflow-x-hidden w-full max-w-[100vw]">
    <LayoutHeader />
    <main class="flex-1 overflow-x-hidden w-full min-w-0 max-w-full">
      <Transition name="page-fade" mode="out-in">
        <slot />
      </Transition>
    </main>
    <LayoutFooter />
    <ScrollToTop />
  </div>
</template>
