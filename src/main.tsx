import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// El Service Worker (generat per sisDasServiceWorker() al build) només es
// registra en producció: en desenvolupament embrutaria la caché i serviria
// codi antic. L'actualització es gestiona des de <PwaNotice />.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        console.info('SIS-DAS · Service Worker registrat:', reg.scope)
      })
      .catch((err) => {
        console.error('SIS-DAS · Error registrant el Service Worker:', err)
      })
  })
}
