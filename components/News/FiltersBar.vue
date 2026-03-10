<script setup lang="ts">
import type { DatePreset } from "~/stores/news";
import {
  Listbox,
  ListboxButton,
  ListboxOptions,
  ListboxOption,
  TransitionRoot,
} from "@headlessui/vue";
import {
  ChevronDownIcon,
  CalendarDaysIcon,
  MagnifyingGlassIcon,
} from "@heroicons/vue/24/outline";

const props = defineProps<{
  q: string;
  category: string;
  preset: DatePreset;
  from: string | null;
  to: string | null;
}>();

const emit = defineEmits<{
  (e: "update:q", value: string): void;
  (e: "update:category", value: string): void;
  (e: "update:preset", value: DatePreset): void;
  (e: "update:from", value: string | null): void;
  (e: "update:to", value: string | null): void;
  (e: "apply"): void;
}>();

const presets: Array<{ id: DatePreset; label: string }> = [
  { id: "any", label: "Any time" },
  { id: "this_week", label: "This week" },
  { id: "last_3_months", label: "Last 3 Months" },
  { id: "custom", label: "Custom date" },
];

const categories: Array<{ id: string; label: string }> = [
  { id: "", label: "All categories" },
  { id: "top", label: "Top" },
  { id: "business", label: "Business" },
  { id: "technology", label: "Technology" },
  { id: "sports", label: "Sports" },
  { id: "entertainment", label: "Entertainment" },
  { id: "health", label: "Health" },
  { id: "science", label: "Science" },
  { id: "world", label: "World" },
];

const searchOpen = ref(false);
const searchContainer = ref<HTMLElement | null>(null);
const searchInputEl = ref<HTMLInputElement | null>(null);
const dateRange = ref<{ start: Date | null; end: Date | null }>({
  start: props.from ? new Date(`${props.from}T00:00:00`) : null,
  end: props.to ? new Date(`${props.to}T00:00:00`) : null,
});
const inlineCalendarOpen = ref(false);
watch(
  () => props.preset,
  (val) => {
    inlineCalendarOpen.value = val === "custom";
  },
);

watch(
  () => [props.from, props.to] as const,
  ([from, to]) => {
    dateRange.value = {
      start: from ? new Date(`${from}T00:00:00`) : null,
      end: to ? new Date(`${to}T00:00:00`) : null,
    };
  },
);

function openSearch() {
  if (!searchOpen.value) {
    searchOpen.value = true;
    nextTick(() => {
      searchInputEl.value?.focus();
    });
  }
}

function closeSearch() {
  searchOpen.value = false;
}

function handleSearchInput(event: Event) {
  const value = (event.target as HTMLInputElement).value;
  emit("update:q", value);
}

function applyRangeToFilters() {
  const start = dateRange.value.start;
  const end = dateRange.value.end;

  const toIso = (d: Date | null): string | null => {
    if (!d || Number.isNaN(d.getTime())) return null;
    const iso = d.toISOString();
    return iso.slice(0, 10);
  };

  emit("update:from", toIso(start));
  emit("update:to", toIso(end));
}

function handleDocumentClick(event: MouseEvent) {
  const target = event.target as Node | null;
  if (!target || !searchOpen.value) return;
  if (searchContainer.value && !searchContainer.value.contains(target)) {
    closeSearch();
  }
}

onMounted(() => {
  document.addEventListener("click", handleDocumentClick);
});

onBeforeUnmount(() => {
  document.removeEventListener("click", handleDocumentClick);
});
</script>

