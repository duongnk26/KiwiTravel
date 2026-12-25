# Kế hoạch thuyết minh Huế

[Đợt 20 · Bản cố định](thuyet-minh/dot-20/README.md) · [Đợt 19 · Sửa tám thử thách](thuyet-minh/ra-soat-dot-19.md) · [Đợt 18 · Duyệt văn bản](thuyet-minh/ra-soat-dot-18.md) · [Đợt 17 · Rà soát 79 bài](thuyet-minh/ra-soat-dot-17.md) · [Bộ CSV chờ duyệt](thuyet-minh/exports/79/tts_scripts.preview.csv)

## Giai đoạn 1 · Hoàn thiện tài liệu cho 79 trạm

**Mốc bàn giao là 79/79 trạm có nội dung đã duyệt.** Tạm dừng thử giọng, tạo giọng, thu âm và xuất MP3. Có thể chọn công cụ giọng đọc độc lập trong thời gian biên soạn. Không cần chốt giọng hay thời lượng để duyệt bài.

[Bảng theo dõi 79 trạm](thuyet-minh/tien-do.md) ghi mã, trọng tâm kiểm chứng, liên kết hồ sơ và trạng thái. Sau khi rà soát [đợt 7](thuyet-minh/trien-khai-giai-doan-1.md), cả năm di tích có đủ 49 bản thảo trong 48 hồ sơ. [Đợt 16a](thuyet-minh/kien-truc-dot-16a.md) đã bổ sung 12 bài chuyên đề. [Đợt 16b](thuyet-minh/am-thuc-dot-16b.md) bổ sung 12 bài Ẩm thực. [Đợt 16c](thuyet-minh/nhip-song-dot-16c.md) bổ sung 6 bài Nhịp sống, đủ 79/79 bản thảo. Chưa trạm nào được duyệt cuối.

