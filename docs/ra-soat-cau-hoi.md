# Rà soát câu hỏi và khôi phục kết quả Sổ Ấn

## 1. Ưu tiên trước khi hai người đến trạm

Đối chiếu bản đang phát hành với data/hue-stations.json. Ghi mã bản phát hành, thời điểm và nội dung A–D trước khi sửa. Ưu tiên phản ánh thực địa, sau đó đến trạm sắp chơi và các ô đã bị khóa. Không để việc rà soát làm gián đoạn chuyến đi.

Lần lọc cục bộ ngày 29/12/2026 có 97 trạm. Cả 97 có nguồn được khai báo, bốn lựa chọn khác nhau về chuỗi và đáp án trỏ tới một lựa chọn. Đây chỉ là kiểm tra cấu trúc. Lọc challenge.question với /mấy|bao nhiêu|số lượng|tổng cộng|bao gồm|có những/i được 22 trạm, gồm cả tm-04.

| Ưu tiên | Trạm | Việc cần xác minh |
|---|---|---|
| 1 | dn-03 · Trung Đạo | Câu hỏi nhắc hai cổng, lời giải chỉ nói cổng cuối cầu. Chỉ rõ một cổng và hỏi một chi tiết, tránh cộng số lối của cả hai. |
| 1 | kd-05 · Cung Thiên Định | Hướng dẫn đếm đoạn uốn thân rồng nhưng chấm số bậc. Xác định điểm bắt đầu, kết thúc, cách tính chiếu nghỉ và liệu người chơi đã đi qua điểm đầu khi mở câu. |
| 1 | dn-10 · Cửu Đỉnh | Kiểm tra quy ước đếm hình trang trí, có tính ô chữ tên đỉnh không. Nếu khó nhìn đủ các mặt, chỉ hỏi tên đỉnh nhô ra. |
| 1 | ad-02 · Đình Trung Lập | Câu ghép ba tiêu chí, có hiện vật có thể di chuyển. Kiểm tra ảnh gần nhất và chọn một chi tiết ổn định. |
| 2 | dn-01, dn-05, dn-08, dn-09, dn-15, mm-03, mm-06, mm-09, td-03, tm-02, tm-03, ad-01, ad-03, qh-01, qh-06, ls-01, ls-04 | Kiểm tra đơn vị, góc đứng, phạm vi, khả năng nhìn đủ và từng vế của đáp án. |
| Đối chứng | tm-04 | Kiểm tra câu mới hỏi tổng cả ba lối, D là 6, lời giải phân biệt mỗi lối và toàn cổng. Không cấp ấn lần hai. |

Rà thủ công 75 trạm còn lại theo lộ trình, kể cả câu không dùng từ khóa số đếm. Chú ý trái/phải theo hướng nhìn, vật bị che, trùng tu, trưng bày luân phiên, món ăn thay đổi theo quán và trải nghiệm tùy thời tiết. Không dùng chi tiết thay đổi làm điều kiện duy nhất để đóng ấn.

## 2. Phiếu kiểm tra cho từng trạm

- Ghi mã trạm, bản nội dung, vị trí người chơi lúc mở câu, đối tượng, đơn vị và giới hạn quan sát.
- Đọc spot và câu hỏi trước khi xem đáp án. Ghi câu trả lời độc lập và thử cách hiểu khác hợp lý. Đối chiếu cả bốn phương án, kể cả mô tả phụ đi kèm con số.
- Đối chiếu nguồn quản lý di tích, tư liệu chuyên môn và ảnh thực địa có ngày, góc chụp. Ghi nguồn cụ thể chứng minh từng kết luận. Nếu nguồn mâu thuẫn, giữ trạng thái chờ xác minh và đề xuất chi tiết thay thế.
- Kết luận theo nhóm đạt, mơ hồ, sai đáp án, lệch hướng dẫn, thay đổi hiện trạng hoặc thiếu bằng chứng. Ghi bản sửa đề xuất, ảnh hưởng tới lượt cũ và người duyệt.
- Chỉ duyệt khi có một chi tiết quan sát được, một đáp án duy nhất và spot, challenge, answerKey, decode nhất quán. Kiểm tra cả lời thuyết minh nếu nội dung liên quan.

