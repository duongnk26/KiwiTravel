# Đợt 20 · Bản văn bản cố định cho VieNeu Diệu Linh 1.0x

Đã rà văn bản và khóa phiên bản đối chiếu. 79 bài còn chờ duyệt cuối. Chưa tạo giọng, đo thời lượng hoặc kiểm tra phát âm. Không dùng bản này để tự động phát hành.

| Chọn một bộ | Kịch bản | Từ điển | Token ước tính |
|---|---|---|---:|
| Năm di tích | [49 bài](49/tts_scripts.csv) | [224 cụm](49/pronunciation.csv) | 50.404,8 |
| Năm di tích và ba chuyên đề | [79 bài](79/tts_scripts.csv) | [347 cụm](79/pronunciation.csv) | 73.708,8 |

Bộ 79 đã bao gồm nguyên vẹn 49 bài đầu. Đọc CSV UTF-8 với ô nhiều dòng. Bỏ dòng TOTAL, chỉ chuyển script_tts sang công cụ đọc và giữ dòng trống giữa các đoạn. Cột audio_file là tên tệp dự kiến.

## Kết quả đối chiếu

- [79 phiên bản và hồ sơ](phien-ban.md) có 13.579 từ theo khoảng trắng, 61.424 ký tự, 879 câu. Câu dài nhất 24 từ. Không phát hiện câu trùng nguyên văn hay lời yêu cầu người nghe làm thử thách trong lượt rà này.
- Đã so chuỗi từ giữa lời kể và bản đọc, rà riêng cách viết số. Ở tm-05, tên dòng A95 Westminster và biển DBA 599 được giữ trong hồ sơ, lời đọc dùng tên Austin.
- Hai CSV lời đọc khớp từng byte với [mốc Đợt 19](../doi-chieu-dot-19.sha256). Đã bổ sung 27 liên kết giữa cụm phát âm và mã trạm trong hai tệp nguồn. Mã kiểm tra nguồn và từ điển cũ vì vậy đã thay đổi.
- Chưa thẩm định lại toàn bộ sử liệu hoặc khảo sát tại chỗ. Xem [tám điểm cần khảo sát](../ra-soat-dot-19.md) và ghi chú từng hồ sơ.

## Duyệt và nghe thử

Dùng [phiếu 79 trạm](phieu-duyet.csv) để ghi kết quả theo từng phiên bản. Áp dụng [phiếu duyệt cách kể](../quy-chuan-tts.md). Để trống phần chưa đánh giá. Phiếu này không tự cập nhật trường review trong dữ liệu nguồn.

Khi có giọng thử, mở [danh sách câu cần nghe](nghe-thu.md). Ưu tiên tm-05, sau đó kiểm tra phù đồ, Long ngâm và o ruột. Nghe thêm 19 câu dài 23–24 từ để đánh giá khoảng nghỉ.

## Kiểm tra phiên bản

Từ thư mục dự án chạy `npm run tts:verify:20` để so bản cố định với dữ liệu hiện tại mà không ghi đè. Khi nguồn đã sang phiên bản mới, dùng `shasum -a 256 -c SHA256SUMS` ngay trong thư mục này để kiểm tra riêng năm tệp đã khóa. Phiếu duyệt và ghi chú nghe thử nằm ngoài danh sách khóa.
