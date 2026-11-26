---
name: reinforcement-learning-sim2real
description: Train deep reinforcement learning policies (PPO, SAC) for robotics locomotion and manipulation in physics simulators (Isaac Gym, MuJoCo) and bridge the Sim-to-Real gap with Domain Randomization.
---

# Reinforcement Learning & Sim-to-Real Transfer for Robotics

Kỹ năng chuyên sâu về huấn luyện chính sách điều khiển (Policy Control) cho robot chân (Bipedal, Quadruped), cánh tay robot (Manipulator) bằng học tăng cường sâu (Deep RL - PPO) trong môi trường mô phỏng song song quy mô lớn, và chuyển giao thành công sang phần cứng robot thực (Sim-to-Real).

---

## 1. Khi nào kích hoạt Skill này?
* Khi huấn luyện robot học đứng, giữ thăng bằng, đi bộ, leo cầu thang, vượt địa hình gồ ghề (Locomotion RL).
* Khi thiết kế hàm thưởng (Reward Shaping), không gian quan sát (Observation Space) và giới hạn góc khớp vật lý (Joint Limits).
* Khi chuyển chính sách từ mô phỏng (MuJoCo, Isaac Gym, Genesis) sang vi điều khiển (ESP32-S3, Raspberry Pi 5, Jetson).
* Khi khắc phục hiện tượng rung giật động cơ, trôi dạt cảm biến và "học vẹt mô phỏng" (Reward Hacking / Sim-to-Real Gap).

---

## 2. Quy trình Kỹ thuật Chuẩn (Sim-to-Real Workflow)

```
[ Mô phỏng GPU song song ] ──> [ Domain Randomization ] ──> [ Actor-Critic PPO ]
      (MuJoCo / Isaac Gym)          (Nhiễu tải, trễ, ma sát)      (Asymmetric Training)
                                                                       │
                                                                       ▼
[ Robot Phần Cứng Thực ] <── [ Rate Limit & Clamping ] <── [ Xuất ONNX / INT8 ]
  (50Hz Loop, Servo MG996R)      (Chống giật, bảo vệ motor)       (Chỉ lấy Actor Policy)
```

### Bước 1: Thiết kế Không gian Quan sát Trung thực (Realistic Observation Space)
Chỉ đưa vào mạng những giá trị mà cảm biến onboard thực tế đo được (tần số 50Hz - 100Hz):
1. **Vận tốc góc thân robot** $[\omega_x, \omega_y, \omega_z]$ (từ con quay hồi chuyển Gyro của IMU).
2. **Vector trọng trường chiếu** $[g_x, g_y, g_z]$ (từ gia tốc kế Accel của IMU, phản ánh độ nghiêng roll/pitch).
3. **Lệnh vận tốc mục tiêu** $[v_x^{cmd}, v_y^{cmd}, \omega_z^{cmd}]$ (từ người điều khiển / bộ lập kế hoạch).
4. **Vị trí góc hiện tại của các khớp** $q_t - q_{nominal}$ (đo bằng encoder hoặc góc servo hồi tiếp).
5. **Vận tốc góc các khớp** $\dot{q}_t$.
6. **Hành động ở bước trước đó** $a_{t-1}$ (cực kỳ quan trọng để mạng nhận thức được gia tốc).

