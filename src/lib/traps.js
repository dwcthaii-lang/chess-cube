// BẪY KHAI CUỘC: máy (Stockfish) đi theo các biến bẫy; sau ván chỉ ra bẫy đã gặp và cách hoá giải.
// Dữ liệu: src/data/traps.json (sinh bằng scripts/verify-traps.mjs từ src/data/traps.js).
import { Chess } from 'chess.js'
import DATA from '../data/traps.json'
import { getState } from './store'
import { newStartedToday, reviewOf } from './review'

export const TRAPS = DATA
export const TRAP_BY_ID = Object.fromEntries(DATA.map((t) => [t.id, t]))
export const KIND_VI = { mate: 'Chiếu hết nhanh', material: 'Mất Hậu / quân' }

// khoá thế cờ (bỏ đếm nước) – nhận cả trường hợp đi khác thứ tự nhưng ra cùng thế
export const posKey = (fen) => fen.split(' ').slice(0, 4).join(' ')

// chỉ mục: thế cờ → các (bẫy, biến, nước thứ k) đi qua thế đó; kèm khoá thế ngay SAU nước sa bẫy
const INDEX = new Map()
for (const t of DATA) {
  t.lines.forEach((line, li) => {
    const c = new Chess()
    line.keys = []
    line.san.forEach((san, k) => {
      const key = posKey(c.fen())
      line.keys.push(key)
      if (!INDEX.has(key)) INDEX.set(key, [])
      INDEX.get(key).push({ trap: t, li, k })
      c.move(san)
    })
    line.keys.push(posKey(c.fen()))
    line.fellKey = line.keys[line.mistake + 1]
  })
}

// Nước bẫy cho bên `side` ở thế hiện tại. Ưu tiên tiếp tục bẫy đang giăng (activeId).
export function trapMove(fen, side, activeId) {
  const all = (INDEX.get(posKey(fen)) || []).filter((e) => e.trap.side === side)
  if (!all.length) return null
  const act = all.filter((e) => e.trap.id === activeId)
  const pool = act.length ? act : all
  // chọn bẫy (chiếu hết được ưu tiên gấp đôi), rồi chọn biến của bẫy đó
  const traps = [...new Map(pool.map((e) => [e.trap.id, e.trap])).values()]
  const w = traps.map((t) => (t.kind === 'mate' ? 2 : 1))
  let r = Math.random() * w.reduce((a, b) => a + b, 0), pick = traps[0]
  for (let i = 0; i < traps.length; i++) { r -= w[i]; if (r <= 0) { pick = traps[i]; break } }
  const lines = pool.filter((e) => e.trap.id === pick.id)
  const e = lines[Math.floor(Math.random() * lines.length)]
  return { trapId: pick.id, san: e.trap.lines[e.li].san[e.k] }
}

// Thế hiện tại có nằm trên biến của bẫy `id` và CHƯA qua nước sa bẫy? (để tạm tắt "nhắc nước hớ")
export function trapLive(fen, id) {
  return (INDEX.get(posKey(fen)) || []).some((e) => e.trap.id === id && e.k <= e.trap.lines[e.li].mistake)
}

// Đã sa bẫy nào trong số `ids`? (khoá các thế đã qua trong ván)
export function fellInto(keys, ids) {
  const set = keys instanceof Set ? keys : new Set(keys)
  return ids.find((id) => TRAP_BY_ID[id]?.lines.some((l) => set.has(l.fellKey))) || null
}

export function gameKeys(chess) {
  const h = chess.history({ verbose: true })
  return [posKey(h[0]?.before || chess.fen()), ...h.map((m) => posKey(m.after))]
}

// Báo cáo sau ván cho từng bẫy máy đã giăng: sa bẫy / né được / rẽ sớm
export function trapReport(keys, ids) {
  const set = new Set(keys)
  return ids.map((id) => {
    const t = TRAP_BY_ID[id]
    let best = null
    t.lines.forEach((l, li) => {
      let depth = 0
      while (depth < l.keys.length && set.has(l.keys[depth])) depth++
      const fell = set.has(l.fellKey)
      const reached = set.has(l.keys[l.mistake])
      const score = (fell ? 1000 : 0) + (reached ? 500 : 0) + depth
      if (!best || score > best.score) best = { li, depth, fell, reached, score }
    })
    const status = best.fell ? 'fell' : best.reached ? 'dodged' : 'early'
    return { id, trap: t, li: best.li, line: t.lines[best.li], status, depth: best.depth }
  }).filter((x) => x.status !== 'early' || x.depth >= 5) // rẽ ngay từ 1–2 nước đầu thì chưa tính là gặp bẫy
}

// Bẫy mà NGƯỜI CHƠI (màu `color`) có thể giăng trong khai cuộc vừa đánh: khớp nhiều nước đầu nhất
export function trapsForYou(keys, color, n = 2) {
  const set = new Set(keys)
  return DATA.filter((t) => t.side === color).map((t) => {
    const d = Math.max(...t.lines.map((l) => { let k = 0; while (k < l.keys.length && set.has(l.keys[k])) k++; return k }))
    return { t, d }
  }).filter((x) => x.d >= 2).sort((a, b) => b.d - a.d).slice(0, n).map((x) => x.t)
}

export const newTrapsLeft = (s = getState()) => Math.max(0, (s.settings.newTrapsPerDay ?? 3) - newStartedToday('trap', s))
export const unseenTraps = (s = getState()) => DATA.filter((t) => !reviewOf('trap', t.id, s))
