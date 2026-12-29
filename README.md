# ♟️ Cờ & Rubik 🧊 – Luyện trí não mỗi ngày

Web luyện **cờ vua**, **cờ tướng** và **Rubik 2x2 / 3x3 / 4x4**. Mọi bài đều có ôn tập lặp lại ngắt quãng: bài làm sai quay lại sớm, bài đã chắc thì giãn dần.

## Chạy app
- Online: `https://dwcthaii-lang.github.io/<tên-repo>/`
- Trên máy: cài Node.js LTS, rồi bấm đúp `start-web.bat` (Windows) hoặc `start-web.command` (macOS). Trình duyệt sẽ mở http://localhost:5175.

## Cờ vua
| Phần | Luyện gì |
|---|---|
| 🔍 **Quét nguy hiểm** | Mỗi thế cờ, tự đánh dấu: quân mình bị treo, ô đối phương chiếu được, quân đối phương ăn được có lợi. Dùng để chữa lỗi bỏ quên quân bị đe doạ và bị chiếu. |
| 🧩 **Thế cờ chiến thuật** | 240 bài có sẵn (offline) + Lichess không giới hạn (cần mạng). Có chủ đề: chiếu hết, ăn quân treo, chĩa đôi, ghim… |
| 🧠 **Luyện tính nước** | Bàn cờ đứng yên, phải tự tính cả chuỗi 2–3 nước, kể cả nước đáp của đối phương. |
| 🤖 **Đánh với máy** | Stockfish 8 mức. "Kiểm tra trước khi đi" cảnh báo khi bạn sắp đi nước hớ. Sau ván có phân tích, và nước hớ tự thành bài ôn. |
| 📷 **Giải thế cờ từ ảnh** | Tải, chụp hoặc dán ảnh bàn cờ. App tự đọc thế cờ (ngay trong máy), bạn sửa nếu đọc sai, rồi Stockfish chỉ từng nước. Đối thủ đi gì bạn nhập lại (đi trên bàn hoặc gõ e5, Nf6, Mf6, g8f6), máy phân tích tiếp. Thế cờ lưu thành bài ôn. |

## Cờ tướng

- **Học từ đầu**: 26 bài ngắn cho người chưa biết gì (nhận mặt quân, cách đi, luật, nguyên tắc chơi, đòn chiếu hết, khai cuộc), làm bài tập ngay trên bàn cờ.

Cùng 4 phần như cờ vua, giao diện tiếng Việt, ký hiệu nước kiểu Việt Nam (P2-5, M8.7…), quân ghi chữ Hán, chạm vào quân để xem tên tiếng Việt.

| Phần | Luyện gì |
|---|---|
| 🔍 **Quét nguy hiểm** | Đánh dấu quân mình bị treo, điểm đối phương chiếu được (Pháo qua ngòi, Mã, Xe…), quân đối phương ăn được có lợi. |
| 🧩 **Thế cờ chiến thuật** | Bộ bài có sẵn (offline): chiếu hết 1–3 nước, ăn quân treo, đòn đôi… Bài chiếu hết chấp nhận mọi cách chiếu hết đúng. |
| 🧠 **Luyện tính nước** | Bàn cờ đứng yên, tự tính chuỗi 3–5 nước kể cả nước đáp. |
| 🤖 **Đánh với máy** | 8 mức (mức thấp cố tình đi lỏng cho người mới). Cảnh báo nước hớ, phân tích sau ván, nước hớ thành bài ôn. |

## Rubik
| Phần | Luyện gì |
|---|---|
| ⏱️ **Bấm giờ** | 2x2/3x3/4x4, quan sát 15 giây, +2/DNF, best/ao5/ao12 |
| 📘 **Học Rubik** | 3x3: cross ở mặt dưới → F2L trực giác → OLL/PLL 2 bước → tăng tốc. 2x2 dựa trên kiến thức 3x3. 4x4 theo cách reduction + parity |
| 🧊 **Ôn công thức** | Thẻ ôn: nhìn trường hợp → nhớ công thức → làm trên khối thật → tự chấm |

## Mỗi ngày (~30 phút)
📅 Ôn tập hôm nay → 🔍 quét 5 thế → 🧩 thế cờ mới → ⏱️ 12 lần bấm giờ Rubik.

## Bản quyền thành phần
Stockfish (GPL-3), Chessground (GPL-3), bộ quân cburnett, thế cờ Lichess (CC0), cubing.js.
