<script setup lang="ts">
useTheme();
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <LayoutHeader />
    <main class="flex-1">
      <Transition name="page-fade" mode="out-in">
        <slot />
      </Transition>
    </main>
    <LayoutFooter />
  </div>
</template>
