// BÀI HỌC CỜ TƯỚNG TỪ CON SỐ 0 – cho người chưa biết gì (kể cả mặt chữ Hán trên quân).
// Mỗi bài = nhiều bước ngắn (steps). kind:
//   info    – đọc: text[], board (thế cờ), dests (ô quân → hiện mọi điểm đi được), marks, shapes, check (ô Tướng bị chiếu), expect (điều script kiểm tra)
//   names   – nhìn chữ Hán chọn tên quân
//   quiz    – q, options, a (chỉ số đúng), why
//   tap     – bấm đủ mọi điểm quân ở `piece` đi được (đáp án tính từ luật)
//   pick    – bấm vào (các) quân: answer = 'checkers' | 'hanging' | {piece} | [ô]
//   move    – đi một nước đạt `goal` (xem moveOk trong src/lib/xqLesson.js); best: true → script so với máy cờ
//   (board cũng nhận FEN đầy đủ phần quân, có dấu /)
//   collect – một quân tự đi để ăn hết `targets`, đối phương đứng yên
//   line    – đi theo khai cuộc: moves (uci) + notes (lời giảng từng nước), side = bên người học cầm
// board: "Kf0 Rb3 kd9" – HOA = Đỏ, thường = Đen; ô = cột a–i + hàng 0–9 (hàng 0 của Đỏ). K Tướng, A Sĩ, B Tượng, N Mã, R Xe, C Pháo, P Tốt.
// Sửa xong phải chạy: node scripts/verify-xq-lessons.mjs
// Trong text, **chữ** = in đậm. Không dùng tên ô (a0, e4…) trong lời giảng vì người học không thấy chúng trên bàn cờ.

export const XQ_TRACKS = [
  { id: 'start', name: 'Làm quen bàn cờ và quân cờ', emoji: '👋' },
  { id: 'piece', name: 'Cách đi từng quân', emoji: '♟️' },
  { id: 'rule', name: 'Luật thắng thua và ký hiệu', emoji: '📜' },
  { id: 'principle', name: 'Nguyên tắc khi chơi', emoji: '🧭' },
  { id: 'tactic', name: 'Đòn chiếu hết và bắt quân cơ bản', emoji: '⚔️' },
  { id: 'opening', name: 'Khai cuộc và ván đầu tiên', emoji: '🚩' },
]

const piece = (type, color) => ({ piece: { type, color } })

