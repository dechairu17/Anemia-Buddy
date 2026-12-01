import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { Capacitor } from '@capacitor/core'
import './index.css'
import WebDownloadPage from './components/WebDownloadPage.jsx'

const App = lazy(() => import('./App.jsx'))

// Web production (Vercel) hanya menampilkan halaman download APK saja.
// Aplikasi Android (Capacitor) & development lokal (npm run dev) tetap menjalankan full app/game.
const isWebDownloadOnly = !Capacitor.isNativePlatform() && !import.meta.env.DEV

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {isWebDownloadOnly ? (
      <WebDownloadPage />
    ) : (
      <Suspense fallback={<div className="h-dvh w-dvw bg-[#FDF6E2]" />}>
        <App />
      </Suspense>
    )}
  </StrictMode>,
)
