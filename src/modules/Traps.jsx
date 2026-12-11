// BẪY KHAI CUỘC: thư viện bẫy của Trắng và Đen + ôn lặp lại ngắt quãng (luyện hoá giải từng bẫy)
// Bẫy gặp khi đánh với máy (chế độ bẫy) tự vào lịch ôn; học bẫy mới bị giới hạn newTrapsPerDay.
import { useState } from 'react'
import { useStore, logHistory } from '../lib/store'
import { scheduleReview, dueReviews, reviewOf, nextDueLabel } from '../lib/review'
import { TRAPS, TRAP_BY_ID, KIND_VI, newTrapsLeft, unseenTraps } from '../lib/traps'
import { TrapViewer, TrapInfo, TrapQuiz } from '../components/Trap'
import { PageHeader, Progress } from '../components/ui'
import { colorVi } from '../lib/chessx'
import { today } from '../lib/date'

export default function Traps({ mode }) {
  const s = useStore()
  const due = dueReviews(s).filter((r) => r.type === 'trap' && TRAP_BY_ID[r.refId])
  const left = newTrapsLeft(s)
  const perDay = s.settings.newTrapsPerDay ?? 3
  const [session, setSession] = useState(() => (mode === 'review' ? { ids: due.map((r) => r.refId), review: true } : null))
  const [open, setOpen] = useState(() => (mode && TRAP_BY_ID[mode] ? { id: mode } : null))
  const exit = () => { setSession(null); setOpen(null); if (mode) location.hash = '#/traps' }

  if (session) return <Session {...session} onExit={exit} />
  if (open) return <Detail id={open.id} onExit={exit} />

  const group = (side) => TRAPS.filter((t) => t.side === side)
  return (
    <div>
      <PageHeader title="🪤 Bẫy khai cuộc" subtitle="Các bẫy chiếu hết / ăn Hậu nhanh trong khai cuộc, cho cả Trắng và Đen. Bật “Bẫy khai cuộc” khi đánh với máy để Stockfish giăng bẫy bạn; sau ván, bẫy đã gặp vào lịch ôn." />
      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <button disabled={!due.length} onClick={() => setSession({ ids: due.map((r) => r.refId), review: true })} className={`card !p-4 text-left ${due.length ? 'border-rose-300 bg-rose-50 hover:bg-rose-100' : ''}`}>
          <div className="text-sm text-slate-500">Cần ôn hôm nay</div>
          <div className={`text-3xl font-bold ${due.length ? 'text-rose-600' : 'text-emerald-600'}`}>{due.length} bẫy</div>
          {due.length > 0 && <div className="text-sm text-rose-700">Ôn trước khi học bẫy mới →</div>}
        </button>
        <div className="card !p-4">
          <div className="text-sm text-slate-500">Bẫy mới còn lại hôm nay</div>
          <div className="text-3xl font-bold">{left}<span className="text-base text-slate-400">/{perDay}</span></div>
          <Progress value={perDay - left} max={perDay} />
          <button className="btn-primary mt-2" disabled={!unseenTraps(s).length} onClick={() => setSession({ ids: unseenTraps(s).sort(() => Math.random() - 0.5).slice(0, Math.max(1, left)).map((t) => t.id), review: false })}>▶ Học bẫy mới{left === 0 ? ' (đã đủ chỉ tiêu)' : ''}</button>
        </div>
      </div>
      {['w', 'b'].map((side) => (
        <div key={side} className="card mb-4">
          <div className="label mb-2">{side === 'w' ? '♔ Bẫy của Trắng' : '♚ Bẫy của Đen'} ({group(side).length})</div>
          {group(side).map((t) => { const r = reviewOf('trap', t.id, s); return (
            <button key={t.id} onClick={() => setOpen({ id: t.id })} className="flex w-full items-center gap-3 border-b border-slate-100 py-2 text-left text-sm last:border-0 hover:bg-slate-50">
              <span className="text-lg">{t.kind === 'mate' ? '♚' : '💰'}</span>
              <span className="flex-1"><b>{t.name}</b> <span className="text-xs text-slate-500">· {KIND_VI[t.kind]} · {t.lines.length} biến</span></span>
              <span className={`text-xs ${r && r.due <= today() ? 'text-rose-600' : 'text-slate-500'}`}>{nextDueLabel(r)}</span>
            </button>) })}
        </div>
      ))}
    </div>
  )
}

