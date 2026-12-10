// Bảng nước đi theo hàng dọc (số nước | bên đi trước | bên đi sau), chữ to, có hình quân bên cạnh.
import { useEffect, useRef } from 'react'

const CHESS_NAME = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' }

// Hình quân cờ vua: dùng chính bộ quân cburnett của bàn cờ
export function ChessIcon({ type, color, size = 24 }) {
  return (
    <span className="cg-wrap inline-block shrink-0 align-middle" style={{ width: size, height: size }}>
      <piece className={`${CHESS_NAME[type]} ${color === 'w' ? 'white' : 'black'}`} style={{ position: 'static', display: 'block', width: size, height: size, transform: 'none' }} />
    </span>
  )
}

const XQ_SHORT = { k: 'Tg', a: 'S', b: 'T', n: 'M', r: 'X', c: 'P', p: 'B' }
const XQ_HAN = { w: { k: '帥', a: '仕', b: '相', n: '傌', r: '俥', c: '炮', p: '兵' }, b: { k: '將', a: '士', b: '象', n: '馬', r: '車', c: '砲', p: '卒' } }
// Hình quân cờ tướng thu nhỏ (giống quân trên bàn)
export function XqIcon({ type, color, han = false, size = 26 }) {
  const red = color === 'w'
  const t = han ? XQ_HAN[color][type] : XQ_SHORT[type]
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" className="inline-block shrink-0 align-middle">
      <circle cx="13" cy="13" r="12" fill="#f8e7c4" stroke={red ? '#b91c1c' : '#1f2937'} strokeWidth="1.8" />
      <text x="13" y={han ? 18 : 17.5} textAnchor="middle" fontSize={han ? 15 : t.length > 1 ? 10.5 : 13} fontWeight="700" fill={red ? '#b91c1c' : '#111827'}>{t}</text>
    </svg>
  )
}

// moves: [{ text, type, color }] theo thứ tự đã đi; icon: (move) => ReactNode
export function MoveList({ moves, icon, firstLabel, secondLabel, empty = 'Chưa có nước nào.' }) {
  const box = useRef(null)
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight }, [moves.length])
  const rows = []
  for (let i = 0; i < moves.length; i += 2) rows.push([moves[i], moves[i + 1]])
  const cell = (m, isLast) => m === null ? <span className="px-2 text-slate-400">…</span> : m ? (
    <span className={`flex items-center gap-2 rounded-lg px-2 py-1 ${isLast ? 'bg-indigo-100 font-semibold text-indigo-800' : ''}`}>{icon(m)}<span>{m.text}</span></span>
  ) : null
  return (
    <div className="rounded-xl border border-slate-200">
      <div className="grid grid-cols-[2.5rem_1fr_1fr] border-b border-slate-200 bg-slate-50 px-2 py-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
        <span>#</span><span>{firstLabel}</span><span>{secondLabel}</span>
      </div>
      <div ref={box} className="max-h-72 overflow-y-auto px-2 py-1 text-base">
        {rows.length === 0 && <div className="py-3 text-sm text-slate-500">{empty}</div>}
        {rows.map(([a, b], k) => (
          <div key={k} className={`grid grid-cols-[2.5rem_1fr_1fr] items-center py-0.5 ${k % 2 ? 'bg-slate-50/60' : ''}`}>
            <span className="text-sm text-slate-400">{k + 1}.</span>
            {cell(a, 2 * k === moves.length - 1)}
            {cell(b, 2 * k + 1 === moves.length - 1)}
          </div>
        ))}
      </div>
    </div>
  )
}

// Công tắc bật/tắt nhắc nước hớ, dùng ngay trong ván
export function WarnToggle({ on, onChange }) {
  return (
    <button onClick={() => onChange(!on)} className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2 text-left text-sm ${on ? 'border-amber-200 bg-amber-50' : 'border-slate-200 bg-slate-50'}`} title="Bật/tắt hỏi lại khi bạn sắp đi nước hớ">
      <span className={`relative inline-block h-6 w-11 shrink-0 rounded-full transition ${on ? 'bg-amber-500' : 'bg-slate-300'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? 'left-[22px]' : 'left-0.5'}`} />
      </span>
      <span className="flex-1"><b>Nhắc nước hớ: {on ? 'Bật' : 'Tắt'}</b><span className="block text-xs text-slate-500">{on ? 'Máy hỏi “Chắc chưa?” khi bạn sắp đi nước nguy hiểm.' : 'Bạn đi ngay, máy không hỏi lại.'}</span></span>
      <span className="kbd">N</span>
    </button>
  )
}
