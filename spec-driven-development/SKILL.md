---
name: spec-driven-development
description: Use when building features, architecting systems, or planning work using specification-driven development (SDD), living specs, contracts, and closed-loop convergence before writing code
---

# Spec-Driven Development (SDD) - The Hybrid Apex

> **The Power Inversion**: Code serves specifications, specifications do not serve code. Specifications are executable assets; code is merely the last-mile compiled expression.
> **The Hybrid Alliance**: Kết hợp sức mạnh kiến trúc đặc tả sống của **GitHub Spec Kit** và kỷ luật thực thi tối giản của **Superpowers & Ponytail Protocol**.

---

## ⚡ Overview

Spec-Driven Development (SDD) loại bỏ khoảng cách giữa tài liệu thiết kế và code thực tế. Thay vì "vibe-coding" tự do dẫn tới nợ kỹ thuật trầm trọng, SDD biến **Đặc tả (Specification)** thành **Nguồn chân lý duy nhất (Single Source of Truth)** được version control trong thư mục `specs/NNN-feature/`.

Mọi tính năng đều trải qua chu trình 7 bước đóng kín (Closed Loop) với các cổng kiểm soát kiến trúc (Phase -1 Gates) và cơ chế tự động bù đắp khoảng trống (**Convergence Loop**).

---

## 🧭 When to Use

### Use When:
- Bắt đầu một tính năng mới (Feature 0 -> 1 hoặc 1 -> N) cần kiến trúc bài bản.
- Dự án có nhiều subagent tham gia hoặc phân chia nhiều giai đoạn thực thi.
- Cần tài liệu kỹ thuật sống động (Living Specs) không bị trôi dạt (drift) theo thời gian.
- Cần kiểm soát chặt chẽ ranh giới module, contracts, và kiến trúc thư viện (Library-First).

### When NOT to Use:
- Sửa một lỗi chính tả, thay đổi CSS 1 dòng, hoặc cấu hình hiển nhiên (Dùng Ponytail one-liner trực tiếp).
- Script tạm dùng 1 lần trong scratchpad.
- Đang trong trạng thái khẩn cấp (Emergency Hotfix production) cần khoanh vùng và vá ngay lập tức (Dùng `systematic-debugging` + `ponytail`).

---

## 🔄 The 7-Step SDD Lifecycle

```mermaid
flowchart TD
    C["1. Constitution<br/>(memory/constitution.md)"] --> S["2. Specify<br/>(specs/NNN-feature/spec.md)"]
    S --> CL["3. Clarify & Checklist<br/>(Clarification Gates)"]
    CL --> P["4. Plan & Phase -1 Gates<br/>(plan.md, contracts/, data-model.md)"]
    P --> T["5. Tasks & Parallel [P]<br/>(tasks.md)"]
    T --> I["6. Implement<br/>(Ponytail Ladder + Strict TDD)"]
    I --> CV["7. Converge<br/>(Audit Code vs Spec)"]
    CV -- "Drift / Missing Tasks" --> T
    CV -- "Status: Converged" --> D["Done (Production Ready)"]
```

---

### Step 1: Project Constitution (`memory/constitution.md`)
*Tần suất: 1 lần duy nhất khi khởi tạo dự án (hoặc cập nhật qua điều trần sửa đổi).*

Thiết lập **9 Điều khoản Hiến pháp Kiến trúc (The Nine Articles)**:
1. **Article I: Library-First Principle**: Mọi tính năng phải bắt đầu dưới dạng module/thư viện độc lập, tự đóng gói, có boundary rõ ràng trước khi nhúng vào app logic.
2. **Article II: CLI Interface Mandate**: Mọi thư viện phải phơi bày giao diện text CLI (stdin/args -> stdout/JSON) để đảm bảo khả năng quan sát và test tự động.
3. **Article III: Test-First Imperative (TDD Bắt buộc)**: Không một dòng code sản phẩm nào được viết trước khi có test thất bại (Red phase).
4. **Article IV, V, VI: Quản trị dự án**: Tự định nghĩa tiêu chuẩn bảo mật, observability, quản lý versioning/breaking changes.
5. **Article VII: Simplicity Gate**: Tối đa 3 sub-projects cho giai đoạn đầu. Cấm mọi hành vi future-proofing suy đoán.
6. **Article VIII: Anti-Abstraction Gate**: Tin tưởng và sử dụng trực tiếp framework native. Cấm viết adapter/wrapper trung gian vô ích.
7. **Article IX: Integration-First Testing**: Ưu tiên kiểm thử trên môi trường thực (DB thật, instance thật) thay vì lạm dụng mock giả định.

