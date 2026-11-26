---
name: model-evaluation-benchmark-harness
description: Academic and production model evaluation using lm-evaluation-harness, Lighteval, MT-Bench, AlpacaEval, and LLM-as-a-Judge with position-bias mitigation.
---

# AI Model Evaluation & Benchmarking Harness

Kỹ năng chuyên sâu về thiết lập quy trình kiểm thử khách quan, đo lường năng lực học thuật, an toàn và suy luận của các mô hình AI theo tiêu chuẩn quốc tế (như Open LLM Leaderboard), loại bỏ hoàn toàn việc "đánh giá cảm tính".

---

## 1. Khi nào kích hoạt Skill này?
* Khi cần đo đạc chính xác năng lực mô hình sau khi Fine-Tuning hoặc Huấn luyện trước khi phát hành.
* Khi muốn so sánh định lượng giữa mô hình tự luyện với các mô hình thương mại (GPT-4o, Claude 3.5, Llama-3-70B).
* Khi triển khai hệ thống chấm điểm tự động **LLM-as-a-Judge** có kiểm soát độ dài (length-bias) và hoán vị vị trí (position-bias).

---

## 2. Bản đồ Bộ Suite Đánh giá Tiêu chuẩn Quốc tế

| Miền năng lực | Bộ Benchmark Tiêu chuẩn | Chỉ số đo đạc | Ý nghĩa thực tiễn |
|---|---|---|---|
| **Tri thức Học thuật** | **MMLU / MMLU-Pro** | Accuracy (0 - 100%) | Đánh giá kiến thức tổng quát qua 57 ngành học |
| **Toán học & Suy luận** | **GSM8K & MATH-500** | Strict Exact Match | Khả năng giải toán tiểu học và toán đại học từng bước |
| **Lập trình (Coding)** | **HumanEval & EvalPlus** | Pass@1 (chạy test cases thật) | Khả năng viết code Python giải quyết bài toán thuật toán |
| **Tuân thủ Chỉ thị** | **IFEval** | Strict Prompt Compliance | Khả năng tuân thủ ràng buộc (số từ, định dạng JSON, ngôn ngữ) |
| **Giao tiếp Hội thoại** | **MT-Bench & AlpacaEval 2.0** | Win-rate (%) so với GPT-4 | Đánh giá độ hữu ích và tự nhiên trong đối thoại thực tế |

---

## 3. Quy trình Đánh giá Bằng `lm-evaluation-harness`

### Bước 1: Ghép nối Engine Suy luận Tốc độ cao (vLLM Integration)
Không bao giờ chạy benchmark bằng HuggingFace thuần vì tốc độ rất chậm. Hãy kết nối thẳng với vLLM:
```bash
lm_eval --model vllm \
    --model_args pretrained=./my_finetuned_model,dtype=bfloat16,gpu_memory_utilization=0.85 \
    --tasks mmlu,gsm8k,ifeval \
    --batch_size auto \
    --output_path ./eval_results/
```

### Bước 2: Chuẩn hóa Chat Template cho Mô hình Instruct
Khi đánh giá Chat Model, **bắt buộc phải bật cờ áp dụng template hội thoại**:
```bash
lm_eval --model vllm \
    --model_args pretrained=./my_instruct_model \
    --tasks gsm8k_cot \
    --apply_chat_template \
    --fewshot_as_multiturn
```

---

## 4. Phương pháp Đánh giá LLM-as-a-Judge Chuẩn Xác
Khi dùng một mô hình mạnh (như GPT-4o hoặc Claude) để chấm điểm câu trả lời của 2 mô hình khác (Model A vs Model B):

### Bắt buộc Triệt tiêu 2 Cạm bẫy Thiên vị:
1. **Position Bias (Thiên vị vị trí đứng trước)**:
   * Chạy vòng 1: Prompt gửi vào: `[Model A, Model B]`.
   * Chạy vòng 2: Đảo ngược thứ tự: `[Model B, Model A]`.
   * Chỉ công nhận Model A thắng nếu nó thắng ở cả hai vòng! Nếu mỗi vòng thắng 1 lần $\to$ Hòa (Tie).
2. **Length Bias (Thiên vị câu trả lời dài)**:
   * Các mô hình giám khảo thường ngầm chấm điểm cao hơn cho câu trả lời dài dòng dù sáo rỗng.
   * Áp dụng thuật toán **Length-Controlled Win-Rate** (như công thức của AlpacaEval 2.0) để triệt tiêu ảnh hưởng của số lượng tokens.

---

## 5. Quy tắc Vàng & Kiểm toán Đánh giá
1. **Sai lệch do khoảng trắng Tokenizer**: Thừa hoặc thiếu một dấu cách (`" "`) ở cuối prompt câu hỏi trắc nghiệm có thể làm thay đổi token kế tiếp, khiến điểm số MMLU bị tụt từ 3 - 8%. Luôn dùng template benchmark chuẩn mực từ `lm-eval`.
2. **Không bao giờ dùng "Model cùng lò" để tự chấm bài**: Tuyệt đối không dùng Llama-3-70B để chấm điểm cho Llama-3-8B mà không có sự kiểm chứng chéo từ một dòng mô hình hoàn toàn độc lập (như Gemini hoặc Claude), vì mô hình sẽ luôn thiên vị phong cách hành văn của chính nó.

