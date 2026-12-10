import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const searchCatalog = [
  { id: 'p-001', title: 'Kursi kerja ergonomis', category: 'Furniture' },
  { id: 'p-002', title: 'Lampu meja minimalis', category: 'Home living' },
  { id: 'p-003', title: 'Keyboard mekanikal wireless', category: 'Electronics' },
  { id: 'p-004', title: 'Headphone studio', category: 'Electronics' },
  { id: 'p-005', title: 'Botol minum stainless', category: 'Lifestyle' },
  { id: 'p-006', title: 'Meja kerja oak', category: 'Furniture' },
  { id: 'p-007', title: 'Tas laptop commuter', category: 'Lifestyle' },
  { id: 'p-008', title: 'Monitor stand kayu', category: 'Accessories' },
  { id: 'p-009', title: 'Mouse wireless silent', category: 'Electronics' },
  { id: 'p-010', title: 'Organizer meja modular', category: 'Accessories' },
  { id: 'p-011', title: 'Notebook harian linen', category: 'Stationery' },
]

function searchApiMock() {
  return {
    name: 'local-search-api',
    configureServer(server) {
      server.middlewares.use('/api/search', (request, response) => {
        const query = new URL(request.url, 'http://localhost').searchParams.get('q')?.trim() ?? ''

        if (request.method !== 'GET') {
          response.statusCode = 405
          response.end()
          return
        }

        setTimeout(() => {
          if (query.toLowerCase() === 'error') {
            response.statusCode = 503
            response.setHeader('Content-Type', 'application/json')
            response.end(JSON.stringify({ message: 'Search service is temporarily unavailable.' }))
            return
          }

          const normalizedQuery = query.toLowerCase()
          const results = searchCatalog
            .filter(({ title, category }) =>
              `${title} ${category}`.toLowerCase().includes(normalizedQuery),
            )
            .slice(0, 8)

          response.setHeader('Content-Type', 'application/json')
          response.end(JSON.stringify({ results }))
        }, 220)
      })
    },
  }
}

export default defineConfig({
  plugins: [vue(), searchApiMock()],
})
