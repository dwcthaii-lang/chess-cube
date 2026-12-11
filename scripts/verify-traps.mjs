// Kiểm tra bộ bẫy khai cuộc (src/data/traps.js) bằng chess.js + Stockfish và sinh src/data/traps.json
// - mọi nước hợp lệ, nước "??" là của bên bị bẫy
// - Stockfish: nước sa bẫy phải mất ≥ 2 điểm (hoặc bị chiếu hết); bẫy 'mate' phải kết thúc bằng chiếu hết
//   (hoặc Stockfish thấy chiếu hết ngay sau biến)
// - tính các nước HOÁ GIẢI (an toàn) tại thế trước nước sa bẫy: lệch ≤ 0.8 so với nước tốt nhất
// Dùng: node scripts/verify-traps.mjs
import { spawn } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { Chess } from 'chess.js'
import { TRAPS } from '../src/data/traps.js'

const ENGINE = new URL('../node_modules/stockfish/bin/stockfish-19-lite-single.js', import.meta.url).pathname
const eng = spawn('node', [ENGINE], { stdio: ['pipe', 'pipe', 'inherit'] })
let buf = '', waiter = null
const lines = []
eng.stdout.on('data', (d) => {
  buf += d
  let i
  while ((i = buf.indexOf('\n')) >= 0) {
    const l = buf.slice(0, i).trim(); buf = buf.slice(i + 1)
    lines.push(l)
    if (waiter && waiter.test(l)) { const w = waiter; waiter = null; w.done([...lines]); lines.length = 0 }
  }
})
const send = (c) => eng.stdin.write(c + '\n')
const until = (re) => new Promise((done) => { waiter = { test: (l) => re.test(l), done } })
async function analyse(fen, { depth = 16, multipv = 1, moves } = {}) {
  send(`setoption name MultiPV value ${multipv}`)
  send(`position fen ${fen}`)
  send(`go depth ${depth}${moves ? ' searchmoves ' + moves.join(' ') : ''}`)
  const out = await until(/^bestmove/)
  const best = {}
  for (const l of out) {
    const m = l.match(/ depth (\d+) .*multipv (\d+) score (cp|mate) (-?\d+).* pv (.+)$/)
    if (!m) continue
    best[m[2]] = { cp: m[3] === 'cp' ? Number(m[4]) : null, mate: m[3] === 'mate' ? Number(m[4]) : null, pv: m[5].split(' ') }
  }
  return Object.keys(best).sort((a, b) => a - b).map((k) => ({ ...best[k], move: best[k].pv[0] }))
}
const score = (x) => (x.mate != null ? (x.mate > 0 ? 10000 - x.mate * 10 : -10000 - x.mate * 10) : x.cp)
const uci = (m) => m.from + m.to + (m.promotion || '')

send('uci'); await until(/^uciok/); send('setoption name Hash value 64'); send('isready'); await until(/^readyok/)

let bad = 0
const out = []
for (const t of TRAPS) {
  const T = { ...t, lines: [] }
  for (const raw of t.lines) {
    const toks = raw.split(/\s+/)
    const mistake = toks.findIndex((x) => x.endsWith('??'))
    const san = toks.map((x) => x.replace(/[?!]+$/, ''))
    const c = new Chess()
    let fen = null, err = null
    for (let k = 0; k < san.length; k++) {
      if (k === mistake) fen = c.fen()
      try { const m = c.move(san[k]); san[k] = m.san } catch { err = `nước ${k + 1} "${san[k]}" không hợp lệ`; break }
    }
    const victim = t.side === 'w' ? 'b' : 'w'
    if (!err && mistake < 0) err = 'thiếu dấu ??'
    if (!err && (mistake % 2 === 0 ? 'w' : 'b') !== victim) err = 'nước ?? không phải của bên bị bẫy'
    let info = ''
    if (!err) {
      const end = c.isCheckmate() ? 'mate' : null
      let endEval = null
      if (!end && !c.isGameOver()) { const [e] = await analyse(c.fen(), { depth: 18 }); endEval = score(e) * (c.turn() === t.side ? 1 : -1) }
      if (t.kind === 'mate' && !end && !(endEval >= 9000)) err = `bẫy chiếu hết nhưng cuối biến chưa thấy chiếu hết (điểm ${endEval})`
      if (t.kind === 'material' && !end && endEval < 250) err = `cuối biến bên giăng bẫy chỉ hơn ${endEval}`
      // nước sa bẫy & nước hoá giải
      const b = new Chess(fen)
      const mm = b.move(san[mistake])
      const multi = await analyse(fen, { depth: 16, multipv: 8 })
      const [bad1] = await analyse(fen, { depth: 16, moves: [uci(mm)] })
      const sBest = score(multi[0]), sBad = score(bad1)
      if (sBest - sBad < 200) err = `nước sa bẫy chỉ mất ${sBest - sBad}`
      const safe = multi.filter((x) => sBest - score(x) <= 80 && score(x) - sBad >= 200 && x.move !== uci(mm)).map((x) => { const z = new Chess(fen); return z.move({ from: x.move.slice(0, 2), to: x.move.slice(2, 4), promotion: x.move[4] }).san })
      info = `best ${safe[0]} (${sBest}) · sa bẫy ${sBad} · an toàn: ${safe.join(' ')}${end ? ' · kết thúc chiếu hết' : ` · cuối biến ${endEval}`}`
      T.lines.push({ san, mistake, fen, safe, best: sBest, trapped: sBad })
    }
    if (err) bad++
    console.log(`${err ? '✗' : '✓'} ${t.id}: ${raw}\n    ${err || info}`)
  }
  out.push(T)
}
eng.kill()
if (bad) { console.log(`\n${bad} biến lỗi – chưa ghi file.`); process.exit(1) }
writeFileSync('src/data/traps.json', JSON.stringify(out, null, 1))
console.log(`\nĐã ghi src/data/traps.json: ${out.length} bẫy, ${out.reduce((n, t) => n + t.lines.length, 0)} biến.`)
