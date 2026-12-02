import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ApiError } from '@/api/client'
import App from './App.tsx'
import './i18n'
import './index.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60_000, // the data changes daily at most
      refetchOnWindowFocus: false,
      // Server errors and dropped connections may heal; a 4xx or an unreadable answer won't.
      retry: (failures, error) => failures < 2 && (error instanceof ApiError ? error.status >= 500 : error instanceof TypeError),
    },
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
)
