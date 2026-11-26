---
name: embedded-cpp-microcontroller-workshop
description: Use when writing embedded C++ firmware for microcontrollers (Arduino/AVR), configuring hardware timers, writing interrupt service routines (ISRs), driving motors via PWM, or reading encoders and sensors.
---

# Embedded C++ & Microcontroller Workshop

## Overview
Kỹ năng lập trình hệ thống nhúng với C++ trên nền tảng vi điều khiển (Arduino/AVR/ARM Cortex). Tập trung vào kiến trúc mã nguồn phi phong tỏa (non-blocking), quản lý ngắt phần cứng (Hardware Interrupts), tạo xung PWM điều khiển động cơ qua cầu H và giao tiếp cảm biến.

---

## 1. C++ Chuẩn Mực Cho Hệ Thống Nhúng

### Quản lý phạm vi & Biến (Scope & Variables)
- **Hạn chế biến toàn cục (Global Variables):** Chỉ dùng biến toàn cục khi cần chia sẻ dữ liệu với ngắt ISR hoặc lưu trạng thái toàn hệ thống.
- **Biến `const` và `constexpr`:** Đưa các hằng số cấu hình chân (Pin definitions) và hệ số tính toán vào bộ nhớ Flash (PROGMEM) thay vì tốn RAM:
  ```cpp
  const uint8_t PWM_PIN = 5;
  const uint8_t DIR_A_PIN = 4;
  const uint8_t DIR_B_PIN = 3;
  ```
- **Kiểu dữ liệu có kích thước cố định:** Luôn ưu tiên dùng `<stdint.h>` (`uint8_t`, `int16_t`, `uint32_t`) thay cho kiểu `int` để kiểm soát dung lượng bộ nhớ.

---

## 2. Cơ Chế Ngắt Phần Cứng (Hardware Interrupts & ISR)

Ngắt là cơ chế cho phép vi điều khiển dừng chương trình chính ngay lập tức để xử lý một sự kiện khẩn cấp (xung encoder, cảm biến báo động, ngắt timer).

### 3 Quy Tắc Vàng Khi Viết Hàm Ngắt (ISR):
1. **Thời gian thực thi siêu ngắn:** Hàm ISR phải chạy và thoát trong vòng vài micro-giây. Tuyệt đối **không gọi `delay()`, không gọi `Serial.print()`**, không dùng vòng lặp vô tận `while` trong ISR.
2. **Từ khóa `volatile` bắt buộc:** Mọi biến được đọc hoặc ghi bên trong ISR mà có chia sẻ với hàm `loop()` chính đều phải khai báo `volatile`:
   ```cpp
   volatile long encoder_ticks = 0;
   volatile bool alert_flag = false;
   ```
   *Lý do:* Từ khóa `volatile` ngăn trình biên dịch tối ưu hóa biến vào thanh ghi tạm thời, buộc CPU phải đọc giá trị thực từ bộ nhớ RAM mỗi chu kỳ.
3. **Vùng an toàn nguyên tử (Atomic Protection):** Khi đọc biến lớn hơn 8-bit (như `long` 32-bit) trong chương trình chính, phải tạm thời khóa ngắt để tránh trường hợp ngắt xảy ra khi CPU mới đọc được một nửa biến:
   ```cpp
   noInterrupts();
   long current_ticks = encoder_ticks;
   interrupts();
   ```

---

## 3. Điều Khiển Động Cơ DC Với Cầu H (L293D / MOSFET Driver)

### Cấu trúc phần cứng ghép nối L293D:
- Chân `VCC1` (Chân 16): Cấp nguồn logic 5V từ Arduino.
- Chân `VCC2` (Chân 8): Cấp nguồn công suất động cơ (9V - 24V).
- Chân `GND` (Chân 4, 5, 12, 13): Nối chung mass với Arduino.
- Chân `ENABLE` (Chân 1/9): Nối chân PWM Arduino để chỉnh tốc độ.
- Chân `IN1`, `IN2` (Chân 2, 7): Nối chân Digital Arduino để chọn chiều quay.

### Bảng chân lý điều khiển:
| IN1 | IN2 | ENABLE (PWM) | Trạng thái động cơ |
|---|---|---|---|
| HIGH | LOW | $0 - 255$ | Quay thuận (Forward) với tốc độ theo Duty |
| LOW | HIGH | $0 - 255$ | Quay nghịch (Reverse) với tốc độ theo Duty |
| LOW | LOW | X | Thả trôi tự do (Coast / High-Z) |
| HIGH | HIGH | X | Hãm phanh điện từ (Active Brake) |

### Code mẫu điều khiển động cơ chuẩn:
```cpp
const uint8_t MOTOR_PWM = 5;
const uint8_t MOTOR_IN1 = 4;
const uint8_t MOTOR_IN2 = 3;

void setMotorSpeed(int speed) {
  // speed: -255 to +255
  if (speed > 0) {
    digitalWrite(MOTOR_IN1, HIGH);
    digitalWrite(MOTOR_IN2, LOW);
    analogWrite(MOTOR_PWM, constrain(speed, 0, 255));
  } else if (speed < 0) {
    digitalWrite(MOTOR_IN1, LOW);
    digitalWrite(MOTOR_IN2, HIGH);
    analogWrite(MOTOR_PWM, constrain(-speed, 0, 255));
  } else {
    // Phanh động cơ
    digitalWrite(MOTOR_IN1, LOW);
    digitalWrite(MOTOR_IN2, LOW);
    analogWrite(MOTOR_PWM, 0);
  }
}
```

### Tính phi tuyến của tốc độ động cơ theo PWM Duty Cycle:
- Trong thực tế, tốc độ động cơ **không tăng tuyến tính hoàn hảo theo duty cycle** của `analogWrite()`.
- **Vùng chết (Deadband):** Động cơ luôn cần một chu kỳ công tác tối thiểu (ví dụ $15 - 20\%$ duty cycle, tương đương PWM $> 40 - 50$) mới bắt đầu thắng được ma sát tĩnh để quay.
- Khi điều khiển cần bù trừ ngưỡng chết ban đầu này để động cơ không bị giật kẹt.

---

## 4. Xử Lý Cảm Biến & Đọc Xung Encoder

```cpp
const uint8_t ENCODER_PIN_A = 2; // Chân ngắt INT0
const uint8_t ENCODER_PIN_B = 3; // Chân ngắt INT1
volatile long encoder_count = 0;

void setup() {
  pinMode(ENCODER_PIN_A, INPUT_PULLUP);
  pinMode(ENCODER_PIN_B, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(ENCODER_PIN_A), readEncoderISR, RISING);
  Serial.begin(115200);
}

void readEncoderISR() {
  // Đọc chân B để xác định chiều quay khi chân A có sườn lên
  if (digitalRead(ENCODER_PIN_B) == HIGH) {
    encoder_count++;
  } else {
    encoder_count--;
  }
}
```
