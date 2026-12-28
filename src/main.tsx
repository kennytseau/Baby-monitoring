import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AppStateProvider } from './hooks/useAppState'
import App from './App'
import './styles/global.css'

// iOS Safari shows the pressed look (:active) only when the page listens for
// touches; this listener does nothing else, and being passive never delays a scroll.
document.addEventListener('touchstart', () => {}, { passive: true })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppStateProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <App />
      </BrowserRouter>
    </AppStateProvider>
  </StrictMode>,
)