export const XQ_LESSONS = [
  // ───────── LÀM QUEN ─────────
  {
    id: 'board', track: 'start', title: 'Bàn cờ: sông, cung và giao điểm', time: '3 phút',
    steps: [
      { kind: 'info', board: 'start', text: ['Đây là bàn cờ tướng lúc bắt đầu ván. Hai bên là **Đỏ** và **Đen**, mỗi bên 16 quân. Bên Đỏ đi trước, sau đó hai bên lần lượt mỗi người một nước.', 'Khác với cờ vua, quân cờ đứng trên **giao điểm** của các đường kẻ, không đứng trong ô. Bàn cờ có 9 đường dọc và 10 đường ngang.'] },
      { kind: 'info', board: 'Ke0 ke9 Pe3 pe6', marks: ['d0', 'e0', 'f0', 'd1', 'e1', 'f1', 'd2', 'e2', 'f2'], text: ['Khu 3×3 có hai đường chéo gọi là **cung**. Tướng và Sĩ chỉ được ở trong cung của mình, không bao giờ ra ngoài.', 'Mỗi bên có một cung. Các điểm khoanh xanh là cung của Đỏ.'] },
      { kind: 'info', board: 'Ke0 ke9 Pe3 pe6', marks: ['a4', 'b4', 'c4', 'd4', 'e4', 'f4', 'g4', 'h4', 'i4', 'a5', 'b5', 'c5', 'd5', 'e5', 'f5', 'g5', 'h5', 'i5'], text: ['Khoảng trống ở giữa, có chữ 楚河 漢界, là **sông**. Quân vẫn đi qua sông bình thường, nhưng sông ảnh hưởng tới hai loại quân: **Tượng** không được qua sông, còn **Tốt** qua sông thì mạnh lên.', 'Hai hàng khoanh xanh là hai bờ sông.'] },
      { kind: 'quiz', q: 'Quân cờ tướng đứng ở đâu trên bàn cờ?', options: ['Trong ô vuông', 'Trên giao điểm các đường kẻ', 'Chỉ trên đường viền'], a: 1, why: 'Mọi quân đều đặt trên giao điểm. Bàn cờ có 9 × 10 = 90 giao điểm.' },
      { kind: 'pick', board: 'start', answer: ['e0'], q: 'Bấm vào điểm chính giữa hàng cuối của Đỏ (phía dưới). Đó là chỗ của Tướng Đỏ.', why: 'Tướng luôn bắt đầu ở chính giữa hàng cuối, trong cung.' },
      { kind: 'quiz', q: 'Bên nào đi trước?', options: ['Đỏ', 'Đen', 'Ai cầm quân lớn hơn'], a: 0, why: 'Đỏ luôn đi trước, giống Trắng trong cờ vua.' },
    ],
  },
  {
    id: 'names', track: 'start', title: 'Nhận mặt 7 loại quân bằng chữ Hán', time: '7 phút',
    steps: [
      { kind: 'info', show: ['k', 'a', 'b'], text: ['Mỗi bên có 7 loại quân. Nhiều quân viết khác chữ giữa Đỏ và Đen nhưng **cùng tên, cùng cách đi**.', '**Tướng**: quân quan trọng nhất, mất Tướng là thua. **Sĩ**: cận vệ của Tướng. **Tượng**: quân phòng thủ.', 'Mẹo nhớ: Sĩ và Tượng bên Đỏ (仕, 相) khác bên Đen (士, 象), nhưng 仕 chỉ là 士 thêm bộ nhân đứng 亻.'] },
      { kind: 'info', show: ['r', 'n', 'c', 'p'], text: ['**Xe**, **Mã**, **Pháo** là ba quân tấn công. **Tốt** là quân nhỏ nhất, mỗi bên có 5 con.', 'Mẹo nhớ: Xe và Mã bên Đỏ (俥, 傌) chỉ là 車 và 馬 thêm bộ 亻. Pháo thì khác bộ: 炮 có bộ hoả 火, 砲 có bộ thạch 石.', 'Bộ cờ bán ở Đài Loan thường in Pháo Đen là 包. Vẫn là Pháo.'] },
      { kind: 'info', board: 'start', text: ['Khi chưa nhớ, bạn **chạm hoặc rê chuột vào quân** để xem tên tiếng Việt. Thử với vài quân trên bàn cờ này, rồi sang phần luyện.'] },
      { kind: 'names' },
    ],
  },
  {
    id: 'setup', track: 'start', title: 'Vị trí các quân đầu ván', time: '4 phút',
    steps: [
      { kind: 'info', board: 'start', text: ['Hàng cuối của mỗi bên xếp đối xứng, từ ngoài vào giữa: **Xe, Mã, Tượng, Sĩ, Tướng**.', 'Hai **Pháo** đứng trước hai Mã, cách một khoảng trống. Năm **Tốt** đứng gần bờ sông, cách nhau một điểm.'] },
      { kind: 'pick', board: 'start', answer: piece('r', 'w'), q: 'Bấm vào cả hai con **Xe Đỏ**.', why: 'Xe ở hai góc bàn cờ.' },
      { kind: 'pick', board: 'start', answer: piece('n', 'w'), q: 'Bấm vào cả hai con **Mã Đỏ**.', why: 'Mã đứng sát Xe.' },
      { kind: 'pick', board: 'start', answer: piece('c', 'b'), q: 'Bấm vào cả hai con **Pháo Đen**.', why: 'Pháo đứng một mình ở hàng thứ ba, trước Mã.' },
      { kind: 'pick', board: 'start', answer: piece('b', 'b'), q: 'Bấm vào cả hai con **Tượng Đen**.', why: 'Tượng nằm giữa Mã và Sĩ.' },
      { kind: 'pick', board: 'start', answer: piece('a', 'w'), q: 'Bấm vào cả hai con **Sĩ Đỏ**.', why: 'Hai Sĩ đứng hai bên Tướng.' },
    ],
  },

  // ───────── CÁCH ĐI TỪNG QUÂN ─────────
  {
    id: 'rook', track: 'piece', title: 'Xe: quân mạnh nhất', time: '4 phút',
    steps: [
      { kind: 'info', board: 'Kf0 kd9 Re4 pe6 Pc4', dests: 'e4', text: ['**Xe** đi thẳng theo hàng ngang hoặc cột dọc, bao xa cũng được, giống Xe cờ vua. Các chấm xanh là chỗ Xe đi được.', 'Xe **không nhảy qua quân**. Gặp quân mình (Tốt Đỏ bên trái) thì phải dừng trước nó. Gặp quân địch (Tốt Đen phía trên) thì được ăn và đứng vào chỗ đó.'] },
      { kind: 'tap', board: 'Kf0 kd9 Rc3 pc6 Pg3', piece: 'c3', q: 'Bấm vào **mọi điểm** Xe Đỏ đi được, kể cả điểm ăn quân.', why: 'Xe đi hết đường thẳng cho tới khi gặp quân: ăn được Tốt Đen, còn Tốt Đỏ thì chặn đường.' },
      { kind: 'collect', board: 'Kf0 kd9 Rb1 nb6 ch6 ph2', piece: 'b1', targets: ['b6', 'h6', 'h2'], q: 'Dùng Xe ăn hết 3 quân Đen. Đối phương đứng yên.' },
      { kind: 'quiz', q: 'Giữa Xe và quân địch có một quân khác đứng chắn. Xe có ăn được quân địch phía sau không?', options: ['Có', 'Không'], a: 1, why: 'Xe không nhảy qua quân nào cả. Quân ăn được bằng cách nhảy qua là Pháo, học ở bài sau.' },
    ],
  },
  {
    id: 'cannon', track: 'piece', title: 'Pháo: ăn quân phải có ngòi', time: '6 phút',
    steps: [
      { kind: 'info', board: 'Kf0 kd9 Cc3 pc6', dests: 'c3', text: ['Khi **không ăn quân**, Pháo đi y hệt Xe: ngang dọc bao xa cũng được, không nhảy qua quân.', 'Nhưng nhìn kỹ: Pháo **không ăn được** Tốt Đen phía trước, vì ở giữa không có quân nào.'] },
      { kind: 'info', board: 'Kf0 kd9 Cc3 Pc4 pc6', dests: 'c3', text: ['Muốn **ăn**, Pháo phải nhảy qua **đúng một quân** nằm giữa. Quân đó gọi là **ngòi**.', 'Ngòi là quân Đỏ hay Đen đều được. Ở đây Tốt Đỏ làm ngòi, nên Pháo ăn được Tốt Đen phía sau.'] },
      { kind: 'tap', board: 'Kf0 kd9 Cc2 pc5 nc8 Ng2 rh2', piece: 'c2', q: 'Bấm **mọi điểm** Pháo Đỏ đi được. Nhớ cả hai trường hợp: đi thường và ăn qua ngòi.', why: 'Phía trên, Tốt Đen làm ngòi nên Pháo ăn được Mã. Bên phải, Mã Đỏ làm ngòi nên Pháo ăn được Xe. Pháo không ăn được chính con ngòi.' },
      { kind: 'quiz', board: 'Kf0 kd9 Cc2 Pc4 pc6 nc8', q: 'Giữa Pháo Đỏ và Mã Đen có **hai** quân. Pháo ăn được Mã không?', options: ['Được, vì có ngòi', 'Không, phải đúng một ngòi'], a: 1, why: 'Đúng một ngòi, không hơn không kém. Ở đây Pháo ăn được Tốt Đen, vì trước Tốt chỉ có một quân.', expect: { can: ['c2c6'], cannot: ['c2c8'] } },
      { kind: 'collect', board: 'Kf0 kd9 Cb2 pb4 nb8 ae8 rh8', piece: 'b2', targets: ['b8', 'h8'], q: 'Dùng Pháo ăn **Mã** rồi ăn **Xe** (hai quân có khoanh). Tốt và Sĩ Đen là ngòi.' },
    ],
  },
  {
    id: 'horse', track: 'piece', title: 'Mã: chữ nhật và cản chân', time: '7 phút',
    steps: [
      { kind: 'info', board: 'Kf0 kd9 Ne4', dests: 'e4', text: ['**Mã** đi một bước thẳng rồi một bước chéo ra phía ngoài, thành hình chữ 日. Đứng giữa bàn cờ, Mã có 8 điểm đến, giống Mã cờ vua.'] },
      { kind: 'info', board: 'Kf0 kd9 Ne4 Pe5 pf4', dests: 'e4', shapes: [{ orig: 'e5', brush: 'red' }, { orig: 'f4', brush: 'red' }], text: ['Khác cờ vua ở điểm này: Mã cờ tướng **không nhảy qua quân**. Bước đầu tiên là bước thẳng, nếu điểm sát Mã theo hướng đó có quân thì Mã bị **cản chân**.', 'Hai quân khoanh đỏ đang cản chân Mã: mất hai điểm phía trên và hai điểm bên phải. Quân của ai cản cũng vậy.'] },
      { kind: 'tap', board: 'Kf0 kd9 Nc3 pc4 Pe4', piece: 'c3', q: 'Bấm **mọi điểm** Mã Đỏ đi được.', why: 'Tốt Đen sát phía trên cản chân, nên mất hai điểm phía trên. Bên phải không bị cản, nhưng một điểm đã có Tốt Đỏ đứng.' },
      { kind: 'collect', board: 'Kf0 kd9 Nb0 pd4 pe6 ng7', piece: 'b0', targets: ['d4', 'e6', 'g7'], q: 'Đưa Mã đi ăn hết 3 quân Đen.' },
      { kind: 'move', board: 'Kf0 kd9 Nd4 ne6 pe5', goal: ['d4e6'], q: 'Hai Mã đang nhắm vào nhau, nhưng chỉ một bên ăn được. Hãy đi nước ăn Mã Đen.', wrong: 'Tìm nước Mã ăn Mã: từ Mã Đỏ, đi thẳng lên một bước rồi chéo sang phải.', why: 'Mã Đỏ không bị cản. Mã Đen thì bị chính Tốt của mình đứng sát phía dưới cản chân, nên không ăn lại được. Với Mã, “tôi ăn được anh” không có nghĩa “anh ăn được tôi”.', expect: { cannot: ['e6d4'] } },
    ],
  },
  {
    id: 'pawn', track: 'piece', title: 'Tốt: qua sông mới mạnh', time: '4 phút',
    steps: [
      { kind: 'info', board: 'Kf0 kd9 Pc3 Pg5', dests: 'c3', text: ['Khi **chưa qua sông**, Tốt chỉ tiến thẳng một bước và ăn cũng thẳng phía trước, không ăn chéo như cờ vua.'] },
      { kind: 'info', board: 'Kf0 kd9 Pc3 Pg5', dests: 'g5', text: ['**Qua sông rồi**, Tốt được đi thêm sang trái hoặc phải, vẫn một bước. Tốt **không bao giờ lùi**.', 'Cờ tướng không có phong cấp: Tốt xuống tới hàng cuối của đối phương thì chỉ còn đi ngang, gọi là **Tốt lụt**, gần như hết giá trị. Vì vậy đừng vội đẩy Tốt xuống đáy.'] },
      { kind: 'tap', board: 'Kf0 kd9 Pg6 cg7 pc6', piece: 'g6', q: 'Tốt Đỏ này đã qua sông. Bấm **mọi điểm** nó đi được.', why: 'Tiến (ăn Pháo Đen), sang trái hoặc sang phải. Không lùi.' },
      { kind: 'collect', board: 'Kf0 kd9 Pc4 pc5 cd5 nd6 pe6', piece: 'c4', targets: ['c5', 'd5', 'd6', 'e6'], q: 'Đưa Tốt qua sông và ăn hết 4 quân Đen.' },
      { kind: 'quiz', q: 'Tốt chưa qua sông có đi ngang được không?', options: ['Có', 'Không'], a: 1, why: 'Phải qua sông mới được đi ngang.' },
    ],
  },
  {
    id: 'guards', track: 'piece', title: 'Sĩ và Tượng: hai lớp phòng thủ', time: '5 phút',
    steps: [
      { kind: 'info', board: 'Ke0 Ae1 kd9', dests: 'e1', text: ['**Sĩ** đi chéo một bước và không ra khỏi cung. Vì vậy cả ván Sĩ chỉ đứng được ở 5 điểm: tâm cung và bốn góc cung.'] },
      { kind: 'info', board: 'Ke0 Be2 kd9', dests: 'e2', text: ['**Tượng** đi chéo **đúng hai bước** và **không qua sông**. Tượng chỉ dùng để thủ.'] },
      { kind: 'info', board: 'Ke0 Be2 pd3 kd9', dests: 'e2', shapes: [{ orig: 'd3', brush: 'red' }], text: ['Tượng cũng bị chặn: nếu điểm nằm giữa đường chéo có quân, gọi là **cản mắt Tượng**, thì Tượng không đi được hướng đó.', 'Tốt Đen khoanh đỏ đang cản hướng lên bên trái.'] },
      { kind: 'tap', board: 'Kd0 Ae1 pf2 kf9', piece: 'e1', q: 'Bấm **mọi điểm** Sĩ Đỏ đi được.', why: 'Sĩ đi chéo một bước trong cung, ăn được Tốt Đen. Góc còn lại đang có Tướng đứng.' },
      { kind: 'tap', board: 'Ke0 Be2 Nf3 kd9', piece: 'e2', q: 'Bấm **mọi điểm** Tượng Đỏ đi được.', why: 'Mã Đỏ đứng ngay mắt Tượng ở hướng lên bên phải, nên mất hướng đó. Quân mình cũng cản được Tượng mình.' },
      { kind: 'quiz', q: 'Tượng có thể sang đất đối phương để chiếu Tướng không?', options: ['Có', 'Không, Tượng không qua sông'], a: 1, why: 'Sĩ và Tượng không tấn công được. Muốn tấn công phải dùng Xe, Pháo, Mã và Tốt.' },
    ],
  },
  {
    id: 'king', track: 'piece', title: 'Tướng và luật “lộ mặt Tướng”', time: '5 phút',
    steps: [
      { kind: 'info', board: 'Ke1 ke9 pe6', dests: 'e1', text: ['**Tướng** đi một bước ngang hoặc dọc, không đi chéo, và không ra khỏi cung.'] },
      { kind: 'info', board: 'Ke1 kd9', dests: 'e1', shapes: [{ orig: 'd9', dest: 'd1', brush: 'red' }], text: ['Luật riêng của cờ tướng: hai Tướng **không được nhìn thẳng mặt nhau** trên cùng một cột khi ở giữa không có quân nào. Gọi là **lộ mặt Tướng**.', 'Ở đây Tướng Đỏ không được sang trái, vì cột đó đang bị Tướng Đen “nhìn” xuống.'] },
      { kind: 'tap', board: 'Ke1 kf9 nd1', piece: 'e1', q: 'Bấm **mọi điểm** Tướng Đỏ đi được. Để ý Tướng Đen đang đứng ở cột nào.', why: 'Sang phải là lộ mặt Tướng nên không được. Sang trái ăn được Mã.' },
      { kind: 'info', board: 'Ke0 Ne4 ke9', shapes: [{ orig: 'e9', dest: 'e0', brush: 'red' }], text: ['Hệ quả rất hay gặp: quân duy nhất đứng giữa hai Tướng bị **ghim**. Nếu Mã này đi chỗ khác, hai Tướng sẽ lộ mặt, nên Mã không có nước đi nào.'], expect: { cannot: ['e4d6', 'e4f6', 'e4c5', 'e4g5', 'e4c3', 'e4g3', 'e4d2', 'e4f2'] } },
      { kind: 'quiz', board: 'Ke0 Ce4 ke9', q: 'Pháo Đỏ đang đứng giữa hai Tướng. Pháo đi được kiểu nào?', options: ['Không đi được', 'Chỉ đi dọc trên cột đó', 'Đi đâu cũng được'], a: 1, why: 'Đi dọc thì Pháo vẫn che giữa hai Tướng. Đi ngang là lộ mặt Tướng, phạm luật.', expect: { can: ['e4e5', 'e4e3'], cannot: ['e4d4', 'e4a4'] } },
    ],
  },

  // ───────── LUẬT ─────────
  {
    id: 'check', track: 'rule', title: 'Chiếu Tướng và các cách đỡ', time: '8 phút',
    steps: [
      { kind: 'info', board: 'Ke0 Rh5 re6 kd9', check: 'e0', shapes: [{ orig: 'e6', dest: 'e0', brush: 'red' }], text: ['**Chiếu** là doạ ăn Tướng ở nước sau. Bị chiếu thì **bắt buộc** phải đỡ ngay, không được đi nước khác.', 'Có ba cách đỡ cơ bản: **chạy** Tướng, **chặn** giữa đường, hoặc **ăn** quân đang chiếu.'] },
      { kind: 'move', board: 'Ke0 re6 kd9 pa6', goal: 'king', q: 'Cách 1, **chạy**. Đỏ đang bị Xe chiếu. Hãy đưa Tướng ra chỗ an toàn.', why: 'Bước sang phải là an toàn. Bước sang trái thì lộ mặt Tướng Đen, còn đi thẳng lên vẫn nằm trong đường Xe.' },
      { kind: 'move', board: 'Ke0 Ad0 Bc0 Bg0 re8 kd9', goal: 'block', q: 'Cách 2, **chặn**. Dùng Sĩ hoặc Tượng che cho Tướng.', wrong: 'Lần này đừng chạy Tướng. Tìm quân có thể đứng vào giữa Xe và Tướng.', why: 'Sĩ và Tượng che được, lại có quân khác bảo vệ, nên Xe Đen không dám ăn.' },
      { kind: 'move', board: 'Ke0 Rh6 re6 kd9', goal: 'captureChecker', q: 'Cách 3, **ăn**. Ăn luôn quân đang chiếu.', wrong: 'Xe Đỏ đang đứng cùng hàng ngang với Xe Đen.', why: 'Ăn được quân chiếu mà không mất gì là cách đỡ tốt nhất.' },
      { kind: 'info', board: 'Ke0 Ae1 ce6 kd9', check: 'e0', shapes: [{ orig: 'e6', dest: 'e0', brush: 'red' }], text: ['Pháo chiếu qua **ngòi**. Ở đây ngòi chính là Sĩ của Đỏ. Với Pháo có thêm một cách đỡ: **rút ngòi** đi chỗ khác.'] },
      { kind: 'move', board: 'Ke0 Ae1 ce6 kd9', goal: 'block', q: 'Rút Sĩ ra để Pháo mất ngòi.', wrong: 'Hãy đi con Sĩ đang đứng ngay trước Tướng.', why: 'Hết ngòi, Pháo không còn chiếu được.' },
      { kind: 'move', board: 'Ke0 Rf8 ng1 kd9', goal: 'block', q: 'Mã Đen đang chiếu. Đỡ bằng cách **cản chân Mã**.', wrong: 'Điểm cần đặt quân nằm sát bên trái con Mã.', why: 'Xe đứng sát Mã nên Mã bị cản chân, không còn chiếu được.' },
      { kind: 'pick', board: 'Ke0 Ae1 Rb0 ce6 rd5 nh3 kd9', answer: 'checkers', q: 'Đỏ đang bị chiếu. Bấm vào **quân Đen đang chiếu**.', why: 'Pháo Đen chiếu qua ngòi là con Sĩ. Xe và Mã chưa nhắm tới Tướng.' },
    ],
  },
  {
    id: 'win', track: 'rule', title: 'Thắng, thua và hoà', time: '5 phút',
    steps: [
      { kind: 'info', board: 'Kf0 Ra8 Rb9 ke9', turn: 'b', check: 'e9', text: ['**Chiếu hết**: Tướng bị chiếu và không còn cách đỡ nào. Bên bị chiếu hết thua ngay.', 'Tướng Đen ở đây bị một Xe chiếu theo hàng ngang, chạy xuống hàng dưới thì gặp Xe thứ hai.'], expect: { mate: true, check: true } },
      { kind: 'move', board: 'Kf0 Ra8 Rb7 ke9 pg6', goal: 'mate', q: 'Tới lượt bạn cầm Đỏ. Chiếu hết trong **một nước**.', wrong: 'Một Xe đã khoá hàng ngang thứ hai. Đưa Xe kia lên khoá nốt hàng ngang trên cùng.', why: 'Hai Xe khoá hai hàng liền nhau, Tướng hết chỗ chạy.' },
      { kind: 'info', board: 'Ke0 Ra8 kd9', turn: 'b', text: ['Khác cờ vua: tới lượt mà **không còn nước đi hợp lệ nào** thì cũng **thua**, dù không bị chiếu. Cờ tướng gọi là **hết nước**, không tính hoà.', 'Đen ở đây không bị chiếu, nhưng xuống dưới thì gặp Xe, sang phải thì lộ mặt Tướng. Đen thua.'], expect: { mate: true, check: false } },
      { kind: 'quiz', q: 'Tới lượt đối phương, Tướng của họ không bị chiếu nhưng họ không còn nước nào đi được. Kết quả?', options: ['Hoà', 'Họ thua', 'Họ được bỏ lượt'], a: 1, why: 'Trong cờ tướng, hết nước đi là thua.' },
      { kind: 'info', board: 'Ke0 Ae1 Be2 ke9 ae8 be7', text: ['**Hoà** khi cả hai bên không còn đủ quân để chiếu hết, như thế cờ này chỉ còn Sĩ và Tượng, hoặc khi hai bên đồng ý hoà.', 'Luật thi đấu cấm **chiếu mãi** (trường chiếu): bên chiếu liên tục phải đổi nước, không đổi thì bị xử thua. Trong web này luật được đơn giản hoá: lặp lại cùng một thế 3 lần là hoà.'] },
    ],
  },
  {
    id: 'notation', track: 'rule', title: 'Đọc ký hiệu nước đi (P2-5, M8.7)', time: '6 phút',
    steps: [
      { kind: 'info', board: 'start', text: ['Mỗi nước đi ghi bằng 4 phần: **quân, cột đang đứng, hướng đi, số**. Ví dụ **P2-5**.', 'Cột đánh số 1 đến 9, đếm **từ phải sang trái theo phía của người đi**. Nhìn dãy số ở cạnh bàn cờ phía dưới.'] },
      { kind: 'info', board: 'start', shapes: [{ orig: 'h2', dest: 'e2', brush: 'green' }], text: ['Hướng đi có ba ký hiệu: dấu **.** là tiến, dấu **/** là thoái (lùi), dấu **-** là bình (đi ngang).', '**P2-5** đọc là “Pháo 2 bình 5”: Pháo ở cột 2 đi ngang sang cột 5.', 'Tên viết tắt: Tg Tướng, S Sĩ, T Tượng, M Mã, X Xe, P Pháo, B Tốt (Binh).'] },
      { kind: 'move', board: 'start', goal: ['h2e2'], vi: 'P2-5', q: 'Hãy đi nước **P2-5**.', wrong: 'Pháo ở cột 2 (đếm từ phải sang), đi ngang sang cột 5.', why: 'Đây là nước mở đầu phổ biến nhất, tên là Pháo đầu.' },
      { kind: 'info', board: 'start', shapes: [{ orig: 'b0', dest: 'c2', brush: 'green' }], text: ['Số cuối có hai nghĩa. Với quân đi chéo (**Mã, Sĩ, Tượng**), số cuối luôn là **cột đến**. **M8.7** là Mã ở cột 8 tiến tới cột 7.', 'Với quân đi thẳng (**Xe, Pháo, Tốt, Tướng**) khi tiến hoặc thoái, số cuối là **số bước**. **B7.1** là Tốt cột 7 tiến 1 bước.'] },
      { kind: 'move', board: 'start', goal: ['h0g2'], vi: 'M2.3', q: 'Hãy đi nước **M2.3**.', wrong: 'Mã ở cột 2, tiến lên và tới cột 3.', why: 'Mã nhảy lên phía Tốt giữa để bảo vệ trung tâm.' },
      { kind: 'move', board: 'start', goal: ['c3c4'], vi: 'B7.1', q: 'Hãy đi nước **B7.1**.', wrong: 'Tốt ở cột 7, đếm từ phải sang trái.', why: 'Tốt cột 7 tiến 1 bước, mở đường cho Mã phía sau.' },
      { kind: 'quiz', q: '**X1/2** nghĩa là gì?', options: ['Xe cột 1 lùi 2 bước', 'Xe cột 1 đi ngang sang cột 2', 'Xe cột 1 tiến 2 bước'], a: 0, why: 'Dấu / là thoái. Xe đi thẳng nên số cuối là số bước.' },
    ],
  },

  // ───────── NGUYÊN TẮC ─────────
  {
    id: 'value', track: 'principle', title: 'Giá trị quân và khi nào nên đổi', time: '5 phút',
    steps: [
      { kind: 'info', table: [['r', '9'], ['c', '4,5'], ['n', '4'], ['b', '2'], ['a', '2'], ['p', '1 (qua sông: 2)']], text: ['Điểm quy ước để biết đổi quân lời hay lỗ. Đây là mức gần đúng, thế cờ cụ thể vẫn quan trọng hơn.', 'Nhớ nhanh: **một Xe bằng khoảng hai quân Pháo/Mã**. Pháo và Mã gần ngang nhau. Đầu ván đông quân, Pháo dễ có ngòi nên lợi hơn; cuối ván ít quân, Mã thường linh hoạt hơn.'] },
      { kind: 'quiz', q: 'Bạn dùng Xe ăn một Mã, rồi bị đối phương ăn lại Xe. Lời hay lỗ?', options: ['Lời', 'Hoà vốn', 'Lỗ nặng'], a: 2, why: 'Được 4, mất 9.' },
      { kind: 'quiz', q: 'Đổi một Pháo lấy một Mã thì sao?', options: ['Gần ngang nhau, tuỳ thế cờ', 'Lỗ nặng', 'Lời to'], a: 0, why: 'Chênh rất ít. Lúc này xem quân nào đang đứng tốt hơn.' },
      { kind: 'move', board: 'Kf0 Re3 nb3 rb8 ch3 kd9', goal: ['e3h3'], best: true, q: 'Xe Đỏ ăn được Mã hoặc Pháo. Chọn quân **ăn mà không bị ăn lại**.', wrong: 'Quân bên trái đang được Xe Đen phía trên bảo vệ. Ăn nó là mất Xe.', why: 'Pháo không ai bảo vệ nên ăn miễn phí. Mã có Xe Đen đứng sau, ăn vào là lỗ.' },
      { kind: 'info', text: ['Ba nguyên tắc đổi quân:', '1. **Đang hơn quân thì nên đổi bớt.** Càng ít quân, lợi thế càng rõ.', '2. **Đang kém quân thì tránh đổi**, giữ quân để còn cơ hội phản công.', '3. Đổi con đang đứng xấu của mình lấy con đang đứng tốt của họ là lời, dù cùng điểm.'] },
      { kind: 'quiz', q: 'Bạn đang hơn một Xe. Đối phương mời đổi Mã lấy Mã. Nên làm gì?', options: ['Đổi', 'Tránh đổi'], a: 0, why: 'Hơn quân thì đổi bớt cho đơn giản, đối phương hết cách gỡ.' },
    ],
  },
  {
    id: 'hanging', track: 'principle', title: 'Quân treo: đừng để mất quân miễn phí', time: '5 phút',
    steps: [
      { kind: 'info', board: 'Ke0 Ra0 Nc3 rc7 Ng2 Rg0 rg7 kd9', shapes: [{ orig: 'c7', dest: 'c3', brush: 'red' }, { orig: 'g7', dest: 'g2', brush: 'red' }, { orig: 'g0', dest: 'g2', brush: 'green' }], text: ['Người mới thua chủ yếu vì **để mất quân miễn phí**, chưa phải vì không biết đòn hay.', '**Quân treo** là quân đang bị tấn công mà không ai bảo vệ. Hai Mã Đỏ đều bị Xe Đen nhắm. Mã bên phải có Xe Đỏ đứng sau bảo vệ, còn Mã bên trái thì treo.'] },
      { kind: 'pick', board: 'Ke0 Ra0 Nc3 rc7 Ng2 Rg0 rg7 kd9', answer: 'hanging', q: 'Bấm vào quân Đỏ đang **treo**.', why: 'Mã bên trái bị Xe Đen nhắm mà không ai bảo vệ.' },
      { kind: 'move', board: 'Ke0 Ra0 Nc3 rc7 Ng2 Rg0 rg7 kd9', goal: 'safe', q: 'Đi một nước để **không quân nào còn bị treo**.', wrong: 'Sau nước đó vẫn còn quân bị ăn miễn phí. Thử chạy con Mã bị treo tới chỗ an toàn, hoặc đưa quân khác ra bảo vệ nó.', why: 'Có nhiều cách: chạy đi, hoặc cho quân khác bảo vệ.' },
      { kind: 'pick', board: 'Ke0 Ae1 Bc0 Be2 Nc2 Ch4 Rh0 Pe3 rc8 cg7 ra4 pe6 kd9 ca2', turn: 'w', answer: 'hanging', q: 'Khó hơn: đông quân hơn. Bấm vào quân Đỏ đang **treo**.', why: 'Mã bị Xe Đen nhắm dọc theo cột mà không có quân nào bảo vệ. Pháo Đỏ thì có Xe đứng ngay phía sau.' },
      { kind: 'quiz', q: 'Khi quân bị tấn công, nên nghĩ theo thứ tự nào?', options: ['Chạy ngay lập tức', 'Ăn lại được không → phản đòn mạnh hơn được không → bảo vệ → chạy', 'Bỏ luôn quân đó'], a: 1, why: 'Chạy là phản xạ đầu tiên của người mới, nhưng thường có cách tốt hơn: ăn quân đang tấn công hoặc chiếu Tướng trước.' },
    ],
  },
  {
    id: 'opening-rules', track: 'principle', title: '7 nguyên tắc đầu ván', time: '6 phút',
    steps: [
      { kind: 'info', board: 'start', text: ['Khoảng 10 nước đầu, mục tiêu là **đưa quân ra chỗ hoạt động được**, chưa phải ăn quân.', '1. **Ra quân nhanh**: Mã, Pháo, Xe đều phải có việc làm.', '2. **Đưa Xe ra sớm.** Người Hoa có câu: ba nước chưa ra Xe thì dễ thua. Xe nằm góc là phí quân mạnh nhất.', '3. **Mỗi quân đi một lần**, đừng đi mãi một con khi các con khác còn ở nhà.'] },
      { kind: 'info', board: 'start', shapes: [{ orig: 'e3', brush: 'green' }, { orig: 'e6', brush: 'green' }], text: ['4. **Giữ cột giữa.** Tướng hai bên nằm trên cột này, nên Tốt giữa là điểm nóng. Nhảy Mã lên hướng vào giữa để bảo vệ nó.', '5. **Đừng tham ăn Tốt sớm** mà bỏ việc ra quân.', '6. **Mở đường cho Mã**: Tốt đứng ngay trước Mã sẽ cản chân nó, nên hay đẩy Tốt cột 3 hoặc cột 7 lên một bước.', '7. **Giữ Sĩ và Tượng.** Mất chúng thì Tướng rất dễ bị chiếu, nhất là khi đối phương còn Xe và Pháo.'] },
      { kind: 'quiz', board: 'start', shapes: [{ orig: 'h2', dest: 'h9', brush: 'red' }], q: 'Ngay nước đầu, Pháo Đỏ ăn được Mã Đen ở hàng cuối. Có nên không?', options: ['Nên, được một Mã', 'Không nên: Xe Đen ăn lại Pháo và được ra quân'], a: 1, why: 'Pháo đổi Mã là hoà vốn hoặc hơi lỗ, lại giúp Xe Đen ra khỏi góc miễn phí.', expect: { can: ['h2h9'] } },
      { kind: 'quiz', q: 'Đã đi 4 nước mà cả hai Xe còn nằm ở góc. Việc nên ưu tiên?', options: ['Đẩy thêm Tốt biên', 'Tìm đường đưa Xe ra', 'Đi Tướng lên'], a: 1, why: 'Xe là quân mạnh nhất, nằm góc thì như chơi thiếu quân.' },
      { kind: 'move', board: 'start', goal: ['h0g2', 'b0c2'], q: 'Hãy nhảy **Mã lên bảo vệ Tốt giữa**.', wrong: 'Mã nên nhảy lên phía giữa bàn cờ, không ra biên. Đứng ở biên Mã chỉ còn một nửa số nước đi.', why: 'Từ chỗ này Mã nhắm tới điểm của Tốt giữa và sẵn sàng qua sông.' },
    ],
  },
  {
    id: 'habit', track: 'principle', title: '3 câu hỏi trước mỗi nước đi', time: '5 phút',
    steps: [
      { kind: 'info', text: ['Trước khi chạm vào quân, tự hỏi ba câu:', '1. **Đối phương vừa đi để làm gì?** Họ sắp chiếu, ăn quân nào, hay doạ gì?', '2. **Mình có gì mạnh?** Xem theo thứ tự: nước **chiếu**, nước **ăn quân**, rồi nước **đe doạ**.', '3. **Đi xong, họ đáp lại thế nào?** Nước định đi có để hở quân nào hay hở Tướng không?', 'Phần **Quét nguy hiểm** trong web luyện đúng thói quen này.'] },
      { kind: 'info', board: 'Kf0 Rc5 Pc3 bc9 rh8 ke9 ad9 af9', shapes: [{ orig: 'h8', dest: 'f8', brush: 'red' }], text: ['Ví dụ: tới lượt Đỏ, và Xe Đỏ ăn được Tượng Đen ở hàng cuối. Nhưng hãy hỏi câu 1 trước: Đen đang doạ gì?', 'Đen định đưa Xe sang cột của Tướng Đỏ để chiếu hết. Tướng Đỏ không né vào giữa được, vì sẽ lộ mặt Tướng Đen.'] },
      { kind: 'move', board: 'Kf0 Rc5 Pc3 bc9 rh8 ke9 ad9 af9', goal: ['c5f5', 'c5e5'], best: true, q: 'Đi nước **chặn đòn chiếu hết** của Đen.', wrong: 'Nếu bạn đi vậy, Xe Đen sang cột của Tướng Đỏ là hết cờ. Đưa Xe về che cột đó.', why: 'Xe che cột của Tướng (hoặc vào cột giữa chiếu trước) thì đòn của Đen mất tác dụng. Ăn Tượng được 2 điểm nhưng thua luôn ván cờ.' },
      { kind: 'quiz', q: 'Bạn thấy một nước ăn quân miễn phí. Làm gì tiếp?', options: ['Ăn ngay', 'Xem họ đáp lại thế nào, có bẫy hay có nước chiếu nào không, rồi mới ăn'], a: 1, why: 'Quân cho không thường là mồi. Mất thêm 5 giây kiểm tra vẫn rẻ hơn mất ván.' },
    ],
  },
  {
    id: 'plan', track: 'principle', title: 'Giữa ván và cuối ván: nghĩ gì?', time: '6 phút',
    steps: [
      { kind: 'info', text: ['**Giữa ván** (khi quân đã ra hết):', '• Tấn công bằng **ít nhất hai quân phối hợp**. Một quân đi đánh một mình thường bị bắt.', '• Dồn quân vào bên đối phương ít quân thủ.', '• Chưa thấy đòn nào thì cải thiện quân đang đứng xấu nhất.', '• Đối phương mất Sĩ thì Xe và Mã mạnh lên. Mất Tượng thì Pháo và Tốt dễ vào hơn.'] },
      { kind: 'info', text: ['**Cuối ván** (còn ít quân):', '• **Tốt qua sông rất đáng giá.** Giữ Tốt và đưa dần tới gần cung, nhưng đừng xuống sát đáy quá sớm.', '• **Tướng cũng là quân tấn công.** Đứng ở cột trống, Tướng khoá luôn cột đó nhờ luật lộ mặt Tướng.', '• Kém quân thì giữ đủ Sĩ và Tượng để tìm hoà.'] },
      { kind: 'move', board: 'Ke0 Pe7 kf9', goal: 'mate', q: 'Chỉ còn Tướng và một Tốt. Tìm nước **thắng ngay**.', wrong: 'Nhớ luật hết nước đi là thua. Đặt Tốt sao cho Tướng Đen không còn điểm nào đi được.', why: 'Đen không bị chiếu nhưng hết nước, nên thua. Có hai cách: Tốt xuống giữa cung khoá cả hai điểm, hoặc Tốt sang ngang để Tướng Đỏ khoá cột giữa.' },
      { kind: 'quiz', q: 'Tốt vừa qua sông trong cuối ván, nên làm gì?', options: ['Đẩy thẳng xuống hàng cuối', 'Đưa dần vào gần cung, giữ ở hàng cao', 'Để nguyên đó'], a: 1, why: 'Tốt đứng cao còn tiến được, còn khống chế được nhiều điểm. Xuống đáy thì chỉ đi ngang.' },
      { kind: 'quiz', q: 'Bạn chỉ có một Xe ở gần Tướng địch, các quân khác còn ở nhà. Nên làm gì?', options: ['Đưa thêm quân tới phối hợp', 'Dùng Xe chiếu liên tục'], a: 0, why: 'Chiếu mà không có quân hỗ trợ chỉ giúp Tướng địch chạy tới chỗ an toàn hơn.' },
    ],
  },

  // ───────── ĐÒN CƠ BẢN ─────────
  {
    id: 'two-rooks', track: 'tactic', title: 'Hai Xe: khoá từng hàng', time: '4 phút',
    steps: [
      { kind: 'info', board: 'Kf0 Ra7 Rb6 ke8', shapes: [{ orig: 'a7', dest: 'i7', brush: 'green' }], text: ['Hai Xe thay nhau khoá từng hàng ngang: một Xe giữ hàng, Xe kia chiếu ở hàng kế tiếp. Tướng bị dồn vào mép và hết đường.', 'Đây là đòn chiếu hết dễ nhất, nên học đầu tiên.'] },
      { kind: 'move', board: 'Kf0 Rh8 Ri5 ke9 pa6', goal: 'mate', q: 'Chiếu hết trong một nước.', wrong: 'Xe nào đang khoá hàng thứ hai thì để yên. Dùng Xe còn lại.', why: 'Một Xe khoá hàng dưới, Xe kia chiếu ở hàng trên cùng.' },
      { kind: 'move', board: 'Kd0 Re1 Rg4 kf8 bc9 pc6', goal: 'mate', q: 'Xe cũng khoá được theo **cột dọc**. Chiếu hết trong một nước.', wrong: 'Tướng Đen ở cột sát mép cung. Một Xe đã khoá cột giữa.', why: 'Một Xe giữ cột giữa, Xe kia chiếu dọc cột Tướng đứng. Tướng không ra khỏi cung được nên hết đường.' },
    ],
  },
  {
    id: 'double-cannon', track: 'tactic', title: 'Pháo trùng: hai Pháo một cột', time: '4 phút',
    steps: [
      { kind: 'info', board: 'Kd0 Ce6 Ce3 ke9 ad9 af9 bc9 bg9', turn: 'b', check: 'e9', shapes: [{ orig: 'e3', dest: 'e9', brush: 'red' }], text: ['Hai Pháo đứng cùng cột với Tướng: Pháo trước làm **ngòi** cho Pháo sau. Đòn này gọi là **Pháo trùng**.', 'Vì sao khó đỡ? Nếu Đen lấy Sĩ hoặc Tượng che vào giữa, quân che đó lại thành ngòi cho Pháo **trước**. Vẫn bị chiếu.'], expect: { mate: true, check: true } },
      { kind: 'move', board: 'Kd0 Ce6 Ch3 ke9 ad9 af9 bc9 bg9', goal: 'mate', q: 'Tạo Pháo trùng để chiếu hết.', wrong: 'Một Pháo đã ở cột giữa. Đưa Pháo kia vào cùng cột, phía sau nó.', why: 'Sĩ và Tượng của chính Đen bịt hết đường chạy của Tướng.' },
      { kind: 'move', board: 'Kf0 Cb9 Cc4 ke9 ae8 af9 pg6 pa6', goal: 'mate', q: 'Pháo trùng cũng dùng được theo **hàng ngang**. Chiếu hết trong một nước.', wrong: 'Một Pháo đang ở hàng ngang của Tướng Đen, nhưng chưa có ngòi. Đưa Pháo kia vào hàng đó.', why: 'Hai Pháo cùng nằm trên hàng của Tướng: con gần làm ngòi cho con xa.' },
      { kind: 'quiz', q: 'Khi bị Pháo trùng, lấy quân che vào giữa Pháo trước và Tướng có đỡ được không?', options: ['Được', 'Không, quân che thành ngòi mới'], a: 1, why: 'Cách đỡ là chạy Tướng hoặc ăn một trong hai Pháo. Tốt nhất là đừng để đối phương xếp được hai Pháo như vậy.' },
    ],
  },
  {
    id: 'horse-cannon', track: 'tactic', title: 'Mã hậu pháo: Pháo sau lưng Mã', time: '4 phút',
    steps: [
      { kind: 'info', board: 'Kd0 Ne7 Ce3 ke9 pa6 pi6', turn: 'b', check: 'e9', shapes: [{ orig: 'e3', dest: 'e9', brush: 'red' }, { orig: 'e7', dest: 'd9', brush: 'green' }, { orig: 'e7', dest: 'f9', brush: 'green' }], text: ['**Mã hậu pháo**: Mã đứng cùng cột với Tướng, cách một điểm trống. Pháo đứng sau Mã.', 'Mã vừa làm ngòi cho Pháo, vừa khoá hai điểm bên trái và phải của Tướng. Tướng tiến lên thì vẫn trong đường Pháo.'], expect: { mate: true, check: true } },
      { kind: 'move', board: 'Kd0 Ne7 Ch3 ke9 pa6 pi6', goal: 'mate', q: 'Mã đã đứng đúng chỗ. Chiếu hết trong một nước.', wrong: 'Đưa Pháo vào cùng cột, phía sau Mã.', why: 'Mã khoá hai bên, Pháo chiếu dọc.' },
    ],
  },
  {
    id: 'king-power', track: 'tactic', title: 'Mượn mặt Tướng để chiếu hết', time: '4 phút',
    steps: [
      { kind: 'info', board: 'Ke0 Rd4 kd9 af9 bc9', turn: 'b', check: 'd9', shapes: [{ orig: 'e0', dest: 'e9', brush: 'green' }, { orig: 'd4', dest: 'd9', brush: 'red' }], text: ['Tướng Đỏ đứng ở cột giữa trống, nên Tướng Đen không được bước vào cột đó. Tướng của bạn đang khoá hộ cả một cột.', 'Xe chỉ cần chiếu dọc cột còn lại là hết cờ.'], expect: { mate: true, check: true } },
      { kind: 'move', board: 'Ke0 Rh4 kd9 af9 bc9', goal: 'mate', q: 'Chiếu hết trong một nước.', wrong: 'Tướng Đỏ đã khoá cột giữa. Dùng Xe chiếu theo cột Tướng Đen đang đứng.', why: 'Tướng Đen sang phải là lộ mặt Tướng, nên không có đường chạy.' },
      { kind: 'move', board: 'Ke0 Ra5 kf8 ad9 bg9 pi6', goal: 'mate', q: 'Tương tự ở phía bên kia. Chiếu hết trong một nước.', wrong: 'Tìm cột Tướng Đen đang đứng.', why: 'Tướng Đỏ giữ cột giữa, Xe giữ cột ngoài.' },
      { kind: 'quiz', q: 'Cuối ván, vì sao nên đưa Tướng ra cột trống?', options: ['Để Tướng dễ chạy', 'Vì Tướng khoá cột đó, đối phương không được bước vào'], a: 1, why: 'Đó là cách dùng Tướng để tấn công mà không cần thêm quân.' },
    ],
  },
  {
    id: 'fork', track: 'tactic', title: 'Bắt đôi: một nước doạ hai quân', time: '5 phút',
    steps: [
      { kind: 'info', board: 'Kf0 Nc8 ra9 ke9 ae8 af9 pg6', turn: 'b', check: 'e9', shapes: [{ orig: 'c8', dest: 'e9', brush: 'red' }, { orig: 'c8', dest: 'a9', brush: 'red' }], text: ['**Bắt đôi** là một nước tấn công hai quân cùng lúc. Đối phương chỉ cứu được một.', 'Mạnh nhất là khi một trong hai mục tiêu là Tướng: họ bắt buộc phải đỡ chiếu, quân còn lại bị ăn. Mã ở đây vừa chiếu Tướng vừa bắt Xe.'] },
      { kind: 'move', board: 'Kf0 Nb6 ra9 ke9 ae8 af9 pg6', goal: ['b6c8'], best: true, q: 'Tìm nước Mã **vừa chiếu vừa bắt Xe**.', wrong: 'Mã cần tới điểm cách Tướng Đen một nước Mã, và cũng cách Xe Đen một nước Mã.', why: 'Đen phải chạy Tướng, sau đó bạn ăn Xe.' },
      { kind: 'move', board: 'Kf0 Rg2 nc6 ch6 kd9', goal: ['g2g6'], best: true, q: 'Dùng Xe **bắt đôi** Mã và Pháo.', wrong: 'Mã và Pháo Đen đứng cùng một hàng ngang. Đưa Xe vào giữa chúng.', why: 'Hai quân không bảo vệ được nhau, Đen sẽ mất một.' },
      { kind: 'quiz', q: 'Đi nước bắt đôi xong, cần kiểm tra điều gì?', options: ['Quân đi bắt đôi có bị ăn ngay không', 'Không cần kiểm tra gì'], a: 0, why: 'Bắt đôi mà quân mình bị ăn mất thì hỏng. Luôn hỏi câu 3: họ đáp lại thế nào?' },
    ],
  },

  // ───────── KHAI CUỘC ─────────
  {
    id: 'central-cannon', track: 'opening', title: 'Cầm Đỏ: khai cuộc Pháo đầu', time: '6 phút',
    steps: [
      { kind: 'info', board: 'start', shapes: [{ orig: 'h2', dest: 'e2', brush: 'green' }], text: ['Cầm Đỏ, bạn chỉ cần một khai cuộc là đủ chơi: **Pháo đầu**, đưa Pháo vào cột giữa, nhắm thẳng Tốt giữa của Đen.', 'Bài này đi từng nước theo mũi tên. Đen sẽ tự đáp lại.'] },
      { kind: 'line', side: 'w', moves: ['h2e2', 'h9g7', 'h0g2', 'i9h9', 'i0h0', 'b9c7', 'c3c4', 'g6g5', 'b0c2'],
        notes: ['**P2-5**: Pháo vào giữa, nhắm Tốt giữa của Đen.', '**M2.3**: nhảy Mã bảo vệ Tốt giữa của mình, đồng thời dọn đường cho Xe.', '**X1-2**: Xe ra khỏi góc chỉ sau 3 nước.', '**B7.1**: đẩy Tốt để Mã phía sau có đường lên.', '**M8.7**: Mã thứ hai ra trận. Giờ hai Mã, Pháo và Xe đều hoạt động.'],
        q: 'Đi theo mũi tên xanh.' },
      { kind: 'quiz', q: 'Vì sao Đỏ nhảy Mã ngay sau khi vào Pháo?', options: ['Để bảo vệ Tốt giữa và mở đường cho Xe', 'Để ăn Tốt Đen'], a: 0, why: 'Một nước làm được hai việc: đó là dấu hiệu của nước ra quân tốt.' },
    ],
  },
  {
    id: 'screen-horses', track: 'opening', title: 'Cầm Đen: Bình phong Mã', time: '6 phút',
    steps: [
      { kind: 'info', board: 'Ke0 ke9 nc7 ng7 pe6 Pe3 ad9 af9 bc9 bg9', turn: 'b', shapes: [{ orig: 'c7', dest: 'e6', brush: 'green' }, { orig: 'g7', dest: 'e6', brush: 'green' }], text: ['Cầm Đen gặp Pháo đầu, cách đỡ chắc chắn nhất cho người mới là **Bình phong Mã**: hai Mã cùng nhảy lên, cùng bảo vệ Tốt giữa như một tấm bình phong.'] },
      { kind: 'line', side: 'b', moves: ['h2e2', 'h9g7', 'h0g2', 'i9h9', 'i0h0', 'b9c7', 'c3c4', 'g6g5'],
        notes: ['**M8.7**: Mã lên bảo vệ Tốt giữa, vì Pháo Đỏ đang nhắm nó.', '**X9-8**: Mã vừa đi nên Xe có đường ra ngay.', '**M2.3**: Mã thứ hai lên. Bình phong Mã đã xong.', '**B7.1**: đẩy Tốt mở đường cho Mã.'],
        q: 'Bạn cầm Đen. Đi theo mũi tên xanh.' },
      { kind: 'quiz', q: 'Đặc điểm của Bình phong Mã là gì?', options: ['Hai Pháo cùng vào giữa', 'Hai Mã cùng bảo vệ Tốt giữa', 'Hai Xe cùng ra giữa'], a: 1, why: 'Hai Mã giữ trung tâm, nên Pháo đầu của Đỏ khó phá.' },
    ],
  },
  {
    id: 'opening-mistakes', track: 'opening', title: 'Lỗi đầu ván người mới hay gặp', time: '5 phút',
    steps: [
      { kind: 'info', board: 'rnbakab1r/9/1c4nc1/p1p1p1p1p/9/9/P1P1P1P1P/1C2C4/9/RNBAKABNR', shapes: [{ orig: 'e2', dest: 'e6', brush: 'red' }], text: ['Lỗi 1: **tham Tốt giữa**. Đỏ vừa vào Pháo đầu, Đen đã nhảy Mã lên. Pháo ăn được Tốt giữa, nhưng Tốt đó có Mã bảo vệ.'] },
      { kind: 'move', turn: 'b', board: 'rnbakab1r/9/1c4nc1/p1p1C1p1p/9/9/P1P1P1P1P/1C7/9/RNBAKABNR', goal: ['g7e6'], best: true, q: 'Đỏ đã tham ăn Tốt. Bạn cầm Đen, hãy **phạt lỗi** này.', wrong: 'Quân nào của Đen đang bảo vệ điểm Pháo Đỏ vừa vào?', why: 'Mất một Tốt nhưng được cả Pháo.' },
      { kind: 'info', text: ['Các lỗi khác nên tránh:', '2. **Để Xe nằm góc** quá lâu.', '3. **Nhảy Mã ra biên** khi không có lý do: Mã ở biên chỉ còn tối đa 4 điểm đến.', '4. **Đi mãi một quân**: chạy qua chạy lại một con Pháo trong khi đối phương ra đủ quân.', '5. **Chiếu cho vui**: chiếu mà đối phương vừa đỡ vừa ra được quân thì chỉ giúp họ.'] },
      { kind: 'quiz', q: 'Chiếu Tướng lúc nào cũng tốt?', options: ['Đúng', 'Sai, chỉ chiếu khi sau đó mình có lợi hơn'], a: 1, why: 'Hỏi trước khi chiếu: họ đỡ xong thì ai đứng đẹp hơn?' },
      { kind: 'quiz', q: 'Mã đứng ở biên có tối đa bao nhiêu điểm đến?', options: ['8', '4', '2'], a: 1, why: 'Ở giữa bàn cờ là 8, ở biên mất một nửa.' },
    ],
  },
  {
    id: 'first-game', track: 'opening', title: 'Ván đầu tiên với máy', time: '5 phút + 1 ván',
    steps: [
      { kind: 'info', board: 'start', text: ['Bạn đã đủ kiến thức để đánh một ván trọn vẹn. Ván đầu nên:', '• Cầm **Đỏ**, máy **mức 1**, bật **Kiểm tra trước khi đi**.', '• Đi Pháo đầu như bài trước: P2-5, M2.3, X1-2.', '• Trước mỗi nước, hỏi đủ 3 câu. Mục tiêu là **không để mất quân miễn phí**, chưa cần thắng.', '• Hơn quân rồi thì đổi bớt, sau đó dùng hai Xe hoặc Xe với Pháo để chiếu hết.'] },
      { kind: 'quiz', q: 'Ôn nhanh: quân nào cần đúng một quân ở giữa mới ăn được?', options: ['Xe', 'Pháo', 'Mã', 'Tượng'], a: 1, why: 'Quân ở giữa gọi là ngòi.' },
      { kind: 'quiz', q: 'Ôn nhanh: thứ tự quét trước mỗi nước?', options: ['Chiếu → Ăn quân → Đe doạ', 'Đẩy Tốt → Ra Xe → Chiếu'], a: 0, why: 'Bắt đầu từ nước mạnh nhất, cho cả hai bên.' },
      { kind: 'quiz', q: 'Ôn nhanh: hai Tướng cùng cột, ở giữa không có quân nào. Có được phép không?', options: ['Được', 'Không, đó là lộ mặt Tướng'], a: 1, why: 'Bên nào đi nước tạo ra thế đó là phạm luật.' },
      { kind: 'info', board: 'start', link: ['#/xq-play', '🤖 Đánh ván đầu tiên'], text: ['Đánh xong, bấm **Phân tích ván**. Nước hớ sẽ tự thành bài ôn cho ngày hôm sau.', 'Mỗi ngày sau đó: ôn bài đến hạn, quét nguy hiểm 5 thế, làm vài thế cờ **Chiếu hết 1 nước**, rồi đánh một ván.'] },
    ],
  },
]

export const xqLessonById = (id) => XQ_LESSONS.find((l) => l.id === id)
// Học xong ba chương này là đủ luật để làm thế cờ và đánh với máy
export const XQ_BASICS = XQ_LESSONS.filter((l) => ['start', 'piece', 'rule'].includes(l.track)).map((l) => l.id)
