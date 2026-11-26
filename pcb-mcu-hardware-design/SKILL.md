---
name: pcb-mcu-hardware-design
description: Use when designing schematic and PCB layouts for microcontrollers (AVR, STM32, PIC, ESP32), including crystal oscillator guard rings, AVCC/AGND filtering, reset line noise suppression, and ESD protection.
---

# PCB MCU Hardware Design

## Overview
Thiết kế phần cứng cho vi điều khiển (MCU) đòi hỏi đảm bảo hệ thống cấp nguồn sạch, mạch tạo dao động ổn định, đường Reset miễn nhiễm với xung nhiễu công nghiệp và cổng nạp/giao tiếp được bảo vệ toàn diện chống tĩnh điện (ESD/EFT).

---

## 1. Thiết Kế Mạng Cấp Nguồn & Tụ Decoupling

### Nguyên tắc bố trí tụ Decoupling:
- **Tụ gốm 100nF (MLCC X7R 0402/0603):** Bắt buộc phải có cho **từng cặp chân VCC - GND**.
- **Khoảng cách:** Đặt tụ cách chân chip **không quá 3mm**.
- **Quy tắc đi dây:** Đường nguồn từ plane/bus phải đi vào **Pad của tụ trước rồi mới đi vào chân VCC của MCU**. Cấm đi từ via vào thẳng MCU rồi mới rẽ nhánh vào tụ.
- **Via tiếp địa của tụ:** Đặt ngay sát pad của tụ và nối thẳng xuống Ground Plane để giảm tối đa độ tự cảm vòng lặp ($L_{loop} < 1 \text{ nH}$).

---

## 2. Lọc Nguồn Riêng Cho Bộ Chuyển Đổi Tương Tự (AVCC & AGND)

Để bộ ADC đạt được đầy đủ độ phân giải (10-bit / 12-bit / 16-bit) mà không bị nhảy bit cuối do nhiễu số:
- **Mạch lọc LC Low-Pass:**
  - Chân $AV_{CC}$ phải được cấp nguồn từ $V_{CC}$ thông qua một cuộn cảm $10 \mu\text{H}$ (hoặc Ferrite Bead $600\Omega @ 100\text{MHz}$) và lọc xuống đất bằng tụ gốm $100 \text{ nF} + 1 \mu\text{F}$.
- **Tần số cắt bộ lọc:**
  $$f_c = \frac{1}{2\pi \sqrt{L \cdot C}} \approx \frac{1}{2\pi \sqrt{10\mu\text{H} \cdot 100\text{nF}}} \approx 159 \text{ kHz}$$
  Giúp triệt tiêu hoàn toàn sóng hài chuyển mạch của CPU và nguồn xung.
- **Chân $V_{REF}$:** Đặt một tụ $100 \text{ nF}$ gốm C0G/X7R ngay sát chân $V_{REF}$ và nối về AGND.

---

## 3. Thiết Kế Mạch Thạch Anh Dao Động (Crystal Oscillator)

Mạch thạch anh là mạch dao động công suất cực nhỏ, rất nhạy cảm với điện dung ký sinh và nhiễu từ trường lân cận:
1. **Vị trí:** Đặt thạch anh và 2 tụ gánh ($C_1, C_2$) **sát cạnh chân XTAL1 / XTAL2** của MCU (chiều dài trace $< 5 \text{ mm}$).
2. **Vòng chắn bảo vệ (Guard Ring):**
   - Chạy một đường mạch mass GND bao quanh toàn bộ khu vực thạch anh và tụ gánh.
   - Vòng mass này chỉ nối về hệ thống GND chung tại một điểm duy nhất sát chân GND của MCU.
3. **Cấm kỵ:**
   - **Tuyệt đối không đi bất kỳ đường tín hiệu số, đường xung nhịp, hay đường nguồn nào chạy cắt bên dưới thạch anh** (ở cả lớp Top và lớp Bottom liền kề).
4. **Công thức tính tụ gánh ($C_1, C_2$):**
   $$C_1 = C_2 = 2 \cdot (C_L - C_{stray})$$
   - Trong đó $C_L$ là điện dung tải danh định của thạch anh (ghi trong datasheet, thường $12\text{pF} - 20\text{pF}$).
   - $C_{stray}$ là điện dung ký sinh của chân chip và đường mạch PCB (thường lấy $3\text{pF} - 5\text{pF}$).

---

## 4. Thiết Kế Mạch RESET Chống Nhiễu & Treo Chip

- **Mạch Reset cơ bản chuẩn công nghiệp:**
  - Điện trở kéo lên (Pull-up): $R_{pullup} = 10 \text{ k}\Omega$ nối lên $V_{CC}$ (nếu môi trường cực kỳ nhiễu công nghiệp có thể giảm xuống $4.7 \text{ k}\Omega$).
  - Tụ lọc dập nhiễu: $C_{reset} = 100 \text{ nF}$ nối từ chân RESET xuống GND.
  - **Diode bảo vệ ESD (Bắt buộc theo chuẩn Atmel):** Mắc một diode switching (1N4148 hoặc Schottky) song song ngược với điện trở kéo lên (Anode nối chân RESET, Cathode nối lên $V_{CC}$). Diode này xả nhanh điện áp tích tụ trên tụ khi tắt nguồn đột ngột, ngăn MCU rơi vào trạng thái nạp cao áp ngoài ý muốn.
- **Lưu ý khi dùng Debugger (SWD / JTAG / debugWIRE):**
  - Giao tiếp debug một dây (như debugWIRE trên AVR) yêu cầu sườn xung Reset nhanh. Tụ trên chân RESET không được vượt quá $4.7 \text{ nF}$, hoặc phải thiết kế Jumper để ngắt tụ khi gỡ lỗi.

---

## 5. Bảo Vệ ESD / Cổng Giao Tiếp Ngoại Vi

1. **Cổng nạp ISP / SWD / JTAG:**
   - Đặt header ở rìa bo mạch, bố trí chân GND xen kẽ chân tín hiệu.
   - Giữ đường mạch nạp ngắn gọn, tránh chạy vòng quanh các cuộn cảm công suất.
2. **Bảo vệ cổng I/O:**
   - Sử dụng điện trở hạn dòng nối tiếp $R_{series} = 22\Omega - 100\Omega$ trên các đường GPIO ra ngoài để bảo vệ chân vi điều khiển khi có chạm chập hoặc xung dòng tức thời.
   - Bố trí diode dập xung TVS (Transient Voltage Suppressor) đa kênh đặt ngay sát các chân connector ngõ vào.
