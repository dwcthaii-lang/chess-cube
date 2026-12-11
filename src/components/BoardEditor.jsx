// XẾP BÀN CỜ (cờ vua): tự đặt quân cho cả hai bên, chọn bên đi tiếp, rồi đánh tiếp với Stockfish từ thế đó.
// Cách dùng: chọn quân ở khay rồi bấm vào ô để đặt (bấm lại cùng quân để bỏ chọn); chọn 🗑 rồi bấm ô để xoá;
// chọn ✋ để kéo thả quân trên bàn (kéo quân ra ngoài bàn = xoá).
import { useEffect, useRef, useState } from 'react'
import { Chessground } from 'chessground'
import { Chess, validateFen } from 'chess.js'
import { useStore } from '../lib/store'
import { ChessIcon } from './MoveList'
import { useHotkeys } from '../lib/hotkeys'

export const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR'
const ROLE = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' }
const TYPES = ['k', 'q', 'r', 'b', 'n', 'p']
const NAME = { k: 'Vua', q: 'Hậu', r: 'Xe', b: 'Tượng', n: 'Mã', p: 'Tốt' }

// Quyền nhập thành: chỉ giữ khi Vua và Xe còn ở ô ban đầu
function castling(board) {
  let s = ''
  if (board.includes('e1:K')) { if (board.includes('h1:R')) s += 'K'; if (board.includes('a1:R')) s += 'Q' }
  if (board.includes('e8:k')) { if (board.includes('h8:r')) s += 'k'; if (board.includes('a8:r')) s += 'q' }
  return s || '-'
}
function squaresOf(placement) {
  const out = []
  placement.split('/').forEach((row, i) => { let f = 0; for (const ch of row) { if (/\d/.test(ch)) f += +ch; else { out.push('abcdefgh'[f] + (8 - i) + ':' + ch); f++ } } })
  return out
}

// Kiểm tra thế cờ xếp xong; trả về { fen } hoặc { error } bằng tiếng Việt
export function checkPosition(placement, turn) {
  const sq = squaresOf(placement)
  const count = (ch) => sq.filter((x) => x.endsWith(':' + ch)).length
  if (count('K') !== 1) return { error: 'Bên Trắng phải có đúng 1 Vua.' }
  if (count('k') !== 1) return { error: 'Bên Đen phải có đúng 1 Vua.' }
  if (sq.some((x) => /[18]:[pP]$/.test(x))) return { error: 'Tốt không được đứng ở hàng 1 hoặc hàng 8.' }
  if (count('P') > 8 || count('p') > 8) return { error: 'Mỗi bên tối đa 8 Tốt.' }
  const fen = `${placement} ${turn} ${castling(sq)} - 0 1`
  const v = validateFen(fen)
  if (!v.ok) return { error: 'Thế cờ không hợp lệ: ' + v.error }
  let c
  try { c = new Chess(fen) } catch (e) { return { error: 'Thế cờ không hợp lệ.' } }
  // bên KHÔNG tới lượt mà đang bị chiếu → vô lý
  const flip = new Chess(fen.replace(` ${turn} `, ` ${turn === 'w' ? 'b' : 'w'} `))
  if (flip.inCheck()) return { error: `Bên ${turn === 'w' ? 'Đen' : 'Trắng'} đang bị chiếu nhưng lại không tới lượt đi – hãy đổi bên đi tiếp hoặc dời quân.` }
  if (c.isCheckmate()) return { error: 'Thế này đã chiếu hết rồi – không còn gì để đánh.' }
  if (c.isStalemate()) return { error: 'Thế này bên đi tiếp hết nước (hoà) – hãy dời quân.' }
  if (c.isInsufficientMaterial()) return { error: 'Hai bên không đủ quân để chiếu hết (hoà ngay).' }
  return { fen }
}

