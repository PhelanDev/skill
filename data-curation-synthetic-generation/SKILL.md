---
name: data-curation-synthetic-generation
description: Large-scale dataset curation, deduplication (MinHash LSH), heuristic/classifier filtering, and high-fidelity synthetic data generation (Cosmopedia, Evol-Instruct).
---

# Dataset Curation & Synthetic Data Generation

Kỹ năng chuyên sâu về xây dựng, thanh lọc dữ liệu quy mô lớn (Data Curation), khử trùng dữ liệu trùng lặp (Deduplication), loại bỏ dữ liệu độc hại/nhiễm bẩn và tổng hợp dữ liệu nhân tạo chất lượng cao (Synthetic Data Generation) chuẩn nghiên cứu khoa học.

---

## 1. Khi nào kích hoạt Skill này?
* Khi chuẩn bị tập dữ liệu Pre-training hoặc Fine-tuning từ các nguồn cào quét (Web Scraping, PDFs, GitHub).
* Khi cần sinh dữ liệu nhân tạo đa dạng, chuẩn mực cho các bài toán thiếu dữ liệu thực tế (Cold-start problem) theo phương pháp **Cosmopedia** hoặc **Evol-Instruct**.
* Khi cần khử trùng dữ liệu (Decontamination) để đảm bảo không bị rò rỉ đề thi các tập benchmark (GSM8K, MMLU, HumanEval) vào tập huấn luyện.

---

## 2. Quy trình Kỹ thuật Chuẩn (Data-Centric AI Pipeline)

```
[ Raw Corpus / Web Dump ] 
           │
           ▼
[ 1. Lọc Heuristic & Định dạng ]  (Độ dài từ, tỷ lệ ký tự đặc biệt, stop-words)
           │
           ▼
[ 2. Khử trùng lặp (MinHash LSH)] (Loại bỏ các văn bản trùng lặp gần >= 80%)
           │
           ▼
[ 3. Bộ lọc Chất lượng (Quality)] (Perplexity qua KenLM / Classifier scoring)
           │
           ▼
[ 4. Sinh Dữ liệu Tổng hợp ]     (Evol-Instruct, Persona-driven synthesis)
           │
           ▼
[ 5. Khử nhiễm Đề thi (De-contam)](Quét N-gram overlap với các bộ Benchmark)
```

---

### Bước 1: Bộ lọc Heuristic Thô (Heuristic Filtering)
Loại bỏ rác sơ cấp bằng các quy tắc định lượng:
* **Độ dài văn bản**: Loại bỏ các đoạn $< 50$ từ hoặc $> 100.000$ từ.
* **Tỷ lệ từ dừng (Stop-words)**: Văn bản tự nhiên phải có ít nhất $20\%$ là từ dừng (`và`, `là`, `của`, `the`, `is`, `of`). Nếu $< 5\%$, đây thường là danh sách từ khóa SEO hoặc mã máy vô nghĩa.
* **Tỷ lệ ký tự đặc biệt / Caps Lock**: Nếu văn bản có $> 15\%$ ký tự hoa hoặc $> 20\%$ ký tự lạ $\to$ loại bỏ.

---

### Bước 2: Khử Trùng lặp Quy mô Lớn (MinHash LSH Deduplication)
Loại bỏ các tài liệu bị sao chép nhiều lần trên internet:
```python
from datasketch import MinHash, MinHashLSH

# Khởi tạo LSH Index với ngưỡng tương đồng Jaccard 0.8
lsh = MinHashLSH(threshold=0.8, num_perm=128)

def get_minhash(text: str) -> MinHash:
    m = MinHash(num_perm=128)
    tokens = text.lower().split()
    # 5-gram shingling
    for i in range(len(tokens) - 4):
        shingle = " ".join(tokens[i:i+5])
        m.update(shingle.encode('utf-8'))
    return m

# Duyệt và lọc: Nếu văn bản đã tồn tại trong cluster trùng lặp -> Bỏ qua
```

---

### Bước 3: Tổng hợp Dữ liệu Nhân tạo (Synthetic Data Generation)
Áp dụng phương pháp **Evol-Instruct** để nâng cao độ sâu của câu hỏi:
1. **Làm sâu câu hỏi (Deepen)**: Yêu cầu LLM thêm ràng buộc logic, điều kiện biên hoặc ngữ cảnh thực tế vào câu hỏi gốc.
2. **Tăng độ phức tạp (Concretize)**: Chuyển câu hỏi lý thuyết suông thành bài toán cụ thể có số liệu thực tế.
3. **Mở rộng miền kiến thức (Broaden)**: Yêu cầu kết hợp 2 lĩnh vực khác nhau (ví dụ: kết hợp IoT với lý thuyết khí tượng nồm ẩm).

```
Câu hỏi gốc: "Làm sao để đo bụi PM2.5?"
  │ (Evol-Instruct: Thêm ràng buộc phần cứng + thời tiết thực tế)
  ▼
Câu hỏi tiến hóa: "Viết hàm C++ tính toán điểm sương theo Magnus-Tetens và bù trừ hiện tượng phồng hạt bụi do nồm ẩm (RH > 80%) cho cặp cảm biến kép PMS7003 trên ESP32-S3."
```

---

### Bước 4: Khử Nhiễm Đề thi (Benchmark De-contamination)
Trước khi đưa dữ liệu vào huấn luyện, phải quét kiểm tra xem trong tập train có vô tình chứa câu hỏi của các kỳ thi benchmark hay không:
* Sử dụng **13-gram exact match**: Nếu bất kỳ chuỗi 13 từ liên tiếp nào trong dữ liệu train trùng khớp 100% với câu hỏi của GSM8K, MMLU hoặc HumanEval $\to$ Bắt buộc xóa đoạn văn bản đó để tránh việc mô hình "học lỏm đề thi".

---

## 3. Cạm bẫy Thường gặp & Quy tắc Vàng
1. **Hiện tượng Sụp đổ Mô hình (Model Collapse)**: Nếu huấn luyện mô hình bằng 100% dữ liệu sinh ra từ một mô hình AI khác mà không có sự kiểm duyệt của con người hoặc dữ liệu thực tế, qua nhiều thế hệ mô hình sẽ bị suy thoái từ vựng, mất khả năng tư duy sáng tạo và bị lặp cụm từ cố định. Luôn duy trì tỷ lệ tối thiểu 30-50% dữ liệu thực địa chất lượng cao.
2. **Bộ lọc quá chặt làm mất mã nguồn & toán học**: Mã nguồn lập trình (Python/C++) và công thức toán học thường có tỷ lệ ký tự đặc biệt (`{`, `}`, `\`, `_`, `=`) cao hơn văn bản thông thường. Bộ lọc heuristic cần có nhánh riêng để nhận diện code block, tránh xóa nhầm các đoạn code quý giá.

