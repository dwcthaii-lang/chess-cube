// Bài học cờ tướng: dựng thế cờ từ chuỗi ngắn, chấm bài tập bằng chính luật cờ (không ghi đáp án tay khi tính được).
// Dùng chung cho trang học (src/modules/xq/XqLearn.jsx) và script kiểm tra (scripts/verify-xq-lessons.mjs).
import { Position, START_FEN, destsOf, hangingPieces, mateMoves, sqName } from './xiangqi.js'

export const EXERCISES = ['names', 'quiz', 'tap', 'pick', 'move', 'collect', 'line']
export const isExercise = (st) => EXERCISES.includes(st.kind)

// "Kf0 Rb3 kd9 pa6" → FEN. Chữ HOA = Đỏ, thường = Đen; turn 'w' | 'b'. 'start' = thế ban đầu.
export function xqFen(text, turn = 'w') {
  if (text === 'start') return START_FEN.replace(' w ', ` ${turn} `)
  if (text.includes('/')) return `${text} ${turn} - - 0 1`
  const at = {}
  for (const x of text.trim().split(/\s+/)) {
    const sq = x.slice(1)
    if (!/^[KABNRCPkabnrcp][a-i][0-9]$/.test(x) || at[sq]) throw new Error('Quân lỗi: ' + x)
    at[sq] = x[0]
  }
  const rows = []
  for (let r = 9; r >= 0; r--) {
    let row = '', e = 0
    for (const f of 'abcdefghi') { const p = at[f + r]; if (!p) e++; else { if (e) row += e; e = 0; row += p } }
    rows.push(row + (e || ''))
  }
  return `${rows.join('/')} ${turn} - - 0 1`
}

export const stepFen = (st) => (st.board ? xqFen(st.board, st.turn) : null)

// Các điểm quân ở `sq` đi được (đúng luật, gồm cả luật hai Tướng đối mặt)
export const pieceDests = (fen, sq) => destsOf(new Position(fen)).get(sq) || []

// Các quân đối phương đang chiếu Tướng của bên tới lượt
export function checkers(fen) {
  const p = new Position(fen), k = p.king[p.turn]
  return p.gen(p.turn ^ 1, true).filter((m) => m >> 7 === k).map((m) => sqName(m & 127))
}

// Đáp án của bài "bấm vào quân…"
export function pickAnswers(st) {
  const fen = stepFen(st), p = new Position(fen)
  if (st.answer === 'checkers') return checkers(fen)
  if (st.answer === 'hanging') return hangingPieces(p, p.turnColor()).map((h) => h.sq)
  if (st.answer.piece) { // mọi quân cùng loại, cùng màu
    const { type, color } = st.answer.piece, out = []
    for (let s = 0; s < 90; s++) { const q = p.get(s); if (q && q.type === type && q.color === color) out.push(sqName(s)) }
    return out
  }
  return st.answer
}

// Nước `u` có đạt yêu cầu của bài không?
export function moveOk(st, u) {
  const fen = stepFen(st)
  const p = new Position(fen), me = p.turnColor(), from = u.slice(0, 2), to = u.slice(2, 4)
  const chk = checkers(fen), isKing = p.get(from)?.type === 'k'
  const info = p.moveByUci(u)
  if (!info) return false
  if (Array.isArray(st.goal)) return st.goal.includes(u)
  switch (st.goal) {
    case 'mate': return p.isMate()
    case 'check': return p.inCheck()
    case 'king': return isKing
    case 'block': return !isKing && !chk.includes(to)
    case 'captureChecker': return chk.includes(to)
    case 'capture': return !!info.captured
    case 'safe': return !mateMoves(p, 1).length && !hangingPieces(p, me).some((h) => 'rnc'.includes(h.type))
    default: throw new Error('goal lạ: ' + st.goal)
  }
}
export const goodMoves = (st) => {
  const out = []
  for (const [f, tos] of destsOf(new Position(stepFen(st)))) for (const t of tos) if (moveOk(st, f + t)) out.push(f + t)
  return out
}

// ── Bài "ăn hết mục tiêu": chỉ một quân của mình đi, đối phương đứng yên ──
export function soloDests(fen, sq) {
  const p = new Position(fen)
  return pieceDests(fen, sq).filter((t) => p.get(t)?.type !== 'k')
}
export function soloMove(fen, from, to) {
  const p = new Position(fen), turn = p.turnColor()
  p.moveByUci(from + to)
  return p.fen().replace(/ [wb] /, ` ${turn} `)
}
// Đường ngắn nhất (tìm theo chiều rộng): mảng các điểm đến, hoặc null
export function soloBest(fen, from, targets, max = 8) {
  let layer = [{ fen, sq: from, left: targets, path: [] }]
  const seen = new Set()
  for (let d = 0; d < max; d++) {
    const next = []
    for (const n of layer) for (const t of soloDests(n.fen, n.sq)) {
      const left = n.left.filter((x) => x !== t), path = [...n.path, t]
      if (!left.length) return path
      const f = soloMove(n.fen, n.sq, t), key = f + t
      if (!seen.has(key)) { seen.add(key); next.push({ fen: f, sq: t, left, path }) }
    }
    layer = next
  }
  return null
}

// Điểm 0–5 cho lịch ôn: tính theo tỉ lệ bài tập đúng ngay lần đầu
export function lessonGrade(ok, total) {
  const r = total ? ok / total : 1
  return r === 1 ? 5 : r >= 0.75 ? 4 : r >= 0.5 ? 3 : 2
}
