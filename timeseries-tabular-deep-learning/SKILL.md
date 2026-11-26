---
name: timeseries-tabular-deep-learning
description: Deep learning and gradient boosting for time-series forecasting, anomaly detection, and tabular data (Chronos, TimesFM, PatchTST, DLinear, LightGBM, CatBoost).
---

# Time-Series & Tabular Deep Learning

Kỹ năng chuyên sâu về xây dựng, huấn luyện và tối ưu hóa các mô hình dự báo chuỗi thời gian (Time-Series Forecasting), phát hiện dị thường (Anomaly Detection) và xử lý dữ liệu bảng (Tabular Data) quy mô lớn, kết hợp giữa các Foundation Models tiên tiến (Amazon Chronos, Google TimesFM, PatchTST, DLinear) và thuật toán Gradient Boosting kinh điển (LightGBM, CatBoost, XGBoost).

---

## 1. Khi nào kích hoạt Skill này?
* Khi cần dự báo nồng độ ô nhiễm môi trường ($PM_{2.5}, CO_2, TVOC$) trong 15 phút, 1 giờ, 3 giờ, 24 giờ tới.
* Khi phân tích chuỗi dữ liệu tài chính, phụ tải điện năng, biến động nhiệt độ, lưu lượng mạng IoT.
* Khi xây dựng hệ thống phát hiện hỏng hóc sớm của động cơ servo robot qua phân tích chuỗi dòng điện / điện áp.
* Khi huấn luyện mô hình trên dữ liệu bảng (Tabular Features) có nhiều biến phân loại (Categorical features).

---

## 2. Lựa chọn Kiến trúc Mô hình Theo Quy mô Bài toán

```
Bài toán Chuỗi thời gian
 ├── Dữ liệu đơn biến / đa biến nhẹ, cần suy luận tức thì (< 5ms) ──> DLinear / N-BEATS / LightGBM
 ├── Cần dự báo Zero-Shot không cần train lại (Foundation Model)  ──> Amazon Chronos / Google TimesFM
 ├── Chuỗi dài hạn phức tạp, phụ thuộc chéo nhiều kênh (Long-term) ──> PatchTST / iTransformer
 └── Dữ liệu bảng nhiều biến hạng mục (Categorical)               ──> CatBoost / XGBoost / TabNet
```

---

## 3. Quy trình Kỹ thuật Chuẩn (Time-Series ML Pipeline)

### Bước 1: Kỹ nghệ Đặc trưng Chuỗi Thời gian (Feature Engineering)
Tạo ra các biến dẫn xuất mô tả động học của chuỗi:
1. **Biến độ trễ (Lag Features)**: $y_{t-1}, y_{t-2}, y_{t-6}, y_{t-12}$ (phản ánh lịch sử gần).
2. **Thống kê cửa sổ trượt (Rolling Window Statistics)**:
   * Rolling Mean: $\mu_{15m}, \mu_{1h}, \mu_{6h}$ (xu hướng cơ bản).
   * Rolling Std: $\sigma_{1h}$ (mức độ biến động / volatility).
3. **Đặc trưng vi phân (Slopes / Derivatives)**:
   * Tốc độ dâng/hạ: $\Delta y = y_t - y_{t-1}$.
4. **Mã hóa chu kỳ thời gian (Cyclic Time Encodings)**:
   * Giờ trong ngày (0 - 23): $\sin(2\pi \cdot \text{hour}/24)$ và $\cos(2\pi \cdot \text{hour}/24)$.
   * Ngày trong tuần (0 - 6): $\sin(2\pi \cdot \text{day}/7)$ và $\cos(2\pi \cdot \text{day}/7)$.

### Bước 2: Chiến lược Chia Tập Dữ liệu Tuyệt đối Nghiêm ngặt
* **CẤM TUYỆT ĐỐI**: K-Fold Cross Validation ngẫu nhiên (sẽ gây rò rỉ tương lai - Look-Ahead Bias).
* **BẮT BUỘC**: Sử dụng **TimeSeriesSplit** hoặc **Walk-Forward Rolling Window Validation**:
  ```
  Split 1: [ Train: Tuần 1-2 ] ──> [ Val: Tuần 3 ]
  Split 2: [ Train: Tuần 1-3 ] ──> [ Val: Tuần 4 ]
  Split 3: [ Train: Tuần 1-4 ] ──> [ Val: Tuần 5 ]
  ```

### Bước 3: Triển khai Mô hình Dự báo Siêu nhẹ (DLinear Style)
DLinear là kiến trúc vượt trội Transformer trên hầu hết bài toán chuỗi thời gian thực tế: Nó tách chuỗi thành 2 thành phần: **Trend (Xu hướng)** và **Seasonal (Mùa vụ)**, rồi áp dụng 2 tầng Linear đơn giản:
```python
import torch
import torch.nn as nn

class SeriesDecomp(nn.Module):
    """Tách chuỗi thành Trend và Seasonal bằng Moving Average"""
    def __init__(self, kernel_size=25):
        super().__init__()
        self.moving_avg = nn.AvgPool1d(kernel_size=kernel_size, stride=1, padding=kernel_size // 2)

    def forward(self, x):
        moving_mean = self.moving_avg(x.permute(0, 2, 1)).permute(0, 2, 1)
        res = x - moving_mean
        return res, moving_mean

class DLinear(nn.Module):
    def __init__(self, seq_len=24, pred_len=6, channels=1):
        super().__init__()
        self.decomp = SeriesDecomp(kernel_size=5)
        self.linear_seasonal = nn.Linear(seq_len, pred_len)
        self.linear_trend = nn.Linear(seq_len, pred_len)

    def forward(self, x):
        # x shape: [batch, seq_len, channels]
        seasonal, trend = self.decomp(x)
        seasonal_pred = self.linear_seasonal(seasonal.permute(0, 2, 1)).permute(0, 2, 1)
        trend_pred = self.linear_trend(trend.permute(0, 2, 1)).permute(0, 2, 1)
        return seasonal_pred + trend_pred
```

### Bước 4: Đánh giá Khoảng Tin Cậy (Prediction Intervals)
Không chỉ dự báo 1 con số duy nhất (Point Forecast), mà phải đưa ra khoảng dao động tin cậy:
* Huấn luyện với **Quantile Loss (Pinball Loss)** tại 3 mức phân vị: $10\%$, $50\%$ (trung vị), $90\%$.
* Khoảng $[P_{10}, P_{90}]$ cung cấp vùng an toàn $80\%$ tin cậy cho người dùng.

---

## 4. Cạm bẫy "Tử huyệt" trong Chuỗi Thời gian
1. **Look-Ahead Leakage trong Chuẩn hóa (Data Leakage via Scaler)**: Khi dùng `MinMaxScaler` hoặc `StandardScaler`, nếu bạn gọi `scaler.fit_transform(full_data)` trên toàn bộ tập dữ liệu TRƯỚC KHI chia train/val, thông tin max/min của tương lai đã rò rỉ vào quá khứ. Luôn luôn gọi `fit()` DUY NHẤT trên tập Train, sau đó chỉ dùng `transform()` trên tập Test/Val.
2. **Tính không dừng của chuỗi (Non-Stationarity)**: Chuỗi thời gian trong thực tế có xu hướng dâng hoặc trôi dạt (Drift) theo mùa. Nếu không dùng kỹ thuật khử xu hướng (Differencing hoặc Reversible Instance Normalization - RevIN), mô hình sẽ dự báo sai hoàn toàn khi gặp dải giá trị mới ngoài tập train.

