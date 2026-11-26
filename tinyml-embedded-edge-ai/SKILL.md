---
name: tinyml-embedded-edge-ai
description: Design, prune, quantize, and deploy ultra-lightweight neural networks on microcontrollers (ESP32-S3, STM32, ARM Cortex-M) using TensorFlow Lite for Microcontrollers (TFLM) and CMSIS-NN.
---

# TinyML & Embedded Edge AI Engineering

Kỹ năng chuyên sâu về thiết kế, rút gọn, lượng tử hóa và lập trình triển khai mô hình học máy / mạng nơ-ron sâu chạy trực tiếp (Bare-metal) trên vi điều khiển (MCU) có tài nguyên cực thấp (RAM 32KB - 512KB, Flash 128KB - 4MB) như ESP32-S3, STM32, ARM Cortex-M4/M7, nRF52.

---

## 1. Khi nào kích hoạt Skill này?
* Khi phát triển các hộp cảm biến IoT thông minh: phát hiện nồm ẩm, nhận diện cử chỉ, rung chấn bất thường, nhận diện âm thanh từ khóa (Keyword Spotting - KWS).
* Khi cần chạy AI ngoại tuyến (Offline), không có Internet, độ trễ $< 1 - 5\text{ ms}$, tiêu thụ năng lượng cực thấp (mili-Watt).
* Khi cần chuyển đổi mô hình PyTorch / Keras thành mảng hằng số C/C++ Header (`model_data.h`) và tối ưu hóa bộ nhớ `tensor_arena`.

---

## 2. Quy trình Kỹ thuật Chuẩn (End-to-End TinyML)

### Bước 1: Kỹ nghệ Đặc trưng Tiết kiệm Bộ nhớ (Feature Engineering)
Trên vi điều khiển, việc đưa toàn bộ tín hiệu thô (Raw Signal) vào mạng nơ-ron là tự sát về bộ nhớ. Phải trích xuất đặc trưng vật lý trước:
* **Tín hiệu cảm biến môi trường**: Điểm sương Magnus-Tetens, tốc độ biến thiên ẩm $\frac{\Delta RH}{\Delta t}$, độ lệch chéo cảm biến kép $\Delta S$.
* **Tín hiệu gia tốc / rung động**: RMS, Peak-to-peak, Zero-crossing rate, FFT / Spectral Energy theo từng dải tần số.
* **Tín hiệu âm thanh**: Biến đổi MFCC (Mel-Frequency Cepstral Coefficients) hoặc Spectrogram cố định.

### Bước 2: Thiết kế Kiến trúc Thân thiện với Vi điều khiển
* **Cấm dùng**: Dynamic loops, các hàm kích hoạt phức tạp (GELU, Swish nếu MCU không có FPU mạnh - ưu tiên `ReLU` hoặc `ReLU6`), các layer Reshape/Transpose không cần thiết.
* **Kiến trúc khuyên dùng**:
  * Dữ liệu dạng bảng / Cảm biến: **ResMLP** hoặc **MLP** nông ($2 - 3$ tầng, $16 - 96$ nơ-ron/tầng).
  * Thị giác / Âm thanh: **Depthwise Separable Convolutions** (MobileNetV1/V2 style) hoặc 1D-CNN.

### Bước 3: Lượng tử hóa Full INT8 (Post-Training Quantization - PTQ)
Toàn bộ Trọng số (Weights), Kích hoạt (Activations), Đầu vào (Inputs) và Đầu ra (Outputs) đều phải được ép sang số nguyên 8-bit (`int8_t` $[-128, 127]$):

```python
import tensorflow as tf

def representative_dataset():
    for sample in calibration_data:
        yield [sample.astype(np.float32)]

converter = tf.lite.TFLiteConverter.from_saved_model("saved_model")
converter.optimizations = [tf.lite.Optimize.DEFAULT]
converter.representative_dataset = representative_dataset
# Ép kiểu nghiêm ngặt sang Full INT8
converter.target_spec.supported_ops = [tf.lite.OpsSet.TFLITE_BUILTINS_INT8]
converter.inference_input_type = tf.int8
converter.inference_output_type = tf.int8

tflite_quant_model = converter.convert()
with open("model_quant_int8.tflite", "wb") as f:
    f.write(tflite_quant_model)
```

### Bước 4: Xuất mảng C Array & Quản lý Bộ nhớ Cấp phát Tĩnh (0-Heap Policy)
Chuyển file `.tflite` thành mảng hằng số C:
```bash
xxd -i model_quant_int8.tflite > model_data.h
```

Triển khai C++ trên vi điều khiển:
```cpp
#include "tensorflow/lite/micro/all_ops_resolver.h"
#include "tensorflow/lite/micro/micro_interpreter.h"
#include "model_data.h"

// 1. Cấp phát tĩnh Tensor Arena - Cấm tuyệt đối malloc/calloc trên MCU!
// alignas(16) là bắt buộc để tránh lỗi BusFault / HardFault trên nhân ARM/Xtensa
constexpr int kTensorArenaSize = 16 * 1024; // 16 KB
alignas(16) static uint8_t tensor_arena[kTensorArenaSize];

// 2. Khởi tạo Interpreter
tflite::MicroMutableOpResolver<4> micro_op_resolver;
micro_op_resolver.AddFullyConnected();
micro_op_resolver.AddRelu();
micro_op_resolver.AddReshape();
micro_op_resolver.AddQuantize();

const tflite::Model* model = tflite::GetModel(g_model_data);
tflite::MicroInterpreter interpreter(
    model, micro_op_resolver, tensor_arena, kTensorArenaSize
);
interpreter.AllocateTensors();

// 3. Nạp dữ liệu và suy luận (< 1ms)
TfLiteTensor* input = interpreter.input(0);
// Copy int8 data vào input->data.int8...
interpreter.Invoke();
TfLiteTensor* output = interpreter.output(0);
```

---

## 3. Cạm bẫy "Xương máu" & Khắc phục Sự cố
1. **Lỗi HardFault / BusFault do Memory Alignment**: Các thư viện tối ưu như ARM CMSIS-NN hay ESP-DL sử dụng lệnh load 32/64-bit trực tiếp từ bộ nhớ. Nếu mảng `tensor_arena` không có tiền tố `alignas(16)`, con trỏ địa chỉ sẽ bị lẻ và gây crash vi điều khiển ngay lập tức khi chạy inference.
2. **Tràn Tensor Arena thầm lặng**: Nếu khai báo `kTensorArenaSize` quá nhỏ, hàm `AllocateTensors()` sẽ trả về `kTfLiteError`. Không bao giờ đoán mò kích thước arena; hãy in ra giá trị `interpreter.arena_used_bytes()` trong lần chạy đầu tiên để đặt kích thước arena dư khoảng 10 - 20%.
3. **Mô hình có toán tử không hỗ trợ**: TFLM không hỗ trợ toàn bộ các hàm của TensorFlow lớn. Luôn kiểm tra danh sách toán tử hỗ trợ trước khi thiết kế mô hình; ưu tiên các layer cơ bản: `Conv2D`, `DepthwiseConv2D`, `FullyConnected`, `ReLU`, `MaxPool2D`.

