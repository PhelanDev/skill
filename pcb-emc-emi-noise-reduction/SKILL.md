---
name: pcb-emc-emi-noise-reduction
description: Use when suppressing electromagnetic interference (EMI), minimizing loop radiation in switching power supplies (SMPS), optimizing decoupling capacitor placement, and designing isolated ground partitions.
---

# PCB EMC/EMI & Noise Reduction

## Overview
Tương thích điện từ (EMC) là khả năng mạch điện tử hoạt động ổn định trong môi trường có can nhiễu mà không phát xạ bức xạ điện từ (EMI) vượt quá giới hạn tiêu chuẩn (FCC/CISPR). Mọi bức xạ và nhiễu dẫn trên PCB bắt nguồn từ: **vòng lặp dòng điện biến thiên nhanh ($di/dt$)** sinh từ trường $\vec{H}$ và **điện áp biến thiên nhanh ($dv/dt$)** sinh điện trường $\vec{E}$.

---

## Công Thức Bức Xạ Vòng Lặp & Định Luật Cốt Lõi

Cường độ điện trường bức xạ đo ở khoảng cách $R$ từ một vòng lặp dòng điện cao tần:
$$E = \frac{1.316 \cdot 10^{-14} \cdot f^2 \cdot A \cdot I}{R} \quad (\text{V/m})$$
- Trong đó:
  - $f$: Tần số chuyển mạch hoặc tần số sóng hài ($Hz$).
  - $A$: **Diện tích vòng lặp khép kín ($m^2$)** giữa đường dẫn đi và đường dòng hồi tiếp.
  - $I$: Cường độ dòng điện biến thiên chạy trong vòng lặp ($A$).
  - $R$: Khoảng cách từ vòng lặp đến anten máy đo ($m$).

> **Định Luật Vàng Chống Nhiễu:**
> Điện trường phát xạ tỉ lệ thuận với **bình phương tần số ($f^2$)** và **diện tích vòng lặp ($A$)**. Vì tần số hoạt động là cố định theo yêu cầu thiết kế, **biện pháp duy nhất và hiệu quả nhất của kỹ sư PCB là THU NHỎ DIỆN TÍCH VÒNG LẶP $A$ VỀ MỨC TỐI THIỂU**.

*Ví dụ thực nghiệm:* Một vòng lặp chỉ $1 \text{ cm}^2$ với dòng điện $1 \text{ mA}$ ở tần số $100 \text{ MHz}$ tại khoảng cách $3 \text{ m}$ tạo ra trường bức xạ $4.4 \mu\text{V/m}$ ($12.9 \text{ dB}\mu\text{V/m}$), đủ sức làm trượt bài test EMC!

---

## Tối Ưu Hóa Bộ Nguồn Chuyển Mạch (SMPS / DC-DC Converter)

### 1. Vị trí tụ lọc ngõ vào ($C_{in}$) - Hot Loop
- Trong bộ chuyển đổi Buck: Vòng lặp bao gồm Tụ $C_{in} \to$ High-side MOSFET $\to$ Low-side Diode/FET $\to$ GND của $C_{in}$ mang dòng xung hình chữ nhật có tốc độ chuyển mạch cực lớn ($di/dt \approx \text{vài Ampe / vài ns}$).
- **Nguyên tắc bất di bất dịch:** Đặt tụ $C_{in}$ ngay sát chân $V_{in}$ và $PGND$ của IC nguồn.
- **Thực nghiệm chứng minh:**
  - Khi đặt $C_{in}$ xa: Điện cảm ký sinh $L_{trace}$ cao $\to$ điện áp vọt lố ($V = L \frac{di}{dt}$) tạo dao động chuông (ringing) biên độ lớn $\to$ phổ bức xạ tăng vọt từ $0 - 200 \text{ MHz}$.
  - Khi đặt $C_{in}$ sát chân IC: Ringing bị dập tắt, biên độ nhiễu bức xạ giảm hơn $15 - 20 \text{ dB}$.

### 2. Thứ tự ưu tiên layout tụ lọc
- **Đúng:** Nguồn vào $\to$ Pad tụ lọc $\to$ Chân IC.
- **Sai:** Nguồn vào $\to$ Đi qua via $\to$ Chân IC rồi mới nối nhánh rẽ sang tụ (làm mất tác dụng lọc cao tần của tụ).

---

## Kỹ Thuật Bố Trí Linh Kiện Triệt Tiêu Từ Trường

