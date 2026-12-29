// CỜ TƯỚNG · HỌC TỪ ĐẦU – bài học từng bước cho người chưa biết gì, bài tập làm ngay trên bàn cờ.
// Học xong → vào lịch ôn (type `xqlesson`); khi ôn chỉ làm lại phần bài tập.
import { useEffect, useMemo, useRef, useState } from 'react'
import { XQ_TRACKS, XQ_LESSONS, XQ_BASICS, xqLessonById } from '../../data/xqLessons'
import { isExercise, stepFen, pieceDests, pickAnswers, moveOk, goodMoves, soloDests, soloMove, soloBest, lessonGrade } from '../../lib/xqLesson'
import { Position, START_FEN, destsOf, colorVi, moveVi, parseUci, NAME_VI } from '../../lib/xiangqi'
import { useStore, update, logHistory } from '../../lib/store'
import { scheduleReview, nextDueLabel, newStartedToday, isLessonDue } from '../../lib/review'
import { today } from '../../lib/date'
import { XqBoard, HAN } from '../../components/XqBoard'
import { kingInCheck } from '../../components/XqPuzzleSolver'
import { PageHeader, Progress } from '../../components/ui'
import { useHotkeys } from '../../lib/hotkeys'

// **chữ** → in đậm
const Rich = ({ t }) => t.split('**').map((x, i) => (i % 2 ? <b key={i}>{x}</b> : x))
const shuffle = (a) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]] } return x }
const orientOf = (fen) => (fen.split(' ')[1] === 'b' ? 'black' : 'white')

export default function XqLearn({ id }) {
  const l = id && xqLessonById(id)
  return l ? <Lesson l={l} /> : <List />
}

// Lời mời học luật trước, hiện ở các trang luyện khi chưa học xong phần cơ bản
export function XqBasicsHint() {
  const done = useStore((s) => s.xqLessons)
  const left = XQ_BASICS.filter((x) => !done[x])
  if (!left.length) return null
  return (
    <a href={`#/xq-learn/${left[0]}`} className="mb-4 flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
      <span className="text-xl">📖</span>
      <span className="flex-1"><b>Mới học cờ tướng?</b> Học luật trước rồi hãy làm phần này. Còn {left.length} bài cơ bản, bài tiếp theo: “{xqLessonById(left[0]).title}”.</span>
      <span className="font-semibold">Học →</span>
    </a>
  )
}

