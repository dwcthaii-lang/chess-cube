// Service worker: cache giao diện để mở nhanh & dùng được khi mạng chập chờn.
// Không cache các lệnh gọi API AI (Gemini/OpenAI).
const CACHE = 'chess-cube-v2'
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png']

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (e) => {
  const req = e.request
  const url = new URL(req.url)
  if (req.method !== 'GET' || url.origin !== self.location.origin) return
  // Trang HTML: ưu tiên mạng (để nhận bản mới), lỗi mạng thì dùng cache
  if (req.mode === 'navigate') {
    e.respondWith(
      // no-cache: luôn hỏi lại máy chủ (GitHub Pages cho trình duyệt giữ HTML 10 phút → dễ dính bản cũ sau khi cập nhật)
      fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' })
        .then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put('./index.html', copy)); return res })
        .catch(() => caches.match('./index.html'))
    )
    return
  }
  // JS/CSS/ảnh: cache trước, cập nhật nền
  e.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)) }
        return res
      }).catch(() => hit)
      return hit || net
    })
  )
})