### Bước 2: Định hình Hàm Thưởng Thân thiện Phần cứng (Hardware-Friendly Reward Shaping)
Một hàm thưởng tốt phải vừa khuyến khích mục tiêu, vừa bảo vệ độ bền cơ khí:
```python
# 1. Thưởng mục tiêu (Task Rewards)
r_lin_vel = np.exp(-1.5 * np.square(v_xy - v_cmd_xy))    # Bám vận tốc chỉ huy
r_ang_vel = np.exp(-1.5 * np.square(w_z - w_cmd_z))       # Bám vận tốc góc
r_upright = np.square(projected_gravity[2])                # Giữ thân thẳng đứng (gz gần -1)
r_alive   = 0.05                                           # Thưởng sống sót trụ vững

# 2. Phạt bảo vệ cơ khí (Hardware Penalties - CỰC KỲ QUAN TRỌNG)
p_action_rate = -0.10 * np.sum(np.square(a_t - a_prev))   # Chống giật servo (Smoothness)
p_joint_acc   = -0.01 * np.sum(np.square(q_acc))           # Phạt gia tốc khớp quá cao
p_torque      = -0.001 * np.sum(np.square(torques))        # Phạt tiêu thụ công suất motor
p_joint_limit = -0.20 * np.sum(out_of_limits)              # Phạt ép khớp vượt ngưỡng cơ học
p_fall        = -5.0 if fallen else 0.0                    # Phạt nặng khi robot ngã đổ
```

### Bước 3: Miền Ngẫu nhiên hóa Đậm đặc (Aggressive Domain Randomization)
Để chính sách sống sót được ngoài đời thực, trong mô phỏng phải ngẫu nhiên hóa mọi thông số vật lý ở mỗi lần reset:
* **Khối lượng thân**: Biến thiên $\pm 15\%$ khối lượng danh định.
* **Vị trí trọng tâm (CoM)**: Lệch $\pm 1 - 2\text{ cm}$ theo các trục X, Y, Z.
* **Hệ số ma sát sàn**: Rải đều trong khoảng $[0.4, 1.25]$ (từ sàn gạch trơn đến thảm nhám).
* **Độ trễ truyền động (Actuator Lag)**: Thêm độ trễ trễ 1-2 bước mô phỏng ($20 - 40\text{ ms}$).
* **Nhiễu cảm biến**: Thêm nhiễu Gaussian vào số đo IMU ($\sigma = 0.05\text{ rad/s}$) và góc khớp.

### Bước 4: Kiến trúc Đầu ra Vị trí (Position-Controlled Actions)
* **Tuyệt đối không để mạng xuất trực tiếp mô-men xoắn (Torque)** ra robot thực vì tiếng ồn tần số cao sẽ phá hỏng nhông truyền động.
* Mạng phải xuất ra **Độ lệch góc mục tiêu (Target Joint Position Offset)**:
  $$q_{target} = q_{nominal} + \text{clip}(a_t, -1, 1) \cdot \Delta q_{max}$$
* Áp dụng bộ lọc giới hạn tốc độ (Rate Limiter):
  $$q_{cmd} = q_{prev} + \text{clip}(q_{target} - q_{prev}, -\dot{q}_{max}\Delta t, \dot{q}_{max}\Delta t)$$

---

## 3. Cạm bẫy "Sim-to-Real" Thường Gặp
1. **Reward Hacking (Ăn gian điểm thưởng)**: Robot tìm ra kẽ hở toán học của physics engine để ăn điểm (ví dụ: lao người thật nhanh về phía trước ăn điểm vận tốc rồi ngã lăn quay để reset). **Khắc phục**: Luôn bổ sung phạt ngã (`fall_penalty`), phạt tiếp xúc thân với mặt đất và thưởng sống sót (`alive_bonus`).
2. **Xung giật frame đầu tiên (Initial Shock)**: Khi reset môi trường, nếu góc khớp khởi tạo ở $0^\circ$ mà tư thế đứng danh định của mạng là gối chùng $20^\circ$, frame đầu tiên servo sẽ giật cực mạnh gây gãy kết cấu 3D. Luôn đồng bộ tư thế khởi tạo của mô phỏng sát với `nominal_joint_pos` của mạng.
3. **Mạng quá to dẫn đến trễ chu kỳ điều khiển**: Mạng Actor không nên vượt quá $256 \times 256$ nơ-ron để đảm bảo thời gian suy luận luôn $< 3\text{ ms}$ trên vi điều khiển nhúng.

