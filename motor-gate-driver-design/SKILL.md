---
name: motor-gate-driver-design
description: Use when designing power MOSFET/IGBT gate driver circuits and H-bridge motor drives, sizing gate resistors, selecting bootstrap components, configuring current sense shunts, or debugging BLDC BEMF sampling.
---

# Motor & Gate Driver Design

## Overview
Thiết kế mạch điều khiển động cơ (DC, BLDC, Stepper) sử dụng cầu H và MOSFET công suất đòi hỏi tính toán chính xác dòng nạp cổng (Gate Drive Current), dập tắt điện áp tự cảm ($L \cdot di/dt$), tối ưu hóa tần số PWM, mạch cảm biến dòng Shunt có độ nhạy cao và kỹ thuật đo sức điện động ngược (BEMF) không bị nhiễu chuyển mạch.

---

## 1. Quy Trình Tính Toán & Chọn MOSFET Công Suất

### Bước 1: Xác định thông số động cơ
- Điện áp danh định $V_{nom}$, dòng định mức $I_{rated}$, dòng kẹt trục (Stall Current):
  $$I_{stall} = \frac{V_{supply}}{R_{phase}}$$
- Hằng số tốc độ $K_v$, hằng số mô-men xoắn $K_t$.

### Bước 2: Chọn điện áp đánh thủng $V_{DS}$
- **Quy tắc an toàn:** Chọn $V_{DS} \ge 1.25 - 1.5 \times V_{supply}$.
- *Lý do:* Khi MOSFET ngắt dòng điện trong cuộn cảm động cơ, điện cảm ký sinh trên đường mạch và cuộn dây sinh ra xung điện áp nhọn $V_{spike} = L \frac{di}{dt}$ cộng dồn vào điện áp nguồn.

### Bước 3: Đánh giá tổn hao & Chọn $R_{DS(on)}$
- **Tổn hao dẫn (Conduction Loss):**
  $$P_{cond} = I_{rms}^2 \cdot R_{DS(on)}$$
- **Tổn hao chuyển mạch (Switching Loss):**
  $$P_{sw} = \frac{1}{2} \cdot V_{supply} \cdot I_{load} \cdot (t_{rise} + t_{fall}) \cdot f_{PWM}$$

---

## 2. Tính Toán Dòng Kích Cổng & Mạch Gate Drive

Cổng MOSFET hoạt động như một tụ điện phi tuyến (điện dung đầu vào $C_{iss} = C_{gs} + C_{gd}$ và điện tích Miller $Q_{gd}$).
- **Dòng sạc cổng tức thời cần thiết:**
  $$I_{gate} = \frac{Q_g}{t_{sw}}$$
  Trong đó $Q_g$ là tổng điện tích cổng (Total Gate Charge tra trong datasheet), $t_{sw}$ là thời gian tăng/giảm mong muốn (thường chọn $50\text{ns} - 200\text{ns}$, tương đương $1 - 2\%$ chu kỳ PWM).

### Mạch Điều Khiển Sườn Đóng/Mở Độc Lập (Bật chậm - Tắt nhanh):
- Để ngăn ngừa tuyệt đối hiện tượng **trùng dẫn (shoot-through / cross-conduction)** làm nổ cả hai MOSFET trên và dưới trong nửa cầu:
  - Thời gian tắt ($t_{off}$) phải nhanh hơn thời gian bật ($t_{on}$).
  - **Sơ đồ mạch:** Điện trở bật cổng $R_{g(on)}$ mắc song song với một diode xả nhanh (Schottky BAT54 hoặc 1N4148) nối tiếp với điện trở tắt $R_{g(off)}$ nhỏ hơn ($R_{g(off)} < R_{g(on)}$).
  - Khi bật FET: Dòng sạc qua $R_{g(on)}$ (giảm tốc độ tăng điện áp $dv/dt$, hạn chế phát xạ EMI).
  - Khi tắt FET: Diode phân cực thuận, dòng xả cực nhanh qua diode về driver.

