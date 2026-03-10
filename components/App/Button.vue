<script setup lang="ts">
interface Props {
  variant?: "primary" | "outline" | "ghost";
  to?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  class?: string;
}

const props = withDefaults(defineProps<Props>(), {
  variant: "primary",
  type: "button",
  disabled: false,
});

const base =
  "inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-surface disabled:pointer-events-none disabled:opacity-50";

const variantClasses = computed(() => {
  switch (props.variant) {
    case "outline":
      return "border border-border bg-transparent text-on-surface hover:bg-muted/20";
    case "ghost":
      return "bg-transparent text-on-surface hover:bg-muted/20";
    default:
      return "bg-primary text-on-primary hover:opacity-90";
  }
});

const classes = computed(() =>
  [base, variantClasses.value, props.class].filter(Boolean).join(" "),
);
</script>

<template>
  <NuxtLink v-if="to" :to="to" :class="classes">
    <slot />
  </NuxtLink>
  <button v-else :type="type" :disabled="disabled" :class="classes">
    <slot />
  </button>
</template>
