---
name: text-to-cad
description: Use when generating 3D CAD models (STEP, STL, 3MF, GLB), performing DFM/DFAM manufacturability audits, producing dimensioned 2D engineering drawings in PDF, inspecting CAD geometry, slicing 3D models for 3D printing (Bambu Lab / OrcaSlicer G-code), downloading standard catalog hardware from step.parts, or authoring robot kinematic descriptions (URDF, SRDF, SDF).
license: MIT
---

# 🛠️ text-to-cad: Master Autonomous CAD & Hardware Engineering Hub

Hệ sinh thái kỹ thuật CAD tham số (Parametric 3D CAD), kiểm tra tính khả thi sản xuất (DFM/DFAM), xuất bản vẽ kỹ thuật cơ khí 2D (Engineering Drawings) và tự động hóa chuỗi chế tạo phần cứng (Fabrication / 3D Printing / CNC / Sheet Metal) được phát triển bởi `@earthtojake/text-to-cad`.

---

## 🧭 Cấu Trúc Bộ Kỹ Năng (Sub-Skills Catalog)

Khi kích hoạt `text-to-cad`, toàn bộ 12 kỹ năng chuyên sâu độc lập sau đây luôn sẵn sàng hoạt động trực tiếp:

| Kỹ Năng (Skill) | Mục Đích & Năng Lực Trọng Tâm | Định Dạng / Đầu Ra |
|---|---|---|
| **`cad`** | Thiết kế 3D CAD tham số bằng Python + `build123d`, đo đạc tọa độ/khoảng cách, xuất B-rep & lưới, render snapshot và khởi chạy CAD Viewer tương tác. | `.step`, `.stl`, `.3mf`, `.glb`, `.png` |
| **`dfm`** | Đánh giá tính khả thi gia công DFM (Design for Manufacturing) cho Phay CNC / Tiện, Dập uốn kim loại tấm (Sheet Metal), và Ép phun nhựa (Injection Molding - đo draft angle, undercut). | Báo cáo DFM Markdown |
| **`dfam-check`** | Đánh giá tính khả thi in 3D (Design for Additive Manufacturing) theo từng công nghệ (FDM, SLA, SLS, SLM/DMLS), kiểm tra độ dày thành tối thiểu, góc nghiêng tự đỡ, dung sai lắp ghép. | Báo cáo DFAM Markdown |
| **`engineering-drawing`** | Xuất bản vẽ kỹ thuật cơ khí 2D tiêu chuẩn ISO (A3/A4) thành tệp PDF trực tiếp từ hình học 3D: hình chiếu thứ 3 (Top, Front, Right, Isometric), đường nét khuất, tâm lỗ, đường kích thước, dung sai và khung tên (Title Block). | Bản vẽ kỹ thuật `.pdf` |
| **`dxf`** | Xuất biên dạng phẳng 2D và trải phôi kim loại tấm (Flat Pattern) để cắt Laser, cắt Tia nước (Waterjet) hoặc đưa vào máy CNC router. | Bản vẽ 2D `.dxf` |
| **`step-parts`** | Tra cứu và tải mô hình 3D chuẩn xác từ kho linh kiện phần cứng mã nguồn mở `step.parts`: ốc vít (ISO/DIN), bu-lông, đai ốc, vòng bi (bearing), động cơ bước, servo, board mạch điện tử. | File CAD `.step` chuẩn |
| **`gcode`** | Cắt lớp (Slicing) và tạo mã G-code cho máy in 3D qua máy ảo OrcaSlicer / Bambu Studio không cần mở GUI. | Mã lệnh in `.gcode` |
| **`bambu-labs`** | Cấu hình máy in 3D Bambu Lab (X1C, P1S, A1, A1 mini), quản lý cấu hình nhựa (PLA, PETG, ABS, PC, PA-CF), tấm build plate và tối ưu hóa thông số in. | Cấu hình in 3MF / G-code |
| **`sendcutsend`** | Kiểm tra quy chuẩn kỹ thuật cắt laser kim loại, uốn chấn CNC, taro ren theo bảng thông số thực tế của nhà máy SendCutSend. | Báo cáo kiểm định gia công |
| **`urdf`** | Tạo và kiểm định mô hình robot hình học động học (Unified Robot Description Format) cho ROS / ROS 2. | Robot model `.urdf` |
| **`srdf`** | Khai báo ngữ nghĩa robot (va chạm vô hiệu hóa, end-effector, planning group) cho MoveIt / MoveIt 2. | Robot semantic `.srdf` |
| **`sdf`** | Mô hình mô phỏng vật lý và thế giới ảo cho Gazebo Sim / Ignition. | Simulation model `.sdf` |

---

## ⚡ Môi Trường Thực Thi (Runtime & Tooling)

