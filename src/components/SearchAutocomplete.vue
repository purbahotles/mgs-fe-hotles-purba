<script setup>
import { computed, onBeforeUnmount, useId, watch } from 'vue'
import { useSearchStore } from '../stores/search'

const props = defineProps({
  onSelect: { type: Function, default: null },
  placeholder: { type: String, default: 'Cari produk, kategori, atau inspirasi...' },
})
const emit = defineEmits(['select'])
const search = useSearchStore()
const instanceId = useId()
const resultsId = `search-results-${instanceId}`
const activeOptionId = computed(() =>
  search.selectedIndex >= 0 ? `search-option-${instanceId}-${search.selectedIndex}` : undefined,
)

function handleInput(event) {
  search.setQuery(event.target.value)
}

function handleKeydown(event) {
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    search.moveSelection(1)
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    search.moveSelection(-1)
  } else if (event.key === 'Enter' && search.selectedIndex >= 0) {
    event.preventDefault()
    selectResult(search.results[search.selectedIndex])
  } else if (event.key === 'Escape') {
    search.close()
  }
}

function selectResult(result) {
  if (!result) return
  props.onSelect?.(result)
  emit('select', result)
  search.close()
}

function handleOutsideClick(event) {
  if (!event.target.closest('[data-search-root]')) search.close()
}

watch(
  () => search.isOpen,
  (open) => {
    if (open) document.addEventListener('pointerdown', handleOutsideClick)
    else document.removeEventListener('pointerdown', handleOutsideClick)
  },
)

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', handleOutsideClick)
})
</script>

<template>
  <div data-search-root class="relative">
    <label :for="`product-search-${instanceId}`" class="sr-only">Cari produk</label>
    <div
      class="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-[0_8px_24px_rgba(27,31,59,0.06)] transition focus-within:border-violet-500 focus-within:ring-4 focus-within:ring-violet-100"
    >
      <svg class="h-5 w-5 shrink-0 text-slate-400" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" stroke-width="1.8" />
        <path d="m16 16 4.2 4.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
      </svg>
      <input
        :id="`product-search-${instanceId}`"
        ref="input"
        :value="search.query"
        :placeholder="placeholder"
        type="search"
        role="combobox"
        aria-autocomplete="list"
        :aria-controls="resultsId"
        :aria-expanded="search.isOpen"
        :aria-activedescendant="activeOptionId"
        autocomplete="off"
        class="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-slate-400"
        @input="handleInput"
        @keydown="handleKeydown"
        @focus="search.query && (search.isOpen = true)"
      />
      <kbd class="hidden rounded-md border border-slate-200 bg-slate-50 px-1.5 py-1 text-[10px] font-semibold text-slate-400 sm:inline">⌘ K</kbd>
    </div>

    <div
      v-show="search.isOpen"
      class="absolute z-20 mt-2 w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_48px_rgba(24,30,58,0.16)]"
    >
      <div class="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <span class="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">Search results</span>
        <span class="text-[11px] text-slate-400">ESC to close</span>
      </div>

      <div v-if="search.loading" role="status" class="flex items-center gap-3 px-4 py-5 text-sm text-slate-500">
          <span class="h-4 w-4 animate-spin rounded-full border-2 border-violet-100 border-t-violet-600" aria-hidden="true"></span>
          Mencari hasil terbaik...
      </div>
      <p v-else-if="search.error" role="alert" class="px-4 py-5 text-sm text-rose-600">
        {{ search.error }} <span class="text-rose-400">Coba kata “error” untuk demo.</span>
      </p>
      <p v-else-if="search.results.length === 0" class="px-4 py-5 text-sm text-slate-500">
        Tidak ada hasil untuk “{{ search.query }}”.
      </p>

      <div
        :id="resultsId"
        v-show="!search.loading && !search.error && search.results.length > 0"
        role="listbox"
        aria-label="Hasil pencarian"
        class="max-h-80 overflow-y-auto p-2"
      >
        <div
          v-for="(result, index) in search.results"
          :id="`search-option-${instanceId}-${index}`"
          :key="result.id"
          role="option"
          :aria-selected="search.selectedIndex === index"
          class="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 transition"
          :class="search.selectedIndex === index ? 'bg-violet-50' : 'hover:bg-slate-50'"
          @mouseenter="search.selectedIndex = index"
          @mousedown.prevent="selectResult(result)"
        >
          <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
            <svg class="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M3 5.5h14M5.5 3v14m9-14v14M3 14.5h14" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" />
            </svg>
          </span>
          <span class="min-w-0 flex-1">
            <span class="block truncate text-sm font-semibold text-ink">{{ result.title }}</span>
            <span class="mt-0.5 block text-xs text-slate-400">{{ result.category }}</span>
          </span>
          <svg
            v-if="search.selectedIndex === index"
            class="h-4 w-4 text-violet-600"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
          >
            <path d="m5 10 3.2 3.2L15.5 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </div>
      </div>

      <div class="flex items-center gap-4 border-t border-slate-100 px-4 py-2.5 text-[10px] text-slate-400">
        <span><kbd class="mr-1 rounded border border-slate-200 px-1 py-0.5">↑</kbd><kbd class="mr-1 rounded border border-slate-200 px-1 py-0.5">↓</kbd> navigasi</span>
        <span><kbd class="mr-1 rounded border border-slate-200 px-1 py-0.5">↵</kbd> pilih</span>
      </div>
    </div>
    <p class="sr-only" aria-live="polite">
      <template v-if="search.loading">Mencari.</template>
      <template v-else-if="search.error">{{ search.error }}</template>
      <template v-else-if="search.isOpen">{{ search.results.length }} hasil tersedia.</template>
    </p>
  </div>
</template>