---

### Step 2: Feature Specification (`/sdd-specify`)
*Đầu ra: `specs/NNN-<short-name>/spec.md` (NNN là số thứ tự 3 chữ số, vd: `001-user-auth`).*

* **Quy tắc vàng**: Tập trung 100% vào **WHAT** (Người dùng cần gì) và **WHY** (Tại sao cần).
* **Nghiêm cấm nhắc đến HOW**: Không được chọn công nghệ, không nhắc tới database schema, framework, thư viện hay cấu trúc code trong file này.
* Nội dung chính:
  * User Scenarios & User Stories (MoSCoW: Must have, Should have, Could have).
  * Acceptance Criteria rõ ràng, đo lường được.
  * Edge cases và hành vi khi lỗi.

---

### Step 3: Clarification Gates (`/sdd-clarify`)
* Loại bỏ triệt để việc AI tự suy đoán (Hallucination & Plausible Guessing).
* Bắt buộc quét toàn bộ `spec.md` và chèn tag:
  `[NEEDS CLARIFICATION: <câu hỏi cụ thể>]`
* Đặt câu hỏi tương tác với người dùng để giải quyết từng tag. Khi chưa hết tag clarification, chưa chuyển sang Step 4.

---

### Step 4: Technical Plan & Phase -1 Gates (`/sdd-plan`)
*Đầu ra: `specs/NNN-<short-name>/plan.md` kèm `data-model.md`, `contracts/`, `research.md`, `quickstart.md`.*

* **Phase -1 Pre-Implementation Gates (Chốt chặn kiến trúc)**:
  - [ ] **Simplicity Gate**: Số lượng dự án $\le 3$? Không có tính năng thừa "cho tương lai"?
  - [ ] **Anti-Abstraction Gate**: Sử dụng native framework API trực tiếp? Chỉ có 1 model representation duy nhất?
  - [ ] **Integration-First Gate**: Đã định nghĩa API contracts & schema trong `contracts/`?
* Nếu bất kỳ cổng nào vi phạm, phải giải trình lý do trong mục `Complexity Tracking` hoặc cắt bỏ ngay lập tức.

---

### Step 5: Actionable Tasks & Parallelization (`/sdd-tasks`)
*Đầu ra: `specs/NNN-<short-name>/tasks.md`.*

* Phân rã kế hoạch thành các task nguyên tử, độc lập kiểm thử.
* **Quy ước đánh dấu**:
  - `[ ]` Task tuần tự.
  - `[P]` **Parallel Task**: Đánh dấu các task độc lập không chung file/state, an toàn để phân bổ cho nhiều subagent chạy song song (`dispatching-parallel-agents`).
* Mỗi task phải chỉ định rõ: File tạo/sửa, Test case chứng minh, Điều kiện nghiệm thu.

---

### Step 6: Implementation with Ponytail & TDD (`/sdd-implement`)
*Thực thi từng task trong `tasks.md` tuân thủ nghiêm ngặt:*
1. **Ponytail Ladder**: Dừng ở bậc thang tối thiểu (YAGNI -> Tái sử dụng codebase -> Thư viện chuẩn/Native -> Thư viện đã cài -> 1 dòng -> Code tối thiểu).
2. **Strict TDD (RED -> GREEN -> REFACTOR)**:
   - Viết test trước -> Xác nhận test FAIL đúng nguyên nhân.
   - Viết code tối thiểu vừa đủ để test PASS.
   - Refactor gọn gàng, tôn trọng Deletion > Addition. Xóa bỏ hoàn toàn code viết trước test.

---

### Step 7: Convergence Loop (`/sdd-converge`)
*Đầu ra: Trạng thái `Converged` hoặc phần bổ sung trong `tasks.md`.*

