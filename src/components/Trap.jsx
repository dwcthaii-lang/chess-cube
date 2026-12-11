// Bẫy khai cuộc: xem từng nước của biến bẫy, và luyện HOÁ GIẢI (đứng ở thế trước nước sa bẫy, tìm nước an toàn)
import { useMemo, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import { Board } from './Board'
import { destsOf, moveUci, colorVi } from '../lib/chessx'
import { analyse, scoreOf } from '../lib/engine'
import { KIND_VI } from '../lib/traps'
import { useHotkeys } from '../lib/hotkeys'

// Danh sách nước của biến, tô nước sa bẫy
export function TrapLine({ line, upto, onPick }) {
  return (
    <div className="flex flex-wrap gap-x-1 gap-y-0.5 text-sm leading-6">
      {line.san.map((san, k) => (
        <button key={k} onClick={() => onPick?.(k + 1)} className={`rounded px-1 ${k === line.mistake ? 'bg-rose-100 font-bold text-rose-700' : ''} ${upto === k + 1 ? 'ring-2 ring-indigo-400' : ''}`}>
          {k % 2 === 0 && <span className="text-slate-400">{k / 2 + 1}.</span>}{san}{k === line.mistake ? '??' : ''}
        </button>
      ))}
    </div>
  )
}

// Xem bẫy từng nước (← →). startAt: số nước hiện sẵn
export function TrapViewer({ trap, li = 0, onLine, startAt, small = false }) {
  const line = trap.lines[li]
  const [ply, setPly] = useState(startAt ?? line.mistake)
  const c = useMemo(() => { const x = new Chess(); line.san.slice(0, ply).forEach((m) => x.move(m)); return x }, [line, ply])
  const h = c.history({ verbose: true })
  const lm = h[h.length - 1]
  const go = (p) => setPly(Math.max(0, Math.min(line.san.length, p)))
  useHotkeys({ ArrowLeft: () => go(ply - 1), ArrowRight: () => go(ply + 1) })
  const victim = trap.side === 'w' ? 'b' : 'w'
  const note = ply === line.mistake ? `⚠️ Thế nguy hiểm: ${colorVi(victim)} sắp đi ${line.san[line.mistake]}?? – nên đi ${line.safe.slice(0, 3).join(' / ')}` : ply === line.mistake + 1 ? `❌ ${line.san[line.mistake]}?? – sa bẫy!` : ply === line.san.length ? (c.isCheckmate() ? '♚ Chiếu hết!' : '💥 Bẫy đã sập.') : ''
  return (
    <div className="space-y-2">
      <div className="flex justify-center"><div className={small ? 'w-full max-w-[360px]' : 'w-full max-w-[460px]'}>
        <Board fen={c.fen()} orientation={victim === 'w' ? 'white' : 'black'} viewOnly lastMove={lm ? [lm.from, lm.to] : null} check={c.inCheck()} />
      </div></div>
      {trap.lines.length > 1 && onLine && (
        <div className="flex flex-wrap gap-1 text-xs">{trap.lines.map((_, i) => <button key={i} onClick={() => { onLine(i); setPly(trap.lines[i].mistake) }} className={i === li ? 'btn-primary !px-2 !py-0.5' : 'btn-ghost !px-2 !py-0.5'}>Biến {i + 1}</button>)}</div>
      )}
      <TrapLine line={line} upto={ply} onPick={go} />
      {note && <div className={`text-sm font-medium ${ply === line.mistake ? 'text-amber-700' : 'text-rose-700'}`}>{note}</div>}
      <div className="flex flex-wrap gap-2">
        <button className="btn-ghost !py-1" onClick={() => go(0)}>⏮</button>
        <button className="btn-ghost !py-1" onClick={() => go(ply - 1)}>◀</button>
        <button className="btn-ghost !py-1" onClick={() => go(ply + 1)}>▶</button>
        <button className="btn-ghost !py-1" onClick={() => go(line.san.length)}>⏭</button>
        <button className="btn-ghost !py-1" onClick={() => go(line.mistake)}>⚠️ Chỗ nguy hiểm</button>
      </div>
    </div>
  )
}

export function TrapInfo({ trap }) {
  return (
    <div className="space-y-2 text-sm">
      <div className="text-xs text-slate-500">Bẫy của {colorVi(trap.side)} · {KIND_VI[trap.kind]}</div>
      <p><b>Ý đồ:</b> {trap.idea}</p>
      <p className="rounded-lg bg-emerald-50 p-2 text-emerald-900"><b>🛡️ Cách hoá giải:</b> {trap.fix}</p>
    </div>
  )
}

// Luyện hoá giải: người học cầm bên BỊ BẪY, đứng ở thế trước nước sa bẫy. Đi nước an toàn → đúng.
// onDone({ grade, ok })
export function TrapQuiz({ trap, li, onDone }) {
  const line = trap.lines[li]
  const victim = trap.side === 'w' ? 'b' : 'w'
  const [chess] = useState(() => new Chess(line.fen))
  const [fen, setFen] = useState(line.fen)
  const [last, setLast] = useState(() => { const h = new Chess(); line.san.slice(0, line.mistake).forEach((m) => h.move(m)); const v = h.history({ verbose: true }).pop(); return v ? [v.from, v.to] : null })
  const [status, setStatus] = useState('play') // play | checking | wrong | ok | trapped
  const [msg, setMsg] = useState('')
  const [tries, setTries] = useState(0)
  const [hint, setHint] = useState(false)
  const done = useRef(false)

  const finish = (ok) => {
    if (done.current) return
    done.current = true
    const grade = ok ? (tries === 0 && !hint ? 5 : tries <= 1 ? 3 : 2) : 1
    onDone?.({ ok, grade })
  }
  const reset = () => { const c = new Chess(line.fen); chess.load(line.fen); setFen(c.fen()); setStatus('play') }

  const onMove = async (from, to) => {
    if (status !== 'play' && status !== 'wrong') return
    const pc = chess.get(from)
    const u = from + to + (pc?.type === 'p' && (to[1] === '8' || to[1] === '1') ? 'q' : '')
    const m = moveUci(chess, u)
    if (!m) return
    setFen(chess.fen()); setLast([m.from, m.to])
    if (m.san === line.san[line.mistake]) {
      // sa bẫy: cho xem bẫy sập
      setStatus('trapped'); setMsg(`${m.san}?? – đúng là nước sa bẫy! Xem điều gì xảy ra…`)
      let k = line.mistake + 1
      const step = () => { if (k < line.san.length) { const x = chess.move(line.san[k]); setFen(chess.fen()); setLast([x.from, x.to]); k++; setTimeout(step, 700) } }
      setTimeout(step, 600)
      setTries((x) => x + 1)
      return
    }
    if (line.safe.includes(m.san)) { setStatus('ok'); setMsg(`✅ ${m.san} – an toàn! Bẫy đã bị hoá giải.`); finish(true); return }
    // nước khác: hỏi Stockfish xem có giữ được thế không
    setStatus('checking'); setMsg('🔎 Stockfish đang xem nước của bạn…')
    let good = false
    try {
      const after = chess.isGameOver() ? null : (await analyse(chess.fen(), { depth: 12 }))[0]
      const s = after ? -scoreOf(after) : chess.isCheckmate() ? 10000 : 0
      good = s >= line.best - 100
    } catch {}
    if (good) { setStatus('ok'); setMsg(`✅ ${m.san} cũng an toàn (Stockfish đồng ý). Nước mẫu: ${line.safe.slice(0, 3).join(' / ')}.`); finish(true) }
    else { setTries((x) => x + 1); setStatus('wrong'); setMsg(`✗ ${m.san} chưa ổn – vẫn mất nhiều. Thử lại.`); setTimeout(() => { chess.undo(); setFen(chess.fen()) }, 500) }
  }
  const dests = status === 'play' || status === 'wrong' ? destsOf(chess) : null
  const shapes = hint ? [{ orig: (() => { const x = new Chess(line.fen).move(line.safe[0]); return x.from })(), brush: 'green' }] : []
  return (
    <div className="space-y-3">
      <div className="text-sm"><b>Bạn cầm {colorVi(victim)}.</b> Đối phương vừa giăng bẫy “{trap.name}”. Tìm nước <b>không</b> sa bẫy.</div>
      <div className="flex justify-center"><div className="w-full max-w-[460px]">
        <Board fen={fen} orientation={victim === 'w' ? 'white' : 'black'} turnColor={chess.turn() === 'w' ? 'white' : 'black'} dests={dests} onMove={onMove} lastMove={last} check={chess.inCheck()} shapes={shapes} />
      </div></div>
      {msg && <div className={`text-sm font-semibold ${status === 'ok' ? 'text-emerald-700' : status === 'checking' ? 'text-slate-600' : 'text-rose-700'}`}>{msg}</div>}
      <div className="flex flex-wrap gap-2">
        {(status === 'play' || status === 'wrong') && !hint && <button className="btn-ghost" onClick={() => setHint(true)}>💡 Gợi ý</button>}
        {status === 'trapped' && <button className="btn-primary" onClick={() => { reset(); setMsg('Thử lại: tìm nước an toàn.') }}>↶ Thử lại</button>}
        {status !== 'ok' && <button className="btn-ghost" onClick={() => { setStatus('ok'); setMsg(`Nước hoá giải: ${line.safe.join(' / ')}`); finish(false) }}>Xem đáp án</button>}
      </div>
    </div>
  )
}
