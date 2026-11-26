---
name: pcb-ddr-memory-routing
description: Use when designing PCB layouts for DDR, DDR2, DDR3, or LPDDR memory interfaces, managing byte-lane skew matching, SSTL termination, Vref/Vtt power distribution, and fly-by or tree routing topologies.
---

# PCB DDR Memory Routing

## Overview
Giao thức bộ nhớ DDR (Double Data Rate) truyền nhận dữ liệu trên cả sườn lên và sườn xuống của xung nhịp bằng các xung strobe đồng bộ (source-synchronous data strobes). Giao diện DDR sử dụng chuẩn điện áp SSTL (Stub Series Terminated Logic) với yêu cầu cực kỳ khắt khe về phối hợp trở kháng, cân bằng độ dài theo từng nhóm (Byte Lane Skew) và nguồn tham chiếu $V_{ref} / V_{tt}$.

---

## 1. Phân Nhóm Tín Hiệu DDR

| Nhóm tín hiệu | Các chân tín hiệu cụ thể | Chuẩn tham chiếu | Yêu cầu Skew Matching |
|---|---|---|---|
| **Data Group 0 (Byte Lane 0)** | DQ[0:7], DQS0, DQS0#, DM0 | DQS0 / DQS0# | $\Delta L \le \pm 25 \text{ mil}$ ($\approx \pm 4 \text{ ps}$) so với DQS0 |
| **Data Group 1 (Byte Lane 1)** | DQ[8:15], DQS1, DQS1#, DM1 | DQS1 / DQS1# | $\Delta L \le \pm 25 \text{ mil}$ so với DQS1 |
| **Data Group 2 & 3** | DQ[16:23], DQ[24:31], DQS2/3, DM2/3 | DQS2/3 tương ứng | $\Delta L \le \pm 25 \text{ mil}$ nội bộ byte |
| **Clock Group** | CLK, CLK# (cặp vi sai) | Bản thân cặp Clock | Khớp vi sai $\le \pm 5 \text{ mil}$, độ dài chuẩn cho Address bus |
| **Address & Command** | A[0:15], BA[0:2], RAS#, CAS#, WE# | CLK / CLK# | $\Delta L \le \pm 100 \text{ mil}$ so với Clock |
| **Control Group** | CS#, CKE, ODT | CLK / CLK# | $\Delta L \le \pm 100 \text{ mil}$ so với Clock |

---

## 2. Thứ Tự Ưu Tiên Layout Bus DDR

1. **Bước 1: Data Groups (DQ, DQS, DM):**
   - Đây là các tín hiệu có tần số cao nhất và yêu cầu khắt khe nhất.
   - Đi dây trọn vẹn từng Byte Lane trên cùng một lớp tín hiệu.
   - Đảm bảo DQS và DQS# là cặp vi sai $100\Omega$, các đường DQ/DM là $50\Omega$ đơn.
2. **Bước 2: Clock Lines (CLK, CLK#):**
   - Định tuyến cặp vi sai $100\Omega$, bọc chắn mass nếu cần.
3. **Bước 3: Address / Command / Control Groups:**
   - Đi dây theo cấu trúc hình cây (T-Branch) cho DDR/DDR2 hoặc chuỗi Fly-by cho DDR3/DDR4.
4. **Bước 4: Nguồn $V_{REF}$ và $V_{TT}$:**
   - Cấp nguồn tham chiếu sạch và mạng trở kết thúc.

---

## 3. Topologies Định Tuyến: Fly-By vs T-Topology

### T-Topology (Tree Routing) - Thường dùng cho DDR2 / 2 khe DIMM:
- Tín hiệu từ Controller rẽ nhánh đối xứng chữ T đến từng chip nhớ.
- Chiều dài từ điểm rẽ nhánh đến Chip 1 và Chip 2 phải bằng nhau tuyệt đối.

### Fly-By Topology - Tiêu chuẩn bắt buộc cho DDR3 / DDR4:
- Tín hiệu Clock, Address và Command đi xuyên suốt từ Controller lần lượt qua Chip 1 $\to$ Chip 2 $\to$ Chip 3 $\to$ ... $\to$ đến dãy trở kết thúc $R_{TT}$ đặt ở cuối đường truyền.
- Giúp loại bỏ hoàn toàn các stub rẽ nhánh, duy trì dạng sóng siêu sạch ở tần số gigahertz.

---

## 4. Thiết Kế Hệ Thống Nguồn $V_{REF}$ và $V_{TT}$

### Nguồn tham chiếu $V_{REF}$ ($= V_{DDQ} / 2$):
- $V_{REF}$ dùng làm ngưỡng so sánh mức logic điện áp cho các bộ thu SSTL.
- Mạch phân áp phải dùng trở chính xác $1\%$ ($1 \text{ k}\Omega$).
- Tụ lọc: Đặt tụ $100 \text{ nF} + 10 \text{ nF}$ ngay sát từng chân $V_{REF}$ của Controller và DRAM.
- Độ rộng trace: Đi dây rộng tối thiểu $15 - 20 \text{ mil}$, cách ly xa các đường dữ liệu chuyển mạch mạnh hoặc bọc mass 2 bên.

### Nguồn kết thúc $V_{TT}$ ($= V_{DDQ} / 2$):
- Nguồn $V_{TT}$ phải có khả năng vừa cấp dòng (source) vừa hút dòng (sink) tức thời với dòng đỉnh lớn.
- Bố trí thanh tụ decoupling phân bố đều dọc theo dãy điện trở kết thúc $R_{TT}$ (mỗi 2 - 4 điện trở kết thúc có 1 tụ gốm $100 \text{ nF}$ nối về $V_{TT}$).

---

## 5. Quy Tắc Khoảng Cách & Chống Nhiễu DDR

- **Khoảng cách giữa các Byte Lane:** Tối thiểu **3W - 4W** để triệt tiêu crosstalk giữa các byte dữ liệu khác nhau.
- **Khoảng cách nội bộ 1 Byte Lane:** Tối thiểu 2W.
- **Reference Plane:** Toàn bộ bus DDR phải chạy trên mặt phẳng GND liên tục. Nếu bắt buộc đổi lớp, phải thêm stitching via GND ngay cạnh via tín hiệu.
