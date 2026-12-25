# Đợt 19 · Đối chiếu thử thách với thuyết minh

Đã xử lý tám điểm của [Đợt 18](ra-soat-dot-18.md) trong [dữ liệu trò chơi](../../data/hue-stations.json). Giữ nguyên 71 trạm còn lại, bảy nhãn giai thoại, thứ tự tham quan và toàn bộ lời đọc. Các đáp án dưới đây dựa trên tài liệu. Chưa khảo sát tại chỗ.

| Trạm | Căn cứ cho đáp án hoặc giải mã | Cần kiểm tra tại chỗ |
|---|---|---|
| dn-08 | [Cục Du lịch](https://vietnamtourism.vn/index.php/tourism/items/449/3) phân biệt 11 gian nhà trước và 9 gian nhà chính. | Từ sân có phân biệt được hai chái đơn không? |
| mm-02 | [Du lịch Huế](https://huetourism.gov.vn/Net-kien-truc-lam-me-hoac-long-nguoi-cua-lang-Minh-Mang.html/?pid=MTkyMzN8Y3NkbGRs0) ghi hai hàng tượng đá, sân lát gạch Bát Tràng. | Có thấy hai hàng tượng từ lối giữa không? |
| kd-02 | [Visit Hue](https://visithue.vn/Lang-vua-Khai-Dinh.html/?pid=MTkyMjh8Y3NkbGRs0) phân biệt trụ biểu dáng tháp Phật và trụ cổng. | Có thấy từ chân tới ngọn bên sân nhà bia không? |
| tm-03 | [Cục Di sản văn hóa](https://dsvh.gov.vn/dai-hong-chung-chua-thien-mu-3056) mô tả hai đầu bồ lao quay ra hai phía. Khối lượng quy đổi 1.985,8 kg chỉ nằm trong giải mã. | Có thấy cả hai đầu từ ngoài vòm không? |
| tm-05 | [VietNamNet](https://vietnamnet.vn/can-canh-chiec-xe-dua-bo-tat-thich-quang-duc-den-noi-vi-phap-thieu-than-2540370.html) ghi DBA 599, hành trình tại Sài Gòn năm 1963 và cúng dường năm 1964. | Có đọc được biển xe ở vị trí khách đứng không? |
| cu-02 | [Lời kể của chủ quán](https://huetourism.gov.vn/lo-say-nang-chuyen-ca-phe-muoi-doi-vo-chong-sang-tao-ra-thuc-uong-vang-danh-dat-co-do/?pid=MjEzODN8Y3NkbGRs0) dùng tên anh Phong, chị Hương. Hỏi màu kem so với cà phê trước khi khuấy. | Quán có phục vụ ly còn tách màu không? |
| ls-01 | [Khảo cứu về nhịp cầu](https://tuoitre.vn/saigontimes/cau-truong-tien-may-vai-may-nhip-106168584.htm) cho sáu khoảng giữa các điểm tựa. Câu hỏi nêu rõ cách đếm để tránh lẫn với ca dao. | Từ sàn gỗ lim có nhìn rõ hai đầu cầu Trường Tiền không? |
| ls-03 | [UNESCO](https://ich.unesco.org/en/RL/nha-nhac-vietnamese-court-music-00074?RL=00074) công bố năm 2003, ghi danh năm 2008. Chỉ hỏi thao tác đánh trống trong tiết mục Nhã nhạc có trống. | Chương trình có đúng tiết mục và thấy rõ động tác của nhạc công không? |

## Bản chờ duyệt cho VieNeu Diệu Linh 1.0x

| Phạm vi | Token ước tính | Phát âm |
|---|---:|---|
| [49 trạm di tích](exports/tts_scripts.preview.csv) | 50.404,8 | [Danh sách](exports/pronunciation.csv) |
| [79 trạm gồm cả di tích](exports/79/tts_scripts.preview.csv) | 73.708,8 | [Danh sách](exports/79/pronunciation.csv) |

Đã chạy đồng bộ dữ liệu, kiểm thử dự án và kiểm tra cả hai bộ TTS. [Bảng mã kiểm tra](doi-chieu-dot-19.sha256) lưu dấu hai tệp nguồn, hai CSV xem trước và hai danh sách phát âm. Từ thư mục docs/thuyet-minh, chạy `shasum -a 256 -c doi-chieu-dot-19.sha256` để phát hiện thay đổi so với đợt này.

Chưa duyệt sản xuất bài nào. Khi có bản thử, nghe tm-05 trước và kiểm tra Austin ở đoạn một và sáu. Ghi nhận người duyệt, ngày và phiên bản sau khi có xác nhận.
