// GIẢI THẾ CỜ TỪ ẢNH: tải / dán ảnh chụp bàn cờ → app tự đọc thế cờ → bạn kiểm tra, sửa nếu đọc sai →
// Stockfish chỉ nước cho bạn; đối thủ đi gì thì bạn nhập lại (đi trên bàn hoặc gõ "e5", "Mf6", "g8f6"…), máy phân tích tiếp.
// Thế cờ ban đầu (nếu có lời giải rõ ràng) và các thế bạn bấm "Lưu" thành bài ôn lặp lại ngắt quãng (type 'puzzle').
import { useEffect, useMemo, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import { Board } from '../components/Board'
import { BoardEditor, START } from '../components/BoardEditor'
import { MoveList, ChessIcon } from '../components/MoveList'
import { PageHeader } from '../components/ui'
import { analyse, scoreOf } from '../lib/engine'
import { destsOf, moveUci, colorVi, NAME_VI } from '../lib/chessx'
import { loadImage, imageDataOf, recognize } from '../lib/boardVision'
import { update, logHistory } from '../lib/store'
import { scheduleReview } from '../lib/review'
import { useHotkeys } from '../lib/hotkeys'

export default function Solve() {
  // stage: upload → edit → coach
  const [stage, setStage] = useState('upload')
  const [img, setImg] = useState(null) // { url, data }
  const [read, setRead] = useState(null) // { placement, flip, count, ms, key }
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState(null)
  const [game, setGame] = useState(null) // { fen, color, key }

  const runRecognize = async (data, flip) => {
    setBusy(true); setErr(null)
    try {
      const t0 = performance.now()
      const r = await recognize(data, flip === undefined ? {} : { flip })
      setRead({ placement: r.placement, flip: r.flip, count: r.count || 0, unsure: r.unsure || [], ms: Math.round(performance.now() - t0), key: Date.now() })
      setStage('edit')
    } catch (e) {
      setErr((e && e.message) || 'Không đọc được ảnh')
      setRead({ placement: '8/8/8/8/8/8/8/8', flip: false, count: 0, key: Date.now() })
      setStage('edit')
    }
    setBusy(false)
  }
  const onFile = async (file) => {
    if (!file || !/^image\//.test(file.type)) { setErr('Hãy chọn một tệp ảnh (PNG, JPG…).'); return }
    const url = URL.createObjectURL(file)
    try {
      const im = await loadImage(url)
      const data = imageDataOf(im)
      setImg({ url, data })
      await runRecognize(data)
    } catch (e) { setErr(e.message) }
  }

  // dán ảnh bằng Ctrl+V ở bất kỳ đâu trên trang (khi đang ở bước tải ảnh)
  useEffect(() => {
    if (stage !== 'upload') return
    const onPaste = (e) => { const f = [...(e.clipboardData?.files || [])].find((x) => /^image\//.test(x.type)); if (f) { e.preventDefault(); onFile(f) } }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [stage])

  if (stage === 'coach' && game) return (
    <Coach key={game.key} fen={game.fen} color={game.color} imgUrl={img?.url}
      onEdit={(fen) => { setRead({ placement: fen.split(' ')[0], flip: game.color === 'b', count: 0, key: Date.now(), turn: fen.split(' ')[1] }); setStage('edit') }}
      onExit={() => { setStage('upload'); setGame(null); setImg(null); setRead(null) }} />
  )

  if (stage === 'edit' && read) {
    const me = read.flip ? 'b' : 'w'
    const aside = (
      <div className="card space-y-2">
        {img && <img src={img.url} alt="Ảnh thế cờ" className="max-h-64 w-full rounded-xl object-contain bg-slate-50" />}
        {err ? <div className="rounded-xl bg-amber-50 p-2.5 text-sm text-amber-800">⚠️ {err} – hãy tự xếp quân theo ảnh.</div>
          : img && <div className="text-sm text-slate-600">🔎 Đã đọc được <b>{read.count}</b> quân. <b>So kỹ với ảnh</b> và sửa chỗ sai (kéo quân, hoặc chọn quân ở khay rồi bấm ô) trước khi nhờ Stockfish.{read.unsure?.length ? <> Các ô <b className="text-amber-600">khoanh vàng</b> ({read.unsure.join(', ')}) là chỗ app chưa chắc, xem kỹ nhất.</> : null}</div>}
        {img && !err && <button className="btn-ghost !py-1.5 text-sm" disabled={busy} onClick={() => runRecognize(img.data, !read.flip)}>🔄 Bàn bị ngược? Đọc lại với {read.flip ? 'Trắng' : 'Đen'} ở dưới</button>}
      </div>
    )
    return (
      <div>
        <PageHeader title="📷 Giải thế cờ từ ảnh · Kiểm tra thế cờ" subtitle="Chọn bên bạn cầm và bên đi tiếp, rồi bấm “Nhờ Stockfish giải”." />
        <BoardEditor key={read.key} marks={read.unsure} initialFen={`${read.placement} ${read.turn || me}`} initialColor={me} aside={aside}
          title="✏️ Thế cờ đọc từ ảnh" startLabel="🤖 Nhờ Stockfish giải" opponentHint="Stockfish chỉ nước cho bên bạn; nước của đối thủ thì bạn nhập lại."
          onCancel={() => { setStage('upload'); setRead(null) }}
          onStart={({ fen, color }) => { setGame({ fen, color, key: Date.now() }); setStage('coach') }} />
      </div>
    )
  }

  return (
    <div>
      <PageHeader title="📷 Giải thế cờ từ ảnh" subtitle="Gửi ảnh chụp bàn cờ (chess.com, lichess, sách, ảnh chụp màn hình…). App đọc thế cờ, bạn kiểm tra lại, rồi Stockfish chỉ bạn từng nước; đối thủ đi gì bạn nhập vào, máy phân tích tiếp." />
      <UploadBox busy={busy} onFile={onFile} />
      {err && <div className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">⚠️ {err}</div>}
      <div className="card mt-4 space-y-2 text-sm text-slate-600">
        <div className="font-semibold text-slate-800">Mẹo để app đọc đúng</div>
        <ul className="list-disc space-y-1 pl-5">
          <li>Ảnh chụp màn hình thẳng, thấy đủ 8×8 ô là tốt nhất. Ảnh chụp bằng camera nghiêng hoặc mờ thì đọc kém hơn – cứ sửa lại ở bước sau.</li>
          <li>App đọc trong máy của bạn, ảnh không gửi đi đâu cả.</li>
          <li>Không có ảnh? Bấm <b>Tự xếp bàn cờ</b> rồi đặt quân bằng tay.</li>
        </ul>
        <button className="btn-ghost" onClick={() => { setImg(null); setErr(null); setRead({ placement: START, flip: false, count: 0, key: Date.now() }); setStage('edit') }}>✏️ Tự xếp bàn cờ</button>
      </div>
    </div>
  )
}

function UploadBox({ busy, onFile }) {
  const [over, setOver] = useState(false)
  const input = useRef(null)
  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); onFile(e.dataTransfer.files?.[0]) }}
      onClick={() => !busy && input.current?.click()}
      className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-8 text-center transition ${over ? 'border-indigo-500 bg-indigo-50' : 'border-slate-300 bg-white hover:border-indigo-400 hover:bg-indigo-50/40'}`}>
      <div className="text-5xl">{busy ? '⏳' : '📷'}</div>
      <div className="text-lg font-semibold">{busy ? 'Đang đọc thế cờ…' : 'Bấm để chọn ảnh hoặc chụp ảnh'}</div>
      <div className="text-sm text-slate-500">hoặc kéo thả ảnh vào đây · hoặc dán ảnh bằng <span className="kbd">Ctrl</span>+<span className="kbd">V</span></div>
      <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = '' }} />
    </div>
  )
}

// ───── Đọc nước người dùng gõ ─────
// Nhận: SAN (e5, Nf6, Bxc4, O-O, 0-0), chữ thường (nf6), chữ Việt (Mf6 = Mã, Xa1 = Xe, Hd1 = Hậu, Vg1 = Vua, Tc4 = Tượng),
// toạ độ (g8f6, g8-f6, g8 f6, e7e8q).
const VI2EN = { M: 'N', X: 'R', H: 'Q', V: 'K', T: 'B' }
export function parseMove(fen, text) {
  let t = String(text || '').trim().replace(/[!?+#]/g, '').replace(/\s+/g, ' ')
  if (!t) return null
  t = t.replace(/0/g, 'O').replace(/^o-o(-o)?$/i, (m) => m.toUpperCase())
  const tries = []
  const co = t.match(/^([a-h][1-8])\s*[-x: ]?\s*([a-h][1-8])\s*=?([qrbnQRBN])?$/i)
  if (co) tries.push({ from: co[1].toLowerCase(), to: co[2].toLowerCase(), promotion: (co[3] || 'q').toLowerCase() })
  const san = t.replace(/\s/g, '')
  tries.push(san)
  if (/^[mxhvt]/i.test(san) && VI2EN[san[0].toUpperCase()]) tries.push(VI2EN[san[0].toUpperCase()] + san.slice(1))
  if (/^[nbrqk]/.test(san)) tries.push(san[0].toUpperCase() + san.slice(1))
  if (/^[ACDEFGH][1-8x]/.test(san)) tries.push(san[0].toLowerCase() + san.slice(1))
  for (const m of tries) {
    const c = new Chess(fen)
    try { const r = c.move(m); if (r) return r } catch {}
  }
  return null
}

// Mô tả nước đi bằng tiếng Việt
function moveVi(m) {
  if (!m) return ''
  if (m.flags.includes('k')) return 'Nhập thành cánh Vua'
  if (m.flags.includes('q')) return 'Nhập thành cánh Hậu'
  let s = `${NAME_VI[m.piece]} ${m.from} → ${m.to}`
  if (m.captured) s += `, ăn ${NAME_VI[m.captured]}`
  if (m.promotion) s += `, phong ${NAME_VI[m.promotion]}`
  if (m.san.includes('#')) s += ' – chiếu hết!'
  else if (m.san.includes('+')) s += ' – chiếu'
  return s
}
function pvText(fen, pv, n = 8) {
  const c = new Chess(fen)
  const out = []
  for (const u of pv.slice(0, n)) {
    const no = Number(c.fen().split(' ')[5]), w = c.turn() === 'w'
    const m = moveUci(c, u)
    if (!m) break
    out.push((w ? `${no}. ` : out.length === 0 ? `${no}… ` : '') + m.san)
  }
  return out.join(' ')
}
// Đánh giá theo góc nhìn của bạn
function evalVi(a, mine) {
  if (!a) return null
  if (a.mate != null) {
    const m = mine ? a.mate : -a.mate
    return m > 0 ? { text: `Bạn chiếu hết được trong ${m} nước!`, tone: 'text-emerald-700', short: `#${m}` } : { text: `Cẩn thận: đối thủ có thể chiếu hết bạn trong ${-m} nước.`, tone: 'text-rose-700', short: `#-${-m}` }
  }
  const v = (mine ? a.cp : -a.cp) / 100
  const abs = Math.abs(v).toFixed(1).replace('.', ',')
  const short = (v > 0 ? '+' : '') + v.toFixed(1)
  if (Math.abs(v) < 0.3) return { text: 'Thế cờ cân bằng.', tone: 'text-slate-700', short }
  const lvl = Math.abs(v) >= 3 ? 'thắng thế rõ' : Math.abs(v) >= 1 ? 'có ưu thế' : 'nhỉnh hơn một chút'
  return v > 0 ? { text: `Bạn ${lvl} (hơn khoảng ${abs} Tốt).`, tone: 'text-emerald-700', short } : { text: `Đối thủ ${lvl} (hơn khoảng ${abs} Tốt).`, tone: 'text-rose-700', short }
}
const puzzleId = (fen) => 'img-' + fen.split(' ').slice(0, 2).join('').replace(/[^a-zA-Z0-9]/g, '').slice(-28)

// Lưu thế cờ (bên đi tiếp là bạn) thành bài ôn. Chiếu hết ngắn → lưu cả chuỗi nước; còn lại → nước tốt nhất.
function savePuzzle(fen, best, title) {
  const moves = best.mate > 0 && best.mate <= 3 ? best.pv.slice(0, 2 * best.mate - 1) : [best.move]
  const id = puzzleId(fen)
  const data = { id, fen, lastMove: null, moves, theme: best.mate > 0 && best.mate <= 3 ? `mateIn${best.mate}` : 'myPosition', rating: 1200, source: 'mine' }
  update((s) => { s.puzzles[id] = { ...(s.puzzles[id] || { attempts: 0 }), data } })
  scheduleReview('puzzle', id, 1, title)
  return id
}

// ───── Stockfish hướng dẫn từng nước ─────
function Coach({ fen: startFen, color, imgUrl, onEdit, onExit }) {
  const [line, setLine] = useState([]) // các nước đã đi (verbose của chess.js) kèm fenBefore
  const [, force] = useState(0)
  const cache = useRef(new Map()) // fen → kết quả analyse
  const [deep, setDeep] = useState(0)
  const [orient, setOrient] = useState(color === 'w' ? 'white' : 'black')
  const [text, setText] = useState('')
  const [inputErr, setInputErr] = useState(null)
  const [saved, setSaved] = useState({}) // fen → true
  const autoSaved = useRef(false)
  const chatEnd = useRef(null)

  const fen = line.length ? line[line.length - 1].fenAfter : startFen
  const chess = useMemo(() => new Chess(fen), [fen])
  const turn = chess.turn()
  const mine = turn === color
  const over = chess.isGameOver()
  const ana = cache.current.get(fen)
  const best = ana?.[0]

  // phân tích thế hiện tại (1,5 giây; "Phân tích sâu hơn" = 6 giây)
  useEffect(() => {
    if (over) return
    const want = deep ? 6000 : 1500
    const have = cache.current.get(fen)
    if (have && have.ms >= want) return
    let alive = true
    analyse(fen, { multipv: 3, movetime: want }).then((r) => {
      r.ms = want
      cache.current.set(fen, r)
      if (alive) force((x) => x + 1)
    })
    return () => { alive = false }
  }, [fen, deep])
  useEffect(() => { chatEnd.current?.scrollIntoView({ block: 'nearest' }) }, [line.length, !!best])

  // thế ban đầu có lời giải rõ (hơn hẳn nước thứ 2) → tự lưu vào ôn tập
  useEffect(() => {
    if (autoSaved.current || line.length || !best || !mine) return
    const second = ana[1]
    const clear = (best.mate != null && best.mate > 0) || !second || scoreOf(best) - scoreOf(second) >= 150
    if (!clear) return
    autoSaved.current = true
    savePuzzle(startFen, best, 'Thế cờ từ ảnh')
    setSaved((s) => ({ ...s, [startFen]: 'auto' }))
    logHistory('chess', 'Giải thế cờ từ ảnh (đã lưu để ôn)')
  }, [best])

  const play = (m) => {
    const c = new Chess(fen)
    const r = typeof m === 'string' ? moveUci(c, m) : (() => { try { return c.move(m) } catch { return null } })()
    if (!r) return false
    setLine((l) => [...l, { ...r, fenBefore: fen, fenAfter: c.fen() }])
    setInputErr(null); setDeep(0)
    return true
  }
  const onMove = (from, to) => {
    const pc = chess.get(from)
    play(from + to + (pc?.type === 'p' && (to[1] === '8' || to[1] === '1') ? 'q' : ''))
  }
  const submit = (e) => {
    e?.preventDefault()
    const m = parseMove(fen, text)
    if (!m) { setInputErr(`Không hiểu nước “${text}” hoặc nước không hợp lệ cho bên ${colorVi(turn)}. Ví dụ: e5, Nf6 (hoặc Mf6), exd5, O-O, g8f6.`); return }
    play(m.lan || m.from + m.to + (m.promotion || ''))
    setText('')
  }
  const undo = () => { setLine((l) => l.slice(0, -1)); setDeep(0) }
  const playBest = () => best && play(best.move)
  useHotkeys({ Enter: () => mine && playBest(), u: undo, Backspace: undo, f: () => setOrient((o) => (o === 'white' ? 'black' : 'white')) })

  // nhận xét một nước đã đi: so với nước tốt nhất của máy ở thế trước đó
  const judge = (m) => {
    const before = cache.current.get(m.fenBefore)?.[0]
    if (!before) return null
    const u = m.from + m.to + (m.promotion || '')
    if (u === before.move || (m.promotion && before.move.slice(0, 4) === u.slice(0, 4))) return { kind: 'best' }
    const c = new Chess(m.fenAfter)
    const afterA = cache.current.get(m.fenAfter)?.[0]
    const sa = c.isCheckmate() ? 10000 : c.isGameOver() ? 0 : afterA ? -scoreOf(afterA) : null
    if (sa == null) return null
    const drop = Math.max(0, scoreOf(before) - sa)
    return { kind: drop >= 250 ? 'bad' : drop >= 100 ? 'meh' : 'ok', drop, bestSan: moveUci(new Chess(m.fenBefore), before.move)?.san }
  }

  const shapes = []
  if (!over && best) {
    if (mine) {
      shapes.push({ orig: best.move.slice(0, 2), dest: best.move.slice(2, 4), brush: 'green' })
    } else shapes.push({ orig: best.move.slice(0, 2), dest: best.move.slice(2, 4), brush: 'paleBlue' })
  }
  const lastM = line[line.length - 1]
  const ev = evalVi(best, mine)
  const bestMove = best ? moveUci(new Chess(fen), best.move) : null
  const blackFirst = startFen.split(' ')[1] === 'b'
  const rows = line.map((m) => ({ text: m.san, type: m.piece, color: m.color }))

  const resultText = over ? (chess.isCheckmate() ? (mine ? '😞 Bạn bị chiếu hết.' : '🎉 Chiếu hết! Bạn đã thắng thế cờ này.') : '🤝 Hoà (hết nước đi / lặp thế / không đủ quân).') : null

  const save = () => {
    if (!best || !mine) return
    savePuzzle(fen, best, line.length ? `Thế cờ từ ảnh (sau ${line.length} nước)` : 'Thế cờ từ ảnh')
    setSaved((s) => ({ ...s, [fen]: 'manual' }))
  }

  return (
    <div>
      <PageHeader title="📷 Giải thế cờ từ ảnh · Stockfish hướng dẫn" right={<button className="btn-ghost" onClick={onExit}>Ảnh khác</button>} />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,680px)_minmax(300px,1fr)]">
        <div className="flex flex-col items-center gap-2">
          <Board big fen={fen} orientation={orient} turnColor={turn === 'w' ? 'white' : 'black'} dests={over ? null : destsOf(chess)} onMove={onMove}
            lastMove={lastM ? [lastM.from, lastM.to] : null} check={chess.inCheck()} shapes={shapes} />
          <div className="flex flex-wrap justify-center gap-2 text-sm">
            <button className="btn-ghost !py-1.5" onClick={undo} disabled={!line.length}>↶ Lùi 1 nước <span className="kbd">U</span></button>
            <button className="btn-ghost !py-1.5" onClick={() => setOrient((o) => (o === 'white' ? 'black' : 'white'))}>🔄 Lật bàn <span className="kbd">F</span></button>
            <button className="btn-ghost !py-1.5" onClick={() => onEdit(fen)}>✏️ Sửa thế cờ</button>
            {imgUrl && <a className="btn-ghost !py-1.5" href={imgUrl} target="_blank" rel="noreferrer">🖼️ Xem ảnh gốc</a>}
          </div>
        </div>

        <div className="space-y-3">
          {/* hộp thoại với Stockfish */}
          <div className="card space-y-2 !p-4">
            <div className="flex items-center justify-between">
              <div className="font-semibold">💬 Trao đổi với Stockfish</div>
              {ev && <span className={`chip bg-slate-100 text-sm ${ev.tone}`} title="Đánh giá theo phía bạn">{ev.short}</span>}
            </div>
            <div className="max-h-[42vh] space-y-2 overflow-y-auto pr-1 text-[15px]">
              <Bubble who="sf">Bạn cầm <b>{colorVi(color)}</b>. Mũi tên <b className="text-emerald-700">xanh lá</b> là nước máy chỉ cho bạn; mũi tên <b className="text-sky-600">xanh nhạt</b> là nước máy đoán đối thủ sẽ đi.</Bubble>
              {line.map((m, i) => {
                const j = judge(m)
                const meMove = m.color === color
                return (
                  <div key={i} className="space-y-1">
                    <Bubble who={meMove ? 'me' : 'opp'}><ChessIcon type={m.piece} color={m.color} size={22} /> <b>{m.san}</b> <span className="text-slate-500">· {moveVi(m)}</span></Bubble>
                    {j && j.kind !== 'ok' && (
                      <Bubble who="sf" small>
                        {meMove
                          ? j.kind === 'best' ? '👍 Đúng nước tốt nhất.' : j.kind === 'meh' ? `🤏 Chưa phải nước tốt nhất (mất ~${(j.drop / 100).toFixed(1)}), nên đi ${j.bestSan}.` : `⚠️ Nước này hớ (mất ~${(j.drop / 100).toFixed(1)})! Nước đúng là ${j.bestSan}. Bấm “Lùi 1 nước” để đi lại.`
                          : j.kind === 'best' ? 'Đối thủ đi đúng nước máy đoán.' : j.kind === 'meh' ? `Đối thủ đi chưa chính xác (tốt hơn là ${j.bestSan}).` : `🎯 Đối thủ đi hớ (tốt hơn là ${j.bestSan}) – cơ hội cho bạn!`}
                      </Bubble>
                    )}
                  </div>
                )
              })}
              {over ? <Bubble who="sf"><b>{resultText}</b></Bubble> : !best ? (
                <Bubble who="sf"><span className="animate-pulse">🤖 Đang phân tích…</span></Bubble>
              ) : mine ? (
                <Bubble who="sf">
                  <div>Bạn nên đi: <b className="text-lg text-emerald-700">{bestMove?.san}</b> <span className="text-slate-600">· {moveVi(bestMove)}</span></div>
                  <div className={`text-sm ${ev.tone}`}>{ev.text}</div>
                  <div className="mt-1 text-xs text-slate-500">Dự tính: {pvText(fen, best.pv)}</div>
                  {ana.length > 1 && <div className="mt-1 text-xs text-slate-500">Nước khác: {ana.slice(1).map((a) => `${moveUci(new Chess(fen), a.move)?.san} (${evalVi(a, true).short})`).join(', ')}</div>}
                </Bubble>
              ) : (
                <Bubble who="sf">
                  <div>Tới lượt <b>đối thủ</b> ({colorVi(turn)}). Đối thủ đi nước nào? Đi trên bàn cờ hoặc gõ vào ô bên dưới.</div>
                  <div className="text-xs text-slate-500">Máy đoán đối thủ sẽ đi {bestMove?.san} ({moveVi(bestMove)}). {ev && <span className={ev.tone}>{ev.text}</span>}</div>
                </Bubble>
              )}
              <div ref={chatEnd} />
            </div>
            {!over && (
              <form onSubmit={submit} className="flex gap-2 pt-1">
                <input value={text} onChange={(e) => { setText(e.target.value); setInputErr(null) }} autoCapitalize="off" autoCorrect="off" spellCheck={false}
                  placeholder={mine ? 'Nước của bạn (hoặc bấm “Đi nước này”)' : 'Nước của đối thủ, vd: e5, Nf6, Mf6, g8f6'}
                  className="min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-2 text-base focus:border-indigo-500 focus:outline-none" />
                <button className="btn-primary" type="submit" disabled={!text.trim()}>Gửi</button>
              </form>
            )}
            {inputErr && <div className="text-sm text-rose-700">{inputErr}</div>}
            <div className="flex flex-wrap gap-2">
              {!over && mine && best && <button className="btn-primary" onClick={playBest}>✅ Đi nước này <span className="kbd !bg-indigo-500 !text-white !border-indigo-400">Enter</span></button>}
              {!over && !mine && best && <button className="btn-ghost" onClick={playBest}>🤖 Cho máy đi thay đối thủ</button>}
              {!over && best && !deep && <button className="btn-ghost" onClick={() => setDeep(1)}>🔬 Phân tích sâu hơn</button>}
              {!over && deep && !(ana?.ms >= 6000) ? <span className="self-center text-sm text-slate-500 animate-pulse">Đang phân tích sâu…</span> : null}
            </div>
          </div>

          <div className="card space-y-2 !p-4">
            <div className="flex flex-wrap items-center gap-2">
              <button className="btn-ghost" disabled={!mine || !best || over || !!saved[fen]} onClick={save}>📅 Lưu thế này để ôn</button>
              <span className="text-xs text-slate-500">
                {saved[fen] === 'auto' ? '✅ Thế cờ ban đầu đã tự lưu vào Ôn tập – mai ôn lại.' : saved[fen] ? '✅ Đã lưu – sẽ xuất hiện trong Ôn tập hôm sau.' : !mine ? 'Lưu được khi tới lượt bạn.' : 'Lưu thành bài “Thế cờ” để ôn lặp lại ngắt quãng.'}
              </span>
            </div>
            <MoveList moves={blackFirst ? [null, ...rows] : rows} firstLabel="Trắng" secondLabel="Đen" icon={(m) => <ChessIcon type={m.type} color={m.color} />} empty="Chưa đi nước nào." />
          </div>
        </div>
      </div>
    </div>
  )
}

function Bubble({ who, small, children }) {
  const style = who === 'me' ? 'ml-8 bg-indigo-50 border-indigo-200' : who === 'opp' ? 'ml-8 bg-amber-50 border-amber-200' : 'mr-6 bg-slate-50 border-slate-200'
  const label = who === 'me' ? '🧑 Bạn' : who === 'opp' ? '👤 Đối thủ' : '🤖 Stockfish'
  return (
    <div className={`rounded-2xl border px-3 py-2 ${style} ${small ? 'text-sm' : ''}`}>
      {!small && <div className="mb-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">{label}</div>}
      <div className="leading-relaxed">{children}</div>
    </div>
  )
}
