---
name: pcb-controlled-impedance
description: Use when calculating and controlling PCB trace characteristic impedance (single-ended 50 Ohm, differential 90/100/120 Ohm), configuring layer stack-ups, selecting termination schemes, or mitigating via stubs.
---

# PCB Controlled Impedance

## Overview
Kiểm soát trở kháng (Controlled Impedance) là kỹ thuật đồng bộ kích thước hình học của đường mạch (bề rộng trace $W$, độ dày $T$, khoảng cách $H$ tới mặt phẳng tham chiếu) với hằng số điện môi của vật liệu nền ($\varepsilon_r$) để đảm bảo trở kháng đặc tính $Z_0$ không đổi trên toàn bộ chiều dài đường truyền, triệt tiêu sóng phản xạ và suy hao công suất.

---

## Các Mô Hình Đường Truyền Chuẩn

### 1. Microstrip (Đường mạch lớp ngoài - Top/Bottom)
Đường mạch nằm trên bề mặt ngoài cùng, một mặt tiếp xúc với không khí ($\varepsilon_r = 1$), một mặt tựa lên lớp điện môi cách mặt phẳng tham chiếu (GND).
- Công thức xấp xỉ IPC-2141 cho Microstrip ($W/H < 1$):
  $$Z_0 \approx \frac{87}{\sqrt{\varepsilon_r + 1.41}} \ln \left( \frac{5.98 H}{0.8 W + T} \right) \quad (\Omega)$$
- Trong đó:
  - $W$: Chiều rộng vết mạch (Trace Width).
  - $T$: Độ dày lớp đồng ($1 \text{ oz} \approx 35 \mu\text{m} \approx 1.37 \text{ mil}$; $0.5 \text{ oz} \approx 17.5 \mu\text{m}$).
  - $H$: Chiều cao lớp điện môi (Prepreg/Core thickness).
  - $\varepsilon_r$: Hằng số điện môi tương đối (FR-4 tiêu chuẩn $\approx 4.2 - 4.5$).

### 2. Stripline (Đường mạch lớp trong - Inner Layers)
Đường mạch được kẹp hoàn toàn ở giữa hai mặt phẳng tham chiếu GND/PWR với lớp điện môi đồng nhất xung quanh:
$$Z_0 \approx \frac{60}{\sqrt{\varepsilon_r}} \ln \left( \frac{1.9 (2H + T)}{0.8 W + T} \right) \quad (\Omega)$$
- **Ưu điểm Stripline:** Bọc chắn EMI tuyệt đối từ cả 2 phía, không bị bức xạ ra môi trường bên ngoài, vận tốc truyền sóng đồng đều hơn Microstrip.

### 3. Edge-Coupled Differential Pair (Cặp vi sai ghép mép)
- Trở kháng vi sai $Z_{diff} \approx 2 \cdot Z_0 \left(1 - 0.48 e^{-0.96 \frac{S}{H}}\right)$
- Trong đó $S$ là khoảng cách giữa 2 mép trong của cặp trace.

---

## 4 Yếu Tố Quyết Định Trở Kháng $Z_0$

1. **Chiều rộng vết mạch ($W$):** $W$ tăng $\to Z_0$ giảm (và ngược lại).
2. **Khoảng cách tới mặt phẳng tham chiếu ($H$):** $H$ tăng $\to Z_0$ tăng. Đây là thông số nhạy nhất!
3. **Độ dày lá đồng ($T$):** $T$ tăng $\to Z_0$ giảm nhẹ.
4. **Hằng số điện môi ($\varepsilon_r$):** $\varepsilon_r$ tăng $\to Z_0$ giảm.

---

## Cấu Trúc Stack-up Chuẩn

### Stack-up 4 lớp tối ưu (Tốt nhất cho chống nhiễu & kiểm soát trở kháng):
- **Layer 1 (Top):** Signal (High Speed / RF) - Có tham chiếu trực tiếp xuống Layer 2.
- **Layer 2:** Solid Ground Plane (GND) - Không bao giờ chia cắt.
- **Layer 3:** Power Plane (VCC) hoặc Ground phụ.
- **Layer 4 (Bottom):** Signal / Low-speed / Power routing.
- *Ghi chú:* Độ dày Prepreg L1-L2 nên mỏng ($3 - 5 \text{ mil}$) để dễ đạt $50\Omega$ với bề rộng trace vừa phải ($5 - 8 \text{ mil}$).

### Stack-up 6 lớp chuẩn công nghiệp:
1. Signal 1 (High-speed Microstrip)
2. Ground Plane (Solid GND)
3. Signal 2 (High-speed Stripline)
4. Signal 3 (High-speed Stripline)
5. Power Plane (VCC)
6. Signal 4 (Low-speed)

---

## Các Phương Pháp Phối Hợp Trở Kháng Đầu Cuối (Termination Schemes)

| Phương pháp | Sơ đồ nguyên lý | Giá trị linh kiện | Ưu điểm | Nhược điểm |
|---|---|---|---|---|
| **Series Termination** | Điện trở $R_S$ nối tiếp ngay chân Output của Driver | $R_S = Z_0 - R_{driver}$ (thường $22\Omega - 33\Omega$) | Không tiêu tán công suất DC, chỉ cần 1 trở | Tín hiệu chia đôi biên độ trên đường truyền, chỉ đầy đủ ở cuối đường |
| **Parallel Termination** | Điện trở $R_P$ nối từ đầu nhận (Receiver) xuống GND hoặc $V_{TT}$ | $R_P = Z_0$ (thường $50\Omega$) | Tín hiệu không bị chia biên độ, triệt phản xạ hoàn toàn | Tiêu tán công suất DC liên tục rất lớn |
| **Thevenin (Split) Termination** | 2 điện trở $R_1, R_2$ tại Receiver: $R_1$ lên VCC, $R_2$ xuống GND | $R_1 \parallel R_2 = Z_0$; $V_{thevenin} = V_{CC} \cdot \frac{R_2}{R_1+R_2}$ | Ổn định mức logic DC trung gian | Tiêu tán dòng tĩnh liên tục |
| **AC Termination** | Điện trở $R$ nối tiếp tụ $C$ xuống GND tại Receiver | $R = Z_0$; $C \approx 50 - 100 \text{ pF}$ | Không tiêu tán công suất DC tĩnh | Tăng độ trễ cạnh xung (edge slowing) |

---

## Kỹ Thuật Back-Drilling (Khoan Ngược Via)

- Khi tín hiệu đi từ Layer 1 sang Layer 3 trên bo mạch 12 lớp, đoạn ống đồng từ Layer 3 đến Layer 12 bị thừa ra gọi là **Via Stub**.
- Đoạn stub này hoạt động như một bộ cộng hưởng 1/4 bước sóng:
  $$f_{resonance} = \frac{v}{4 \cdot L_{stub}} = \frac{c}{4 \cdot L_{stub} \sqrt{\varepsilon_r}}$$
- Khi tần số làm việc đạt tới $f_{resonance}$, tín hiệu bị triệt tiêu hoàn toàn (suy hao $>30\text{dB}$).
- **Giải pháp:** Sử dụng công nghệ **Back-drilling** để mũi khoan phụ khoét bỏ phần ống đồng dư thừa, giữ chiều dài stub $< 10 \text{ mil}$.