<template>
  <div class="flex flex-col gap-3 sm:gap-4">
    <!-- Single row: search on the left, filters on the right -->
    <div class="w-full" ref="searchContainer">
      <label class="sr-only" for="q">Search</label>
      <div
        class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
      >
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="inline-flex items-center justify-center transition-all border rounded-full h-9 w-9 border-border bg-surface text-muted hover:bg-muted/10 hover:text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
            @click="searchOpen ? closeSearch() : openSearch()"
          >
            <MagnifyingGlassIcon class="w-5 h-5" />
          </button>

          <TransitionRoot
            appear
            :show="searchOpen"
            enter="transform transition-all duration-150 ease-out"
            enter-from="opacity-0 -translate-x-4 scale-95"
            enter-to="opacity-100 translate-x-0 scale-100"
            leave="transform transition-all duration-125 ease-in"
            leave-from="opacity-100 translate-x-0 scale-100"
            leave-to="opacity-0 -translate-x-4 scale-95"
          >
            <div class="relative w-full max-w-sm">
              <MagnifyingGlassIcon
                class="absolute w-4 h-4 -translate-y-1/2 pointer-events-none left-3 top-1/2 text-muted"
              />
              <input
                id="q"
                ref="searchInputEl"
                :value="props.q"
                type="search"
                placeholder="Search news…"
                class="w-full rounded-lg border border-border bg-surface pl-8 pr-3 py-2 text-sm text-on-surface placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary transition-[box-shadow,transform,width] duration-150"
                @input="handleSearchInput"
                @keydown.enter.prevent="emit('apply')"
              />
            </div>
          </TransitionRoot>
        </div>

        <!-- Right side: category + preset + apply -->
        <div
          class="flex flex-col w-full gap-3 sm:flex-row sm:items-center sm:gap-4 sm:justify-end sm:w-auto"
        >
          <div class="w-full sm:w-56">
            <Listbox
              :model-value="props.category"
              @update:model-value="(v) => emit('update:category', v)"
            >
              <div class="relative">
                <ListboxButton
                  class="flex items-center w-full px-3 py-2 text-sm text-left transition border rounded-lg border-border bg-surface text-on-surface hover:bg-muted/10 focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <span class="block truncate">
                    {{
                      categories.find((c) => c.id === props.category)?.label ??
                      "All categories"
                    }}
                  </span>
                  <ChevronDownIcon
                    class="absolute w-5 h-5 -translate-y-1/2 right-3 top-1/2 text-muted"
                    aria-hidden="true"
                  />
                </ListboxButton>

                <TransitionRoot
                  enter="transition ease-out duration-150"
                  enter-from="opacity-0 translate-y-1"
                  enter-to="opacity-100 translate-y-0"
                  leave="transition ease-in duration-100"
                  leave-from="opacity-100 translate-y-0"
                  leave-to="opacity-0 translate-y-1"
                >
                  <ListboxOptions
                    class="absolute z-50 w-full mt-2 overflow-auto border shadow-lg max-h-64 rounded-xl border-border bg-surface focus:outline-none scroll-thin"
                  >
                    <ListboxOption
                      v-for="c in categories"
                      :key="c.id"
                      :value="c.id"
                      v-slot="{ active, selected }"
                    >
                      <li
                        class="px-3 py-2 text-sm cursor-pointer select-none"
                        :class="
                          active
                            ? 'bg-muted/10 text-on-surface'
                            : 'text-on-surface'
                        "
                      >
                        <span
                          :class="
                            selected
                              ? 'font-semibold text-primary'
                              : 'font-medium'
                          "
                        >
                          {{ c.label }}
                        </span>
                      </li>
                    </ListboxOption>
                  </ListboxOptions>
                </TransitionRoot>
              </div>
            </Listbox>
          </div>
          <div class="relative w-full sm:w-64">
            <Listbox
              :model-value="props.preset"
              @update:model-value="(v) => emit('update:preset', v)"
            >
              <div class="relative">
                <ListboxButton
                  class="flex items-center w-full px-3 py-2 text-sm text-left transition border rounded-lg border-border bg-surface text-on-surface hover:bg-muted/10 focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <span class="inline-flex items-center gap-2">
                    <CalendarDaysIcon class="w-5 h-5 text-muted" />
                    <span class="block truncate">
                      {{
                        presets.find((p) => p.id === props.preset)?.label ??
                        "Select Date"
                      }}
                    </span>
                  </span>
                  <ChevronDownIcon
                    class="absolute w-5 h-5 -translate-y-1/2 right-3 top-1/2 text-muted"
                    aria-hidden="true"
                  />
                </ListboxButton>

                <TransitionRoot
                  enter="transition ease-out duration-150"
                  enter-from="opacity-0 translate-y-1"
                  enter-to="opacity-100 translate-y-0"
                  leave="transition ease-in duration-100"
                  leave-from="opacity-100 translate-y-0"
                  leave-to="opacity-0 translate-y-1"
                >
                  <ListboxOptions
                    class="absolute z-50 w-full mt-2 overflow-auto border shadow-lg top-full max-h-72 rounded-xl border-border bg-surface focus:outline-none scroll-thin"
                  >
                    <ListboxOption
                      v-for="p in presets"
                      :key="p.id"
                      :value="p.id"
                      v-slot="{ active, selected }"
                    >
                      <li
                        class="px-3 py-2 text-sm cursor-pointer select-none"
                        :class="
                          active
                            ? 'bg-muted/10 text-on-surface'
                            : 'text-on-surface'
                        "
                      >
                        <span
                          :class="
                            selected
                              ? 'font-semibold text-primary'
                              : 'font-medium'
                          "
                        >
                          {{ p.label }}
                        </span>
                      </li>
                    </ListboxOption>
                  </ListboxOptions>
                </TransitionRoot>
              </div>
            </Listbox>
          </div>

          <AppButton
            variant="primary"
            class="w-full sm:w-auto transition-all hover:-translate-y-[1px] hover:shadow-sm active:translate-y-0 sm:ml-1"
            @click="emit('apply')"
          >
            Apply
          </AppButton>
        </div>
      </div>
    </div>

    <!-- Inline custom-date calendar: dropdown under the preset button, no overlay -->
    <div class="relative mt-1">
      <TransitionRoot
        appear
        :show="inlineCalendarOpen && props.preset === 'custom'"
        enter="transition ease-out duration-150"
        enter-from="opacity-0 translate-y-1"
        enter-to="opacity-100 translate-y-0"
        leave="transition ease-in duration-100"
        leave-from="opacity-100 translate-y-0"
        leave-to="opacity-0 translate-y-1"
      >
        <div class="absolute right-0 z-40 mt-1">
          <VDatePicker
            v-model="dateRange"
            is-range
            :columns="1"
            color="blue"
            class="w-full"
            @update:model-value="
              applyRangeToFilters();
              inlineCalendarOpen = false;
            "
          />
        </div>
      </TransitionRoot>
    </div>
  </div>
</template>
