# 风力发电机模拟器 API 服务

这个项目提供风力发电机模拟数据的 REST API 和 WebSocket 实时数据推送服务。

## 快速启动

### 1. 安装依赖
```bash
pip install -r requirements.txt
```

### 2. 启动服务
```bash
python app.py
```

服务将在 `http://localhost:5000` 启动

## API 接口

### 获取所有风机数据
```http
GET /api/turbines
```

**响应示例：**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "turbine_id": "F01",
      "status": "并网发电",
      "speed": 18.5,
      "wind_speed": 8.2,
      "temperature": 42.3,
      "vibration": 0.7,
      "power_output": 1425.3,
      "last_updated": "2024-01-07 15:30:45",
      "pitch_system_status": "正常",
      "yaw_system_status": "正常",
      "main_bearing_status": "正常",
      "gearbox_status": "预警",
      "generator_status": "正常",
      "converter_status": "故障",
      "pitch_system_temp": 42.0,
      "yaw_system_temp": 39.0,
      "main_bearing_temp": 45.0,
      "gearbox_temp": 58.0,
      "generator_temp": 47.0,
      "converter_temp": 0.0,
      "fan1_status": "正常",
      "fan2_status": "正常",
      "fan3_status": "正常"
    }
    // ... 其他19台风机数据
  ]
}
```

### 获取单个风机数据
```http
GET /api/turbines/{turbine_id}
```

**参数：**
- `turbine_id`: 风机编号 (F01-F20)

### 控制风机状态
```http
POST /api/turbines/{turbine_id}/control
```

**请求体：**
```json
{
  "status": "并网发电",     // 可选值：并网发电、待机状态、停机维护、故障
  "force_fault": false     // 是否强制故障
}
```

### 模拟控制
```http
POST /api/simulation/start   # 启动模拟
POST /api/simulation/stop    # 停止模拟
GET  /api/simulation/status  # 获取模拟状态
```

## WebSocket 实时数据

连接地址：`ws://localhost:5000`

### 监听实时数据更新
```javascript
import { io } from 'socket.io-client';

const socket = io('http://localhost:5000');

// 监听连接成功
socket.on('connected', (data) => {
  console.log('连接成功:', data.message);
});

// 监听风机数据更新（每2秒推送一次）
socket.on('turbine_update', (data) => {
  console.log('风机数据更新:', data.turbines);
  // data.turbines 包含所有20台风机的最新数据
});
```

## 数据字段说明

| 字段 | 类型 | 说明 | 单位 |
|------|------|------|------|
| turbine_id | string | 风机编号 | F01-F20 |
| status | string | 运行状态 | 并网发电/待机状态/停机维护/故障 |
| speed | float | 转速 | rpm |
| wind_speed | float | 风速 | m/s |
| temperature | float | 机舱温度 | °C |
| vibration | float | 振动值 | mm/s |
| power_output | float | 当前功率 | kW |
| *_system_status | string | 系统状态 | 正常/预警/故障/停机 |
| *_system_temp | float | 系统温度 | °C |
| fan*_status | string | 风叶状态 | 正常/故障 |

## 使用示例

### JavaScript/Ajax
```javascript
// 获取所有风机数据
fetch('http://localhost:5000/api/turbines')
  .then(response => response.json())
  .then(data => {
    if (data.success) {
      console.log('风机数据:', data.data);
    }
  });

// 控制风机状态
fetch('http://localhost:5000/api/turbines/F01/control', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    status: '故障'
  })
})
.then(response => response.json())
.then(data => console.log('控制结果:', data));
```

### Python
```python
import requests

# 获取数据
response = requests.get('http://localhost:5000/api/turbines')
data = response.json()

if data['success']:
    turbines = data['data']
    for turbine in turbines:
        print(f"风机 {turbine['turbine_id']}: {turbine['power_output']} kW")
```

## 特性

- ✅ 20台风机实时模拟数据
- ✅ 基于您提供的数据库结构
- ✅ 支持状态控制和故障模拟
- ✅ WebSocket 实时数据推送
- ✅ CORS 跨域支持
- ✅ 智能数据波动算法
- ✅ 温度、风速、功率关联计算

数据每2秒自动更新一次，模拟真实风力发电机的运行状态。 