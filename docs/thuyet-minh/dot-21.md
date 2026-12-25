# Đợt 21 · Nghe thử VieNeu

Dùng Node 22.9+ trên macOS. Thêm VIENEU_API_KEY vào .env.local ở gốc dự án, giữ nguyên các dòng khác. Nếu có nhiều giọng cùng tên Diệu Ly, thêm VIENEU_VOICE_ID theo Mã API trong Studio. Không dùng tiền tố VITE_. Không gửi khóa qua chat.

1. Chạy `npm run voice:estimate` để lấy hệ số hiện hành và `npm run voice:check` để kiểm tra số dư, giọng. Hai lệnh này không tạo bài. Khi mất mạng, dùng `npm run voice:estimate -- --offline` với hệ số tham khảo 1,2. Chi phí làm tròn lên từng bài, chưa trừ file đã có.
2. Chạy `npm run voice:generate -- tm-05` để gửi lời kể tới VieNeu v4 tốc độ 1.0. Lệnh tạo bài có tính phí. Nghe .voice/audio/thien-mu/tm-05-xe-austin.mp3 từ đầu tới cuối, chú ý Austin ở đoạn một và sáu. Chạy `npm run voice:verify -- tm-05` để kiểm tra lại.
3. Khi chấp nhận bản Austin, chạy `npm run voice:pilot -- --heard-austin`. Công cụ dùng lại bản đầu và tạo lần lượt dn-02, kd-02, ls-03, ls-05. Tạm giới hạn ở năm bài.
4. Chạy `npm run voice:verify` để kiểm tra năm bài. Đối chiếu thời lượng, số từ theo khoảng trắng mỗi phút, RMS theo dBFS, khoảng yên dài nhất dưới ngưỡng khoảng −50 dBFS và số mẫu chạm đỉnh. Nghe lại nếu có đỉnh hoặc khoảng nghỉ bất thường. Chỉ số kỹ thuật không xác nhận chất lượng phát âm.
5. Dùng [phiếu nghe](dot-20/nghe-thu.md) và [phiếu duyệt](dot-20/phieu-duyet.csv). Ghi nhận nhịp kể, tên riêng, phù đồ, Long ngâm, o ruột. Chỉ chốt giọng sau khi nghe đủ năm bài.

Khi gián đoạn, chạy lại cùng lệnh với cùng khóa API. Giữ file JSON cạnh MP3 để tiếp tục theo jobId. Nếu chưa nhận jobId, dùng lại khóa chống trùng trong 24 giờ. Nếu job lỗi, quá hạn hoặc cần đổi cách đọc, đối chiếu Studio trước khi lưu riêng cả file và JSON cũ. Nếu tiến trình bị tắt đột ngột, kiểm tra PID trong .voice/render.lock và chỉ bỏ khóa sau khi xác nhận tiến trình đã dừng. Không sửa bộ CSV Đợt 20.

[Tài liệu VieNeu](https://docs.vieneu.io/docs/cloud-api/overview/)

## Kết quả nghe thử và kiểm tra kỹ thuật

Đã chấp nhận mẫu Xe Austin để tiếp tục thử giọng Diệu Ly 1.0x. Tiếng Huế đã đạt. Nhã nhạc đã duyệt bản hai. Ngọ Môn và Trụ Biểu đã được duyệt. Cả năm MP3 giải mã được và không có mẫu chạm đỉnh.

| Trạm | Giây | Từ/phút theo khoảng trắng | RMS (dBFS) | Khoảng yên dài nhất (giây) |
|---|---:|---:|---:|---:|
| tm-05 | 73,39 | 178 | −18,4 | 1,29 |
| dn-02 | 101,50 | 176 | −18,0 | 1,07 |
| kd-02 | 46,39 | 177 | −18,5 | 0,93 |
| ls-03 | 62,81 | 165 | −18,2 | 1,21 |
| ls-05 | 48,38 | 187 | −18,0 | 1,04 |

Đợt 21D hoàn tất. Chốt VieNeu v4, Diệu Ly (`dieu-ly`), tốc độ 1.0x cho các đợt sản xuất tiếp theo. Dùng lại cả năm MP3 đã duyệt.

## Nhã nhạc · Bản thử 2

Thay bốn câu đầu bằng đoạn dưới. Giữ lời từ “Có những buổi lễ” đến hết và tạo lại cả bài ở 1.0x. Bản thử lưu tại `.voice/take2/audio/lifestyle/ls-03-nha-nhac.mp3`, dài 62,81 giây, 165 từ/phút, RMS −18,2 dBFS, không có mẫu chạm đỉnh. Đã dùng làm bản chính theo [lời đọc đã duyệt](ls-03-take2.txt). Bản đầu lưu trong .voice/take1/.

Nhã nhạc gắn liền với những nghi lễ trang trọng của triều đình Huế.

Dưới triều Nguyễn, mỗi nghi lễ đều có quy định chặt chẽ về âm nhạc.

Trong lễ đăng quang, tiếng nhạc thường vang lên lúc mở lễ và lúc kết lễ. Những buổi đón khách trọng thể cũng vậy.

Trong dàn nhạc lớn, tiếng trống nổi bật giữa âm thanh của các nhạc cụ hơi và dây.