Hệ thống sử dụng **`cadgen` 0.7.15** (nhân hình học Open CASCADE Technology OCP 7.9 và thư viện tham số `build123d`), vận hành độc lập qua trình quản lý môi trường **`uv`**:

```bash
# Lệnh cadgen CLI chuẩn (chạy qua uvx)
uvx --no-config --managed-python --python 3.13 --from cadgen==0.7.15 cadgen <command>

# Lệnh python thực thi script CAD
uvx --no-config --managed-python --python 3.13 --from cadgen==0.7.15 python <script>.py
```

### Kiểm Tra Trạng Thái Nhân CAD:
```bash
uvx --no-config --managed-python --python 3.13 --from cadgen==0.7.15 cadgen doctor C:\Users\LEGION\.gemini\config\skills\cad
```

---

## 🖥️ Cách Khởi Chạy & Xem Mô Hình 3D (CAD Viewer)

Để mở giao diện xem mô hình 3D trực quan trong trình duyệt:
```bash
uvx --no-config --managed-python --python 3.13 --from cadgen==0.7.15 cadgen viewer --host 127.0.0.1 --json --detach
```
Lệnh trên sẽ trả về JSON chứa URL (ví dụ: `http://127.0.0.1:49152`).
Để xem một tệp mô hình cụ thể (STEP/STL/GLB), gắn tham số đường dẫn tệp tuyệt đối:
`http://127.0.0.1:<PORT>?file=<URL_ENCODED_ABSOLUTE_PATH>`

---

## 📐 Quy Trình Tạo Mô Hình Tham Số Cơ Bản (Model Template)

Tạo file `src/my_part.py`:
```python
from cadgen import build123d as bd
from cadgen import step, stl

LENGTH = 80.0
WIDTH = 40.0
HEIGHT = 15.0

@stl(out="../STL/my_part.stl")
@step(out="../STEP/my_part.step")
def my_part():
    # Tạo khối hộp cơ bản
    part = bd.Box(LENGTH, WIDTH, HEIGHT)
    # Bo góc các cạnh đứng
    part = bd.fillet(part.edges().filter_by(bd.Axis.Z), radius=5.0)
    # Khoét lỗ trục ở giữa
    hole = bd.Cylinder(radius=8.0, height=HEIGHT * 2)
    part = part - hole
    part.label = "my_part"
    return part

if __name__ == "__main__":
    my_part()
```

Thực thi tạo file:
```bash
uvx --no-config --managed-python --python 3.13 --from cadgen==0.7.15 python src/my_part.py
```

---

## 📸 Chụp Ảnh Snapshot Kiểm Tra Mô Hình Không Cần GUI

```bash
# Render ảnh xem trước của file STEP
uvx --no-config --managed-python --python 3.13 --from cadgen==0.7.15 cadgen step snapshot STEP/my_part.step tmp/preview.png

# Render ảnh xem trước của file STL
uvx --no-config --managed-python --python 3.13 --from cadgen==0.7.15 cadgen stl snapshot STL/my_part.stl tmp/preview_mesh.png
```

---

## 🔩 Tra Cứu Linh Kiện Chuẩn (step-parts)

Không tự dựng mô hình đơn giản sơ sài cho bu lông, ốc vít hay ổ bi. Hãy tra cứu và tải trực tiếp từ kho linh kiện cơ khí chuẩn:
```bash
# Tìm bu-lông M3x12 và tải file STEP
python C:\Users\LEGION\.gemini\config\skills\step-parts\scripts\download_step_part.py "M3 socket head 12" --download --out-dir ./hardware

# Tìm vòng bi 608zz
python C:\Users\LEGION\.gemini\config\skills\step-parts\scripts\download_step_part.py "bearing 608zz" --limit 5
```

---

## 📋 Hướng Dẫn Kích Hoạt Trong Hội Thoại (How to Call)

Bạn có thể gọi bộ kỹ năng này bất cứ lúc nào qua các hình thức sau:

1. **Gọi trực tiếp bằng tên skill**:
   - `Dùng skill text-to-cad thiết kế cho tôi một giá đỡ động cơ NEMA 17...`
   - `Dùng skill cad tạo mô hình vỏ bọc PCB kích thước 100x60x20mm...`
   - `Chạy dfm review cho file STEP này xem có gia công phay CNC được không...`
   - `Dùng engineering-drawing xuất bản vẽ PDF có kích thước cho chi tiết này...`
   - `Dùng step-parts tải bu-lông M4x20 và vòng đệm...`
2. **Kích hoạt tự động qua ngữ cảnh (Auto-detection)**:
   - Khi bạn gửi yêu cầu thiết kế 3D, tạo file `.step`/`.stl`, kiểm tra sản xuất, xuất bản vẽ kỹ thuật cơ khí, hoặc lập trình robot (URDF/SRDF), hệ thống sẽ tự động kích hoạt bộ kỹ năng tương ứng.
