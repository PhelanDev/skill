---
name: llm-fine-tuning-peft
description: Fine-tune Large Language Models (LLMs) and Vision-Language Models (VLMs) using Parameter-Efficient Fine-Tuning (PEFT, LoRA, QLoRA, DoRA) with Unsloth, HuggingFace TRL, and Axolotl.
---

# LLM Fine-Tuning & PEFT Engineering

Kỹ năng chuyên sâu về Supervised Fine-Tuning (SFT) và Parameter-Efficient Fine-Tuning (PEFT) cho LLMs và VLMs (Llama-3, Qwen-2.5, Mistral, Gemma). Tối ưu hóa bộ nhớ VRAM, duy trì độ ổn định gradient và triệt tiêu hiện tượng quên thảm khốc (Catastrophic Forgetting).

---

## 1. Khi nào kích hoạt Skill này?
* Khi cần dạy mô hình ngôn ngữ tuân thủ một định dạng dữ liệu ngặt nghèo (JSON Schema, Function Calling, tool-use token).
* Khi cần nạp văn phong, kiến thức chuyên ngành (Y tế, Luật, Tài chính, Kỹ thuật robot).
* Khi huấn luyện mô hình trên tài nguyên VRAM hạn chế (1x RTX 3090/4090 hoặc cụm A100/H100) bằng LoRA/QLoRA.
* Khi chuẩn bị tập dữ liệu SFT, hợp nhất adapter (Merge LoRA weights) hoặc xuất mô hình sang GGUF/vLLM.

---

## 2. Quy trình Kỹ thuật Chuẩn (SFT / PEFT Workflow)

### Bước 1: Chuẩn hóa Dữ liệu & Chat Template
1. Chuyển đổi dữ liệu sang định dạng chuẩn `messages` (OpenAI / ShareGPT format):
   ```json
   [
     {"role": "system", "content": "You are an expert robotics engineer..."},
     {"role": "user", "content": "How do I calculate motor torque?"},
     {"role": "assistant", "content": "Motor torque is calculated as..."}
   ]
   ```
2. **Đồng bộ Chat Template**: Tuyệt đối sử dụng `tokenizer.apply_chat_template()` của base model. Không tự chế định dạng phân cách nếu không khớp chính xác special tokens của mô hình (như `<|im_start|>`, `<|im_end|>`, `<|begin_of_text|>`).

### Bước 2: Thiết kế Kiến trúc PEFT (LoRA / QLoRA / DoRA)
* **Rank ($r$) và Alpha ($\alpha$)**:
  * Tác vụ hội thoại, định dạng thông thường: $r = 16, \alpha = 32$.
  * Tác vụ lập trình (Code), toán học, suy luận phức tạp: $r = 64, \alpha = 128$.
  * Quy tắc vàng: Luôn duy trì tỷ lệ $\alpha / r = 2.0$.
* **Target Modules**: Bắt buộc gắn adapter vào toàn bộ các lớp Linear của Transformer:
  `["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"]`. Bỏ sót projection layers sẽ làm giảm mạnh khả năng tiếp thu tri thức mới.

### Bước 3: Tối ưu hóa Bộ nhớ VRAM
1. **Unsloth Fast Language Models**: Ưu tiên sử dụng Unsloth khi chạy trên 1 GPU để tiết kiệm 80% VRAM và tăng tốc gấp 2-5 lần bằng custom Triton kernels.
2. **FlashAttention-2**: Luôn bật `attn_implementation="flash_attention_2"` để giảm độ phức tạp bộ nhớ từ $O(N^2)$ xuống $O(N)$.
3. **Gradient Checkpointing**: Bật để đánh đổi một lượng nhỏ thời gian tính toán lấy dung lượng VRAM lớn (không lưu activation ở forward pass mà tính lại ở backward).
4. **Sequence Packing**: Ghép nhiều mẫu ngắn vào chung một độ dài context window cố định (ví dụ 4096 tokens) để loại bỏ hoàn toàn các token đệm (`<pad>`) vô ích.

### Bước 4: Cấu hình Hyperparameters Huấn luyện
```python
from trl import SFTConfig, SFTTrainer

training_args = SFTConfig(
    output_dir="./lora_output",
    learning_rate=2e-4,              # 2e-4 cho QLoRA 16-bit, 1e-4 cho LoRA full
    lr_scheduler_type="cosine",      # Cosine decay with warmup
    warmup_ratio=0.03,               # 3% số steps đầu tiên
    per_device_train_batch_size=4,
    gradient_accumulation_steps=4,   # Effective batch size = 4 * 4 * num_gpus = 16
    max_seq_length=4096,
    weight_decay=0.01,
    fp16=not torch.cuda.is_bf16_supported(),
    bf16=torch.cuda.is_bf16_supported(),
    logging_steps=10,
    save_strategy="steps",
    save_steps=100,
    evaluation_strategy="steps",
    eval_steps=100,
    dataset_text_field="text",
)
```

### Bước 5: Hợp nhất Trọng số & Kiểm tra Tính Toàn Vẹn
```python
# Hợp nhất LoRA vào base model float16
base_model = AutoModelForCausalLM.from_pretrained("base_model_path", torch_dtype=torch.bfloat16)
model = PeftModel.from_pretrained(base_model, "lora_adapter_path")
merged_model = model.merge_and_unload()
merged_model.save_pretrained("./merged_model", safe_serialization=True)
tokenizer.save_pretrained("./merged_model")
```

---

## 3. Cạm bẫy Thường gặp & Quy tắc Vàng (Gotchas)
1. **VRAM Spike tại Logits Matrix**: Ở context dài (8k - 16k), VRAM thường tràn không phải vì mô hình mà do ma trận Logits $[batch \times seq\_len \times vocab\_size]$ trước khi tính CrossEntropyLoss. Sử dụng Unsloth hoặc Fused Cross-Entropy để tính loss trực tiếp theo chunk.
2. **Train Loss giảm nhưng Perplexity tập Val tăng**: Mô hình đang học vẹt. Giảm số epoch (1 - 3 epochs là chuẩn cho SFT), tăng `weight_decay` hoặc tăng tỷ lệ `dropout` của LoRA.
3. **Chất lượng hơn Số lượng**: 1.000 mẫu dữ liệu sạch, format chuẩn, văn phong nhất quán tạo ra mô hình thông minh hơn 50.000 mẫu crawl tạp nham.

