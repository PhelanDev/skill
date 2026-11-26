---
name: pcb-high-speed-design
description: Use when designing high-speed digital PCBs, routing differential pairs, tuning trace length and skew, preventing reflections, and controlling return paths for signals with fast rise times or frequencies above 50MHz.
---

# PCB High-Speed Design

## Overview
Khi tín hiệu có thời gian tăng/giảm (rise/fall time $t_r$) nhỏ hơn 6 lần thời gian trễ truyền dẫn của đường trace ($t_r < 6 \cdot t_{delay}$), đường mạch không còn là dây dẫn thuần trở mà trở thành **đường dây truyền sóng (transmission line)**. Thiết kế mạch tốc độ cao đòi hỏi kiểm soát chặt chẽ đường phản hồi (return path), triệt tiêu phản xạ, chống xuyên âm (crosstalk) và duy trì tính toàn vẹn tín hiệu (Signal Integrity - SI).

---

## 11 Quy Tắc Vàng Layout Tín Hiệu Tốc Độ Cao

### 1. Đi dây trên Reference Plane liên tục (Solid Ground/Power Plane)
- Tín hiệu cao tần quay trở lại nguồn qua đường có trở kháng nhỏ nhất (đặc trưng bởi độ tự cảm nhỏ nhất), tức là **ngay bên dưới vết trace trên mặt phẳng tham chiếu liền kề**.
- **Cấm kỵ:** Tuyệt đối không đi dây cắt qua khe hở (plane split/slot) hoặc lỗ khoét trên mặt phẳng GND.
- Nếu bắt buộc phải băng qua khe, phải bổ sung tụ dập xung (stitching capacitor 0.1µF) hoặc cầu nối GND ngay sát đường trace.

### 2. Bố trí lưới Via (Via Grid & Anti-pad Management)
- Khi xuyên qua nhiều lớp, các via tín hiệu tạo ra vùng cắt đồng (anti-pad) trên các plane GND/PWR. Nếu xếp via ngẫu nhiên hoặc quá dày sẽ tạo thành khe nứt lớn làm đứt gãy return path.
- **Giải pháp:** Sắp xếp via theo hàng lưới có khoảng cách thông thoáng để đồng trên plane vẫn liên tục chảy qua được giữa các lỗ via.

### 3. Vát góc 135° hoặc bo cong (Mitered / Curved Bends)
- Cấm bẻ góc 90°. Góc vuông làm tăng bề rộng thực tế của đường mạch $\approx 1.414 \times W$, gây tăng điện dung ký sinh cục bộ và làm sụt giảm trở kháng đột ngột gây phản xạ sóng.
- Sử dụng 2 góc vát 135° (chamfer) hoặc bo tròn mượt (arc routing).

### 4. Áp dụng quy tắc khoảng cách chống xuyên âm 3W / 4W
- Giữ khoảng cách giữa tim 2 đường trace liền kề tối thiểu bằng $3 \times W$ (bề rộng trace) để triệt tiêu 70% điện từ trường tương hỗ.
- Đối với tín hiệu xung nhịp (Clock), bus dữ liệu cực nhanh hoặc tín hiệu nhạy cảm, áp dụng quy tắc **4W** hoặc chèn đường xả mass (guard trace có via tiếp địa mỗi $\lambda / 10$ hoặc $5mm$).

### 5. Đi dây nối tiếp (Daisy Chain) - Cấm để Stub dài
- Đường nhánh rẽ (stub) chưa kết thúc đóng vai trò như một anten cộng hưởng và phát xạ sóng phản xạ, phá hủy dạng sóng logic.
- Với các bus tín hiệu nối đến nhiều IC: Đi dây dạng chuỗi liên tiếp (Daisy Chain: Driver $\to$ Receiver 1 $\to$ Receiver 2 $\to$ Terminal Resistor), giữ chiều dài nhánh rẽ (stub) $\approx 0$.

### 6. Định tuyến Cặp Vi Sai (Differential Pairs) đối xứng tuyệt đối
- Cặp vi sai (USB, PCIe, Ethernet, LVDS, HDMI, DQS) hoạt động dựa trên sự triệt tiêu trường chung và chống nhiễu mode chung.
- Giữ khoảng cách cố định giữa 2 dây ($S = \text{const}$) và bề rộng cố định ($W = \text{const}$).
- **Tuyệt đối không chèn via, test point hoặc linh kiện khác vào giữa khoảng cách của 2 dây vi sai**.
- Nếu phải dùng tụ ghép nối tiếp (AC coupling capacitors), phải đặt 2 tụ song song đối xứng, cùng kích thước gói (0402/0201) và đặt via đối xứng.