## 3. Xử lý kết quả cũ

Chỉ đọc dữ liệu thật khi được phép, giới hạn theo chuyến và trạm đã xác định. Không đưa mã chuyến, tên, ghi chú, ảnh hoặc mã khôi phục vào báo cáo trong kho mã. Hai lượt cùng sai là tín hiệu rà soát, không phải bằng chứng câu sai.

| Trường hợp | Phương án |
|---|---|
| Chỉ sửa diễn đạt, ý nghĩa đáp án giữ nguyên | Giữ tiến độ. |
| Sai khóa đáp án, xác định được lựa chọn hợp lệ | Đối chiếu nội dung phương án tại thời điểm chơi. Xét cả ô mới sai một lượt và ô khóa. Trao ấn cho lượt hợp lệ đầu tiên nếu chưa có chủ. |
| Cả hai hợp lệ | Xác minh thứ tự bằng revision của operations khớp chính xác với lượt trả lời. Nếu thiếu lịch sử, dừng và xin quyết định. |
| Nhiều cách hiểu hoặc không có phương án đúng trọn vẹn | Duyệt riêng các cách hiểu được chấp nhận. Nếu không thể chấm công bằng, đề xuất mở lại riêng ô để chơi lại sau khi sửa. |
| Đã có chủ ấn hoặc thay đổi có thể làm mất Bingo | Giữ nguyên và trình phương án riêng, không tự thu hồi hoặc chuyển chủ. |
| Chưa chơi, chưa rõ phiên bản hoặc thiếu bằng chứng | Không ghi tiến độ. |

## 4. Phát hành và đối soát

1. Chỉ sửa nguồn trạm trong data/hue-stations.json. Lưu ánh xạ phương án cũ và mới theo nội dung. Tránh đổi thứ tự. Không tự tăng meta.version vì server/handler.ts từ chối chuyến có phiên bản khác.
2. Chạy npm run sync:data, npm test và npm run build cục bộ. Trên dữ liệu giả lập tách biệt, kiểm tra hai máy, chống lộ, cứu ô, khóa, Bingo, trạm kế tiếp, tải lại và bộ nhớ đệm. Không gửi lượt thử lên production.
3. Lập bảng trước/sau cho từng ô, chủ ấn, trạng thái, đường Bingo và số dòng dự kiến. Xin duyệt trước khi phát hành và ghi dữ liệu thật. Xác minh bản phát hành đúng rồi mới sửa tiến độ.
4. Lưu bản trước sửa trong vùng bảo mật ngoài kho mã. Khóa chuyến và ô trong giao dịch, kiểm tra lại phiên bản, lựa chọn và trạng thái. Dừng nếu khác dự kiến. Giữ lịch sử lựa chọn, chỉ một người passed theo shared/game.ts, tăng revision chuyến để đồng bộ. Chạy lại phải không ghi thêm.
5. Đọc lại đúng các ô đã sửa, đối chiếu chủ ấn, số ô khóa, đường Bingo còn bị chặn bởi ô khác và trạm tiếp theo. Ghi rõ phần đã kiểm tra trên máy chủ và phần đã kiểm tra trên thiết bị. Khi hoàn tác chỉ khôi phục ô còn khớp trạng thái sau sửa, tăng revision mới, không ghi đè lượt phát sinh.

Hoàn tất khi cả 97 trạm có kết luận hoặc người phụ trách xác minh tiếp, mọi thay đổi có bằng chứng và các lượt bị ảnh hưởng đã được đối soát hoặc ghi rõ lý do còn chờ.