function List() {
  const s = useStore()
  const done = s.xqLessons
  const n = XQ_LESSONS.filter((l) => done[l.id]).length
  const next = XQ_LESSONS.find((l) => !done[l.id])
  const due = XQ_LESSONS.filter((l) => isLessonDue('xqlesson', l.id, s))
  return (
    <div>
      <PageHeader title="📖 Cờ tướng · Học từ đầu" subtitle="Dành cho người chưa biết gì. Mỗi bài vài phút: đọc ngắn, làm thử ngay trên bàn cờ. Học lần lượt từ trên xuống." />
      <div className="card mb-5 space-y-3">
        <div className="flex items-center justify-between text-sm"><b>Đã học {n}/{XQ_LESSONS.length} bài</b>{due.length > 0 && <span className="chip bg-rose-100 text-rose-700">{due.length} bài cần ôn</span>}</div>
        <Progress value={n} max={XQ_LESSONS.length} />
        <div className="flex flex-wrap gap-2">
          {due.length > 0 && <a className="btn-primary" href={`#/xq-learn/${due[0].id}`}>📅 Ôn: {due[0].title}</a>}
          {next && <a className={due.length ? 'btn-ghost' : 'btn-primary'} href={`#/xq-learn/${next.id}`}>▶ {n ? 'Học tiếp' : 'Bắt đầu'}: {next.title}</a>}
        </div>
      </div>
      {XQ_TRACKS.map((t, ti) => {
        const list = XQ_LESSONS.filter((x) => x.track === t.id)
        return (
          <div key={t.id} className="mb-5">
            <div className="mb-2 flex items-baseline justify-between gap-2"><div className="font-bold">{t.emoji} Chương {ti + 1}. {t.name}</div><div className="shrink-0 text-xs text-slate-500">{list.filter((x) => done[x.id]).length}/{list.length} bài</div></div>
            <div className="grid gap-2 sm:grid-cols-2">
              {list.map((x) => {
                const rv = s.reviews[`xqlesson:${x.id}`], isDue = due.includes(x)
                return (
                  <a key={x.id} href={`#/xq-learn/${x.id}`} className={`card !p-4 transition hover:border-indigo-300 ${isDue ? 'border-rose-300' : x === next ? 'border-indigo-300' : ''}`}>
                    <div className="flex items-center gap-2">
                      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${done[x.id] ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>{done[x.id] ? '✓' : XQ_LESSONS.indexOf(x) + 1}</span>
                      <div className="flex-1"><div className="font-semibold leading-tight">{x.title}</div><div className="text-xs text-slate-500">{x.time}</div></div>
                      {isDue ? <span className="chip bg-rose-100 text-rose-700">📅 Ôn</span> : rv ? <span className="chip bg-emerald-50 text-emerald-700">{nextDueLabel(rv).replace('Ôn lại ', '')}</span> : null}
                    </div>
                  </a>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function Lesson({ l }) {
  const [review, setReview] = useState(() => isLessonDue('xqlesson', l.id)) // ôn = chỉ làm bài tập
  const steps = useMemo(() => (review ? l.steps.filter(isExercise) : l.steps), [l, review])
  const [i, setI] = useState(0)
  const [res, setRes] = useState({}) // chỉ số bước → đúng ngay lần đầu?
  const [saved, setSaved] = useState(null)
  const st = steps[i]
  const solved = !st || !isExercise(st) || i in res
  const exCount = steps.filter(isExercise).length

  const next = () => {
    if (!solved) return
    if (i + 1 === steps.length && !saved) {
      const ok = Object.values(res).filter(Boolean).length, grade = lessonGrade(ok, exCount)
      update((s) => { s.xqLessons[l.id] = s.xqLessons[l.id] || today() })
      scheduleReview('xqlesson', l.id, grade, l.title)
      logHistory('chess', `Cờ tướng – ${review ? 'ôn' : 'học'} bài: ${l.title} (${ok}/${exCount})`)
      setSaved({ ok })
    }
    setI(i + 1)
  }
  // Điện thoại: cuộn qua phần tiêu đề để thấy trọn câu hỏi + bàn cờ
  const top = useRef(null)
  useEffect(() => { if (window.innerWidth < 1024 && top.current) window.scrollTo(0, top.current.getBoundingClientRect().top + window.scrollY - 8) }, [i, review])
  const go = (full) => { setReview(!full); setI(0); setRes({}); setSaved(null) }
  useHotkeys({ Enter: () => st && next(), ArrowLeft: () => i > 0 && st && setI(i - 1) })

  if (!st) return <Done l={l} ok={saved?.ok ?? 0} total={exCount} onAgain={() => go(true)} />
  return (
    <div>
      <PageHeader title={`📖 ${l.title}`} subtitle={review ? 'Ôn lại: chỉ làm bài tập' : `${XQ_TRACKS.find((t) => t.id === l.track).name} · ${l.time}`}
        right={<div className="flex gap-2">{review && <button className="btn-ghost" onClick={() => go(true)}>Học lại từ đầu</button>}<a className="btn-ghost" href="#/xq-learn">← Danh sách</a></div>} />
      <div ref={top} className="mb-3 flex items-center gap-3 text-sm text-slate-500"><span>{i + 1}/{steps.length}</span><div className="flex-1"><Progress value={i + 1} max={steps.length} /></div></div>
      <Step key={`${review}-${i}`} st={st} onSolved={(ok) => setRes((r) => (i in r ? r : { ...r, [i]: ok }))}
        nav={
          <div className="flex gap-2 pt-1">
            {i > 0 && <button className="btn-ghost" onClick={() => setI(i - 1)}>← Trước</button>}
            <button className="btn-primary flex-1 sm:flex-none" disabled={!solved} onClick={next}>{i + 1 === steps.length ? 'Hoàn thành' : 'Tiếp →'} <span className="kbd !bg-indigo-500 !text-white !border-indigo-400 hidden md:inline">Enter</span></button>
          </div>
        } />
    </div>
  )
}

function Done({ l, ok, total, onAgain }) {
  const s = useStore()
  const next = XQ_LESSONS.find((x) => !s.xqLessons[x.id])
  const cap = s.settings.newXqLessonsPerDay ?? 3, enough = newStartedToday('xqlesson', s) >= cap
  const rv = s.reviews[`xqlesson:${l.id}`]
  return (
    <div>
      <PageHeader title="🎉 Xong bài!" subtitle={l.title} />
      <div className="card space-y-3">
        <div className="text-lg font-semibold">{ok}/{total} bài tập đúng ngay lần đầu</div>
        <p className="text-sm text-slate-600">{rv ? `${nextDueLabel(rv)}. ` : ''}Tới ngày đó bài sẽ hiện trong <b>Ôn tập hôm nay</b>, chỉ cần làm lại phần bài tập.</p>
        {next && enough && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Hôm nay bạn đã học đủ {cap} bài mới. Nên dừng ở đây cho dễ nhớ, mai học tiếp. Muốn học thêm vẫn được.</p>}
        {!next && <p className="text-sm text-emerald-700">Bạn đã học hết các bài. Giờ luyện thế cờ và đánh với máy mỗi ngày nhé.</p>}
        <div className="flex flex-wrap gap-2">
          {next ? <a className={enough ? 'btn-ghost' : 'btn-primary'} href={`#/xq-learn/${next.id}`}>Bài tiếp: {next.title} →</a> : <a className="btn-primary" href="#/xq-puzzles">🧩 Thế cờ chiến thuật</a>}
          <button className="btn-ghost" onClick={onAgain}>🔁 Học lại bài này</button>
          <a className="btn-ghost" href="#/xq-learn">Danh sách bài</a>
        </div>
      </div>
    </div>
  )
}

function Step(props) {
  const S = { info: Info, names: Names, quiz: Quiz, tap: Tap, pick: Tap, move: Move, collect: Collect, line: Line }[props.st.kind]
  return <S {...props} />
}

// Khung chung: bàn cờ bên trái (nếu có), lời giảng bên phải (điện thoại: câu hỏi nằm trên bàn cờ)
function Layout({ board, top, children, nav }) {
  if (!board) return <div className="card max-w-2xl space-y-3">{top}{children}{nav}</div>
  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,520px)_1fr] lg:gap-4">
      <div className="card h-fit space-y-3 lg:col-start-2 lg:row-start-1">{top}<div className="hidden space-y-3 lg:block">{children}{nav}</div></div>
      <div className="flex justify-center lg:col-start-1 lg:row-start-1">{board}</div>
      <div className="card space-y-3 lg:hidden">{children}{nav}</div>
    </div>
  )
}
const Task = ({ t }) => <div className="text-lg font-semibold leading-snug"><span className="chip mr-2 bg-indigo-100 align-middle text-indigo-700">Làm thử</span><Rich t={t} /></div>
const Good = ({ t }) => <div className="rounded-xl bg-emerald-50 p-3 text-emerald-800">✅ <Rich t={t || 'Chính xác!'} /></div>
const Bad = ({ t }) => <div className="rounded-xl bg-rose-50 p-3 text-rose-700">❌ <Rich t={t} /></div>
const Reveal = ({ onClick }) => <button className="btn-ghost" onClick={onClick}>👀 Xem đáp án</button>

function BigPiece({ type, color, size = 64 }) {
  const c = color === 'w' ? '#b91c1c' : '#1f2937'
  return (
    <svg viewBox="-24 -24 48 48" width={size} height={size} role="img" aria-label="quân cờ">
      <circle r="22" fill="#f8e7c4" stroke={c} strokeWidth="2.5" /><circle r="18" fill="none" stroke={c} strokeWidth="1" />
      <text y="9.4" textAnchor="middle" fontSize="26" fontWeight="700" fill={c} style={{ fontFamily: '"Noto Serif TC","Noto Serif SC","Songti TC","PMingLiU",serif' }}>{HAN[color][type]}</text>
    </svg>
  )
}

function Info({ st, nav }) {
  const fen = stepFen(st)
  const shapes = [...(st.shapes || []), ...(st.dests ? pieceDests(fen, st.dests).map((sq) => ({ orig: sq, brush: 'green' })) : [])]
  return (
    <Layout nav={nav} board={fen && <XqBoard fen={fen} orientation={st.turn === 'b' && !st.check && !st.expect ? orientOf(fen) : 'white'} shapes={shapes} marks={st.marks && new Set(st.marks)} check={st.check} />}
      top={<>
        {st.show && <div className="flex flex-wrap gap-4">{st.show.map((t) => <div key={t} className="text-center"><div className="flex gap-1"><BigPiece type={t} color="w" /><BigPiece type={t} color="b" /></div><div className="mt-1 font-semibold">{NAME_VI[t]}</div></div>)}</div>}
        {st.table && <div className="grid max-w-md grid-cols-3 gap-2">{st.table.map(([t, v]) => <div key={t} className="flex flex-col items-center rounded-xl bg-slate-50 p-2 text-center"><BigPiece type={t} color="w" size={44} /><div className="text-sm font-semibold">{NAME_VI[t]}</div><div className="text-sm text-slate-600">{v}</div></div>)}</div>}
        {st.text.map((t, k) => <p key={k} className="leading-relaxed"><Rich t={t} /></p>)}
        {st.link && <a className="btn-primary inline-block" href={st.link[0]}>{st.link[1]}</a>}
      </>} />
  )
}

function Options({ options, picked, answer, onPick }) {
  return (
    <div className="grid gap-2">
      {options.map((o, k) => {
        const cls = picked == null ? 'border-slate-200 hover:bg-slate-50' : k === answer ? 'border-emerald-400 bg-emerald-50' : k === picked ? 'border-rose-300 bg-rose-50' : 'border-slate-200 opacity-60'
        return <button key={k} disabled={picked != null} onClick={() => onPick(k)} className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left ${cls}`}><span className="kbd hidden md:inline">{k + 1}</span><span><Rich t={o} /></span></button>
      })}
    </div>
  )
}
const numKeys = (n, fn) => Object.fromEntries(Array.from({ length: n }, (_, k) => [String(k + 1), () => fn(k)]))

function Quiz({ st, onSolved, nav }) {
  const [picked, setPicked] = useState(null)
  const fen = stepFen(st)
  const pick = (k) => { if (picked != null || k >= st.options.length) return; setPicked(k); onSolved(k === st.a) }
  useHotkeys(numKeys(st.options.length, pick))
  return (
    <Layout nav={nav} board={fen && <XqBoard fen={fen} shapes={st.shapes} />} top={<Task t={st.q} />}>
      <Options options={st.options} picked={picked} answer={st.a} onPick={pick} />
      {picked != null && (picked === st.a ? <Good t={st.why} /> : <Bad t={'Chưa đúng. ' + st.why} />)}
    </Layout>
  )
}

// Nhìn chữ Hán chọn tên: đủ 14 mặt quân, quân nào sai thì hỏi lại ở cuối
function Names({ onSolved, nav }) {
  const TYPES = Object.keys(NAME_VI)
  const [queue, setQueue] = useState(() => shuffle(TYPES.flatMap((t) => [{ t, c: 'w' }, { t, c: 'b' }])))
  const [k, setK] = useState(0)
  const [picked, setPicked] = useState(null)
  const [miss, setMiss] = useState(0)
  const cur = queue[k]
  const opts = useMemo(() => cur && shuffle([cur.t, ...shuffle(TYPES.filter((x) => x !== cur.t)).slice(0, 3)]), [k])
  const pick = (i) => {
    if (!cur || picked != null || i >= 4) return
    setPicked(i)
    const ok = opts[i] === cur.t
    if (!ok) { setMiss(miss + 1); setQueue([...queue, cur]) }
    if (ok && k + 1 === queue.length) onSolved(miss <= 2)
    setTimeout(() => { setPicked(null); setK((x) => x + 1) }, ok ? 550 : 1600)
  }
  useHotkeys(numKeys(4, pick))
  if (!cur) return <Layout nav={nav} top={<Good t={miss ? `Xong! Bạn nhầm ${miss} lần, các quân đó đã được hỏi lại. Ngày ôn sẽ gặp lại cả 14 quân.` : 'Đúng hết 14 mặt quân!'} />} />
  return (
    <Layout nav={nav} top={<><Task t="Quân này tên gì?" /><Progress value={k} max={queue.length} /><div className="flex justify-center py-2"><BigPiece type={cur.t} color={cur.c} size={120} /></div></>}>
      <Options options={opts.map((t) => NAME_VI[t])} picked={picked} answer={opts.indexOf(cur.t)} onPick={pick} />
    </Layout>
  )
}

// Bấm đủ các điểm / các quân đúng
function Tap({ st, onSolved, nav }) {
  const fen = stepFen(st)
  const want = useMemo(() => (st.kind === 'tap' ? pieceDests(fen, st.piece) : pickAnswers(st)), [st])
  const [found, setFound] = useState([])
  const [wrong, setWrong] = useState(null)
  const [miss, setMiss] = useState(0)
  const [shown, setShown] = useState(false)
  const done = shown || found.length === want.length
  const tap = (sq) => {
    if (done || found.includes(sq) || sq === st.piece) return
    if (!want.includes(sq)) { setWrong(sq); setMiss(miss + 1); return }
    setWrong(null)
    const f = [...found, sq]
    setFound(f)
    if (f.length === want.length) onSolved(miss === 0)
  }
  const shapes = [
    ...(st.kind === 'tap' ? [{ orig: st.piece, brush: 'yellow' }] : []),
    ...(shown ? want : found).map((sq) => ({ orig: sq, brush: 'green' })), ...(wrong ? [{ orig: wrong, brush: 'red' }] : []),
  ]
  return (
    <Layout nav={nav} top={<Task t={st.q} />} board={<XqBoard fen={fen} orientation={orientOf(fen)} onSelect={tap} shapes={shapes} noPeek={!!st.answer?.piece && !done} />}>
      {!done && <div className="text-sm text-slate-600">Đã tìm <b>{found.length}/{want.length}</b>{wrong && <span className="text-rose-600"> · {st.kind === 'tap' ? 'Quân không tới được điểm vừa bấm.' : 'Không phải chỗ đó.'}</span>}</div>}
      {done && <Good t={st.why} />}
      {!done && miss >= 2 && <Reveal onClick={() => { setShown(true); setWrong(null); onSolved(false) }} />}
    </Layout>
  )
}

// Đi một nước đạt yêu cầu
function Move({ st, onSolved, nav }) {
  const start = stepFen(st)
  const [fen, setFen] = useState(start)
  const [last, setLast] = useState(null)
  const [state, setState] = useState('play') // play | wrong | done
  const [miss, setMiss] = useState(0)
  const [vi, setVi] = useState('')
  const play = (u) => { const p = new Position(start); setVi(p.moveByUci(u).vi); setFen(p.fen()); setLast([u.slice(0, 2), u.slice(2, 4)]); setState('done') }
  const onMove = (a, b) => { if (moveOk(st, a + b)) { play(a + b); onSolved(miss === 0) } else { setMiss(miss + 1); setState('wrong') } }
  const pos = useMemo(() => new Position(fen), [fen])
  const done = state === 'done'
  return (
    <Layout nav={nav} top={<><Task t={st.q} />{!done && <div className="text-sm text-slate-500">Bạn cầm {colorVi(pos.turnColor())}. Bấm quân rồi bấm điểm đến, hoặc kéo thả.</div>}</>}
      board={<XqBoard fen={fen} orientation={orientOf(start)} dests={done ? null : destsOf(pos)} onMove={onMove} lastMove={last} check={kingInCheck(pos)} />}>
      {state === 'wrong' && <Bad t={'Chưa đúng. ' + (st.wrong || 'Nước đó chưa đạt yêu cầu, thử lại nhé.')} />}
      {done && <><Good t={st.why} /><div className="text-sm text-slate-500">Nước vừa đi: <b>{vi}</b></div></>}
      {!done && miss >= 2 && <Reveal onClick={() => { play(goodMoves(st)[0]); onSolved(false) }} />}
    </Layout>
  )
}

// Một quân tự đi để ăn hết mục tiêu, đối phương đứng yên
function Collect({ st, onSolved, nav }) {
  const start = stepFen(st)
  const best = useMemo(() => soloBest(start, st.piece, st.targets).length, [st])
  const init = { fen: start, sq: st.piece, left: st.targets, n: 0, last: null }
  const [g, setG] = useState(init)
  const [used, setUsed] = useState(false) // đã phải làm lại / xem gợi ý
  const done = !g.left.length
  const onMove = (a, b) => {
    const left = g.left.filter((x) => x !== b)
    setG({ fen: soloMove(g.fen, a, b), sq: b, left, n: g.n + 1, last: [a, b] })
    if (!left.length) onSolved(!used)
  }
  const [tip, setTip] = useState(null)
  const hint = () => { setUsed(true); const p = soloBest(g.fen, g.sq, g.left); setTip(p ? { orig: g.sq, dest: p[0], brush: 'yellow', at: g.fen } : 'stuck') }
  useEffect(() => setTip(null), [g])
  return (
    <Layout nav={nav} top={<Task t={st.q} />}
      board={<XqBoard fen={g.fen} dests={done ? null : new Map([[g.sq, soloDests(g.fen, g.sq)]])} onMove={onMove} lastMove={g.last}
        marks={new Set(g.left)} shapes={tip && tip !== 'stuck' ? [tip] : []} />}>
      <div className="text-sm text-slate-600">Còn <b>{g.left.length}</b> quân · đã đi <b>{g.n}</b> nước (ít nhất: {best})</div>
      {tip === 'stuck' && <Bad t="Từ đây không ăn hết được nữa. Bấm Làm lại nhé." />}
      {done && <Good t={g.n <= best ? 'Quá gọn, đúng số nước ít nhất!' : `Ăn hết rồi! Cách nhanh nhất chỉ cần ${best} nước.`} />}
      <div className="flex flex-wrap gap-2">
        {!done && <button className="btn-ghost" onClick={hint}>💡 Gợi ý</button>}
        {g.n > 0 && <button className="btn-ghost" onClick={() => { if (!done) setUsed(true); setG(init) }}>↺ Làm lại</button>}
      </div>
    </Layout>
  )
}

// Đi theo một khai cuộc, đối phương tự đáp
function Line({ st, onSolved, nav }) {
  const [n, setN] = useState(0) // số nước đã đi trên bàn
  const [wrong, setWrong] = useState(false)
  const mine = (k) => (k % 2 === 0) === (st.side === 'w')
  const pos = useMemo(() => { const p = new Position(START_FEN); st.moves.slice(0, n).forEach((u) => p.moveByUci(u)); return p }, [n])
  const list = useMemo(() => { const p = new Position(START_FEN); return st.moves.map((u) => { const s = moveVi(p, parseUci(u)); p.moveByUci(u); return s }) }, [st])
  const done = n >= st.moves.length
  useEffect(() => {
    if (done) { onSolved(true); return }
    if (mine(n)) return
    const t = setTimeout(() => setN(n + 1), 700)
    return () => clearTimeout(t)
  }, [n])
  const u = st.moves[n], turn = !done && mine(n)
  const myDone = st.moves.slice(0, n).filter((_, k) => mine(k)).length
  const lastU = n > 0 && st.moves[n - 1]
  return (
    <Layout nav={nav} top={<><Task t={st.q} />{turn && <p className="leading-relaxed"><Rich t={st.notes[myDone]} /></p>}{!turn && !done && <p className="text-slate-500">Đối phương đang đi…</p>}{done && <Good t="Bạn đã đi hết khai cuộc này." />}</>}
      board={<XqBoard fen={pos.fen()} orientation={st.side === 'w' ? 'white' : 'black'} dests={turn ? destsOf(pos) : null} lastMove={lastU ? [lastU.slice(0, 2), lastU.slice(2, 4)] : null}
        onMove={(a, b) => { if (a + b === u) { setWrong(false); setN(n + 1) } else setWrong(true) }}
        shapes={turn ? [{ orig: u.slice(0, 2), dest: u.slice(2, 4), brush: 'green' }] : []} />}>
      {wrong && <Bad t="Trong bài này hãy đi đúng theo mũi tên xanh." />}
      {n > 0 && <div className="text-sm text-slate-600">Đã đi: {list.slice(0, n).map((x, k) => <span key={k} className={k % 2 ? '' : 'text-rose-700'}>{k % 2 ? '' : `${k / 2 + 1}. `}{x} </span>)}</div>}
      {n > 0 && <button className="btn-ghost" onClick={() => setN(0)}>↺ Đi lại từ đầu</button>}
    </Layout>
  )
}
