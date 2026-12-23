# Báo cáo Kiểm chứng — 79/79 Trạm Sổ Ấn Kinh Kỳ (`needs_check.md`)

> Hoàn tất kiểm chứng toàn bộ **79/79 trạm** trong `data/hue-stations.json` và **61/61 mục** trong `data/cum-1.json` đến `data/cum-5.json`.

## 1. Tổng quan trạng thái

| Tập dữ liệu | Đã kiểm chứng (`verified`) | Còn `needs_check` | `factCheckTodo` còn lại | Tổng |
| :--- | :---: | :---: | :---: | :---: |
| `data/cum-1.json` – `data/cum-5.json` | 61 | 0 | 0 | 61 |
| `data/hue-stations.json` (file chuẩn duy nhất) | **79** | **0** | **0** | **79** |

- **Đợt 1 (61 trạm từ 5 file cụm):** 27 mục đã `verified` trước đó + 34 mục `needs_check` vừa được xác minh và cập nhật URL trực tiếp.
- **Đợt 2 (18 trạm bổ sung để đủ 79/79):**
  - **8 trạm tra cứu riêng** (gồm `dn-03` đã gỡ cờ `factCheckTodo` + 7 trạm độc lập):
    - `dn-03` (*Trung Đạo*): `redsvn.net`, `reatimes.vn` (2 cổng nghi môn 4 trụ đồng kiểu *long vân đồng trụ* gắn ô pháp lam).
    - `dn-13` (*Tử Cấm Thành*): `archives.org.vn`, `redsvn.net`.
    - `ar-02` (*Ngói lưu ly*): `vietnam.vnanet.vn`.
    - `ar-10` (*Ngự Bình*): `hue.gov.vn`, `vnexpress.net`.
    - `ar-11` (*Tam Quan*): `giacngo.vn`.
    - `cu-08` (*Bánh ép*): `vnexpress.net`.
    - `cu-11` (*Đồ chay*): `vietnamplus.vn`, `vnexpress.net`.
    - `ls-05` (*Tiếng Huế*): `vov2.vov.vn`, `tuoitre.vn`.
  - **10 trạm đồng bộ nguồn từ trạm ghép cặp đã `verified`:** `dn-06` ← `ar-06`, `dn-12` ← `dn-11`, `mm-04` ← `mm-05`, `td-08` ← `td-09` (đồng bộ cả `decode` tách bạch giai thoại), `kd-05` ← `kd-01`, `ar-05` ← `kd-07`, `ar-09` ← `ar-08`, `ar-12` ← `dn-14`, `cu-10` ← `cu-06`, `ls-04` ← `ar-07`.

## 2. Mục `needs_check` còn lại

**Không còn mục nào (0/79).**

Các mục mang tính truyền miệng / giai thoại vẫn giữ nhãn `infoType: "giai_thoai"` và tiền tố `[Giai thoại]` trong `decode`, kèm nguồn ghi nhận:
- `td-06` (*Bái Đình Khiêm Lăng*)
- `td-08` / `td-09` (*Tiểu Khiêm Trì & Bửu Thành*)
- `kd-08` (*Trần điện Ẩn Vân*)
- `tm-01` (*Đồi Hà Khê & Trụ Biểu*)
- `ls-06` (*Làng hương Thủy Xuân*)
- `cu-07` (*Chè bột lọc heo quay*)
