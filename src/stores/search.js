import { defineStore } from 'pinia'
import { ref } from 'vue'

const DEBOUNCE_MS = 300

export const useSearchStore = defineStore('search', () => {
  const query = ref('')
  const results = ref([])
  const loading = ref(false)
  const error = ref('')
  const selectedIndex = ref(-1)
  const isOpen = ref(false)

  let debounceTimer
  let activeController
  let requestSequence = 0

  // Pinia shares one search across consumers; use per-instance state for independent search boxes.
  function cancelPendingSearch() {
    clearTimeout(debounceTimer)
    activeController?.abort()
    activeController = undefined
    requestSequence += 1
  }

  function setQuery(value) {
    query.value = value
    cancelPendingSearch()
    results.value = []
    selectedIndex.value = -1
    error.value = ''

    if (!value.trim()) {
      loading.value = false
      isOpen.value = false
      return
    }

    isOpen.value = true
    loading.value = true
    debounceTimer = setTimeout(() => fetchResults(value.trim()), DEBOUNCE_MS)
  }

  async function fetchResults(searchTerm) {
    const sequence = requestSequence
    const controller = new AbortController()
    activeController = controller
    loading.value = true
    error.value = ''

    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(searchTerm)}`, {
        signal: controller.signal,
      })
      if (!response.ok) throw new Error(`Search failed (${response.status})`)

      const data = await response.json()
      if (sequence !== requestSequence || controller.signal.aborted) return
      if (!Array.isArray(data.results)) throw new Error('Invalid search response')

      results.value = data.results.slice(0, 8)
      selectedIndex.value = -1
    } catch (cause) {
      if (cause?.name === 'AbortError' || sequence !== requestSequence) return
      error.value = 'Pencarian gagal. Coba lagi sebentar.'
      results.value = []
    } finally {
      if (sequence === requestSequence) {
        loading.value = false
        activeController = undefined
      }
    }
  }

  function moveSelection(direction) {
    if (!results.value.length) return
    isOpen.value = true
    const count = results.value.length
    selectedIndex.value = selectedIndex.value < 0
      ? direction > 0 ? 0 : count - 1
      : (selectedIndex.value + direction + count) % count
  }

  function close() {
    isOpen.value = false
    selectedIndex.value = -1
  }

  function reset() {
    cancelPendingSearch()
    query.value = ''
    results.value = []
    loading.value = false
    error.value = ''
    selectedIndex.value = -1
    isOpen.value = false
  }

  return {
    query,
    results,
    loading,
    error,
    selectedIndex,
    isOpen,
    setQuery,
    moveSelection,
    close,
    reset,
  }
})
