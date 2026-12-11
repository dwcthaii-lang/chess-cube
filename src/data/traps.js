// BẪY KHAI CUỘC – nguồn soạn tay. Mỗi biến là chuỗi SAN từ thế ban đầu; "??" đánh dấu nước sa bẫy của bên bị bẫy.
// side: bên GIĂNG bẫy ('w' | 'b'). kind: 'mate' (chiếu hết nhanh) | 'material' (mất Hậu / quân).
// Kiểm tra + tính nước hoá giải bằng Stockfish: node scripts/verify-traps.mjs  → sinh src/data/traps.json
export const TRAPS = [
  // ───────── Bẫy của TRẮNG ─────────
  {
    id: 'scholar', side: 'w', kind: 'mate', name: 'Chiếu hết 4 nước (Hậu + Tượng đánh f7)',
    lines: [
      'e4 e5 Bc4 Nc6 Qh5 Nf6?? Qxf7#',
      'e4 e5 Qh5 Nc6 Bc4 Nf6?? Qxf7#',
      'e4 e5 Bc4 Bc5 Qh5 Nf6?? Qxf7#',
      'e4 e5 Bc4 Nc6 Qf3 Nd4?? Qxf7#',
    ],
    idea: 'Hậu và Tượng c4 cùng nhắm ô f7 – ô yếu nhất của Đen, chỉ có Vua giữ. Đen mải đuổi Hậu bằng Mã f6 thì quên mất f7.',
    fix: 'Luôn hỏi: “Hậu kia đang nhắm ô nào?”. Chặn bằng …g6 (khi Hậu ở h5) hoặc …Qe7 / …Qf6 để giữ f7; sau đó mới …Nf6 đuổi Hậu, Đen còn được phát triển nhanh hơn.',
  },
  {
    id: 'legal', side: 'w', kind: 'mate', name: 'Bẫy Légal (thí Hậu, chiếu hết bằng Mã)',
    lines: [
      'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1?? Bxf7+ Ke7 Nd5#',
      'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 h6 Nxe5 Bxd1?? Bxf7+ Ke7 Nd5#',
      'e4 e5 Nf3 Nc6 Bc4 d6 Nc3 Bg4 h3 Bh5 Nxe5 Bxd1?? Bxf7+ Ke7 Nd5#',
    ],
    idea: 'Mã f3 bị ghim vào Hậu, nhưng Trắng vẫn nhảy Nxe5! Nếu Đen tham ăn Hậu thì Tượng + 2 Mã chiếu hết ngay.',
    fix: 'Đừng ăn Hậu. Đi …dxe5 (hoặc …Nxe5 nếu có Mã c6) – Trắng lấy lại Tượng g4, Đen chỉ thiệt 1 Tốt. Bài học: quân “bị ghim” vào Hậu vẫn đi được, và trước khi ăn quân lớn hãy xem đối phương có nước chiếu nào.',
  },
  {
    id: 'caroSmother', side: 'w', kind: 'mate', name: 'Caro-Kann: Mã d6 chiếu hết ngộp',
    lines: [
      'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Qe2 Ngf6?? Nd6#',
      'e4 c6 d4 d5 Nd2 dxe4 Nxe4 Nd7 Qe2 Ngf6?? Nd6#',
    ],
    idea: 'Hậu e2 đứng sau Mã trên cột e. Tốt e7 bị ghim nên không ăn được Mã d6 – Vua bị quân nhà vây kín.',
    fix: 'Khi Hậu đối phương đứng cùng cột với Vua, đừng để Tốt e7 bị ghim mà không có lối thoát. Đi …Ndf6 (Mã d7 sang f6) – ô d6 vẫn được Tốt e7 giữ và Vua còn ô d7.',
  },
  {
    id: 'dutchQh5', side: 'w', kind: 'mate', name: 'Phòng thủ Hà Lan: Hậu h5 chiếu hết',
    lines: [
      'd4 f5 Bg5 h6 Bh4 g5 Bg3 f4 e3 fxg3?? Qh5#',
      'd4 f5 Bg5 h6 Bh4 g5 Bg3 f4 e3 h5 Bd3 Rh6?? Qxh5+ Rxh5 Bg6#',
    ],
    idea: 'Đen đẩy f5, g5, h6 – đường chéo e8–h5 bỏ trống. Ăn Tượng tham lam là Hậu h5 chiếu hết ngay.',
    fix: 'Đẩy Tốt trước Vua là mở cửa cho Hậu đối phương. Thay vì ăn Tượng, phát triển …Nf6 để giữ ô h5, hoặc …fxe3 / …Bg7. Trước khi ăn, kiểm tra đường chéo e8–h5.',
  },
  {
    id: 'morraQueen', side: 'w', kind: 'material', name: 'Gambit Smith-Morra: Tượng chiếu, ăn Hậu',
    lines: [
      'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4 Nf6 e5 Nxe5?? Nxe5 dxe5 Bxf7+ Kxf7 Qxd8',
    ],
    idea: 'Hậu d1 và Hậu d8 đối mặt trên cột d. Đen ăn Tốt e5 → cột d mở, Tượng thí f7 kéo Vua đi rồi Hậu ăn Hậu.',
    fix: 'Khi hai Hậu đối mặt trên cột mở, đừng mở cột cho đối phương. Đi …dxe5 (không phải Mã ăn) rồi đổi Hậu, hoặc …Ng4.',
  },
  {
    id: 'frenchBb5', side: 'w', kind: 'material', name: 'Phòng thủ Pháp: chiếu phát hiện mất Hậu',
    lines: [
      'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 cxd4 Nxd4?? Nxd4 Qxd4 Bb5+',
    ],
    idea: 'Tốt d4 trông như “treo” nhưng Hậu d1 đứng sau Tượng d3. Tượng đi chiếu, mở cột d, Hậu Đen d4 bị ăn.',
    fix: 'Trước khi ăn Tốt, nhìn quân đứng phía sau nó: Hậu d1 + Tượng d3 = chiếu phát hiện. Đi …Bd7 hoặc …Nge7 rồi mới tính ăn d4.',
  },
  {
    id: 'petrovNc6', side: 'w', kind: 'material', name: 'Phòng thủ Petrov: Mã chiếu phát hiện ăn Hậu',
    lines: [
      'e4 e5 Nf3 Nf6 Nxe5 Nxe4 Qe2 Nf6?? Nc6+',
    ],
    idea: 'Hậu e2 và Vua e8 cùng cột. Mã e5 nhảy đi là chiếu phát hiện – và Mã c6 đánh luôn Hậu d8.',
    fix: 'Sau Qe2 đừng chép nước Trắng: đi …Qe7 chặn cột e (rồi đổi Hậu). Thật ra nên đi 3…d6 trước khi ăn e4.',
  },
  {
    id: 'damiano', side: 'w', kind: 'material', name: 'Phòng thủ Damiano: Hậu h5 ăn Xe',
    lines: [
      'e4 e5 Nf3 f6 Nxe5 fxe5?? Qh5+ g6 Qxe5+ Qe7 Qxh8',
      'e4 e5 Nf3 f6 Nxe5 fxe5?? Qh5+ Ke7 Qxe5+ Kf7 Bc4+',
    ],
    idea: '…f6 làm yếu đường chéo e8–h5. Ăn Mã là Hậu chiếu, rồi ăn Tốt e5 có chiếu và ăn luôn Xe h8.',
    fix: 'Không ăn Mã: đi …Qe7! đánh lại Mã e5 (Mã lui, Đen ăn lại Tốt e4). Tốt nhất là đừng đi 2…f6 – giữ e5 bằng …Nc6.',
  },

  // ───────── Bẫy của ĐEN ─────────
  {
    id: 'fools', side: 'b', kind: 'mate', name: 'Chiếu hết 2 nước (đẩy Tốt f và g)',
    lines: [
      'f3 e5 g4?? Qh4#', 'f3 e6 g4?? Qh4#', 'f4 e5 g4?? Qh4#', 'f4 e6 g4?? Qh4#',
      'g4 e5 f3?? Qh4#', 'g4 e5 f4?? Qh4#', 'g4 e6 f3?? Qh4#', 'g4 e6 f4?? Qh4#',
    ],
    idea: 'Đẩy cả Tốt f và g là mở đường chéo e1–h4. Hậu h4 chiếu hết ngay nước thứ 2.',
    fix: 'Đừng đẩy Tốt f và g sớm. Nếu đã đẩy một Tốt thì đi Nf3 / e3 / Nc3 rồi phát triển quân.',
  },
  {
    id: 'blackburne', side: 'b', kind: 'mate', name: 'Bẫy Blackburne–Shilling (Mã d4)',
    lines: [
      'e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5 Nxf7?? Qxg2 Rf1 Qxe4+ Be2 Nf3#',
    ],
    idea: 'Đen “thí” Tốt e5 bằng …Nd4. Trắng ăn Tốt rồi ăn f7 tham lam; Hậu Đen ăn g2, ăn e4 và Mã f3 chiếu hết ngộp.',
    fix: 'Khi Mã đối phương nhảy vào d4, đổi ngay: Nxd4 exd4 – hoặc nhập thành / c3. Nếu đã Nxe5 và Hậu ra g5 thì phải giữ g2: Bxf7+ Ke7 O-O, hoặc Ng4.',
  },
  {
    id: 'stafford', side: 'b', kind: 'mate', name: 'Gambit Stafford: Tượng g4 chiếu hết',
    lines: [
      'e4 e5 Nf3 Nf6 Nxe5 Nc6 Nxc6 dxc6 d3 Bc5 Bg5?? Nxe4 Bxd8 Bxf2+ Ke2 Bg4#',
    ],
    idea: 'Đen thí Tốt để mở đường cho Tượng c5 và Tượng c8. Trắng ghim Mã / đuổi Mã thì Đen bỏ Hậu, Tượng ăn f2 và Tượng g4 chiếu hết.',
    fix: 'Giữ ô f2 và đừng ghim Mã khi Tượng c5 nhắm f2: đi Nc3, d3 rồi Be2 / Nc3 trước, hoặc Qe2. Khi thấy Tượng nhắm f2 + Hậu sau lưng – đừng ham ăn Hậu.',
  },
  {
    id: 'mortimer', side: 'b', kind: 'material', name: 'Bẫy Mortimer (Tây Ban Nha): bắt Mã',
    lines: [
      'e4 e5 Nf3 Nc6 Bb5 Nf6 d3 Ne7 Nxe5?? c6 Bc4 Qa5+',
    ],
    idea: 'Đen lui Mã e7 làm như sai, để Tốt e5 “treo”. Ăn Tốt xong, …c6 đuổi Tượng và Hậu a5 chiếu đôi ăn Mã e5.',
    fix: 'Khi đối phương tự bỏ Tốt, hỏi “tại sao?”. Đừng Nxe5; đi Nc3 / O-O / Nxe5 chỉ khi Mã có đường lui.',
  },
  {
    id: 'fishingPole', side: 'b', kind: 'mate', name: 'Bẫy “cần câu” (Tây Ban Nha): cột h mở',
    lines: [
      'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Ng4 h3 h5 hxg4?? hxg4 Ne1 Qh4',
    ],
    idea: 'Mã g4 là “mồi câu”. Ăn Mã là mở cột h cho Xe h8; Hậu h4 + Tốt g4 tấn công thẳng Vua.',
    fix: 'Đừng ăn Mã g4. Đi d4 hoặc c3, hoặc Re1 – Mã g4 đứng đó chẳng làm gì được.',
  },
  {
    id: 'siberian', side: 'b', kind: 'mate', name: 'Bẫy Siberia (gambit Morra): Hậu h2 chiếu hết',
    lines: [
      'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 e6 Bc4 Qc7 O-O Nf6 Qe2 Ng4 h3?? Nd4 Nxd4 Qh2#',
    ],
    idea: 'Hậu c7 nhắm h2, Mã g4 cũng nhắm h2. Trắng đuổi Mã bằng h3 – Mã nhảy d4 đánh Hậu, Mã f3 ăn thì mất người giữ h2.',
    fix: 'Khi hai quân đối phương cùng nhắm h2, đừng đẩy h3 mà giữ h2: g3, hoặc Bf4 / Rd1 rồi mới đuổi Mã.',
  },
  {
    id: 'englund', side: 'b', kind: 'mate', name: 'Gambit Englund: Hậu c1 chiếu hết',
    lines: [
      'd4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2 Bc3?? Bb4 Qd2 Bxc3 Qxc3 Qc1#',
    ],
    idea: 'Hậu Đen chiếu b4 rồi ăn b2. Tượng c3 đánh Hậu nhưng bị ghim – Tượng b4 ghim, đổi rồi Hậu c1 chiếu hết.',
    fix: 'Sau …Qb4+ hãy chặn bằng Nc3 hoặc Qd2. Nếu đã mất b2, đi Nc3! (đuổi Hậu, giữ a1) chứ không phải Bc3.',
  },
  {
    id: 'budapest', side: 'b', kind: 'mate', name: 'Gambit Budapest: Mã d3 chiếu hết ngộp',
    lines: [
      'd4 Nf6 c4 e5 dxe5 Ng4 Bf4 Nc6 Nf3 Bb4+ Nbd2 Qe7 a3 Ngxe5 axb4?? Nd3#',
    ],
    idea: 'Tượng b4 “treo” làm mồi. Ăn Tượng là Mã d3 chiếu hết: Vua bị Tốt e2 và Mã d2 của chính mình vây.',
    fix: 'Đừng ăn Tượng b4 ngay. Đi Nxe5 hoặc e3 trước để ô d3 có người giữ; sau đó mới tính axb4.',
  },
  {
    id: 'elephant', side: 'b', kind: 'material', name: 'Bẫy Voi (Gambit Hậu): mất quân',
    lines: [
      'd4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 Nxd5?? Nxd5 Bxd8 Bb4+ Qd2 Bxd2+ Kxd2 Kxd8',
    ],
    idea: 'Mã f6 trông như bị ghim vào Hậu. Ăn d5 thì Đen bỏ Hậu, chiếu Tượng b4 và lấy lại Hậu – Đen hơn một quân.',
    fix: 'Mã f6 không bị ghim thật (Hậu d8 có Tượng b4 chiếu đỡ). Đi e3 / Nf3 phát triển, đừng ăn Tốt d5.',
  },
  {
    id: 'lasker', side: 'b', kind: 'material', name: 'Bẫy Lasker (Gambit Albin): phong Mã',
    lines: [
      'd4 d5 c4 e5 dxe5 d4 e3 Bb4+ Bd2 dxe3 Bxb4?? exf2+ Ke2 fxg1=N+',
    ],
    idea: 'Tốt Đen ăn liên tiếp tới f2 rồi phong cấp thành Mã có chiếu – Đen hơn hẳn quân.',
    fix: 'Sau …Bb4+ đi fxe3! thay vì Bxb4. Tốt nhất là không đi 4.e3 mà phát triển Nf3.',
  },
]
