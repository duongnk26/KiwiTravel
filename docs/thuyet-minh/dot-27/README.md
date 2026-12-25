# Đợt 27 · Bản văn bản cố định 97 bài cho VieNeu Diệu Ly 1.0x

Đã khóa phiên bản đối chiếu mở rộng từ 79 lên 97 bài sau khi bổ sung 3 di tích mới (Cung An Định, Trường Quốc Học Huế, Bảo tàng Cổ vật Cung đình Huế) và hoàn tất 3 chỉnh sửa nhỏ cho các bài chưa tạo audio (`ad-03`, `qh-06`, `bt-03`). Toàn bộ 79 dòng cũ giữ nguyên 100% từng byte so với [Đợt 20](../dot-20/README.md) để bảo toàn dấu vân tay (`fingerprint`) của các MP3 đã tạo.

| Chọn một bộ | Kịch bản | Từ điển | Token ước tính |
|---|---|---|---:|
| Tám di tích | [67 bài](67/tts_scripts.csv) | [336 cụm](67/pronunciation.csv) | 74.722,8 |
| Tám di tích và ba chuyên đề | [97 bài](97/tts_scripts.csv) | [449 cụm](97/pronunciation.csv) | 98.026,8 |

Bộ 97 đã bao gồm nguyên vẹn 67 bài đầu và giữ nguyên 79 bài từ Đợt 20. Đọc CSV UTF-8 với ô nhiều dòng. Bỏ dòng TOTAL, chỉ chuyển `script_tts` sang công cụ đọc và giữ dòng trống giữa các đoạn. Cột `audio_file` là tên tệp dự kiến.

## Kết quả đối chiếu

- [97 phiên bản và hồ sơ](phien-ban.md) có 17.998 từ theo khoảng trắng, 81.689 ký tự, 1.130 câu. Câu dài nhất 24 từ. Không phát hiện câu trùng nguyên văn hay lỗi định dạng TTS.
- Ba chỉnh sửa nhẹ trên bài chưa có audio trước khi khóa: bỏ câu lặp về đóng cửa tầng 3 ở `ad-03`, rút gọn câu mở bài của `qh-06`, và tách câu 25 từ thành hai câu ngắn ở `bt-03`. Giữ nguyên `"Festival Huế"` trong `qh-03` và đánh dấu trong cột `ưu tiên nghe`.
- Toàn bộ 79/79 trạm cũ (`audio_file` và `script_tts`) khớp nguyên vẹn với `docs/thuyet-minh/dot-20/79/tts_scripts.csv`.

## Duyệt và nghe thử

Dùng [phiếu 97 trạm](phieu-duyet.csv) để ghi kết quả theo từng phiên bản (kế thừa nguyên vẹn 79 dòng duyệt từ Đợt 20 và thêm 18 dòng mới kèm cột `ưu tiên nghe`). Áp dụng [phiếu duyệt cách kể](../quy-chuan-tts.md). Phiếu này không tự cập nhật trường `review` trong dữ liệu nguồn.

## Kiểm tra phiên bản

Từ thư mục dự án chạy `npm run tts:verify:27` để so bản cố định với dữ liệu hiện tại và đối chiếu bất biến 79 trạm Đợt 20 mà không ghi đè. Khi nguồn đã sang phiên bản mới, dùng `shasum -a 256 -c SHA256SUMS` ngay trong thư mục này để kiểm tra riêng năm tệp đã khóa. Phiếu duyệt nằm ngoài danh sách khóa.
