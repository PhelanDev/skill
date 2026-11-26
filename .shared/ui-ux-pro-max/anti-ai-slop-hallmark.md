# HỆ THỐNG THIẾT KẾ CHỐNG "AI-SLOP" (NUTLOPE / HALLMARK)

> **Tác giả**: Hassan El Mghari (@nutlope) & Together AI  
> **Kho nguồn**: `https://github.com/nutlope/hallmark`  
> **Ứng dụng**: Kỹ năng chuyên sâu cho Claude Code, Cursor, Codex & Antigravity  

---

## 🎯 1. NGUYÊN TẮC CỐT LÕI: ĐA DẠNG HÓA CẤU TRÚC (STRUCTURAL VARIETY)

Khi AI sinh mã frontend, hầu hết các mô hình đều mắc phải bẫy phân phối dữ liệu (on-distribution defaults):
- Trang nào cũng có bố cục: **Hero căn giữa → Lưới 3 card tính năng → CTA banner → Footer 4 cột**.
- Luôn dùng font Inter hoặc Roboto cho cả tiêu đề lẫn nội dung.
- Lạm dụng dải màu gradient tím - xanh trên hero và trên chữ.
- Card lồng card vô nghĩa, viền dày một bên.

**Triết lý của Hallmark**: Hai trang web tạo cho hai đề bài khác nhau phải mang cấu trúc và nhịp điệu hoàn toàn khác nhau — như hai website độc lập chứ không phải chỉ là hoán đổi màu sắc trên cùng một template.

---

## ⚡ 2. BỐN ĐỘNG TỪ THAO TÁC (FOUR VERBS)

1. **Default Design Flow (Mặc định)**:
   - Dùng khi người dùng yêu cầu tạo mới trang web hoặc ứng dụng.
   - Luôn khởi động bằng **Pre-flight scan** để nhận diện `design.md`, font stack, palette, motion stance hiện có.
   - Đi qua **Design-context gate** (Hỏi: Đối tượng khán giả? Mục tiêu chuyển đổi chính? Tone sắc nét nào? — Không chấp nhận câu trả lời chung chung "clean and modern").

2. **`hallmark audit <target>`**:
   - Quét mã nguồn trang hiện tại và chấm điểm phạt theo danh mục Anti-patterns và 57 cổng kiểm tra (gates).
   - **Tuyệt đối không sửa file**, chỉ xuất ra danh sách punch list xếp hạng theo mức độ nghiêm trọng.

3. **`hallmark redesign <target> [--mood <name>]`**:
   - Giữ nguyên ranh giới hiện tại: không xóa route, không phá vỡ logic backend hay copy intent.
   - Tái thiết kế cấu trúc thị giác (nhịp điệu section, kiểu heading, component voice, tokens).

4. **`hallmark study <screenshot | URL>`**:
   - Trích xuất **DNA thiết kế** từ ảnh chụp hoặc URL trực tiếp (Macrostructure, font-pairing, màu neo, archetypes).
   - Xuất ra tệp chuẩn `design.md` hoặc dựng lại trang bằng DNA đó. Tuyệt đối không sao chép pixel thô thiển.

---

## 🎨 3. 4 GENRES & 21 MACROSTRUCTURES

### 4 Thể loại (Genres):
- `editorial`: Bản lĩnh báo chí, font serif ấn tượng kết hợp sans/mono, nhịp điệu ấn phẩm thanh lịch.
- `modern-minimal`: Phong cách Stripe / Linear / ElevenLabs, sắc sảo, tối giản, viền siêu mảnh (hairline).
- `atmospheric`: Phong cách Suno / Runway, bóng tối sâu, ambient radial blooms mềm mại.
- `playful`: Bo góc ấm áp, màu sắc tươi vui, vi tương tác sống động, thân thiện.

