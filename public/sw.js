// Abre la planilla sin conexión y muestra los recordatorios.
const PAGES = 'paginas-1'
const FILES = 'archivos-2'
const MAX_FILES = 150
// Solo la planilla: lo demás no sirve sin conexión.
const SHEET = /^\/(es(\/planilla)?|en(\/sheet)?)$/

self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name !== PAGES && name !== FILES) await caches.delete(name)
      }
      await self.clients.claim()
    })()
  )
})

async function saveFile(request, response) {
  // En desarrollo un archivo cambia sin cambiar de nombre: esos no se guardan.
  const fixed = response.headers.get('cache-control')?.includes('immutable')
  if (!response.ok || !fixed) return
  const cache = await caches.open(FILES)
  await cache.put(request, response)
  const keys = await cache.keys()
  // Los de versiones viejas salen primero.
  for (const key of keys.slice(0, Math.max(0, keys.length - MAX_FILES))) {
    await cache.delete(key)
  }
}

async function savePage(path) {
  const response = await fetch(path, { credentials: 'same-origin' })
  if (response.ok && !response.redirected) {
    await (await caches.open(PAGES)).put(path, response)
  }
}

/** «/» lleva al idioma elegido. Sin red, a la última planilla que se abrió. */
async function openHome(request) {
  const last = (await (await caches.open(PAGES)).keys()).at(-1)
  const network = fetch(request)
  if (!last) return network
  const saved = () => Response.redirect(last.url)
  const slow = new Promise((resolve) =>
    setTimeout(() => resolve(saved()), 4000)
  )
  return Promise.race([network.catch(saved), slow])
}

async function openPage(request, path) {
  const cache = await caches.open(PAGES)
  const network = fetch(request).then(async (response) => {
    if (response.ok && response.type === 'basic') {
      await cache.put(path, response.clone())
    }
    return response
  })
  const saved = await cache.match(path)
  if (!saved) return network
  // Con mala señal no se espera: abre la copia.
  const slow = new Promise((resolve) => setTimeout(resolve, 4000, saved))
  return Promise.race([network.catch(() => saved), slow])
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== location.origin) return
  if (request.mode === 'navigate') {
    if (url.pathname === '/') {
      event.respondWith(openHome(request))
    } else if (SHEET.test(url.pathname)) {
      event.respondWith(openPage(request, url.pathname))
    }
    return
  }
  // Sus nombres cambian con el contenido: la copia siempre es buena.
  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(
      caches.match(request).then(
        (saved) =>
          saved ??
          fetch(request).then((response) => {
            event.waitUntil(saveFile(request, response.clone()))
            return response
          })
      )
    )
  }
})

self.addEventListener('message', (event) => {
  const { type, page, files = [] } = event.data
  if (type === 'olvidar') event.waitUntil(caches.delete(PAGES))
  if (type === 'guardar') {
    event.waitUntil(
      Promise.allSettled([
        SHEET.test(page) && savePage(page),
        ...files.map(async (file) => {
          if (!(await caches.match(file))) {
            await saveFile(file, await fetch(file))
          }
        }),
      ])
    )
  }
})

self.addEventListener('push', (event) => {
  const { title, body, url } = event.data.json()
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      tag: 'hoy',
      icon: '/apple-icon',
      data: { url },
    })
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const { url } = event.notification.data
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: 'window' })
      const open = windows.find((w) => new URL(w.url).pathname === url)
      return open ? open.focus() : self.clients.openWindow(url)
    })()
  )
})
