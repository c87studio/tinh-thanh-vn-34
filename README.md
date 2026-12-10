# Tỉnh thành Việt Nam 34

[![Kiểm thử](https://github.com/c87studio/tinh-thanh-vn-34/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/c87studio/tinh-thanh-vn-34/actions/workflows/test.yml) [![MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

[English](README.en.md) · [Giấy phép MIT](LICENSE)

Bộ dữ liệu và hàm tra cứu **34 đơn vị cấp tỉnh từ 01/07/2025**, đối chiếu với **63 đơn vị ngay trước sáp nhập**. Dùng cho bộ chọn tỉnh hoặc tìm tên cũ; không cần API hay thư viện lúc chạy.

[Mở demo](https://c87studio.github.io/tinh-thanh-vn-34/demo/)

![Demo: gõ soc trang và nhận Sóc Trăng (Cần Thơ mới)](demo/soc-trang.gif)

## Tải về

- [GitHub Release v1.0.0](https://github.com/c87studio/tinh-thanh-vn-34/releases/tag/v1.0.0) (có ZIP dữ liệu và bản ESM đã build khi phát hành).
- JSON: [34 tỉnh thành](https://raw.githubusercontent.com/c87studio/tinh-thanh-vn-34/main/data/provinces.json) · [Ánh xạ 63 tỉnh cũ](https://raw.githubusercontent.com/c87studio/tinh-thanh-vn-34/main/data/legacy-provinces.json).

## Dùng nhanh

Nếu tải **ZIP v1.0.0**, giải nén rồi dùng JSON trong `data/` hoặc import trực tiếp từ `./dist/index.js` bằng Node 24+; không cần cài hay build. ZIP không chứa mã nguồn hoặc demo HTML, anh chị có thể dùng demo online ở trên.

Các bước sau dành cho bản tải toàn bộ mã nguồn từ GitHub:

- Mở `demo/index.html` trong trình duyệt. Ô chọn tỉnh dùng được offline, không tải dữ liệu lên mạng.
- Lấy JSON trực tiếp từ thư mục `data/`. Mã hiện hành là **chuỗi hai chữ số**, giữ số 0 đầu. Không dùng mã mới để suy ra mã tỉnh cũ.
- Với Node 24+, chạy `npm run build` rồi dùng ESM. Nguồn TypeScript nằm ở `src/index.ts`.

```ts
import { timTinhMoi, nhanHienThi, traCuu } from './dist/index.js';

timTinhMoi('soc trang')?.name; // Cần Thơ
nhanHienThi('Sóc Trăng');     // Sóc Trăng (Cần Thơ mới)
timTinhMoi('tp hcm')?.code;   // 79
timTinhMoi('Sài Gòn')?.code;  // 79
traCuu('Phú Quốc')?.legacyName; // Kiên Giang
timTinhMoi('Phú Quốc')?.name; // An Giang
```

`timTinhMoi` tra chính xác tên sau khi chuẩn hóa và trả đơn vị hiện hành; `nhanHienThi` tạo nhãn có tên cũ khi khác tên mới; `traCuu` cho biết loại kết quả và tên cũ nếu có. Không tìm thấy trả `undefined`. Tên vẫn giữ sau sáp nhập (ví dụ An Giang) có thể chỉ cả hai thời kỳ; phép tra tên mặc định hiểu là tỉnh hiện hành, muốn biết danh sách thành phần cũ thì đọc bảng ánh xạ. `timKiem` dành cho tìm theo phần tên trong ô nhập.

| Tệp | Trường |
| --- | --- |
| `data/provinces.json` | `code`, `name`, `asciiName`, `type` (`province` hoặc `city`) |
| `data/legacy-provinces.json` | `name` cũ, `currentCode` trỏ đến `provinces.json` |
| `data/places.json` | `name`, `legacyName`, `aliases` tùy chọn |

## Nguồn và phạm vi

- [Nghị quyết 202/2025/QH15, ngày 12/06/2025](https://vanban.chinhphu.vn/?docid=213930&pageid=27160), Điều 1–2: thành phần sáp nhập và ngày chính quyền mới hoạt động 01/07/2025.
- [Quyết định 19/2025/QĐ-TTg, ngày 30/06/2025](https://vanban.chinhphu.vn/?docid=214409&pageid=27160), Phụ lục I: danh mục và mã dùng từ 01/07/2025.
- [Nghị quyết 175/2024/QH15, ngày 30/11/2024](https://vanban.chinhphu.vn/?docid=211916&pageid=27160): Huế đã là thành phố từ 01/01/2025. Bộ 63 ghi **Huế**; vẫn tìm được bằng **Thừa Thiên Huế**.
- Ví dụ du lịch không phải địa chỉ toàn quốc. Phú Quốc: [1109/NQ-UBTVQH14 (09/12/2020)](https://vanban.chinhphu.vn/?docid=202074&pageid=27160), [1654/NQ-UBTVQH15 (16/06/2025)](https://vanban.chinhphu.vn/?docid=214010&pageid=27160), cùng văn bản mới cho Rạch Giá và Hà Tiên. “Hội An” trong ví dụ nghĩa là **phố cổ Hội An** của Quảng Nam cũ → Đà Nẵng; không chỉ địa danh cùng tên ở nơi khác. [1241/NQ-UBTVQH15](https://xaydungchinhsach.chinhphu.vn/nghi-quyet-1241-nq-ubtvqh-sap-xep-don-vi-hanh-chinh-tinh-quang-nam-119241103062730189.htm) · [1659/NQ-UBTVQH15](https://xaydungchinhsach.chinhphu.vn/toan-van-nghi-quyet-so-1659-nq-ubtvqh15-sap-xep-cac-dvhc-cap-xa-cua-thanh-pho-da-nang-nam-2025-119250616202714604.htm).

Tên hiển thị bỏ tiền tố “Tỉnh/Thành phố” và dùng trường `type` để phân biệt. Đây là ảnh chụp cấp tỉnh tại mốc trên, không bao gồm mã cũ, ranh giới, địa chỉ bưu chính, xã/phường hay điều chỉnh sau mốc. Các bí danh và tên không dấu phục vụ tìm kiếm, không phải tên hành chính thay thế.

## Kiểm thử và báo lỗi

Chạy `npm test` bằng Node 24; không cần npm install. Khi báo sai, nêu tên/mã, mốc thời gian và link văn bản gốc. Không gửi thông tin cá nhân. Gói npm chưa phát hành.