### 7. Khớp độ dài và bù độ trễ (Skew Matching & Length Tuning)
- Khớp độ dài giữa 2 dây trong cặp vi sai cực kỳ khắt khe ($\Delta L < 5 - 10 \text{ mil}$).
- **Vị trí đặt Serpentine:** Phải đặt đoạn uốn sóng (serpentine / accordion) **ngay sát điểm phát sinh độ lệch** (ví dụ ngay sau khúc cua) thay vì dồn về cuối đường dây.
- Nếu 2 khúc cua ngược chiều cách nhau dưới $15mm$, chúng tự triệt tiêu độ lệch độ dài, không cần chèn serpentine.
- Quy tắc serpentine: Khoảng cách giữa các vòng uốn sóng $S_{accordion} \ge 3W - 4W$ để tránh tự ghép nối tín hiệu.

### 8. Đồng nhất lớp dẫn cho cặp vi sai
- Định tuyến cả 2 dây của cặp vi sai trên cùng một lớp vật lý để cùng hằng số điện môi và tốc độ truyền dẫn.
- Khi buộc phải đổi lớp qua via: Bắt buộc đặt **via tiếp địa liên kết (GND stitching via)** ngay sát bên cạnh ($\le 0.5 - 1mm$) để dòng phản hồi chuyển lớp êm ái cùng tín hiệu.

### 9. Tránh định tuyến sát mép bo mạch (Quy tắc 20H)
- Không đi dây tín hiệu cao tần ra sát rìa board mạch hoặc sát mép mặt phẳng tham chiếu. Từ trường rìa (fringing field) dễ bức xạ ra không gian gây lỗi kiểm chuẩn EMC.
- Lùi vào trong tối thiểu khoảng cách bằng $20 \times H$ ($H$ là khoảng cách điện môi tới mặt phẳng ground).

### 10. Phân tách miền Analog và Digital hợp lý (Virtual Partition)
- Không xẻ rãnh GND tùy tiện làm đứt return path của tín hiệu số.
- Ưu tiên phương pháp phân vùng bố trí linh kiện (Floorplanning): Gom toàn bộ linh kiện Digital vào một khu vực, gom Analog vào một khu vực riêng biệt trên cùng một mặt phẳng GND liền mạch thống nhất.

### 11. Tương thích kích thước chân Pad và Trace
- Tránh thay đổi trở kháng đột ngột khi trace nối vào chân linh kiện nhỏ hoặc lớn.
- Sử dụng kỹ thuật vuốt thon (tapering / necking) góc 45° từ bề rộng trace sang bề rộng pad để giảm thiểu gián đoạn trở kháng.

---

## Bảng Tra Cứu Nhanh Tham Số High-Speed

| Giao tiếp | Tần số / Tốc độ | Trở kháng vi sai ($Z_{diff}$) | Trở kháng đơn ($Z_0$) | Giới hạn Skew ($\Delta L$) |
|---|---|---|---|---|
| **USB 2.0 High-Speed** | 480 Mbps | $90 \Omega \pm 10\%$ | $45 \Omega$ | $\le 50 \text{ mil}$ |
| **USB 3.0 / 3.1** | 5 - 10 Gbps | $90 \Omega \pm 10\%$ | $45 \Omega$ | $\le 5 \text{ mil}$ |
| **Ethernet 100M/1G** | 125 MHz | $100 \Omega \pm 10\%$ | $50 \Omega$ | $\le 10 \text{ mil}$ |
| **PCIe Gen 1/2/3** | 2.5 - 8 Gbps | $85 - 100 \Omega$ | $50 \Omega$ | $\le 5 \text{ mil}$ |
| **HDMI / DVI** | 1.65 - 6 Gbps | $100 \Omega \pm 10\%$ | $50 \Omega$ | $\le 10 \text{ mil}$ |
| **DDR3 / DDR4 Clock** | 400 - 1600 MHz | $100 \Omega \pm 10\%$ | $50 \Omega$ | $\le 5 \text{ mil}$ |

---

## Lỗi Thường Gặp & Cách Khắc Phục

1. **Đi dây qua khe chia nguồn (Crossing Plane Splits):**
   - *Hậu quả:* Return path bị ép đi vòng một chu vi lớn $\to$ biến thành cuộn dây phát xạ EMI cực mạnh, méo dạng sóng.
   - *Khắc phục:* Giữ nguyên solid ground plane bên dưới hoặc chạy bridge GND.
2. **Via Stub dài trên mạch nhiều lớp:**
   - *Hậu quả:* Phần thân via dư thừa chưa dùng tạo thành mạch cộng hưởng hở mạch ở tần số GHz làm suy hao tín hiệu.
   - *Khắc phục:* Sử dụng blind/buried via hoặc công nghệ khoan ngược (Back-drilling).
3. **Đặt tụ AC coupling so le:**
   - *Hậu quả:* Mất tính đối xứng pha của cặp vi sai, chuyển đổi mode vi sai thành mode chung phát xạ nhiễu.
   - *Khắc phục:* Đặt 2 tụ thẳng hàng, đối xứng qua trục tâm của cặp vi sai.
