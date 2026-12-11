// ĐỌC THẾ CỜ VUA TỪ ẢNH CHỤP MÀN HÌNH (chess.com, lichess, app này…) – chạy hoàn toàn trong trình duyệt.
// 1) Tìm bàn cờ: dò 9 đường kẻ cách đều theo chiều ngang & dọc (chỗ đổi màu ô sáng/tối).
// 2) Mỗi ô: lấy màu nền ở 4 góc ô, "loang" màu nền từ mép ô vào → phần còn lại là hình quân (silhouette).
// 3) Màu quân: độ sáng trung vị của hình quân. Loại quân: so hình dáng với bộ quân mẫu (cburnett), kèm chiều cao.
// Kết quả chỉ là gợi ý: người dùng luôn được xem và sửa trên trình xếp bàn cờ trước khi phân tích.
import CBURNETT from 'chessground/assets/chessground.cburnett.css?raw'

const G = 24 // lưới so hình dáng
const ROLE2T = { pawn: 'p', knight: 'n', bishop: 'b', rook: 'r', queen: 'q', king: 'k' }

const lum = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b

export function loadImage(src) {
  return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('Không mở được ảnh')); im.src = src })
}
export function imageDataOf(im, maxSide = 1400) {
  const k = Math.min(1, maxSide / Math.max(im.naturalWidth || im.width, im.naturalHeight || im.height))
  const w = Math.round((im.naturalWidth || im.width) * k), h = Math.round((im.naturalHeight || im.height) * k)
  const c = document.createElement('canvas'); c.width = w; c.height = h
  const ctx = c.getContext('2d', { willReadFrequently: true }); ctx.drawImage(im, 0, 0, w, h)
  return ctx.getImageData(0, 0, w, h)
}

// ───── 1. Tìm bàn cờ ─────
export function findBoard(img) {
  const { width: W, height: H, data } = img
  const L = new Float32Array(W * H)
  for (let i = 0; i < W * H; i++) L[i] = lum(data[i * 4], data[i * 4 + 1], data[i * 4 + 2])
  // độ đổi màu theo cột / hàng – chỉ tính bước nhảy rõ (biên ô), bỏ nhiễu nhỏ
  const col = new Float32Array(W), row = new Float32Array(H)
  for (let y = 0; y < H; y++) for (let x = 1; x < W; x++) { const d = Math.abs(L[y * W + x] - L[y * W + x - 1]); if (d > 6) col[x] += Math.min(d, 60) }
  for (let y = 1; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.abs(L[y * W + x] - L[(y - 1) * W + x]); if (d > 6) row[y] += Math.min(d, 60) }
  const at = (arr, p) => { const i = Math.round(p); let m = 0; for (let j = i - 1; j <= i + 1; j++) if (j >= 0 && j < arr.length && arr[j] > m) m = arr[j]; return m }
  const best1 = (arr, s, n) => {
    let bs = -1, bo = 0
    for (let o = 0; o + 8 * s < n; o++) {
      let sc = 0
      for (let k = 1; k <= 7; k++) sc += at(arr, o + k * s)
      sc += 0.5 * (at(arr, o) + at(arr, o + 8 * s))
      // các đường biên phải "đều": phạt nếu một đường quá yếu so với trung bình
      let mn = Infinity; for (let k = 1; k <= 7; k++) mn = Math.min(mn, at(arr, o + k * s))
      sc = sc * 0.7 + mn * 8 * 0.3
      if (sc > bs) { bs = sc; bo = o }
    }
    return [bs, bo]
  }
  const minS = Math.min(W, H) / 26, maxS = Math.min(W, H) / 8
  let best = null
  for (let s = minS; s <= maxS; s += 0.25) {
    const [sx, ox] = best1(col, s, W), [sy, oy] = best1(row, s, H)
    // chuẩn hoá theo chiều dài cạnh bàn (đường dài hơn tự nhiên có tổng lớn hơn)
    const score = (sx + sy) / Math.sqrt(s)
    if (!best || score > best.score) best = { score, s, x: ox, y: oy }
  }
  return best && { x: best.x, y: best.y, size: best.s * 8 }
}

