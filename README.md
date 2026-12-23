# Sổ Ấn Kinh Kỳ — Huế Travel Bingo (4N3Đ · 2 Người)

Dự án web app mobile-first dạng **Bingo & Sổ đóng ấn** khám phá lịch sử, kiến trúc, ẩm thực và nhịp sống Huế trong 4 ngày 3 đêm dành cho 2 người.

## Cấu trúc thư mục

```text
hue-travel-bingo/
├── index.html                           # Prototype v3 mới nhất (mở xem & giả lập 2 máy)
├── data/
│   └── hue-stations.json                # Dữ liệu 79 trạm tách riêng (kèm cờ fact-check)
├── scripts/
│   ├── extract-data.mjs                 # Trích xuất dữ liệu từ index.html -> data/hue-stations.json
│   └── verify.mjs                       # Kiểm tra schema JSON, luật thiết kế & luồng 2 người
├── prototypes/
│   ├── hue_ui_options.html              # So sánh phương án A/B/C ban đầu
│   ├── hue_ui_v2.html                   # Bản nháp v2
│   └── hue_ui_v3.html                   # Bản sao lưu prototype v3
├── docs/references/
│   ├── photo-1.jpg                      # Ảnh tham khảo bảng màu / bố cục
│   └── photo-2.jpg                      # Ảnh tham khảo ấn triện
├── AGENTS.md                            # Luật thiết kế & luồng gameplay (Antigravity tự nạp)
├── .agents/
│   ├── environment.json                 # Cấu hình môi trường & terminal preview
│   └── skills/hue-fact-check/SKILL.md   # Skill kiểm chứng sử liệu 79 trạm
└── package.json                         # Script dev / extract-data / test
```

## Chạy nhanh trên macOS

Yêu cầu: **Node.js 20+** (cho `npm test`) và **Python 3** (có sẵn trên macOS để mở server tĩnh).

```bash
# Kiểm tra dữ liệu 79 trạm, luật UI và toàn bộ luồng đóng ấn / cứu ô / khóa Bingo
npm test

# Chạy server xem thử prototype v3 tại http://localhost:5173
npm run dev

# (Tùy chọn) Trích xuất lại data/hue-stations.json nếu bạn vừa sửa trực tiếp trong index.html
npm run extract-data
```

## Mở dự án bằng Antigravity trên macOS

1. Cài **Antigravity App** (hoặc **Antigravity IDE** / CLI `agy`) từ https://antigravity.google/download/ (yêu cầu **macOS 13 Ventura** trở lên, Apple Silicon hoặc Intel).
2. Chọn 1 trong 2 cách mở thư mục `hue-travel-bingo`:
   - **Antigravity App / IDE:** chọn **New Project → Add Folder** (chọn thư mục `hue-travel-bingo`), hoặc nếu đã đẩy lên GitHub thì mở **This Computer → Clone from Remote**.
   - **Antigravity CLI:** mở Terminal và chạy:
     ```bash
     cd hue-travel-bingo && agy
     ```
3. Antigravity sẽ **tự động đọc `AGENTS.md` và `.agents/skills/hue-fact-check/SKILL.md`** ở ngay lượt chat đầu tiên, giữ nguyên toàn bộ quy tắc màu sắc, font chữ tiếng Việt, ấn triện truyền thống và logic khóa Bingo 2 người. Nếu bạn có sẵn skill cá nhân trên Mac (như `kiwiapp`), chế độ Local sẽ tự động nhận lại.

## Gợi ý prompt bắt đầu trên Mac

- *"Hãy dùng skill `hue-fact-check` để kiểm chứng trước 4 trạm có `factCheckTodo` và toàn bộ 16 trạm Đại Nội trong `data/hue-stations.json`."*
- *"Dựng dự án Vite + React + TypeScript + Tailwind từ `index.html` và `data/hue-stations.json`, giữ đúng quy tắc trong `AGENTS.md`."*
