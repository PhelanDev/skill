---
name: distributed-model-training
description: Scale deep learning training across multiple GPUs and nodes using PyTorch FSDP, DeepSpeed ZeRO-1/2/3, Tensor Parallelism, and Megatron-LM.
---

# Distributed Model Training (FSDP, DeepSpeed, Multi-GPU)

Kỹ năng chuyên sâu về phân tán mô hình, dữ liệu và gradient trên cụm tính toán đa GPU (Multi-GPU) và đa Node (Multi-Node) phục vụ Pre-training hoặc Full-Parameter Fine-Tuning các mô hình từ 7B đến 70B+.

---

## 1. Khi nào kích hoạt Skill này?
* Khi mô hình không đặt vừa trên VRAM của 1 GPU đơn lẻ (OOM - Out of Memory).
* Khi cần huấn luyện Full Parameter (không dùng LoRA) cho mô hình lớn.
* Khi muốn tăng tốc thời gian huấn luyện bằng việc scale ngang (Horizontal Scaling) qua 4, 8, 16 hoặc hàng trăm GPU.

---

## 2. Bảng Phân bố Bộ nhớ Huấn luyện (Memory Breakdown)
Với mô hình $\Phi$ tỷ tham số sử dụng optimizer AdamW và kiểu dữ liệu FP16/BF16:
* **Trọng số mô hình (Weights)**: $2 \times \Phi$ bytes.
* **Gradients**: $2 \times \Phi$ bytes.
* **Trạng thái Optimizer AdamW**: $12 \times \Phi$ bytes (FP32 master weights $4\Phi$ + 1st momentum $4\Phi$ + 2nd momentum $4\Phi$).
* **Tổng tĩnh**: Tối thiểu $16 \times \Phi$ bytes!
  *(Ví dụ: Mô hình 7B cần $16 \times 7 = 112\text{ GB}$ VRAM chỉ để chứa trọng số và optimizer, chưa tính Activation!)*

---

## 3. Lựa chọn Chiến lược Song song (Parallelism Strategy)

| Công nghệ | Cơ chế hoạt động | Trường hợp sử dụng tối ưu | Băng thông mạng yêu cầu |
|---|---|---|---|
| **DDP (Distributed Data Parallel)** | Sao chép toàn bộ mô hình lên từng GPU, chỉ chia nhỏ batch dữ liệu | Mô hình nhỏ vừa vặn trên 1 GPU (< 3B) | Thấp (Ethernet thường chạy được) |
| **DeepSpeed ZeRO-1** | Phân mảnh trạng thái Optimizer qua các GPU | Giảm 4 lần bộ nhớ optimizer | Trung bình |
| **DeepSpeed ZeRO-2** | Phân mảnh Optimizer + Gradients | Huấn luyện mô hình 7B trên 2-4 GPU | Trung bình |
| **PyTorch FSDP / ZeRO-3** | Phân mảnh Optimizer + Gradients + Toàn bộ Trọng số (Full Sharding) | Huấn luyện mô hình 7B - 70B trên cụm GPU tiêu dùng | Cao (PCIe Gen4 / NVLink) |
| **Tensor Parallelism (TP)** | Cắt nhỏ từng ma trận nhân bên trong Transformer Layer | Mô hình siêu lớn, chạy trong cùng 1 node | Cực cao (Bắt buộc NVLink $\ge 400\text{ GB/s}$) |

---

## 4. Cấu hình PyTorch FSDP Chuẩn Công Nghiệp
PyTorch Fully Sharded Data Parallel (FSDP) là tiêu chuẩn hiện đại, zero-dependency của hệ sinh thái PyTorch:

```python
import torch
import torch.distributed as dist
from torch.distributed.fsdp import (
    FullyShardedDataParallel as FSDP,
    ShardingStrategy,
    MixedPrecision,
    BackwardPrefetch,
)
from torch.distributed.fsdp.wrap import transformer_auto_wrap_policy
from transformers.models.llama.modeling_llama import LlamaDecoderLayer

# 1. Cấu hình Mixed Precision
auto_mixed_precision = MixedPrecision(
    param_dtype=torch.bfloat16,
    reduce_dtype=torch.bfloat16,
    buffer_dtype=torch.bfloat16,
)

# 2. Wrap Policy theo từng tầng Transformer
wrap_policy = functools.partial(
    transformer_auto_wrap_policy,
    transformer_layer_cls={LlamaDecoderLayer},
)

# 3. Khởi tạo FSDP Model
model = FSDP(
    base_model,
    auto_wrap_policy=wrap_policy,
    mixed_precision=auto_mixed_precision,
    sharding_strategy=ShardingStrategy.FULL_SHARD,  # Tương đương ZeRO-3
    backward_prefetch=BackwardPrefetch.BACKWARD_PRE, # Chồng lấn giao tiếp mạng với tính toán
    device_id=torch.cuda.current_device(),
    limit_all_gathers=True,                          # Ngăn chặn spike bộ nhớ khi gom layer
)
```

---

## 5. Quy tắc Vàng & Phòng ngừa Sự cố (Gotchas)
1. **Tuyệt đối không chạy Tensor Parallel (TP) xuyên qua cáp mạng LAN/Ethernet**: TP đòi hỏi băng thông cực lớn để trao đổi ma trận sau mỗi sub-layer. Nếu chạy TP qua cáp Ethernet thường, 95% thời gian GPU sẽ ngồi đợi mạng, hiệu năng sụt giảm nghiêm trọng. TP chỉ chạy trong node có cầu nối NVLink trực tiếp!
2. **Sử dụng Bfloat16 thay vì Float16**: Bfloat16 có dải số mũ (Dynamic Range) tương đương Float32, giúp triệt tiêu hoàn toàn lỗi tràn số dưới (Underflow/Overflow) hay gặp trong huấn luyện phân tán mà không cần bật loss scaling phức tạp.
3. **Lưu Checkpoint dạng Sharded (Async Checkpointing)**: Khi dùng FSDP, tuyệt đối không gom toàn bộ trọng số về GPU 0 (`FULL_STATE_DICT`) để lưu file vì sẽ lập tức gây OOM CPU RAM. Hãy lưu dạng phân mảnh (`SHARDED_STATE_DICT`) bằng `torch.distributed.checkpoint`.