// aside: nội dung thêm ở đầu cột phải (vd ảnh gốc); startLabel / title / opponentHint: đổi chữ khi dùng cho trang khác
// marks: các ô cần kiểm tra lại (khoanh vàng; tự bỏ khi ô đó được sửa)
export function BoardEditor({ initialFen, initialColor = 'w', onStart, onCancel, aside, marks, title = '✏️ Xếp bàn cờ', startLabel = '▶ Đánh tiếp với máy', opponentHint }) {
  const boardColor = useStore((s) => s.settings.boardColor || 'green')
  const init = (initialFen || START + ' w').split(' ')
  const [placement, setPlacement] = useState(init[0])
  const [turn, setTurn] = useState(init[1] || 'w')
  const [me, setMe] = useState(initialColor)
  const [tool, setTool] = useState('move') // 'move' | 'trash' | 'wK', 'bq'…
  const el = useRef(null)
  const cg = useRef(null)
  const toolRef = useRef(tool)
  toolRef.current = tool

  useEffect(() => {
    cg.current = Chessground(el.current, {
      fen: placement, orientation: me === 'w' ? 'white' : 'black', coordinates: true,
      movable: { free: true, color: 'both', showDests: false },
      draggable: { enabled: true, deleteOnDropOff: true, showGhost: true },
      selectable: { enabled: true }, highlight: { lastMove: false, check: false }, premovable: { enabled: false },
      animation: { enabled: true, duration: 120 },
      events: {
        change: () => setPlacement(cg.current.getFen()),
        select: (key) => {
          const t = toolRef.current
          if (t === 'move') return
          const piece = t === 'trash' ? undefined : { role: ROLE[t[1]], color: t[0] === 'w' ? 'white' : 'black' }
          cg.current.setPieces(new Map([[key, piece]]))
          cg.current.selectSquare(null)
          setPlacement(cg.current.getFen())
        },
      },
    })
    return () => cg.current?.destroy()
  }, [])
  useEffect(() => { cg.current?.set({ orientation: me === 'w' ? 'white' : 'black' }) }, [me])
  // khoanh vàng các ô "chưa chắc" cho tới khi người dùng sửa ô đó
  useEffect(() => {
    if (!cg.current || !marks?.length) return
    const now = new Set(squaresOf(placement)), first = new Set(squaresOf(init[0]))
    const changed = (sq) => [...now, ...first].some((x) => x.startsWith(sq + ':') && !(now.has(x) && first.has(x)))
    cg.current.setAutoShapes(marks.filter((sq) => !changed(sq)).map((sq) => ({ orig: sq, brush: 'yellow' })))
  }, [placement, marks])
  useEffect(() => { cg.current?.set({ movable: { free: true, color: tool === 'move' ? 'both' : undefined }, draggable: { enabled: tool === 'move' } }) }, [tool])

  const load = (p) => { cg.current.set({ fen: p, lastMove: undefined }); setPlacement(cg.current.getFen()) }
  const res = checkPosition(placement, turn)
  const start = () => res.fen && onStart({ fen: res.fen, color: me })
  useHotkeys({ Enter: start, Escape: () => setTool('move') })

  const toolBtn = (key, content, title) => (
    <button key={key} title={title} onClick={() => setTool(tool === key ? 'move' : key)}
      className={`flex h-11 w-11 items-center justify-center rounded-xl border-2 ${tool === key ? 'border-indigo-500 bg-indigo-100' : 'border-transparent bg-slate-100 hover:bg-slate-200'}`}>{content}</button>
  )
  const tray = (c) => <div className="flex flex-wrap gap-1.5">{TYPES.map((t) => toolBtn(c + t, <ChessIcon type={t} color={c} size={32} />, `${NAME[t]} ${c === 'w' ? 'Trắng' : 'Đen'}`))}</div>
  const seg = (val, set, opts) => <div className="flex flex-wrap gap-2">{opts.map(([k, l]) => <button key={k} onClick={() => set(k)} className={val === k ? 'btn-primary !py-1.5' : 'btn-ghost !py-1.5'}>{l}</button>)}</div>

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,680px)_minmax(280px,1fr)]">
      <div className="flex flex-col items-center gap-2">
        {tray(me === 'w' ? 'b' : 'w')}
        <div className={`cg-wrap-outer board-${boardColor} w-full max-w-[min(94vw,calc(100vh-250px),680px)]`}>
          <div className="relative w-full" style={{ paddingBottom: '100%' }}><div ref={el} className="absolute inset-0" /></div>
        </div>
        {tray(me)}
      </div>
      <div className="space-y-3">
        {aside}
        <div className="card space-y-3">
          <div className="text-lg font-semibold">{title}</div>
          <div className="text-sm text-slate-600">
            {tool === 'move' ? 'Kéo thả quân để dời chỗ, kéo ra ngoài bàn để bỏ quân. Muốn thêm quân: chọn quân ở khay trên/dưới bàn rồi bấm vào ô.'
              : tool === 'trash' ? 'Bấm vào quân để xoá. Bấm lại 🗑 để thôi.'
              : `Bấm vào ô để đặt ${NAME[tool[1]]} ${tool[0] === 'w' ? 'Trắng' : 'Đen'} (bấm nhiều ô liên tiếp được). Bấm lại quân ở khay để thôi.`}
          </div>
          <div className="flex flex-wrap gap-2">
            {toolBtn('move', <span className="text-xl">✋</span>, 'Kéo thả quân')}
            {toolBtn('trash', <span className="text-xl">🗑</span>, 'Xoá quân')}
            <button className="btn-ghost" onClick={() => load(START)}>↺ Bàn đầu</button>
            <button className="btn-ghost" onClick={() => load('8/8/8/8/8/8/8/8')}>⬜ Xoá hết</button>
          </div>
          <div><div className="label mb-1.5">Bên đi tiếp</div>{seg(turn, setTurn, [['w', '⚪ Trắng đi'], ['b', '⚫ Đen đi']])}</div>
          <div><div className="label mb-1.5">Bạn cầm</div>{seg(me, setMe, [['w', '♔ Trắng'], ['b', '♚ Đen']])}<div className="mt-1 text-xs text-slate-500">{opponentHint ?? `Stockfish cầm bên còn lại${turn !== me ? ' và sẽ đi trước' : ''}.`}</div></div>
          {res.error ? <div className="rounded-xl bg-amber-50 p-2.5 text-sm text-amber-800">⚠️ {res.error}</div> : <div className="text-sm text-emerald-700">✅ Thế cờ hợp lệ.</div>}
          <div className="flex flex-wrap gap-2">
            <button className="btn-primary text-base px-5" disabled={!res.fen} onClick={start}>{startLabel} <span className="kbd !bg-indigo-500 !text-white !border-indigo-400">Enter</span></button>
            <button className="btn-ghost" onClick={onCancel}>Huỷ</button>
          </div>
        </div>
      </div>
    </div>
  )
}