* **Bản chất**: Quét toàn bộ codebase hiện tại, đối chiếu chéo với `spec.md`, `plan.md`, `tasks.md` và `constitution.md`.
* **Append-Only Constraint**: Không bao giờ viết lại hay sửa lịch sử các task cũ.
* Nếu phát hiện bất kỳ yêu cầu, acceptance criteria hay test nào chưa đạt:
  * Tự động nối thêm section `## Phase N: Convergence` vào cuối `tasks.md`.
  * Liệt kê các task khắc phục lỗ hổng.
  * Quay lại Step 6 để thực thi cho đến khi kết quả kiểm tra trả về **`CONVERGED`**.

---

## 🗂️ Project Directory Layout

Mọi dự án áp dụng SDD cần tuân thủ cấu trúc thư mục sau:

```text
my-project/
├── memory/
│   └── constitution.md        # Hiến pháp kiến trúc (9 Điều khoản)
├── specs/
│   ├── 001-initial-auth/
│   │   ├── spec.md            # What & Why (User stories, Acceptance Criteria)
│   │   ├── plan.md            # How (Architecture, Tech stack, Phase -1 Gates)
│   │   ├── data-model.md      # Entity schemas, state definitions
│   │   ├── research.md        # Đánh giá thư viện, benchmark
│   │   ├── contracts/         # OpenAPI, protobuf, TypeScript types
│   │   │   └── auth-api.yaml
│   │   ├── quickstart.md      # Kịch bản kiểm thử mẫu (Walkthrough)
│   │   └── tasks.md           # Danh sách task thực thi, nhãn [P], convergence logs
│   └── 002-payment-system/
└── src/                       # Mã nguồn thực tế được sinh ra
```

---

## 🛠️ Slash Commands Mapping

Khi làm việc trong Antigravity, bạn có thể gọi các lệnh quy ước sau:

| Lệnh | Ý nghĩa & Hành động tương ứng |
| :--- | :--- |
| `/sdd-constitution` | Tạo hoặc cập nhật `memory/constitution.md` với 9 điều khoản cốt lõi. |
| `/sdd-specify <mô tả>` | Sinh `specs/NNN-<short-name>/spec.md` từ mô tả yêu cầu tính năng. |
| `/sdd-clarify` | Quét và giải quyết triệt để các tag `[NEEDS CLARIFICATION]`. |
| `/sdd-plan <tech details>` | Lập kế hoạch kỹ thuật, vượt qua Phase -1 Gates, sinh `plan.md` & `contracts/`. |
| `/sdd-tasks` | Phân rã `plan.md` thành `tasks.md` có đánh dấu `[P]` cho subagents. |
| `/sdd-implement` | Thực thi các task theo TDD và Ponytail Protocol. |
| `/sdd-converge` | Quét kiểm toán sai lệch, sinh phase convergence cho đến khi hoàn tất 100%. |
| `/sdd-bug-fix <slug>` | Kích hoạt quy trình sửa lỗi khép kín (Assess -> Fix -> Test). |
| `/sdd-assess <ý tưởng>` | Thẩm định ý tưởng kỹ thuật trước khi đầu tư nguồn lực (Intake -> Shape -> Decide). |

---

## ⚠️ Common Pitfalls & Anti-Patterns

1. **Nhảy cóc thẳng vào Code**: Bỏ qua `spec.md` và `plan.md` để code ngay. *Hậu quả*: Code sai lệch mục tiêu, không có test contract, tích tụ nợ kỹ thuật.
2. **Đưa chi tiết công nghệ vào Spec**: Viết *"Dùng PostgreSQL và Redis"* trong `spec.md`. *Khắc phục*: Trong `spec.md` chỉ viết *"Dữ liệu cần lưu trữ bền vững và thời gian phản hồi cache < 50ms"*. Việc chọn PostgreSQL/Redis là việc của `plan.md`.
3. **Phỏng đoán thay vì làm rõ (Clarification)**: Thấy yêu cầu mơ hồ nhưng tự quyết định. *Khắc phục*: Bắt buộc đặt tag `[NEEDS CLARIFICATION]` và hỏi người dùng.
4. **Sửa đè lịch sử trong Tasks.md**: Khi code thiếu, quay lại sửa task cũ. *Khắc phục*: Tuân thủ nguyên tắc **Append-only** của Convergence Engine. Nối thêm Phase mới vào cuối file để giữ tính truy vết.
5. **Over-engineering ở pha Green**: Viết kiến trúc phức tạp khi test vừa mới pass. *Khắc phục*: Áp dụng triệt để Ponytail Ladder, chỉ viết lượng code tối thiểu vừa đủ để test xanh.