### Mạch Bootstrap cho High-Side N-MOSFET:
- Chọn tụ Bootstrap: $C_{boot} \ge 15 - 20 \times C_{iss}$ (thường chọn tụ gốm $0.1\mu\text{F} - 1\mu\text{F}$ điện áp $25\text{V} - 50\text{V}$, chất điện môi X7R).
- Diode Bootstrap: Chọn diode siêu nhanh (Ultra-fast Recovery hoặc Schottky) có dòng đỉnh chịu đựng cao và điện áp ngược $V_R > V_{supply}$.

---

## 3. Thiết Kế Điện Trở Shunt Cảm Biến Dòng Cầu H

1. **Chọn giá trị điện trở Shunt ($R_{shunt}$):**
   - Giá trị thông thường: $1 \text{ m}\Omega - 10 \text{ m}\Omega$.
   - Công suất tiêu tán: $P = I_{rms}^2 \cdot R_{shunt}$. Chọn trở có định mức công suất gấp tối thiểu 2 lần công suất tỏa nhiệt thực tế.
2. **Khắc phục lỗi điện áp bù (Offset Voltage) trên Driver IC (như DRV8701):**
   - Các IC tiền điều khiển có điện áp bù ngõ vào $V_{OS} \approx 50\text{mV} - 250\text{mV}$.
   - Nếu chọn $R_{shunt}$ quá nhỏ, điện áp cảm biến $V_{sense} = I \cdot R_{shunt}$ sẽ lọt vào vùng sai số không tuyến tính. Cần tính toán sao cho điện áp rơi trên Shunt ở dòng danh định đạt tối thiểu $100\text{mV} - 300\text{mV}$.
3. **Kỹ thuật Layout 4 dây Kelvin (Kelvin Sense Connection):**
   - **Bắt buộc:** Hai đường tín hiệu cảm biến dòng phải được lấy trực tiếp từ **mép trong của pad điện trở Shunt**, không được chia sẻ đường đồng với đường mang dòng công suất lớn.
   - Đi 2 đường Kelvin song song sát nhau (cặp vi sai) về chân SP/SN của IC khuếch đại.

---

## 4. Tần Số PWM & Lấy Mẫu BEMF Cho Động Cơ BLDC (ESC)

### Lựa chọn tần số PWM tối ưu:
- **Dải tần khuyến nghị:** $16 \text{ kHz} - 25 \text{ kHz}$.
- Tần số $>20 \text{ kHz}$ giúp loại bỏ hoàn toàn tiếng rít chói tai của cuộn dây động cơ ngoài vùng nghe được của tai người ($20 \text{ Hz} - 20 \text{ kHz}$).
- **Lưu ý Duty Cycle tối thiểu ($D_{min}$):** Động cơ luôn có ngưỡng duty cycle tối thiểu ($5 - 15\%$) để tạo đủ mô-men thắng ma sát tĩnh ban đầu.

### Khắc phục sự cố méo / ngược pha tín hiệu BEMF trên BLDC Sensorless:
- **Hiện tượng:** Dạng sóng sức điện động ngược BEMF đọc về ADC bị nhảy loạn, đảo ngược hoặc lệch pha so với chu kỳ quay.
- **Nguyên nhân gốc rễ:** Lấy mẫu ADC rơi trúng thời điểm chuyển mạch của MOSFET (switching transition), nơi có các gai nhiễu điện áp $dv/dt$ khổng lồ.
- **Giải pháp xử lý:**
  1. Đồng bộ hóa phần cứng trigger của ADC với bộ đếm Timer PWM.
  2. Thực hiện lấy mẫu ADC **chính xác ở giữa khoảng thời gian ON** (center of PWM ON-pulse) hoặc giữa khoảng thời gian OFF khi chu kỳ PWM ổn định nhất.
