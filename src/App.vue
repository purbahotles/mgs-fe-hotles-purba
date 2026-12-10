<script setup>
import { ref, watch } from 'vue'
import SearchAutocomplete from './components/SearchAutocomplete.vue'
import { useSearchStore } from './stores/search'

const search = useSearchStore()
const selectedResult = ref(null)

const storeSnippet = `const query = ref('')
const results = ref([])
const loading = ref(false)
const error = ref('')
const selectedIndex = ref(-1)
let timer
let controller
let requestId = 0

function setQuery(value) {
  clearTimeout(timer)
  controller?.abort()
  const id = ++requestId
  results.value = []
  selectedIndex.value = -1
  error.value = ''
  if (!value.trim()) {
    loading.value = false
    return
  }
  loading.value = true
  timer = setTimeout(() => fetchResults(value.trim(), id), 300)
}

async function fetchResults(value, id) {
  controller = new AbortController()
  loading.value = true
  try {
    const response = await fetch('/api/search?q=' + encodeURIComponent(value), {
      signal: controller.signal,
    })
    if (!response.ok) throw new Error('Search failed: ' + response.status)
    const data = await response.json()
    if (id !== requestId) return
    if (!Array.isArray(data.results)) throw new Error('Invalid search response')
    results.value = data.results.slice(0, 8)
  } catch (cause) {
    if (cause?.name === 'AbortError' || id !== requestId) return
    error.value = 'Pencarian gagal. Coba lagi.'
  } finally {
    if (id === requestId) loading.value = false
  }
}`

const ariaSnippet = `<input
  role="combobox"
  aria-autocomplete="list"
  :aria-expanded="isOpen"
  :aria-controls="resultsId"
  :aria-activedescendant="activeOptionId"
/>
<div :id="resultsId" role="listbox" aria-label="Hasil pencarian">
  <div
    v-for="(item, index) in results"
    :id="'search-option-' + index"
    role="option"
    :aria-selected="selectedIndex === index"
  >
    {{ item.title }}
  </div>
</div>`

const reuseSnippet = `<script setup>
const props = defineProps({
  onSelect: { type: Function, default: null },
  placeholder: { type: String, default: 'Cari...' },
})
const search = useSearchStore()
<\/script>`

const shortcuts = [
  { key: '↑ / ↓', action: 'Pindah opsi aktif (wrap ke ujung daftar).' },
  { key: 'Enter', action: 'Pilih opsi aktif dan panggil onSelect(result).' },
  { key: 'Escape', action: 'Tutup dropdown dan reset selectedIndex.' },
]

function handleSelect(result) {
  selectedResult.value = result
}

watch(() => search.query, () => {
  selectedResult.value = null
})

function tryQuery(value) {
  selectedResult.value = null
  search.setQuery(value)
}

function resetDemo() {
  selectedResult.value = null
  search.reset()
}
</script>

