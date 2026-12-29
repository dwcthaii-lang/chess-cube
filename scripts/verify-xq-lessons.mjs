// Kiểm tra mọi thế cờ & bài tập trong src/data/xqLessons.js bằng luật cờ (và máy cờ với bài có best: true)
// Dùng: node scripts/verify-xq-lessons.mjs [-v]
import { XQ_LESSONS, XQ_TRACKS } from '../src/data/xqLessons.js'
import { stepFen, goodMoves, pickAnswers, pieceDests, soloBest, isExercise, checkers } from '../src/lib/xqLesson.js'
import { Position, rootScores, moveVi, parseUci, sqName, START_FEN } from '../src/lib/xiangqi.js'

const verbose = process.argv.includes('-v')
let bad = 0, ex = 0, boards = 0
const SQ = /^[a-i][0-9]$/
// Quân có đứng được ở ô đó theo luật không (Sĩ/Tượng/Tướng/Tốt)
const ADV = ['d0', 'f0', 'e1', 'd2', 'f2'], ELE = ['c0', 'g0', 'a2', 'e2', 'i2', 'c4', 'g4']
const placeOk = (t, c, sq) => {
  const r = c === 'w' ? Number(sq[1]) : 9 - Number(sq[1]), s = sq[0] + r
  if (t === 'a') return ADV.includes(s)
  if (t === 'b') return ELE.includes(s)
  if (t === 'k') return 'def'.includes(sq[0]) && r <= 2
  if (t === 'p') return r >= 5 || (r >= 3 && 'acegi'.includes(sq[0]))
  return true
}
const ids = new Set()
for (const l of XQ_LESSONS) {
  if (ids.has(l.id) || !XQ_TRACKS.some((t) => t.id === l.track)) { bad++; console.log('❌ id/track', l.id) }
  ids.add(l.id)
  if (!l.steps.some(isExercise)) { bad++; console.log('❌ bài không có bài tập', l.id) }
  l.steps.forEach((st, i) => {
    const err = (...m) => { bad++; console.log(`❌ ${l.id} bước ${i + 1} (${st.kind}):`, ...m) }
    const say = (...m) => verbose && console.log(`   ${l.id} ${i + 1} ${st.kind}:`, ...m)
    try {
      if (isExercise(st)) ex++
      const words = JSON.stringify([st.text, st.q, st.why, st.wrong, st.options, st.notes])
      if (/\b[a-i][0-9]\b/.test(words)) err('lời giảng dùng tên ô nội bộ', words.match(/\b[a-i][0-9]\b/)[0])
      if (st.kind === 'quiz' && !(st.options[st.a] && st.why)) err('đáp án quiz')
      if (st.kind === 'line') {
        const p = new Position(START_FEN)
        for (const u of st.moves) if (!p.moveByUci(u)) err('nước sai', u)
        const mine = st.moves.filter((_, k) => (k % 2 === 0) === (st.side === 'w'))
        if (mine.length !== st.notes.length) err('số lời giảng ≠ số nước')
        const q = new Position(START_FEN)
        let k = 0
        st.moves.forEach((u, n) => { const vi = moveVi(q, parseUci(u)); if ((n % 2 === 0) === (st.side === 'w')) { if (!st.notes[k].startsWith(`**${vi}**`)) err('ký hiệu', vi, st.notes[k]); k++ } q.moveByUci(u) })
        return
      }
      if (!st.board) return
      boards++
      const fen = stepFen(st), p = new Position(fen)
      for (let s = 0; s < 90; s++) { const q = p.get(s); if (q && !placeOk(q.type, q.color, sqName(s))) err('quân đứng sai chỗ', q.type, sqName(s)) }
      if (p.inCheck(p.turn ^ 1)) err('bên không tới lượt đang bị chiếu / lộ mặt Tướng')
      const chk = p.inCheck() ? sqName(p.king[p.turn]) : undefined
      if (st.kind === 'info' && chk !== st.check) err('trạng thái chiếu', chk, 'khai báo', st.check)
      for (const s of [...(st.marks || []), ...(st.targets || []), ...(st.shapes || []).flatMap((x) => [x.orig, x.dest].filter(Boolean))]) if (!SQ.test(s)) err('ô lỗi', s)
      if (st.dests && !pieceDests(fen, st.dests).length) err('dests rỗng')
      const e = st.expect || {}, legal = [0, 1].flatMap((side) => p.legal(side)).map((m) => sqName(m & 127) + sqName(m >> 7))
      if ('mate' in e && p.isMate() !== e.mate) err('expect.mate')
      if ('check' in e && p.inCheck() !== e.check) err('expect.check')
      for (const u of e.can || []) if (!legal.includes(u)) err('phải đi được', u)
      for (const u of e.cannot || []) if (legal.includes(u)) err('phải KHÔNG đi được', u)
      if (st.kind === 'tap') { const d = pieceDests(fen, st.piece); say(d.join(' ')); if (d.length < 2) err('quá ít điểm') }
      if (st.kind === 'pick') { const a = pickAnswers(st); say(a.join(' ')); if (!a.length) err('không có đáp án') }
      if (st.kind === 'collect') {
        const b = soloBest(fen, st.piece, st.targets); say(b?.join(' '))
        if (!b) err('không giải được')
        if (st.targets.some((t) => !p.get(t))) err('mục tiêu trống')
      }
      if (st.kind === 'move') {
        const g = goodMoves(st), all = p.legal().length
        say(`${g.length}/${all}:`, g.join(' '), chk ? `(bị chiếu bởi ${checkers(fen)})` : '')
        if (!g.length || g.length === all && all > 1) err('đáp án', g.length, '/', all)
        if (Array.isArray(st.goal) && g.length !== st.goal.length) err('nước trong goal không hợp lệ')
        if (st.vi && moveVi(p, parseUci(st.goal[0])) !== st.vi) err('ký hiệu', st.vi)
        if (st.best) { const r = rootScores(p, 5, 20000), top = r[0].score, w = r.find((x) => x.move === g[0]).score; say('máy:', r.slice(0, 3).map((x) => x.move + ' ' + x.score).join(', ')); if (top - w > 30) err('không phải nước tốt nhất', g[0], w, 'vs', r[0].move, top) }
      }
    } catch (x) { err(x.message) }
  })
}
console.log(`${XQ_LESSONS.length} bài, ${boards} thế cờ, ${ex} bài tập:`, bad ? `❌ ${bad} lỗi` : '✅ tất cả đúng')
process.exit(bad ? 1 : 0)
