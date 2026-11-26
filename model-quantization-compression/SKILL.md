---
name: model-quantization-compression
description: Model compression and quantization techniques (AWQ, GPTQ, GGUF, FP8, INT8/INT4, SmoothQuant) for low-latency, memory-efficient deployment on GPUs and CPUs.
---

# Model Quantization & Neural Network Compression

Kỹ năng chuyên sâu về nén và lượng tử hóa mô hình AI từ độ chính xác cao (FP32/BF16/FP16) xuống các định dạng số nguyên và số thực thấp (FP8, INT8, INT4, INT3, GGUF k-quants) nhằm giảm tải bộ nhớ, tăng tốc độ xử lý mà không làm suy giảm độ chính xác của mô hình.

---

## 1. Khi nào kích hoạt Skill này?
* Khi cần chạy một mô hình 7B, 14B trên 1 card đồ họa tiêu dùng (VRAM 8GB - 16GB).
* Khi cần đóng gói mô hình sang định dạng **GGUF** để chạy mượt mà trên CPU x86 hoặc Apple Silicon (Metal) qua `llama.cpp`.
* Khi triển khai inference server tốc độ cao (vLLM, TensorRT-LLM, SGLang) với định dạng **AWQ** hoặc **FP8 (W8A8)**.
* Khi cần nén mô hình học sâu để chạy trên phần cứng nhúng (Raspberry Pi 5, Jetson Nano).

---

## 2. Bản đồ Lựa chọn Định dạng Lượng tử hóa

```
Mục tiêu triển khai
 ├── Máy chủ GPU Server (vLLM / TensorRT) ──> AWQ (4-bit) hoặc FP8 (8-bit Hopper/Ada)
 ├── Thiết bị cá nhân / CPU / Mac Silicon  ──> GGUF (k-quants: Q4_K_M, Q5_K_M, Q8_0)
 ├── Đồ họa tiêu dùng đơn lẻ (Single GPU) ──> EXL2 (ExLlamaV2) hoặc GPTQ
 └── Vi điều khiển / Phần cứng chuyên dụng ──> Symmetric INT8 (Per-tensor hoặc Per-channel)
```

---

## 3. Quy trình Thực hiện Chi tiết

### Phương pháp 1: Lượng tử hóa AWQ (Activation-aware Weight Quantization)
AWQ là chuẩn vàng hiện nay cho GPU server: Nó nhận diện 1% trọng số quan trọng nhất (những trọng số kết nối với activations có biên độ lớn) và giữ nguyên độ chính xác, trong khi 99% trọng số còn lại được ép xuống INT4.

```python
from awq import AutoAWQForCausalLM
from transformers import AutoTokenizer

model_path = "Qwen/Qwen2.5-7B-Instruct"
quant_path = "qwen2.5-7b-instruct-awq"
quant_config = {
    "zero_point": True, 
    "q_group_size": 128, 
    "w_bit": 4, 
    "version": "GEMM"
}

# 1. Nạp mô hình và Tokenizer
model = AutoAWQForCausalLM.from_pretrained(model_path, **{"low_cpu_mem_usage": True})
tokenizer = AutoTokenizer.from_pretrained(model_path, trust_remote_code=True)

# 2. Lượng tử hóa dựa trên tập dữ liệu calibration đại diện
model.quantize(tokenizer, quant_config=quant_config)

# 3. Lưu mô hình đã nén
model.save_quantized(quant_path)
tokenizer.save_pretrained(quant_path)
```

---

### Phương pháp 2: Chuyển đổi và Lượng tử hóa GGUF (cho llama.cpp)
Quy trình 2 bước chuẩn:
1. **Convert PyTorch sang GGUF FP16**:
   ```bash
   python convert_hf_to_gguf.py ./my_finetuned_model --outfile model_f16.gguf --outtype f16
   ```
2. **Quantize sang k-quants**:
   ```bash
   # Lựa chọn k-quant tối ưu dung lượng và chất lượng
   ./llama-quantize model_f16.gguf model_q4_k_m.gguf Q4_K_M
   ./llama-quantize model_f16.gguf model_q5_k_m.gguf Q5_K_M
   ```
   * **Q4_K_M**: Điểm cân bằng hoàn hảo (Sweet spot) cho hầu hết nhu cầu (giảm ~70% dung lượng, suy hao trí thông minh $< 1\%$).
   * **Q5_K_M**: Dành cho tác vụ logic toán học và viết code nghiêm ngặt.
   * **Q8_0**: Độ chính xác tương đương 99.9% bản gốc, dùng để kiểm chứng baseline.

---

## 4. Đo lường & Thẩm định Chất lượng Sau Nén (Perplexity Check)
Luôn kiểm tra độ suy giảm chất lượng (Perplexity - PPL) sau khi lượng tử hóa trên tập WikiText-2:
* Nếu $\Delta \text{PPL} \le 0.15$: Lượng tử hóa thành công xuất sắc, sẵn sàng triển khai.
* Nếu $\Delta \text{PPL} > 0.50$: Mô hình bị hỏng logic, cần tăng `group_size` hoặc chuyển từ 4-bit lên 5-bit/8-bit.

---

## 5. Quy tắc Vàng & Cạm bẫy Cần tránh
1. **Tập dữ liệu Calibration bị lệch phân phối**: Khi chạy AWQ hoặc GPTQ, nếu tập calibration chỉ chứa tiếng Anh mà mô hình dùng cho tiếng Việt, các trọng số liên quan đến tiếng Việt sẽ bị nén cẩu thả dẫn đến vỡ ngôn ngữ. Luôn đưa mẫu văn bản đa ngữ và mẫu code thực tế vào calibration dataset.
2. **Không lượng tử hóa Embeddings & Output Head**: Tầng embedding và `lm_head` chứa phân phối xác suất của toàn bộ từ vựng. Nén 4-bit các tầng này sẽ làm nát output. Các công cụ chuẩn như AWQ/GGUF tự động giữ các tầng này ở FP16/INT8.

