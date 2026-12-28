import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AppStateProvider } from './hooks/useAppState'
import App from './App'
import './styles/global.css'

// iOS Safari shows the pressed look (:active) only when the page listens for
// touches; this listener does nothing else, and being passive never delays a scroll.
document.addEventListener('touchstart', () => {}, { passive: true })

// Keeps the app's own files on the phone, so it opens at once and with no
// network at all (the worker is written at build time; see vite.config.ts).
// A new version downloads in the background and takes over the next time the
// app is opened fresh, so a page never mixes two versions' files.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {
      // Without it the app still works online, as before
    })
  })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppStateProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <App />
      </BrowserRouter>
    </AppStateProvider>
  </StrictMode>,
)