### 21 Cấu trúc khung sườn (Macrostructures):
1. `01-bento-grid`: Lưới bento bất đối xứng, biến thiên tỷ lệ.
2. `02-long-document`: Tài liệu liền mạch, mục lục neo bên hông.
3. `03-marquee-hero`: Tiêu đề trải rộng mép-tới-mép, ấn tượng thị giác.
4. `04-stat-led`: Dẫn dắt bằng dữ liệu thật và so sánh trực quan.
5. `05-workbench`: Bố cục giống bàn làm việc công cụ chuyên gia.
6. `06-conversational-faq`: Khai triển dạng hỏi đáp đối thoại trực diện.
7. `07-manifesto`: Bản tuyên ngôn, typography khổ lớn dẫn đầu.
8. `08-photographic`: Hình ảnh chụp thực tế dẫn dắt cảm xúc.
9. `09-quote-led`: Dẫn dắt bằng câu trích dẫn hoặc nhận định chuyên gia.
10. `10-specimen`: Bảng mẫu vật, số thứ tự lề trái, tương phản chữ mạnh mẽ.
11. `11-catalogue`: Danh mục dạng bảng tra cứu chi tiết.
12. `12-letter`: Bức thư ngỏ ấm áp, trung thực, chữ ký tay.
13. `13-index-first`: Mục lục chỉ mục đặt lên hàng đầu.
14. `14-narrative-workflow`: Dòng chảy câu chuyện từng bước từ vấn đề đến giải pháp.
15. `15-split-studio`: Màn hình chia đôi 50/50 hoặc 60/40 tương phản.
16. `16-feature-stack`: Các tính năng xếp chồng cuộn dính (sticky stack).
17. `17-type-specimen`: Phô diễn cấu trúc phông chữ và nhịp điệu ấn loát.
18. `18-portfolio-grid`: Khung trưng bày tác phẩm có nhịp điệu đa kích thước.
19. `19-map-diagram`: Bản đồ hệ thống, sơ đồ quan hệ luồng logic.
20. `20-ecosystem-index`: Toàn cảnh hệ sinh thái, module bổ trợ.
21. `21-component-playground`: Khu vực tương tác thử nghiệm trực tiếp tính năng.

---

## 🛡️ 4. 6 KỶ LUẬT BẤT BIẾN & QUY CHUẨN KỸ THUẬT

1. **Pre-emit Self-Critique (6 Trục)**: Trước khi xuất file, tự chấm điểm 1–5 trên 6 trục: **Philosophy (P)**, **Hierarchy (H)**, **Execution (E)**, **Specificity (S)**, **Restraint (R)**, **Variety (V)**. Bất kỳ điểm nào `< 3` bắt buộc phải tự sửa lại.
2. **Honest Copy — Không Bịa Đặt Số Liệu**: Cấm tự nghĩ ra con số thống kê (+47% conversion, 50,000+ teams). Dùng `—` hoặc câu hỏi xác nhận nếu chưa có số thực.
3. **Locked Tokens**: Toàn bộ màu sắc và font chữ phải gọi qua biến CSS token (`var(--color-accent)`), cấm nhét mã màu inline hay font lạ ngoài hệ thống.
4. **Cấm Vẽ Lại UI Chrome Giả**: Không vẽ thanh trình duyệt giả (3 chấm tròn), không vẽ khung điện thoại giả.
5. **Mobile Responsiveness Khắt Khe (320 / 375 / 414 / 768 px)**: Cấm cuộn ngang (`overflow-x: clip` trên cả `html` và `body`); không để nút bấm/link wrap thành 2 dòng; grid chứa ảnh phải dùng `minmax(0, 1fr)`.
6. **Typography Purity**: Tiêu đề và display font luôn là roman (`font-style: normal`). Cấm chữ in nghiêng trên tiêu đề.

---

## 🔘 5. KỶ LUẬT 8 TRẠNG THÁI COMPONENT

Mọi component tương tác bắt buộc phải có code CSS xử lý đủ 8 trạng thái:
1. `default`: Trạng thái nghỉ bình thường.
2. `hover`: Khi trỏ chuột (kèm class `.is-hover`).
3. `:focus-visible`: Khi di chuyển bàn phím (viền outline rõ ràng, không layout shift).
4. `:active`: Khi nhấn chuột/chạm ngón tay.
5. `disabled`: Bị vô hiệu hóa (`opacity: 0.55`, `cursor: not-allowed`).
6. `loading`: Đang xử lý (`data-state="loading"`).
7. `error`: Lỗi đầu vào (`data-state="error"`).
8. `success`: Thành công (`data-state="success"`).
Xuất kèm file `<Component>.preview.html` hiển thị trực quan cả 8 trạng thái.