function Detail({ id, onExit }) {
  const t = TRAP_BY_ID[id]
  const [li, setLi] = useState(0)
  const [quiz, setQuiz] = useState(false)
  return (
    <div>
      <PageHeader title={`🪤 ${t.name}`} right={<button className="btn-ghost" onClick={onExit}>← Danh sách</button>} />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,520px)_minmax(280px,1fr)]">
        <div className="card">{quiz ? <TrapQuiz key={li} trap={t} li={li} onDone={({ grade }) => { scheduleReview('trap', id, grade, t.name); logHistory('chess', `Luyện hoá giải bẫy: ${t.name}`) }} /> : <TrapViewer key={li} trap={t} li={li} onLine={setLi} />}</div>
        <div className="card space-y-3">
          <TrapInfo trap={t} />
          <button className={quiz ? 'btn-ghost' : 'btn-primary'} onClick={() => setQuiz(!quiz)}>{quiz ? '📖 Xem lại biến' : `🛡️ Luyện hoá giải (cầm ${colorVi(t.side === 'w' ? 'b' : 'w')})`}</button>
        </div>
      </div>
    </div>
  )
}

// Phiên ôn / học: mỗi bẫy → xem ý đồ (bài mới) → luyện hoá giải ở một biến ngẫu nhiên
function Session({ ids, review, onExit }) {
  const [i, setI] = useState(0)
  const [stage, setStage] = useState(review ? 'quiz' : 'learn')
  const [res, setRes] = useState(null)
  const [score, setScore] = useState([])
  const id = ids[i]
  const t = TRAP_BY_ID[id]
  const [li] = useState(() => ids.map((x) => Math.floor(Math.random() * TRAP_BY_ID[x].lines.length)))
  if (!t) return (
    <div className="card">
      <div className="text-lg font-semibold">✅ Xong {ids.length} bẫy · hoá giải đúng ngay {score.filter(Boolean).length}/{ids.length}</div>
      <button className="btn-primary mt-3" onClick={onExit}>Về danh sách</button>
    </div>
  )
  const next = () => { setI(i + 1); setStage(review ? 'quiz' : 'learn'); setRes(null) }
  return (
    <div>
      <PageHeader title={`🪤 ${review ? 'Ôn' : 'Học'} bẫy ${i + 1}/${ids.length}: ${t.name}`} right={<button className="btn-ghost" onClick={onExit}>Thoát</button>} />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,520px)_minmax(280px,1fr)]">
        <div className="card">
          {stage === 'learn' ? <TrapViewer key={id} trap={t} li={li[i]} startAt={0} /> : <TrapQuiz key={id} trap={t} li={li[i]} onDone={(r) => { setRes(r); setScore((x) => [...x, r.grade >= 4]); scheduleReview('trap', id, review ? r.grade : Math.min(r.grade, 3), t.name); logHistory('chess', `${review ? 'Ôn' : 'Học'} bẫy: ${t.name}`) }} />}
        </div>
        <div className="card space-y-3">
          {(stage === 'learn' || res) && <TrapInfo trap={t} />}
          {stage === 'learn' && <div className="text-sm text-slate-600">Bấm ▶ để xem từng nước, tới nước tô đỏ là nước sa bẫy. Hiểu rồi thì sang luyện hoá giải.</div>}
          {stage === 'learn' && <button className="btn-primary" onClick={() => setStage('quiz')}>🛡️ Luyện hoá giải</button>}
          {res && <button className="btn-primary" onClick={next}>Tiếp →</button>}
        </div>
      </div>
    </div>
  )
}
