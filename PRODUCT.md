# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Hai người đi cùng nhau trong chuyến khám phá Huế 4 ngày 3 đêm. Mỗi người dùng điện thoại riêng để theo dõi tiến độ chung, trả lời tại điểm tham quan và giúp bạn đồng hành cứu ô.

## Product Purpose

Sổ Ấn Kinh Kỳ giúp hai người tìm ra những chi tiết dễ bỏ qua ở Huế và hiểu câu chuyện phía sau chúng. Ở mỗi điểm dừng, cả hai cần biết quan sát gì, đến lượt ai và trạm nào nên đi tiếp.

## Positioning

Mỗi di tích có một bảng Bingo theo lộ trình thực tế từ cổng vào. Một câu hỏi gắn với chi tiết nhìn thấy tại chỗ nối trải nghiệm tham quan với việc đóng ấn. Người thứ hai có thể cứu ô khi người đầu tiên trả lời sai. Cả hai cùng hoàn thành đường Bingo và vẫn nhận ra ấn của từng người.

## Operating Context

Ưu tiên thao tác trên điện thoại khi đang tham quan. Hai máy đồng bộ tiến độ và hiển thị cùng thứ tự đáp án. Bản mẫu cho phép giả lập hai người trên một máy.

## Capabilities and Constraints

- 97 trạm gồm 67 trạm tại 8 di tích, 12 mục kiến trúc, 12 món ăn và 6 trải nghiệm nhịp sống. Mỗi người chấm sao món ăn độc lập.
- Người chơi chọn một trong bốn phương án A/B/C/D rồi chạm xác nhận. Ghi chú là tùy chọn. Trả lời đúng được đóng ấn ngay.
- Khi một người sai, giữ đủ bốn phương án cho người cứu ô. API ẩn lựa chọn của người kia. Trạm kế tiếp vẫn nhắc cứu ô.
- Khi cả hai sai, khóa ô và mọi đường Bingo đi qua ô đó. Bỏ qua ô đã khóa hoặc đã đóng ấn khi tìm trạm kế tiếp.
- Chỉ đưa đáp án đúng và phần giải mã vào DOM trên cả hai máy sau khi ô đã đóng ấn hoặc cả hai đã sai.

## Brand Commitments

Giữ tên Sổ Ấn Kinh Kỳ — Huế Travel Bingo, bản sắc men lam Huế và bốn chân dung gắn với ấn triện theo AGENTS.md. Dùng nhất quán các cụm “Đóng ấn”, “Cứu ô” và “Giải mã câu chuyện”. Luôn ghi tên chủ ô đã đóng ấn.

## Evidence on Hand

- `data/hue-stations.json` là nguồn chuẩn cho trạm, thứ tự và thử thách.
- `data/cum-1.json` đến `data/cum-6.json` lưu hồ sơ kiểm chứng. Giữ nguồn và nhãn giai thoại khi cập nhật.
- `fixtures/demo-progress.json` lưu tiến độ giả lập. Tham khảo bản mẫu trong `prototypes/` và hình ảnh trong `docs/references/`.

## Product Principles

1. Hướng sự chú ý của người chơi về chi tiết có thật tại điểm dừng.
2. Giữ bí mật đáp án để cả hai đều có cơ hội tự quan sát.
3. Làm rõ lượt chơi, đóng góp cá nhân và tiến độ chung.
4. Phân biệt sử liệu với giai thoại khi kể chuyện về Huế.

## Accessibility & Inclusion

Hiển thị đầy đủ dấu tiếng Việt, bảo đảm tương phản rõ, cỡ chữ tối thiểu 12px và chiều cao dòng tối thiểu 1.4. Kết hợp tên người chơi, hình ấn và dấu khóa để nhận biết trạng thái ngay cả khi khó phân biệt màu.
