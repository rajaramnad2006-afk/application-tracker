import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'sonner'
import './styles/index.css'
import App from './App.tsx'
import { AuthProvider } from './context/AuthContext'
import { getPreferences } from './services/settingsService'
import { UserDataProviders } from './components/layout/UserDataProviders'

const queryClient = new QueryClient()
document.documentElement.dataset.theme = getPreferences().theme

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <UserDataProviders>
            <App />
            <Toaster position="top-right" richColors />
          </UserDataProviders>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