<template>
  <div class="min-h-screen bg-[#f6f7fb] text-ink">
    <header class="border-b border-slate-200/80 bg-white/90">
      <div class="mx-auto flex h-[68px] max-w-6xl items-center justify-between px-5 sm:px-8">
        <a href="#" class="flex items-center gap-2.5" aria-label="Frontend Lab">
          <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-ink text-white">
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M5 7.5 12 4l7 3.5v9L12 20l-7-3.5v-9Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" />
              <path d="m8.5 9.5 3.5-2 3.5 2M8.5 14.5l3.5 2 3.5-2M12 7.5v9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
            </svg>
          </span>
          <span class="text-sm font-extrabold tracking-tight">frontend<span class="text-violet-600">lab</span></span>
        </a>
        <nav aria-label="Navigasi tugas" class="hidden items-center gap-6 text-xs font-medium text-slate-500 sm:flex">
          <a href="#demo" class="hover:text-violet-700">Live demo</a>
          <a href="#question-1" class="hover:text-violet-700">State & race</a>
          <a href="#question-2" class="hover:text-violet-700">Keyboard & a11y</a>
          <a href="#question-3" class="hover:text-violet-700">Composable</a>
        </nav>
        <span class="rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-[10px] font-bold text-emerald-700">VUE 3 · PINIA</span>
      </div>
    </header>

    <main class="mx-auto max-w-6xl px-5 pb-20 pt-9 sm:px-8 sm:pt-12">
      <section class="relative overflow-hidden rounded-[28px] bg-[#191c35] px-6 py-8 text-white shadow-soft sm:px-10 sm:py-10">
        <div class="dot-grid pointer-events-none absolute -right-4 -top-8 h-64 w-72 opacity-50"></div>
        <div class="absolute -right-16 bottom-[-130px] h-72 w-72 rounded-full bg-violet-500/20 blur-3xl"></div>
        <div class="relative max-w-3xl">
          <div class="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-violet-200">
            <span class="h-1.5 w-1.5 rounded-full bg-violet-300"></span>
            Tugas 2 · Framework component
          </div>
          <h1 class="max-w-2xl text-3xl font-semibold leading-tight tracking-[-0.04em] sm:text-[42px]">
            Search autocomplete<span class="text-violet-300">.</span>
          </h1>
          <p class="mt-4 max-w-xl text-sm leading-6 text-slate-300 sm:text-[15px]">
            Komponen pencarian reusable dengan debounce, request race protection, keyboard navigation, dan dukungan screen reader.
          </p>
          <div class="mt-7 flex flex-wrap gap-2">
            <span class="rounded-lg border border-white/10 bg-white/[0.06] px-3 py-2 text-[11px] font-medium text-slate-200">300 ms debounce</span>
            <span class="rounded-lg border border-white/10 bg-white/[0.06] px-3 py-2 text-[11px] font-medium text-slate-200">AbortController</span>
            <span class="rounded-lg border border-white/10 bg-white/[0.06] px-3 py-2 text-[11px] font-medium text-slate-200">ARIA combobox</span>
          </div>
        </div>
        <div class="relative mt-8 grid max-w-sm grid-cols-3 gap-3 border-t border-white/10 pt-5 sm:absolute sm:bottom-9 sm:right-9 sm:mt-0 sm:w-[300px] sm:border-l sm:border-t-0 sm:pl-7 sm:pt-0">
          <div><p class="text-xl font-semibold">08</p><p class="mt-1 text-[10px] text-slate-400">maks hasil</p></div>
          <div><p class="text-xl font-semibold">03</p><p class="mt-1 text-[10px] text-slate-400">keyboard keys</p></div>
          <div><p class="text-xl font-semibold">01</p><p class="mt-1 text-[10px] text-slate-400">Pinia store</p></div>
        </div>
      </section>

      <section id="demo" class="mt-10 scroll-mt-8">
        <div class="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div class="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-violet-600">
              <span class="h-5 w-5 rounded-md bg-violet-100 text-center leading-5">01</span> Interactive demo
            </div>
            <h2 class="mt-2 text-xl font-bold tracking-tight sm:text-2xl">Try the search</h2>
            <p class="mt-1 text-sm text-slate-500">Ketik kata kunci, lalu navigasi hasil dengan keyboard. Coba “error” untuk melihat error state.</p>
          </div>
          <span class="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-medium text-slate-500">GET /api/search?q=...</span>
        </div>

        <div class="grid gap-5 lg:grid-cols-[1.35fr_0.8fr]">
          <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft sm:p-7">
            <div class="mb-5 flex items-center justify-between">
              <span class="text-xs font-semibold text-slate-500">Find a product</span>
              <button type="button" class="text-[11px] font-semibold text-slate-400 hover:text-violet-700" @click="resetDemo">Reset demo</button>
            </div>
            <SearchAutocomplete
              :on-select="handleSelect"
              placeholder="Cari produk, kategori, atau inspirasi..."
            />
            <div class="mt-5 flex flex-wrap items-center gap-2">
              <span class="text-[11px] text-slate-400">Try:</span>
              <button
                v-for="suggestion in ['keyboard', 'lampu', 'error']"
                :key="suggestion"
                type="button"
                class="rounded-md bg-slate-100 px-2.5 py-1.5 text-[10px] font-medium text-slate-500 transition hover:bg-violet-50 hover:text-violet-700"
                @click="tryQuery(suggestion)"
              >{{ suggestion }}</button>
            </div>
            <div v-if="selectedResult" class="mt-5 flex items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50/70 px-4 py-3">
              <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-emerald-600" aria-hidden="true">✓</span>
              <div>
                <p class="text-xs font-semibold text-emerald-900">Selected via onSelect(result)</p>
                <p class="mt-0.5 text-[11px] text-emerald-700">{{ selectedResult.title }} · {{ selectedResult.category }}</p>
              </div>
            </div>
          </div>

          <aside class="rounded-2xl border border-[#e5e1fb] bg-[#f2f0ff] p-5 sm:p-6">
            <span class="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-violet-700">
              <span class="h-1.5 w-1.5 rounded-full" :class="search.loading ? 'animate-pulse bg-amber-500' : 'bg-emerald-500'"></span>
              PINIA STATE
            </span>
            <h3 class="mt-4 text-base font-bold">One source of truth.</h3>
            <p class="mt-2 text-xs leading-5 text-slate-500">State search dibuat eksplisit dan bisa diamati saat mengetik, loading, gagal, maupun memilih hasil.</p>
            <div class="mt-5 grid grid-cols-2 gap-2">
              <div v-for="state in [
                { label: 'loading', value: search.loading },
                { label: 'results', value: search.results.length },
                { label: 'error', value: search.error ? 'yes' : '—' },
                { label: 'selectedIndex', value: search.selectedIndex },
              ]" :key="state.label" class="rounded-xl border border-white/80 bg-white/75 px-3 py-2.5">
                <p class="font-mono text-[9px] text-slate-400">{{ state.label }}</p>
                <p class="mt-1 text-xs font-bold text-slate-700">{{ state.value }}</p>
              </div>
            </div>
            <div class="mt-3 rounded-xl border border-white/80 bg-white/75 px-3 py-2.5">
              <p class="font-mono text-[9px] text-slate-400">request strategy</p>
              <p class="mt-1 text-[11px] font-semibold text-slate-700">300 ms debounce · abort previous request</p>
            </div>
          </aside>
        </div>
      </section>

      <section id="question-1" class="mt-14 scroll-mt-8">
        <div class="mb-5">
          <div class="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-sky-700">
            <span class="h-5 w-5 rounded-md bg-sky-100 text-center leading-5">Q1</span> State & race condition
          </div>
          <h2 class="mt-2 text-xl font-bold tracking-tight sm:text-2xl">Debounce the input. Reject stale responses.</h2>
          <p class="mt-1 text-sm text-slate-500">Pinia setup store mengelola state, timer, dan siklus request.</p>
        </div>
        <div class="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
          <div class="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 class="text-sm font-bold">State yang dikelola</h3>
            <div class="mt-4 space-y-3">
              <div v-for="item in [
                { name: 'loading', note: 'debounce atau request sedang aktif' },
                { name: 'results', note: 'maksimal 8 item dari API' },
                { name: 'error', note: 'pesan error yang bisa diumumkan' },
                { name: 'selectedIndex', note: 'opsi aktif untuk keyboard' },
              ]" :key="item.name" class="flex items-start gap-3 border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                <code class="min-w-[100px] rounded-md bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-700">{{ item.name }}</code>
                <p class="pt-1 text-[11px] text-slate-500">{{ item.note }}</p>
              </div>
            </div>
            <div class="mt-5 rounded-xl bg-sky-50 px-3.5 py-3">
              <p class="text-[10px] font-bold text-sky-800">Race-condition guard</p>
              <p class="mt-1.5 text-[11px] leading-5 text-sky-800/80">AbortController membatalkan fetch lama; requestId tetap memeriksa respons agar hasil lama tidak menimpa query terbaru.</p>
            </div>
          </div>
          <div class="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div class="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <span class="text-xs font-bold">useSearchStore.js</span>
              <span class="rounded-md bg-slate-100 px-2 py-1 font-mono text-[9px] text-slate-500">Pinia · composable setup store</span>
            </div>
            <pre class="scrollbar-thin overflow-x-auto bg-[#191c35] p-4 text-[10px] leading-[1.8] text-slate-200 sm:p-5"><code>{{ storeSnippet }}</code></pre>
          </div>
        </div>
      </section>

      <section id="question-2" class="mt-14 scroll-mt-8">
        <div class="mb-5">
          <div class="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-violet-600">
            <span class="h-5 w-5 rounded-md bg-violet-100 text-center leading-5">Q2</span> Keyboard & accessibility
          </div>
          <h2 class="mt-2 text-xl font-bold tracking-tight sm:text-2xl">Keep keyboard users in control.</h2>
          <p class="mt-1 text-sm text-slate-500">Fokus tetap pada input; opsi aktif diumumkan melalui aria-activedescendant.</p>
        </div>
        <div class="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
          <div class="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div class="border-b border-slate-100 px-5 py-4">
              <h3 class="text-sm font-bold">Keyboard map</h3>
            </div>
            <div class="divide-y divide-slate-100 px-5">
              <div v-for="shortcut in shortcuts" :key="shortcut.key" class="flex items-center gap-4 py-3.5">
                <kbd class="min-w-[68px] rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-center text-[10px] font-bold text-slate-600">{{ shortcut.key }}</kbd>
                <p class="text-[11px] leading-5 text-slate-500">{{ shortcut.action }}</p>
              </div>
            </div>
          </div>
          <div class="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div class="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <span class="text-xs font-bold">Accessible combobox</span>
              <span class="rounded-md bg-violet-50 px-2 py-1 font-mono text-[9px] text-violet-700">ARIA</span>
            </div>
            <pre class="scrollbar-thin overflow-x-auto bg-[#191c35] p-4 text-[10px] leading-[1.8] text-slate-200 sm:p-5"><code>{{ ariaSnippet }}</code></pre>
            <div class="grid gap-2 p-4 sm:grid-cols-3">
              <div class="rounded-lg bg-slate-50 p-2.5">
                <p class="font-mono text-[9px] font-bold text-violet-700">combobox</p>
                <p class="mt-1 text-[10px] leading-4 text-slate-500">Input menyatakan expanded dan active option.</p>
              </div>
              <div class="rounded-lg bg-slate-50 p-2.5">
                <p class="font-mono text-[9px] font-bold text-violet-700">listbox</p>
                <p class="mt-1 text-[10px] leading-4 text-slate-500">Mengelompokkan semua hasil yang bisa dipilih.</p>
              </div>
              <div class="rounded-lg bg-slate-50 p-2.5">
                <p class="font-mono text-[9px] font-bold text-violet-700">option</p>
                <p class="mt-1 text-[10px] leading-4 text-slate-500">aria-selected mengikuti selectedIndex.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="question-3" class="mt-14 scroll-mt-8">
        <div class="mb-5">
          <div class="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-700">
            <span class="h-5 w-5 rounded-md bg-emerald-100 text-center leading-5">Q3</span> Reusable component
          </div>
          <h2 class="mt-2 text-xl font-bold tracking-tight sm:text-2xl">Small API, reusable behavior.</h2>
          <p class="mt-1 text-sm text-slate-500">Komponen menerima placeholder dan onSelect, sedangkan Pinia setup store bisa dipakai lintas consumer.</p>
        </div>
        <div class="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <div class="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div class="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <span class="text-xs font-bold">SearchAutocomplete.vue</span>
              <span class="rounded-md bg-emerald-50 px-2 py-1 font-mono text-[9px] text-emerald-700">props</span>
            </div>
            <pre class="scrollbar-thin overflow-x-auto bg-[#191c35] p-4 text-[10px] leading-[1.8] text-slate-200 sm:p-5"><code>{{ reuseSnippet }}</code></pre>
          </div>
          <aside class="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-5">
            <span class="rounded-full bg-white px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-emerald-800">Trade-off</span>
            <h3 class="mt-4 text-sm font-bold text-emerald-950">Shared store vs. isolated instance</h3>
            <p class="mt-2 text-xs leading-5 text-emerald-900/75">Satu Pinia store membuat state mudah dipantau dan dibagi antar consumer—pas untuk satu search global. Konsekuensinya, dua search box berbagi query dan hasil. Untuk widget independen, buat composable dengan state per instance (atau factory store).</p>
            <div class="mt-4 rounded-xl border border-white bg-white/80 px-3.5 py-3">
              <p class="text-[10px] font-bold text-emerald-900">Why this choice?</p>
              <p class="mt-1 text-[11px] leading-5 text-emerald-900/70">Tidak menggandakan state lokal dan global; Pinia setup store tetap reusable sebagai composable Vue.</p>
            </div>
          </aside>
        </div>
      </section>

      <footer class="mt-14 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-6 text-[10px] text-slate-400 sm:flex-row">
        <p>Frontend Lab <span class="mx-1">·</span> Tugas 2 · Vue 3 + Pinia + Tailwind CSS</p>
        <a href="#demo" class="font-semibold text-violet-600 hover:text-violet-700">Back to live demo ↑</a>
      </footer>
    </main>
  </div>
</template>