// ───── 2. Hình quân trong một ô ─────
function cellPixels(img, x0, y0, s, N = 56) {
  const { width: W, height: H, data } = img
  const px = new Uint8ClampedArray(N * N * 3)
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = Math.min(W - 1, Math.max(0, Math.round(x0 + (i + 0.5) * s / N))), y = Math.min(H - 1, Math.max(0, Math.round(y0 + (j + 0.5) * s / N)))
    const k = (y * W + x) * 4, o = (j * N + i) * 3
    px[o] = data[k]; px[o + 1] = data[k + 1]; px[o + 2] = data[k + 2]
  }
  return { px, N }
}
const median = (a) => { const b = [...a].sort((x, y) => x - y); return b[b.length >> 1] }

function bgColor({ px, N }) {
  const pts = []
  const m = Math.round(N * 0.06)
  for (const [cx, cy] of [[m, m], [N - 1 - m, m], [m, N - 1 - m], [N - 1 - m, N - 1 - m], [N >> 1, m], [m, N >> 1]]) {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const o = ((cy + dy) * N + cx + dx) * 3; pts.push([px[o], px[o + 1], px[o + 2]]) }
  }
  return [median(pts.map((p) => p[0])), median(pts.map((p) => p[1])), median(pts.map((p) => p[2]))]
}

// silhouette: Uint8Array N*N (1 = quân). Loang nền từ mép ô, giữ thành phần liên thông lớn nhất.
function silhouette({ px, N }, bg, tol = 42, clearCorners = true, other = null) {
  const near = new Uint8Array(N * N)
  for (let i = 0; i < N * N; i++) {
    const dr = px[i * 3] - bg[0], dg = px[i * 3 + 1] - bg[1], db = px[i * 3 + 2] - bg[2]
    near[i] = dr * dr + dg * dg + db * db < tol * tol ? 1 : 0
    // chữ toạ độ thường có màu của ô kia (chữ sáng trên ô tối và ngược lại)
    const fx = (i % N) / N, fy = ((i / N) | 0) / N
    if (!near[i] && other && ((fx < 0.3 && fy < 0.3) || (fx > 0.7 && fy > 0.7) || (fx > 0.75 && fy < 0.3) || (fx < 0.3 && fy > 0.75))) { const er = px[i * 3] - other[0], eg = px[i * 3 + 1] - other[1], eb = px[i * 3 + 2] - other[2]; if (er * er + eg * eg + eb * eb < 30 * 30) near[i] = 1 }
  }
  // chữ toạ độ thường nằm sát góc trên-trái / dưới-phải / sát mép phải-dưới của ô → coi như nền
  if (clearCorners) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const fx = x / N, fy = y / N; if ((fx < 0.2 && fy < 0.2) || (fy > 0.86 && fx > 0.84) || (fy > 0.93 && fx > 0.6) || (fx > 0.88 && fy < 0.2)) near[y * N + x] = 1 }
  const out = new Uint8Array(N * N), st = []
  for (let i = 0; i < N; i++) for (const p of [i, (N - 1) * N + i, i * N, i * N + N - 1]) if (near[p] && !out[p]) { out[p] = 1; st.push(p) }
  while (st.length) { const p = st.pop(), x = p % N, y = (p / N) | 0; for (const q of [x > 0 && p - 1, x < N - 1 && p + 1, y > 0 && p - N, y < N - 1 && p + N]) if (q !== false && near[q] && !out[q]) { out[q] = 1; st.push(q) } }
  // thành phần lớn nhất của phần không phải nền
  const lab = new Int32Array(N * N).fill(-1), sizes = []; let bestL = -1, bestN = 0, cur = 0
  for (let s0 = 0; s0 < N * N; s0++) {
    if (out[s0] || lab[s0] >= 0) continue
    let n = 0; const q = [s0]; lab[s0] = cur
    while (q.length) { const p = q.pop(); n++; const x = p % N, y = (p / N) | 0; for (const r of [x > 0 && p - 1, x < N - 1 && p + 1, y > 0 && p - N, y < N - 1 && p + N]) if (r !== false && !out[r] && lab[r] < 0) { lab[r] = cur; q.push(r) } }
    sizes.push(n)
    if (n > bestN) { bestN = n; bestL = cur }
    cur++
  }
  let sil = new Uint8Array(N * N)
  // giữ cả các mảnh lớn khác (quân đen có vạch trắng bên trong – vd đế Tượng – bị cắt làm nhiều mảnh)
  const keep = sizes.map((n) => n >= bestN * 0.15)
  let total = 0
  for (let i = 0; i < N * N; i++) { sil[i] = lab[i] >= 0 && keep[lab[i]] ? 1 : 0; total += sil[i] }
  // "đóng" hình: lấp khe hẹp (vd khe trên mũ Tượng) để so hình dáng tổng thể
  const morph = (src, grow, r = 2) => { const d = new Uint8Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let v = grow ? 0 : 1; for (let dy = -r; dy <= r && (grow ? !v : v); dy++) for (let dx = -r; dx <= r; dx++) { const yy = y + dy, xx = x + dx; const q = yy < 0 || yy >= N || xx < 0 || xx >= N ? 0 : src[yy * N + xx]; if (grow && q) { v = 1; break } if (!grow && !q) { v = 0; break } } d[y * N + x] = v } return d }
  sil = morph(morph(sil, true), false)
  return { sil, area: total / (N * N) }
}

