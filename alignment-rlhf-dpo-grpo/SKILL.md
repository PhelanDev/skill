---
name: alignment-rlhf-dpo-grpo
description: Post-training model alignment and reasoning policy optimization using Direct Preference Optimization (DPO), ORPO, and Group Relative Policy Optimization (GRPO / DeepSeek-R1 style).
---

# Alignment & Reasoning Policy Optimization (DPO / ORPO / GRPO)

Kỹ năng chuyên sâu về căn chỉnh hành vi (Alignment) và nâng cấp năng lực suy luận từng bước (Reasoning) cho mô hình ngôn ngữ lớn sau giai đoạn SFT, sử dụng các thuật toán hiện đại không cần Reward Model cồng kềnh.

---

## 1. Khi nào kích hoạt Skill này?
* Khi cần huấn luyện mô hình biết từ chối các yêu cầu độc hại, giảm ảo giác (Hallucination), hoặc ưu tiên phong cách trả lời mạch lạc (Preference Alignment).
* Khi xây dựng mô hình suy luận sâu (*Thinking / Reasoning LLM* kiểu DeepSeek-R1, OpenAI o1) giải toán và viết code bằng thuật toán **GRPO**.
* Khi có dữ liệu so sánh cặp `(prompt, chosen, rejected)` và muốn căn chỉnh mà không cần dựng Reward Model phức tạp qua PPO.

---

## 2. Quy trình Kỹ thuật Chuẩn

### Hướng 1: Căn chỉnh Sở thích bằng DPO (Direct Preference Optimization)
1. **Chuẩn bị Dữ liệu Cặp**:
   ```json
   {
     "prompt": "Viết hàm tính chu vi hình tròn bằng Python.",
     "chosen": "Dưới đây là hàm tính chu vi hình tròn:\n```python\nimport math\ndef circle_perimeter(radius: float) -> float:\n    if radius < 0:\n        raise ValueError('Bán kính không thể âm')\n    return 2 * math.pi * radius\n```",
     "rejected": "Chu vi = 2 * 3.14 * r bạn nhé."
   }
   ```
2. **Cấu hình Hyperparameters DPO**:
   * **$\beta$ (KL Divergence penalty)**: Mặc định $0.1$. Nếu câu trả lời bị khô cứng hoặc lặp từ, hạ xuống $0.05$. Nếu mô hình đi chệch phân phối gốc, tăng lên $0.15 - 0.2$.
   * **Learning Rate**: Thường rất nhỏ ($5\times 10^{-7}$ đến $1\times 10^{-6}$), dùng warmup $10\%$.
3. **Triển khai với Hugging Face TRL**:
   ```python
   from trl import DPOConfig, DPOTrainer

   dpo_config = DPOConfig(
       output_dir="./dpo_model",
       beta=0.1,
       learning_rate=1e-6,
       lr_scheduler_type="cosine",
       per_device_train_batch_size=2,
       gradient_accumulation_steps=8,
       bf16=True,
       loss_type="sigmoid",          # "sigmoid" (chuẩn DPO) hoặc "ipo" (tránh overfit)
   )
   trainer = DPOTrainer(
       model=model,
       ref_model=None,               # None nếu dùng PEFT LoRA (tiết kiệm 50% VRAM)
       args=dpo_config,
       train_dataset=dataset,
       tokenizer=tokenizer,
   )
   trainer.train()
   ```

---

### Hướng 2: Huấn luyện Mô hình Suy luận bằng GRPO (DeepSeek-R1 Style)
GRPO (Group Relative Policy Optimization) loại bỏ hoàn toàn mạng Critic/Value function, tính toán baseline từ một nhóm các câu trả lời do chính mô hình sinh ra.

1. **Cơ chế Verifiable Reward (Hàm thưởng kiểm chứng)**:
   Không dùng Reward Model bằng AI, mà dùng hàm kiểm tra logic thực tế:
   * **Định dạng đúng**: Phải có `<think> ... </think>` trước câu trả lời (+0.5 điểm).
   * **Kết quả đúng**: So khớp đáp án cuối cùng qua Regex hoặc chạy Unit Test Python (+2.0 điểm).
2. **Thuật toán GRPO từng bước**:
   * Với mỗi câu hỏi $q$, cho mô hình sinh ra một nhóm $G$ câu trả lời: $\{o_1, o_2, ..., o_G\}$ (thường $G = 8$ hoặc $16$).
   * Tính toán phần thưởng cho từng câu: $\{r_1, r_2, ..., r_G\}$.
   * Chuẩn hóa phần thưởng theo độ lệch chuẩn của nhóm:
     $$A_i = \frac{r_i - \text{mean}(r)}{\text{std}(r) + \epsilon}$$
   * Cập nhật gradient thúc đẩy các câu trả lời có $A_i > 0$ và ức chế các câu trả lời có $A_i < 0$, kèm theo điều kiện phạt KL Divergence với mô hình tham chiếu ban đầu.

---

## 3. Cạm bẫy Thường gặp & Quy tắc Vàng
1. **Length Bias (Thiên vị độ dài) trong DPO**: DPO tự nhiên có xu hướng thích câu trả lời dài dòng hơn dù nội dung không tốt hơn. Hãy kiểm tra phân phối độ dài của `chosen` và `rejected`. Nếu cần, dùng hàm loss `loss_type="bco_pair"` hoặc chuẩn hóa độ dài tokens.
2. **Reward Hacking trong GRPO**: Nếu không phạt nghiêm ngặt cú pháp, mô hình sẽ sinh ra các thẻ suy luận giả mạo hoặc lặp từ trong `<think>` để kéo dài thời gian sinh nhằm ăn điểm độ dài. Cần kết hợp phạt lặp từ (repetition penalty) và giới hạn token suy luận tối đa.

