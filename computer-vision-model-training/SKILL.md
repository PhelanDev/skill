---
name: computer-vision-model-training
description: Train, fine-tune, and optimize modern computer vision models (YOLOv10/v11, Vision Transformers, RT-DETR, Segmentation, and Diffusion/LoRA) with Albumentations and PyTorch AMP.
---

# Computer Vision Model Training & Optimization

Kỹ năng chuyên sâu về huấn luyện, tinh chỉnh (fine-tuning) và tối ưu hóa các mô hình thị giác máy tính hiện đại: Nhận diện đối tượng (Object Detection), Phân vùng (Instance/Semantic Segmentation), Phân loại (Classification với ViT/ConvNeXt) và Mô hình tạo sinh hình ảnh (Diffusion Models).

---

## 1. Khi nào kích hoạt Skill này?
* Khi huấn luyện mô hình nhận diện vật thể theo thời gian thực (YOLOv8, YOLOv10, YOLOv11, RT-DETR).
* Khi fine-tune Vision Transformer (DINOv2, CoVLa, CLIP) cho bài toán trích xuất đặc trưng hình ảnh.
* Khi huấn luyện LoRA cho Stable Diffusion XL / Flux.1 trên bộ ảnh riêng biệt.
* Khi cần tối ưu pipeline tăng cường dữ liệu ảnh (Augmentation) bằng Albumentations và xuất mô hình sang ONNX / TensorRT.

---

## 2. Quy trình Kỹ thuật Chuẩn

### Bước 1: Chiến lược Tăng cường Dữ liệu Ảnh (Augmentation)
Dùng thư viện **Albumentations** để xử lý đồng thời cả ảnh và Bounding Box / Mask:
```python
import albumentations as A
from albumentations.pytorch import ToTensorV2

train_transform = A.Compose([
    A.RandomResizedCrop(height=640, width=640, scale=(0.8, 1.0)),
    A.HorizontalFlip(p=0.5),
    A.ColorJitter(brightness=0.2, contrast=0.2, saturation=0.2, p=0.5),
    A.Affine(scale=(0.9, 1.1), translate_percent=(-0.05, 0.05), rotate=(-15, 15), p=0.5),
    A.CoarseDropout(num_holes_range=(1, 4), hole_height_range=(16, 64), hole_width_range=(16, 64), p=0.3),
    A.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
    ToTensorV2(),
], bbox_params=A.BboxParams(format='yolo', label_fields=['class_labels']))
```

### Bước 2: Huấn luyện Object Detection (YOLO / RT-DETR)
```python
from ultralytics import YOLO

# Khởi tạo mô hình thế hệ mới
model = YOLO("yolo11m.pt")

# Huấn luyện với cấu hình chuẩn
results = model.train(
    data="custom_dataset.yaml",
    epochs=100,
    imgsz=640,
    batch=16,
    device=0,
    optimizer="AdamW",
    lr0=1e-3,
    lrf=0.01,                       # Cosine LR decay xuống 0.01 * lr0
    warmup_epochs=3.0,
    mosaic=1.0,                     # Bật Mosaic Augmentation trong 85% thời gian đầu
    close_mosaic=10,                # BẮT BUỘC: Tắt Mosaic trong 10 epoch cuối để hội tụ
    amp=True,                       # Automatic Mixed Precision
    save_period=10,
)
```

### Bước 3: Đánh giá Chỉ số Thực nghiệm (Evaluation Metrics)
* **mAP@0.5**: Độ chính xác trung bình tại ngưỡng IoU 50% (đánh giá khả năng tìm thấy vật thể tổng quát).
* **mAP@0.5:0.95**: Tiêu chuẩn khắt khe của COCO (đánh giá độ chuẩn xác của khung Bounding Box bám sát vật thể).
* **Confusion Matrix & Precision-Recall Curve**: Phân tích xem mô hình hay bị nhầm lẫn giữa những lớp nào để bổ sung mẫu khó (Hard Negative Mining).

### Bước 4: Xuất Mô hình Tăng tốc Thực thi (ONNX & TensorRT)
```python
# Xuất sang TensorRT với FP16 Half Precision
model.export(format="engine", half=True, dynamic=False, device=0)
```

---

## 3. Cạm bẫy Thường gặp & Quy tắc Vàng
1. **Rò rỉ Dữ liệu khi Cắt Ảnh Lớn (SAHI Tiling Leakage)**: Khi xử lý ảnh độ phân giải siêu cao (ảnh Flycam/Drone, ảnh vệ tinh, ảnh kính hiển vi), người ta thường cắt ảnh lớn thành nhiều ảnh con ($640 \times 640$). **Cạm bẫy**: Nếu chia train/val ngẫu nhiên theo ảnh con, mô hình sẽ học thuộc hình ảnh gốc và cho mAP cao ảo. Luôn chia tập Train / Val / Test theo cấp độ ảnh gốc trước khi cắt!
2. **Quên tắt Mosaic Augmentation ở cuối quá trình train**: Mosaic ghép 4 ảnh lại với nhau, rất tốt để học ngữ cảnh phức tạp nhưng làm biên giới vật thể bị nhân tạo. Nếu không tắt Mosaic ở 10-15 epoch cuối (`close_mosaic=10`), mAP@0.5:0.95 sẽ bị tụt từ 2-4%.
3. **Mất cân bằng kích thước vật thể (Small Object Detection)**: Nếu tập dữ liệu có quá nhiều vật thể nhỏ ($< 32 \times 32$ pixels), mạng CNN thông thường sẽ làm mất đặc trưng qua các lớp MaxPool. Hãy tăng kích thước ảnh (`imgsz=1280`) hoặc dùng backbone có feature map tầng cao (như P2 layer).

