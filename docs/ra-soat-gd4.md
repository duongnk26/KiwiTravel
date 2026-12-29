# Giai đoạn 4 · Đối soát chỉ đọc

Tại revision 18, nội dung 0.5.0, đối chiếu trạng thái với [bản lưu sau sửa Hộ Pháp](ra-soat-gd1.json) và xác nhận thứ tự của cả 9 lựa chọn từ nhật ký thao tác. Hai giao dịch READ ONLY đều kết thúc bằng ROLLBACK.

- 8 ô đã chơi đều có ấn. Không có ô chờ cứu hoặc khóa. Cả 9 lựa chọn đều khớp khóa sau sửa.
- tm-04 từng bị chấm sai cả hai lượt vì phạm vi đếm chưa rõ. Hai lượt đều chọn D. Ấn thuộc người chọn trước. Giữ nguyên cả hai lựa chọn và một chủ ấn.
- Không có lượt ở 8 trạm [đề xuất sửa](ra-soat-gd3.md). 89 ô chưa chơi toàn chuyến, trong đó có 8 trạm này.
- Theo shared/game.ts, Thiên Mụ đủ 3 hàng và 2 cột. Ẩm thực có 2 ô, chưa đủ đường. Toàn chuyến có 5 đường hoàn thành, 0 đường bị khóa.

Danh sách cần cấp ấn hoặc mở lại trống. Không cần ghi tiến độ. Đối soát lại trước phát hành nếu revision thay đổi. Kết quả chỉ phản ánh lượt đã ghi lên máy chủ.