function shapeOf(sil, N) {
  let x0 = N, y0 = N, x1 = -1, y1 = -1
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (sil[y * N + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
  if (x1 < 0) return null
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1, g = new Float32Array(G * G)
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) {
    let s = 0, n = 0
    for (let yy = y0 + (j * bh) / G; yy < y0 + ((j + 1) * bh) / G; yy += 0.5) for (let xx = x0 + (i * bw) / G; xx < x0 + ((i + 1) * bw) / G; xx += 0.5) { s += sil[Math.floor(yy) * N + Math.floor(xx)]; n++ }
    g[j * G + i] = n ? s / n : 0
  }
  // độ rộng theo từng dải ngang (từ trên xuống), số đoạn rời ở phần đỉnh, độ lệch trái/phải
  const prof = new Float32Array(12)
  for (let k = 0; k < 12; k++) {
    let w = 0
    for (let yy = Math.floor(y0 + (k * bh) / 12); yy < y0 + ((k + 1) * bh) / 12; yy++) { let l = -1, r = -1; for (let x = x0; x <= x1; x++) if (sil[yy * N + x]) { if (l < 0) l = x; r = x } if (l >= 0) w = Math.max(w, (r - l + 1) / bw) }
    prof[k] = w
  }
  let runs = 0
  for (let yy = y0; yy < y0 + bh * 0.2; yy++) { let n = 0, prev = 0; for (let x = x0; x <= x1; x++) { const v = sil[yy * N + x]; if (v && !prev) n++; prev = v } runs = Math.max(runs, n) }
  let L = 0, R = 0; const cx = (x0 + x1) / 2
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (sil[y * N + x]) { if (x < cx) L++; else if (x > cx) R++ }
  // độ đối xứng trái-phải (Mã lệch hẳn một bên, các quân khác gần đối xứng)
  // lấy trục là trọng tâm (không phải tâm khung bao) và bỏ phần đế 15% dưới cùng – để chữ toạ độ dính vào đế không làm lệch
  let mx = 0, mn = 0
  const yEnd = y0 + Math.floor(bh * 0.85)
  for (let y = y0; y < yEnd; y++) for (let x = x0; x <= x1; x++) if (sil[y * N + x]) { mx += x; mn++ }
  const ax = mn ? mx / mn : (x0 + x1) / 2
  let si = 0, su = 0
  for (let y = y0; y < yEnd; y++) for (let x = x0; x <= x1; x++) {
    const a = sil[y * N + x], xm = Math.round(2 * ax - x), m = xm >= 0 && xm < N ? sil[y * N + xm] : 0
    si += Math.min(a, m); su += Math.max(a, m)
  }
  return { g, h: bh / N, w: bw / N, aspect: bw / bh, prof, runs, asym: (L - R) / Math.max(1, L + R), sym: si / Math.max(1e-6, su) }
}

// ───── 3. Bộ quân mẫu (cburnett) ─────
let TEMPLATES = null
async function templates() {
  if (TEMPLATES) return TEMPLATES
  const re = /piece\.(\w+)\.(white|black)\s*\{\s*background-image:\s*url\('([^']+)'\)/g
  const out = []
  let m
  while ((m = re.exec(CBURNETT))) {
    const im = await loadImage(m[3])
    const N = 56, c = document.createElement('canvas'); c.width = N; c.height = N
    const ctx = c.getContext('2d', { willReadFrequently: true }); ctx.drawImage(im, 0, 0, N, N)
    const d = ctx.getImageData(0, 0, N, N).data
    // nền = trong suốt; loang từ mép để có silhouette đặc
    const px = new Uint8ClampedArray(N * N * 3)
    for (let i = 0; i < N * N; i++) { const a = d[i * 4 + 3]; px[i * 3] = a > 60 ? 0 : 255; px[i * 3 + 1] = a > 60 ? 0 : 255; px[i * 3 + 2] = a > 60 ? 0 : 255 }
    const { sil } = silhouette({ px, N }, [255, 255, 255], 10, false)
    out.push({ t: ROLE2T[m[1]], color: m[2] === 'white' ? 'w' : 'b', ...shapeOf(sil, N) })
  }
  const kh = Math.max(...out.filter((x) => x.t === 'k').map((x) => x.h))
  out.forEach((x) => (x.hr = x.h / kh))
  TEMPLATES = out
  return out
}

// quân rộng nhất ở phần trên (Hậu, Vua) hay ở chân đế (Xe, Tượng, Tốt)
const topHeavy = (p) => Math.max(p[1], p[2], p[3], p[4]) - Math.max(p[8], p[9], p[10], p[11])

// khoảng cách hình dáng giữa hai quân TRONG CÙNG một ảnh (cùng bộ quân → cùng loại thì gần như trùng nhau)
function shapeDist(a, b) {
  let inter = 0, uni = 0
  for (let i = 0; i < G * G; i++) { inter += Math.min(a.g[i], b.g[i]); uni += Math.max(a.g[i], b.g[i]) }
  let pd = 0; for (let k = 0; k < 12; k++) pd += Math.abs(a.prof[k] - b.prof[k]); pd /= 12
  return (1 - inter / Math.max(1e-6, uni)) + pd + 2 * Math.abs(a.hr - b.hr) + Math.abs(a.sym - b.sym) + 0.5 * Math.abs(Math.log(a.aspect / b.aspect))
}

function rankTypes(shape, T) {
  const by = {}
  for (const t of T) {
    let inter = 0, uni = 0
    for (let i = 0; i < G * G; i++) { inter += Math.min(shape.g[i], t.g[i]); uni += Math.max(shape.g[i], t.g[i]) }
    let pd = 0; for (let k = 0; k < 12; k++) pd += Math.abs(shape.prof[k] - t.prof[k]); pd /= 12
    let top = 0; for (let k = 0; k < 3; k++) top += Math.abs(shape.prof[k] - t.prof[k]); top /= 3
    const cost = 0.6 * (1 - inter / Math.max(1e-6, uni)) + 1.2 * pd + 0.8 * top + 1.5 * Math.abs(shape.hr - t.hr) +
      0.5 * Math.abs(Math.log(shape.aspect / t.aspect)) + 0.05 * Math.min(3, Math.abs(Math.min(shape.runs, 5) - Math.min(t.runs, 5))) + 1.0 * Math.abs(topHeavy(shape.prof) - topHeavy(t.prof)) + 4.0 * Math.abs(shape.sym - t.sym)
    by[t.t] = Math.min(by[t.t] ?? Infinity, cost)
  }
  return by
}

// ───── Toàn bộ: ảnh → FEN (phần xếp quân) ─────
// box: {x,y,size} (nếu bỏ trống thì tự tìm). flip: true nếu bên Đen ở dưới (tự đoán nếu undefined)
export async function recognize(img, { box, flip, debug } = {}) {
  box = box || findBoard(img)
  if (!box) throw new Error('Không tìm thấy bàn cờ trong ảnh')
  const T = await templates()
  const s = box.size / 8
  const cells = []
  // màu hai loại ô (sáng/tối) của cả bàn: trung vị màu góc các ô cùng loại
  const cps = [], bgs = []
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) { const cp = cellPixels(img, box.x + f * s, box.y + r * s, s); cps.push(cp); bgs.push(bgColor(cp)) }
  const sq = [0, 1].map((par) => { const L = bgs.filter((_, i) => (((i >> 3) + (i & 7)) & 1) === par); return [0, 1, 2].map((c) => median(L.map((x) => x[c]))) })
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const i = r * 8 + f, cp = cps[i], bg = bgs[i], par = (r + f) & 1
    const { sil, area } = silhouette(cp, bg, 42, true, sq[par ^ 1])
    if (area < 0.07) { cells.push(null); continue }
    const sh = shapeOf(sil, cp.N)
    // màu quân: độ sáng trung vị của các điểm thuộc quân
    const ls = []
    for (let i = 0; i < cp.N * cp.N; i++) if (sil[i]) ls.push(lum(cp.px[i * 3], cp.px[i * 3 + 1], cp.px[i * 3 + 2]))
    cells.push({ sh, light: median(ls), area, sil })
  }
  const pcs = cells.filter(Boolean)
  if (!pcs.length) return { placement: '8/8/8/8/8/8/8/8', box, flip: !!flip, cells }
  const maxH = Math.max(...pcs.map((c) => c.sh.h))
  // ngưỡng sáng/tối: chia đôi giữa hai cụm
  const lights = pcs.map((c) => c.light).sort((a, b) => a - b)
  let thr = 128, bestGap = -1
  for (let i = 1; i < lights.length; i++) { const gap = lights[i] - lights[i - 1]; if (gap > bestGap) { bestGap = gap; thr = (lights[i] + lights[i - 1]) / 2 } }
  if (bestGap < 40) thr = 128
  const grid = cells.map((c) => {
    if (!c) return null
    c.sh.hr = c.sh.h / maxH
    const color = c.light > thr ? 'w' : 'b'
    const costs = rankTypes(c.sh, T)
    const t = Object.keys(costs).sort((a, b) => costs[a] - costs[b])[0]
    return { color, t, costs, h: c.sh.h }
  })
  // Tốt là quân thấp nhất ở hầu hết các bộ quân: quân nào cao hẳn hơn chiều cao Tốt của chính ảnh này thì không phải Tốt
  const ph = grid.filter((g) => g && g.t === 'p').map((g) => g.h).sort((a, b) => a - b)
  if (ph.length >= 3) {
    const pawnH = ph[Math.floor(ph.length * 0.3)]
    grid.forEach((g) => {
      if (!g) return
      if (g.h > pawnH * 1.1) { g.costs.p += 1; if (g.t === 'p') g.t = secondBest(g.costs, 'p') }
    })
  }
  // Cùng một ảnh thì cùng một bộ quân: các quân cùng loại có hình gần như trùng nhau.
  // Mỗi quân lấy trung bình "độ giống mẫu" của các quân trông giống nó (có trọng số) → quân nào lỡ giống mẫu sai
  // (vd 1 Tượng hơi giống Mã) sẽ được các Tượng khác kéo về đúng loại.
  const idx = grid.map((g, i) => (g ? i : -1)).filter((i) => i >= 0)
  const raw = idx.map((i) => ({ ...grid[i].costs }))
  idx.forEach((i, a) => {
    const acc = {}, wsum = idx.reduce((sum, j, b) => {
      const d = i === j ? 0 : shapeDist(cells[i].sh, cells[j].sh)
      const w = Math.exp(-((d / 0.22) ** 2))
      for (const t in raw[b]) acc[t] = (acc[t] || 0) + w * raw[b][t]
      return sum + w
    }, 0)
    for (const t in acc) acc[t] /= wsum
    grid[i].costs = acc
    grid[i].t = Object.keys(acc).sort((x, y) => acc[x] - acc[y])[0]
  })
  // hướng bàn: Trắng thường ở dưới; nếu đa số quân Trắng ở nửa trên thì là bàn lật
  if (flip === undefined) {
    let top = 0, bottom = 0
    grid.forEach((p, i) => { if (p?.color === 'w') { if (i < 32) top++; else bottom++ } })
    flip = top > bottom
  }
  grid.forEach((g) => g && (g.t0 = g.t))
  fixByRules(grid)
  // ô "chưa chắc": nước thứ hai gần bằng, phải sửa theo luật, hoặc màu quân lưng chừng → người dùng nên kiểm tra kỹ
  const unsure = []
  grid.forEach((g, i) => {
    if (!g) return
    const edge = i < 8 || i >= 56
    const alt = Object.keys(g.costs).filter((t) => t !== g.t && (g.t === 'k' || t !== 'k') && !(edge && t === 'p'))
    const margin = Math.min(...alt.map((t) => g.costs[t])) - g.costs[g.t]
    if (g.t !== g.t0 || margin < 0.15 || Math.abs(cells[i].light - thr) < 25) {
      const r = i >> 3, f = i & 7
      unsure.push(flip ? 'abcdefgh'[7 - f] + (r + 1) : 'abcdefgh'[f] + (8 - r))
    }
  })
  // lưới theo góc nhìn ảnh → FEN (hàng 8 ở trên)
  const at = (r, f) => (flip ? grid[(7 - r) * 8 + (7 - f)] : grid[r * 8 + f])
  const rows = []
  for (let r = 0; r < 8; r++) {
    let row = '', e = 0
    for (let f = 0; f < 8; f++) { const p = at(r, f); if (!p) { e++; continue } if (e) { row += e; e = 0 } row += p.color === 'w' ? p.t.toUpperCase() : p.t }
    if (e) row += e
    rows.push(row)
  }
  return { placement: rows.join('/'), box, flip, count: pcs.length, unsure, ...(debug ? { debug: { dist: grid.map((a, i) => a && grid.map((b, j) => b && shapeDist(cells[i].sh, cells[j].sh))), grid: grid.map((g, i) => g && { i, color: g.color, t: g.t, costs: g.costs, light: cells[i].light, sil: Array.from({ length: 28 }, (_, y) => Array.from({ length: 28 }, (_, x) => (cells[i].sil[(y * 2) * 56 + x * 2] ? '#' : '.')).join('')).join('\n'), sh: { hr: cells[i].sh.hr, aspect: cells[i].sh.aspect, runs: cells[i].sh.runs, sym: cells[i].sh.sym, prof: [...cells[i].sh.prof] } }), templates: T.map((t) => ({ t: t.t, color: t.color, hr: t.hr, aspect: t.aspect, runs: t.runs, sym: t.sym, prof: [...t.prof] })) } } : {}) }
}

// Sửa theo luật: mỗi bên đúng 1 Vua, không quá 1 Hậu nếu còn đủ Tốt, Tốt không ở hàng biên (trong ảnh, hàng trên/dưới cùng)
function fixByRules(grid) {
  for (const color of ['w', 'b']) {
    const mine = grid.map((p, i) => [p, i]).filter(([p]) => p && p.color === color)
    const kings = mine.filter(([p]) => p.t === 'k')
    if (kings.length !== 1 && mine.length) {
      const sorted = [...mine].sort((a, b) => a[0].costs.k - b[0].costs.k)
      const keep = sorted[0][1]
      mine.forEach(([p, i]) => { if (p.t === 'k' && i !== keep) p.t = secondBest(p.costs, 'k') })
      grid[keep].t = 'k'
    }
    mine.forEach(([p, i]) => { if (p.t === 'p' && (i < 8 || i >= 56)) p.t = secondBest(p.costs, 'p') })
  }
}
const secondBest = (costs, not) => Object.keys(costs).filter((t) => t !== not && t !== 'k').sort((a, b) => costs[a] - costs[b])[0]