### 1. Bố trí IC đồng hướng (Mutual Cancellation of H-field)
- Khi hai IC hoặc hai nhánh dòng điện chạy song song cùng hướng và đặt một tụ lọc ở giữa, hai vector từ trường $\vec{H}_1$ và $\vec{H}_2$ sinh ra sẽ cùng phương ngược chiều $\to$ **triệt tiêu lẫn nhau**, làm sạch không gian xung quanh.

### 2. Phân vùng chức năng 4 cấp (Floorplanning)
Bố trí linh kiện trên bo mạch theo luồng năng lượng và mức độ nhạy cảm:
1. **Khối Công suất & Nguồn (SMPS/Relay/Motor):** Đặt sát cổng cấp nguồn vào, cách xa hoàn toàn mạch nhạy cảm.
2. **Khối Số Tốc độ cao (MCU/FPGA/DSP/DRAM):** Nằm ở trung tâm, đường mạch ngắn, tham chiếu GND chặt chẽ.
3. **Khối Tương tự Nhạy cảm (ADC/Op-Amp/Sensor):** Nằm biệt lập ở một góc, bảo vệ bằng vòng chắn mass.
4. **Khối I/O & Cổng Giao tiếp Ngoại vi (USB/RS485/CAN/Ethernet):** Đặt sát mép bo mạch, tích hợp linh kiện bảo vệ ESD/TVS ngay tại jack cắm.

---

## Chiến Lược Nối Đất & Cách Ly (Grounding Strategies)

### 1. Nối đất 1 điểm (Point Ground / Star Ground)
- Các khối Analog Ground (AGND), Digital Ground (DGND) và Power Ground (PGND) không được nối hỗn loạn với nhau.
- Gom từng khối về một điểm GND duy nhất (Star point) hoặc nối thông qua một **Net-Tie** (đoạn đồng hẹp) đặt ngay dưới chân IC chuyển đổi ADC/DAC.

### 2. Bảng Tra Cứu Lựa Chọn Tụ Lọc Theo Dải Tần Số

Trở kháng tụ điện $Z_C = \frac{1}{2\pi f C}$. Tuy nhiên ở tần số cao, điện cảm ký sinh nội (ESL) biến tụ thành cuộn cảm:
$$f_{self-resonant} = \frac{1}{2\pi \sqrt{ESL \cdot C}}$$

| Giá trị tụ | Loại tụ & Gói | Dải tần dập nhiễu hiệu quả nhất | Ứng dụng thực tế |
|---|---|---|---|
| **$10 \mu\text{F} - 47 \mu\text{F}$** | Tantalum / Gốm 1206 / 0805 | $10 \text{ kHz} - 500 \text{ kHz}$ | Bulk cap, lọc ổn định điện áp ngõ vào nguồn |
| **$1 \mu\text{F} - 2.2 \mu\text{F}$** | Gốm X7R 0603 | $500 \text{ kHz} - 5 \text{ MHz}$ | Lọc trung tần cho IC nguồn switching |
| **$100 \text{ nF}$ ($0.1 \mu\text{F}$)** | Gốm X7R 0402 / 0603 | $5 \text{ MHz} - 50 \text{ MHz}$ | Decoupling tiêu chuẩn cho mọi chân $V_{CC}$ MCU |
| **$1 \text{ nF} - 10 \text{ nF}$** | Gốm C0G/NP0 0402 | $50 \text{ MHz} - 200 \text{ MHz}$ | Dập nhiễu xung nhịp đồng hồ, PLL |
| **$10 \text{ pF} - 100 \text{ pF}$** | Gốm C0G 0201 / 0402 | $200 \text{ MHz} - 1.5 \text{ GHz}$ | Lọc nhiễu RF, anten, tín hiệu siêu cao tần |

---

## Ferrite Bead & Bộ Lọc $\pi$ (Pi Filter)

- Ferrite Bead hoạt động như một điện trở tiêu tán năng lượng cao tần thành nhiệt ở tần số $>10 \text{ MHz}$ trong khi có điện trở thuần DC gần bằng 0 ($R_{DC} < 0.05 \Omega$).
- Sử dụng bộ lọc chữ $\pi$ ($C_1$ - Ferrite Bead - $C_2$) trên đường nguồn cấp cho các bộ phận nhạy cảm (PLL, AVCC, Bộ thu phát RF) để triệt tiêu nhiễu xuyên kênh từ đường nguồn chính.
