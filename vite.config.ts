import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * Writes sw.js with the exact files of this build, so the app opens from the
 * phone with no network at all (the worker's code is SW_SOURCE below). Its cache is named
 * after the files, so every build gives a new worker and a clean update.
 */
function serviceWorker(): Plugin {
  return {
    name: 'little-one-service-worker',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      // The page and its scripts and styles: all the app needs to open. Icons
      // and the manifest come from the network when there is one.
      const files = Object.keys(bundle).sort()
      const version = fnv1a(files.join('\n'))
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: SW_SOURCE.replace('__VERSION__', version).replace('__FILES__', JSON.stringify(files)),
      })
    },
  }
}

/** A short fingerprint of the file list; content hashes are already in the names */
function fnv1a(text: string): string {
  let hash = 0x811c9dc5
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193) >>> 0
  }
  return hash.toString(16).padStart(8, '0')
}

const SW_SOURCE = `/* Little One's offline worker, written at build time by vite.config.ts */
const CACHE = 'little-one-__VERSION__'
const FILES = __FILES__
const scoped = (file) => new URL(file, self.registration.scope).href

// Keep every file of this build on the phone before taking over
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map(scoped))))
})

// Older builds' files are dropped once this one is in charge
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('little-one-') && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  // Only the app's own files: the sync server and everything else go straight to the network
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      // Any page of the app is the app: its index, from the phone, at once
      const cached = await cache.match(request.mode === 'navigate' ? scoped('index.html') : request, { ignoreSearch: true })
      return cached || fetch(request)
    }),
  )
})
`

export default defineConfig({
  plugins: [react(), serviceWorker()],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
} as Parameters<typeof defineConfig>[0])
