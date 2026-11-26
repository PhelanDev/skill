# CHUẨN ĐÁNH GIÁ & KIẾN TRÚC PHÁT HIỆN ẢO GIÁC TRÍCH DẪN (RPATRIK96 / HALLMARK)

> **Tác giả**: rpatrik96 & cộng sự  
> **Kho nguồn**: `https://github.com/rpatrik96/hallmark`  
> **Lĩnh vực**: AI Safety, Machine Learning Paper Evaluation, Benchmark & Fact-Checking  

---

## 📌 1. BỐI CẢNH VÀ Ý NGHĨA KHOA HỌC

Tại hội nghị NeurIPS 2025, có tới **53 bài báo khoa học** chứa các trích dẫn tài liệu tham khảo do AI bịa đặt hoàn toàn nhưng vẫn vượt qua khâu bình duyệt ngang hàng (peer review). Tình trạng này đe dọa trực tiếp tính toàn vẹn của nền học thuật.

HALLMARK ra đời như một **bộ benchmark tiêu chuẩn hóa** đầu tiên nhằm đánh giá khả năng của các công cụ xác thực trích dẫn tự động.

---

## 🔬 2. CÂY PHÂN LOẠI ẢO GIÁC (14 LOẠI / 3 CẤP ĐỘ KHÓ)

HALLMARK thiết lập một hệ thống phân loại toàn diện gồm 14 loại ảo giác:

| Cấp độ (Tier) | Tên loại ảo giác | Đặc điểm nhận dạng |
|---|---|---|
| **Tier 1: Easy** *(Tra cứu API đơn giản)* | `fabricated_doi` | DOI hoàn toàn không tồn tại trên hệ thống DOI / CrossRef. |
| | `nonexistent_venue` | Hội nghị hoặc tạp chí hoàn toàn hư cấu (ví dụ: *Intl. Conf. on Advanced AI Systems*). |
| | `placeholder_authors` | Tên tác giả là tên giả định thông thường (*John Doe, Jane Smith*). |
| | `future_date` | Năm xuất bản trong tương lai vô lý (*2030*). |
| **Tier 2: Medium** *(Đối chiếu chéo siêu dữ liệu)* | `chimeric_title` | Tiêu đề chắp vá (nửa đầu bài báo A ghép với nửa sau bài báo B). |
| | `wrong_venue` | Bài báo có thật nhưng bị gán sai địa điểm công bố (bài ở ICML khai là NeurIPS). |
| | `author_mismatch` / `swapped_authors` | Tráo đổi thứ tự tác giả, hoặc gán tên tác giả nổi tiếng vào bài của người khác. |
| | `preprint_as_published` | Bản thảo sơ bộ arXiv được trích dẫn như bài đã xuất bản chính thức ở hội nghị lớn. |
| | `hybrid_fabrication` | Tác giả thật, hội nghị thật nhưng tiêu đề bài báo hoàn toàn hư cấu. |
| | `merged_citation` | Trộn lẫn metadata của 2 bài báo khác nhau vào 1 mục BibTeX. |
| | `partial_author_list` | Cố tình bỏ sót một phần lớn danh sách đồng tác giả. |
| **Tier 3: Hard** *(Xác minh ngữ nghĩa & lý luận sâu)* | `near_miss_title` | Tiêu đề chỉ lệch một vài từ chuyên môn rất tinh vi so với bài báo gốc. |
| | `plausible_fabrication` | Tác giả nổi tiếng, từ khóa chuyên môn, hội thảo uy tín đều cực kỳ khớp nhưng bài báo không hề tồn tại. |
| | `arxiv_version_mismatch` | Trích dẫn kết quả chỉ có ở bản thảo sơ bộ v1 nhưng gán DOI/ID của phiên bản v4 đã bị sửa đổi hoặc rút lại. |

---

## 🧪 3. SÁU BÀI TEST NGUYÊN TỬ (ATOMIC SUB-TESTS)

Mỗi trích dẫn BibTeX được kiểm tra độc lập qua 6 tiêu chí:
1. `doi_resolves`: DOI có phân giải thành công đến bài báo thực không?
2. `title_exists`: Tiêu đề có tồn tại chính xác trên các chỉ mục học thuật không?
3. `authors_match`: Danh sách và thứ tự tác giả có khớp 100% với dữ liệu tác quyền không?
4. `venue_correct`: Địa điểm xuất bản có chính xác không?
5. `fields_complete`: Các trường siêu dữ liệu thiết yếu có đầy đủ không?
6. `cross_db_agreement`: Có sự đồng thuận nhất quán giữa ít nhất 2 CSDL học thuật lớn (CrossRef, Semantic Scholar, DBLP, OpenAlex, arXiv) không?

---

## 📊 4. HỆ THỐNG CHỈ SỐ ĐO LƯỜNG (METRICS)

- **Detection Rate (DR)**: Tỷ lệ phát hiện ảo giác chính xác (Recall trên lớp ảo giác).
- **False Positive Rate (FPR)**: Tỷ lệ vu khống bài báo thật là ảo giác (rất quan trọng trong học thuật).
- **F1 & Tier-weighted F1**: F1 có trọng số ưu tiên cho khả năng phát hiện ở Tier 2 và Tier 3.
- **MCC (Matthews Correlation Coefficient)**: Đánh giá phân loại cân bằng.
- **AUROC / AUPRC**: Đo lường khả năng phân biệt theo ngưỡng tin cậy xác suất.
- **ECE (Expected Calibration Error)**: Đo lường độ tin cậy hiệu chuẩn của mô hình.
- **`detect@k`**: Tỷ lệ phát hiện được ảo giác trong vòng k chiến lược tra cứu đầu tiên.
- **Plackett-Luce Ranking**: Thuật toán xếp hạng từ ONEBench giúp so sánh các công cụ ngay cả khi một số công cụ không hoàn thành 100% số bài kiểm tra (do nghẽn API hoặc rate-limit).

---

## 🏛️ 5. KIẾN TRÚC CASCADE ĐA TẦNG (CASCADE DB-FIRST DIAGNOSIS)

Kiến trúc đạt hiệu quả cao nhất trên HALLMARK:
- **Tầng 1 (Tra cứu CSDL tất định)**: Dùng `bibtex-updater` gọi các API DBLP, CrossRef, Semantic Scholar, OpenAlex. 70-80% bài báo thật được xác nhận ngay tức thì (~200ms) với chi phí token = 0.
- **Tầng 2 (LLM Agentic phân giải trường hợp nghi ngờ)**: Khi Tầng 1 trả về `UNCERTAIN` hoặc nghi ngờ, kích hoạt LLM hàng đầu (Claude Sonnet, DeepSeek R1, GPT-4o) kèm quyền gọi API tools để phân tích sâu văn bản, so sánh phiên bản và đưa ra chẩn đoán chính xác.
