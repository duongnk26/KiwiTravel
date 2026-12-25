# Đợt 24 · Kiểm tra chất lượng thuyết minh

## 24A · Kiểm tra trong thời gian sản xuất

Chạy `npm run voice:quality` trên macOS sau mỗi đợt tạo hoặc duyệt MP3. Lệnh dùng afinfo và afconvert, đọc bản mới nhất của từng trạm theo trang 22B, kiểm tra cấu hình và SHA-256, rồi đo lại tín hiệu. Xem `.voice/quality.md` và `.voice/quality.json`. Mở lại `npm run voice:review` để nghe. Cảnh báo gắn theo mã trạm và SHA-256. Khi đã có báo cáo 24, trang dùng báo cáo này thay cho gợi ý 22A.

- Chặn khi không có bài đo được, lỗi đọc file, sai cấu hình, sai thời lượng, mẫu chạm ngưỡng, lặng từ 2 giây hoặc mức tích hợp lệch quá 2 LU so với trung vị. Đo LUFS trên PCM mono 48 kHz với bộ lọc K, cửa sổ 400 ms, bước 100 ms và hai ngưỡng lọc −70 LUFS, −10 LU tương đối.
- Gợi ý nghe khi mật độ đỉnh năng lượng 15 giây đầu cao hơn phần còn lại từ 10% sau làm tròn, chênh âm lượng từ 2 LU, tốc độ dưới 150 hoặc từ 185 tiếng/phút, hoặc đỉnh mẫu trên −1 dBFS. Đây là ngưỡng sàng lọc nội bộ. Chỉ báo nhịp không đo cao độ, không xác nhận phát âm hay mất chữ. Đỉnh mẫu không phải đỉnh thực nội suy.
- Danh sách ưu tiên gồm cảnh báo kỹ thuật, bài cần sửa, bản thu lại và bài chưa duyệt có gợi ý nghe. Bảng chi tiết giữ số đo của cả bài đã duyệt. Công cụ không sửa âm thanh hay phiếu.

### Kết quả ngày 25/12/2026

48 bài đo được, 10 đã duyệt, 36 chờ nghe, 2 cần sửa, 31 chưa tạo. Không có cảnh báo kỹ thuật. Trung vị −18,34 LUFS, phạm vi −18,70 đến −17,90 LUFS. Khoảng lặng dài nhất 1,74 giây.

| Bản đầu | Mật độ nhịp đầu so với sau | Chênh âm lượng đầu so với sau |
| --- | ---: | ---: |
| dn-06 · Nhất Thi Họa | 1,17 lần | +0,35 LU |
| td-05 · Hòa Khiêm | 1,14 lần | −0,54 LU |

Khi có bản hai, chạy lại 24A và đối chiếu 15 giây đầu của hai bản trên trang 22B trước khi duyệt.

## 24B · Nghiệm thu

Sau khi duyệt đủ, chạy `npm run voice:manifest` rồi `npm run voice:quality:final`. Lệnh cuối đo lại, yêu cầu cả 79 bản mới nhất đạt, không có cảnh báo kỹ thuật và gói phát hành khớp manifest. Cả hai chế độ kiểm tra ghi vào cùng tệp báo cáo. Nếu gặp lỗi đối chiếu dữ liệu trước bước đo, xem lỗi tại terminal, báo cáo cũ chưa được cập nhật.