[Kế hoạch triển khai chi tiết](thuyet-minh/trien-khai-giai-doan-1.md) đã cập nhật theo [kết quả đợt 8](thuyet-minh/ra-soat-dot-8.md). [Năm bài mẫu đợt 9](thuyet-minh/mau-dot-9.md) là chuẩn biên tập cho [49 bài của năm tuyến](thuyet-minh/trien-khai-giai-doan-1.md#nam-tuyen). [Đợt 15](thuyet-minh/ra-soat-dot-15.md) đã rà đủ 49 bài. Các bài vẫn chờ duyệt cuối.

Mốc bàn giao trung gian sau 49 trạm là bộ kịch bản [VieNeu · Diệu Linh · 1.0x](thuyet-minh/quy-chuan-tts.md). Chuẩn bị lời đọc trong từng lượt, xuất bản chốt khi đủ 49 bài được duyệt và lưu riêng các bản xem trước chuyên đề trong lúc chờ duyệt.

### Thứ tự thực hiện

1. **Rà nguồn trước khi viết.** Ưu tiên kiểm tra lại dn-03, dn-04, mm-09, td-09. Ghi riêng điều chưa chắc và nguồn cần tìm. Rà 3 bản thảo hiện có theo cùng mẫu. Hoàn thành bộ đầu dn-01 đến dn-06 bằng cách bổ sung Trung Đạo và Sân Đại Triều.
2. **Hoàn tất 49 trạm di tích.** Sau Đại Nội, viết tiếp Minh Mạng (9), Tự Đức (9), Khải Định (9), Thiên Mụ (6). Trong mỗi cụm, đọc liền theo tuyến bản đồ để rà nhịp kể, tính độc lập và ý trùng. Mỗi bài vẫn phải hiểu được khi mở riêng.
3. **Hoàn tất 30 trạm chuyên đề.** Kiến trúc & Mỹ thuật (12) giải thích cách nhận diện, so sánh ví dụ ở nhiều nơi. Ẩm thực (12) mô tả nguyên liệu, cách làm và biến thể theo quán. Nhịp sống & Văn hóa (6) đặt trải nghiệm trong bối cảnh địa phương, tránh khái quát từ một trường hợp.
4. **Duyệt toàn bộ.** Đối chiếu đủ 79 mã duy nhất với dữ liệu trạm. Rà chéo tên riêng, niên đại, thuật ngữ và các bài chung chủ đề. Ví dụ, dn-06 kể về thơ trong kiến trúc điện Thái Hòa, ar-06 giải thích cách nhận ra bố cục thơ và tranh ở nhiều nơi. Chốt phiên bản từng bài, kèm danh sách điểm cần kiểm tra thực địa.

### Quy trình một trạm

**Chưa viết → Đang kiểm chứng → Chờ duyệt → Đã duyệt.** Khi có mâu thuẫn chưa giải quyết, ghi “Cần đối chiếu” cùng câu hỏi cụ thể. Trả bài về bước kiểm chứng khi sửa dữ kiện sau duyệt.

- Chọn chủ đề từ hồ sơ nguồn. Sau khi lập dàn ý, đối chiếu `spot`, `answerKey`, `decode`, `infoType` và `sources` trong [dữ liệu trạm](../data/hue-stations.json). Giữ phần giải mã ngắn độc lập. Bài dài có thể chứa đáp án. Nếu phát hiện sai lệch, ghi lại để xử lý riêng.
- Lập bảng chứng cứ trước khi viết. Theo [hue-fact-check](../.agents/skills/hue-fact-check/SKILL.md), ưu tiên cơ quan quản lý di tích, hồ sơ UNESCO đúng phạm vi, chính sử và khảo cứu. Với món ăn, tiếng địa phương và nghề truyền thống, dùng khảo cứu chuyên ngành, tài liệu địa phương và lời người thực hành có xuất xứ. Mở và đọc từng nguồn. Trạng thái verified của trò chơi không tự chuyển sang bài dài.
- Gắn từng nhận định kiểm chứng được với đoạn nguồn hoặc số trang. Với số liệu khác nhau, kỷ lục hay tuyên bố về nguồn gốc, tìm thêm nguồn độc lập. Nếu chưa đủ căn cứ, bỏ chi tiết hoặc nêu rõ giới hạn. Đánh dấu [Giai thoại] và dẫn bằng lời như “Dân gian kể rằng…” ngay trong bài.
- Tách kiểm chứng tư liệu khỏi kiểm tra tại chỗ. Nếu chưa đi thực địa, ghi rõ và bỏ chỉ dẫn phụ thuộc vào tầm nhìn, lối mở hoặc hiện vật chưa xác nhận. Không để một chi tiết phụ chưa rõ làm chậm các bài khác.
- Chỉ tính **Đã duyệt** khi từng trạm có phần kể riêng, chứng cứ cho các dữ kiện, không còn khẳng định thiếu căn cứ, đã rà với trò chơi và có người duyệt, ngày duyệt, phiên bản. Bài ghép cần duyệt từng chương. Không tính khung trống hoặc bản sao giải mã.

### Mẫu hồ sơ

Lưu tại `docs/thuyet-minh/<ma-bai>.md`. Giữ đúng hai tiêu đề “Lời kể” và “Kiểm chứng” để tương thích công cụ đồng bộ. Bài ghép dùng tiêu đề cấp ba cho từng chương theo thứ tự mã trạm.

```md
# Tên bài

Mã bài · mã trạm · phiên bản · trạng thái
Điểm quan sát hoặc bối cảnh trải nghiệm · ngày kiểm tra thực địa hoặc chưa kiểm tra
Ý chính muốn người đọc nhớ

## Lời kể

Giới thiệu chủ đề và bối cảnh. Kể một câu chuyện có căn cứ về con người, công trình hoặc tập quán.
Kết trọn ý, không giao nhiệm vụ cho khách.

## Kiểm chứng

| Đoạn | Nhận định | Loại thông tin | Tác giả, tài liệu, trang hoặc URL và mục | Ngày tra | Kết luận |
|---|---|---|---|---|---|
| | | | | | |

## Duyệt biên tập

Đối chiếu câu hỏi và giải mã · điểm khác biệt với bài liên quan
Điều cần xác minh tại chỗ · cách xử lý trong lời kể
Phiếu duyệt cách kể theo quy-chuan-tts.md · kết quả từng mục và câu cần sửa
Người duyệt · ngày duyệt · phiên bản
```

Viết và duyệt trong tài liệu trước. Hiện công cụ đồng bộ chỉ nhận ba bài thử. Khi đưa thêm bài đã duyệt vào app, cập nhật danh sách mã trong `scripts/narrations.mjs` và kiểm tra liên kết từng chương. Để trống `recordings.json` dưới dạng `{}` khi chưa có bản thu.

## Giai đoạn 2 · Giọng đọc và phát hành

Chỉ bắt đầu sau khi duyệt đủ 79 trạm và chọn phương án tạo giọng. Các thời lượng và phương án thử giọng trong hồ sơ cũ chỉ để tham khảo. Lập phiếu thu riêng khi bắt đầu sản xuất.

### Chuẩn bị bản thu

- Với 49 trạm di tích, dùng cột script_tts trong CSV đã duyệt để tạo giọng. Ba bài thử đồng bộ giao diện chỉ dùng để kiểm tra hiển thị.
- Nghe tm-05 trước để kiểm tra Austin ở đoạn một và sáu, sau đó thử một đoạn Ngọ Môn. Chấm phát âm tên riêng, độ tự nhiên, độ rõ ngoài trời và sự dễ chịu khi nghe lâu. Ghi lại giọng được chọn, ngày duyệt, quyền sử dụng và thời lượng thực trong phiếu thu.
- Xuất MP3 mono 64 kbps theo audio_file trong CSV. Trước khi đưa lên app, cập nhật công cụ đồng bộ thử nghiệm đang dùng đường dẫn theo bài và phiên bản để hỗ trợ từng trạm. Lưu bản gốc bên ngoài thư mục công khai. Tăng version khi thay file.
- Điền [recordings.json](thuyet-minh/recordings.json) theo mẫu dưới đây. Số giây chỉ minh họa, cần đo trên file cuối. Mốc chương hai tính từ đầu bài. Bỏ khóa bài chưa có file.
- Chạy `node scripts/narrations.mjs` mỗi khi sửa lời kể hoặc bản thu. Lệnh này cập nhật danh mục kèm dung lượng theo file. Chạy `npm test`, `npm run build`, rồi `npm run test:e2e -- narration.spec.ts`. Bài test mô phỏng media không thay cho việc nghe thực tế.
- Trên iPhone và Android, thử tai nghe với hai máy trong cùng chuyến. Kiểm tra chuyển ứng dụng, khóa màn hình, tua, đổi tốc độ, tiếp tục sau khi mở lại, vào chế độ máy bay sau khi tải gói và mở lại app. Ghi riêng kết quả theo máy và phiên bản trình duyệt.

```json
{
  "ky-dai": { "version": 1, "durationSec": 95.2 },
  "ngo-mon": { "version": 1, "durationSec": 136.4 },
  "thai-hoa": { "version": 1, "durationSec": 213.5, "chapter2Sec": 108.8 }
}
```

### Từ bản đồ đến tai nghe

Chạm số trạm trên sơ đồ hoặc chọn tên trong danh sách. Dùng số theo walkingOrder trong từng di tích. Luôn hiện tên điểm và mô tả chỗ đứng để khách nhận ra mình đang ở đâu. Số này thuộc app. Chỉ liên kết số trên biển hoặc QR sau khi đối chiếu thực địa. Bản đầu không xin quyền vị trí.

Trên cùng một thẻ trạm, đặt nút “Nghe thuyết minh · 2 phút” cạnh lối vào “Quan sát tại chỗ”. Không yêu cầu chọn chế độ cho cả chuyến.

- Nghe trước → đọc câu hỏi → tự đối chiếu → ghi nhận → đọc giải mã ngắn.
- Quan sát trước → tự đối chiếu → ghi nhận → đọc giải mã ngắn → nghe bài đầy đủ nếu muốn.
- Có thể bỏ qua, tạm dừng hoặc nghe lại. Không tự phát khi mở trạm, khi trả lời xong hay khi kết thúc bài. Không chờ người đồng hành. Điều khiển nghe và vị trí nghe lưu riêng trên máy theo chuyến, người và mã bài.
- Bài kể có thể chứa chi tiết trả lời câu hỏi. Nghe không thay đổi điểm, lượt cứu hay trạng thái ô. Giữ nguyên điều kiện hiển thị answerKey và decode. Lời kể hiển thị từ bản thảo riêng đã duyệt.

### Phát hành độc lập

Chỉ đưa file đã duyệt và danh mục bài vào app. Danh mục gồm mã bài, stationIds, tiêu đề, phiên bản, đường dẫn, số byte, thời lượng, chương và lời kể. Có thể thay công cụ đọc mà không đổi gameplay.

Sau khi tạo hoặc vào chuyến trên mỗi máy, đề xuất “Tải thuyết minh để nghe khi mất mạng” kèm dung lượng thực còn thiếu. Cho chọn tải hết, từng di tích hoặc để sau. Không chặn vào chuyến. Có tiến độ, thử lại phần lỗi, xóa gói và tải lại. Chỉ báo sẵn sàng sau khi kiểm tra đủ tệp trên máy. Khi thiếu file, vẫn đọc và chơi được.

Ước tính MP3 mono 64 kbps khoảng 0,48 MB/phút. Tính theo tổng thời lượng các bài đã thu, tránh tính hai lần các bài chung nhiều trạm.
