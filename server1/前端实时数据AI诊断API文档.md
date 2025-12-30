# 🧠 前端实时数据AI诊断API文档

> **版本**: v2.0  
> **更新时间**: 2025年1月7日  
> **重要变更**: 接口改为接收前端实时数据，不再依赖数据库WindTurbineStatus表

## 📋 接口变更概述

### 🔄 主要变更

| 项目 | 旧版本 (v1.0) | 新版本 (v2.0) |
|------|---------------|---------------|
| **HTTP方法** | GET | POST |
| **数据源** | 数据库WindTurbineStatus表 | 前端传递的实时数据 |
| **请求参数** | 无需参数 | 需要status_data对象 |
| **数据实时性** | 依赖数据库更新 | 真正的实时数据 |
| **灵活性** | 固定数据结构 | 可传递任意实时状态 |

### 🎯 变更原因

1. **实时性要求**: 界面显示的是实时数据，AI诊断应基于相同的实时状态
2. **数据一致性**: 避免界面与诊断数据的时间差异
3. **灵活性提升**: 前端可以传递任意时刻的状态数据进行诊断
4. **减少数据库依赖**: 降低对数据库的查询压力

---

## 🔗 API接口详解

### 基础信息

- **接口地址**: `POST /api/ai-diagnosis/{turbine_id}`
- **内容类型**: `application/json`
- **超时时间**: 30秒
- **返回格式**: JSON

### 请求参数

#### 路径参数
- `turbine_id` (string, 必需): 风机编号，如 "F01", "F02" 等

#### 请求体参数
```json
{
  "status_data": {
    // 必需字段
    "status": "并网发电",                    // 风机状态
    "power_output": 1450.0,                 // 功率输出(kW)
    "wind_speed": 8.2,                      // 风速(m/s)
    "vibration": 0.7,                       // 振动值(mm/s)
    
    // 设备状态（必需）
    "pitch_system_status": "正常",          // 变桨系统状态
    "yaw_system_status": "正常",            // 偏航系统状态
    "main_bearing_status": "预警",          // 主轴承状态
    "gearbox_status": "正常",               // 齿轮箱状态
    "generator_status": "故障",             // 发电机状态
    "converter_status": "正常",             // 变流器状态
    "fan1_status": "正常",                  // 风扇1状态
    "fan2_status": "正常",                  // 风扇2状态
    "fan3_status": "预警",                  // 风扇3状态
    
    // 可选字段
    "temperature": 42.0,                    // 整体温度(°C)
    "speed": 18.5,                          // 转速(rpm)
    
    // 设备温度（可选）
    "pitch_system_temp": 42.5,             // 变桨系统温度(°C)
    "yaw_system_temp": 38.0,               // 偏航系统温度(°C)
    "main_bearing_temp": 45.5,             // 主轴承温度(°C)
    "gearbox_temp": 57.0,                  // 齿轮箱温度(°C)
    "generator_temp": 48.0,                // 发电机温度(°C)
    "converter_temp": 44.0                 // 变流器温度(°C)
  }
}
```

### 字段说明

#### 🔴 必需字段 (13个)
| 字段名 | 类型 | 说明 | 示例值 |
|--------|------|------|--------|
| `status` | string | 风机整体状态 | "并网发电" |
| `power_output` | number | 当前功率输出(kW) | 1450.0 |
| `wind_speed` | number | 风速(m/s) | 8.2 |
| `vibration` | number | 振动值(mm/s) | 0.7 |
| `pitch_system_status` | string | 变桨系统状态 | "正常" |
| `yaw_system_status` | string | 偏航系统状态 | "正常" |
| `main_bearing_status` | string | 主轴承状态 | "预警" |
| `gearbox_status` | string | 齿轮箱状态 | "正常" |
| `generator_status` | string | 发电机状态 | "故障" |
| `converter_status` | string | 变流器状态 | "正常" |
| `fan1_status` | string | 风扇1状态 | "正常" |
| `fan2_status` | string | 风扇2状态 | "正常" |
| `fan3_status` | string | 风扇3状态 | "预警" |

#### 🟡 可选字段 (8个)
| 字段名 | 类型 | 说明 | 示例值 |
|--------|------|------|--------|
| `temperature` | number | 整体温度(°C) | 42.0 |
| `speed` | number | 转速(rpm) | 18.5 |
| `pitch_system_temp` | number | 变桨系统温度(°C) | 42.5 |
| `yaw_system_temp` | number | 偏航系统温度(°C) | 38.0 |
| `main_bearing_temp` | number | 主轴承温度(°C) | 45.5 |
| `gearbox_temp` | number | 齿轮箱温度(°C) | 57.0 |
| `generator_temp` | number | 发电机温度(°C) | 48.0 |
| `converter_temp` | number | 变流器温度(°C) | 44.0 |

#### 设备状态枚举值
- `"正常"`: 设备运行正常
- `"预警"`: 设备有预警信号
- `"故障"`: 设备出现故障
- `"停机"`: 设备已停机

---

## 📊 响应数据格式

### 成功响应 (200)
```json
{
  "turbine_id": "F01",
  "analysis_time": "2025-01-07T10:30:00.000Z",
  "data_summary": {
    "health_percentage": 77.8,
    "problem_count": 2,
    "alert_count": 1,
    "current_status": "并网发电"
  },
  "ai_diagnosis": {
    "diagnosis": [
      "设备整体运行良好，9个设备中7个正常，2个预警",
      "功率输出1450kW正常，振动0.7mm/s在安全范围内",
      "主轴承温度45.5°C略高，发电机处于故障状态",
      "近期有1次告警记录，需要关注设备预警状态"
    ],
    "suggestions": [
      "立即检查发电机故障原因，安排维修",
      "监控主轴承温度，检查润滑系统",
      "加强预警设备的日常巡检频率"
    ]
  },
  "detailed_data": {
    "turbine_id": "F01",
    "basic_info": {
      "turbine_id": "F01",
      "model": "GE 2.5-120",
      "capacity": 2.5,
      "location": "风场A区"
    },
    "current_status": {
      // 传入的实时状态数据
    },
    "device_health": {
      "total": 9,
      "normal": 7,
      "warning": 1,
      "fault": 1,
      "health_percentage": 77.8
    },
    "problem_devices": [
      {
        "name": "主轴承",
        "status": "预警",
        "temperature": 45.5
      },
      {
        "name": "发电机",
        "status": "故障",
        "temperature": 48.0
      }
    ],
    "recent_alerts": [
      // 最近7天的告警记录
    ]
  },
  "token_usage": {
    "prompt_tokens": 156,
    "completion_tokens": 89,
    "total_tokens": 245
  }
}
```

### 错误响应

#### 400 - 参数错误
```json
{
  "error": "缺少必需的状态数据字段: power_output, wind_speed",
  "required_fields": [
    "status", "power_output", "wind_speed", "vibration",
    "pitch_system_status", "yaw_system_status", "main_bearing_status",
    "gearbox_status", "generator_status", "converter_status",
    "fan1_status", "fan2_status", "fan3_status"
  ]
}
```

#### 404 - 风机不存在
```json
{
  "error": "未找到风机 F99 的基础信息"
}
```

#### 503 - AI服务不可用
```json
{
  "error": "AI诊断服务暂时不可用"
}
```

---

## 🚀 使用示例

### cURL示例
```bash
curl -X POST "http://127.0.0.1:5000/api/ai-diagnosis/F01" \
  -H "Content-Type: application/json" \
  -d '{
    "status_data": {
      "status": "并网发电",
      "power_output": 1450.0,
      "wind_speed": 8.2,
      "vibration": 0.7,
      "pitch_system_status": "正常",
      "yaw_system_status": "正常",
      "main_bearing_status": "预警",
      "gearbox_status": "正常",
      "generator_status": "故障",
      "converter_status": "正常",
      "fan1_status": "正常",
      "fan2_status": "正常",
      "fan3_status": "预警"
    }
  }'
```

### JavaScript示例
```javascript
// 使用fetch API
const response = await fetch('/api/ai-diagnosis/F01', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    status_data: {
      status: '并网发电',
      power_output: 1450.0,
      wind_speed: 8.2,
      vibration: 0.7,
      pitch_system_status: '正常',
      yaw_system_status: '正常',
      main_bearing_status: '预警',
      gearbox_status: '正常',
      generator_status: '故障',
      converter_status: '正常',
      fan1_status: '正常',
      fan2_status: '正常',
      fan3_status: '预警'
    }
  })
})

const result = await response.json()
console.log('AI诊断结果:', result.ai_diagnosis)
```

### Vue.js示例
```javascript
// 在Vue组件中使用
async performAIDiagnosis() {
  try {
    const response = await this.$http.post('/api/ai-diagnosis/F01', {
      status_data: this.collectRealTimeStatus()
    })
    
    this.aiDiagnosis = response.data.ai_diagnosis.diagnosis
    this.aiSuggestions = response.data.ai_diagnosis.suggestions
    
    this.$message.success('AI诊断完成!')
  } catch (error) {
    this.$message.error('AI诊断失败')
  }
}
```

---

## 🔧 前端集成指南

### 1. 数据收集策略

#### 方案A: 实时收集
```javascript
// 从界面各个组件实时收集数据
collectRealTimeStatus() {
  return {
    status: this.getStatusFromStatusPanel(),
    power_output: this.getPowerFromPowerPanel(),
    wind_speed: this.getWindSpeedFromWeatherPanel(),
    vibration: this.getVibrationFromVibrationPanel(),
    
    // 从设备状态面板收集
    pitch_system_status: this.getDeviceStatus('pitch_system'),
    yaw_system_status: this.getDeviceStatus('yaw_system'),
    // ... 其他设备状态
  }
}
```

#### 方案B: 缓存策略
```javascript
// 定期更新状态缓存
updateStatusCache() {
  this.statusCache = {
    timestamp: Date.now(),
    data: this.collectRealTimeStatus()
  }
}

// 使用缓存数据（如果较新）
getStatusForDiagnosis() {
  const now = Date.now()
  const cacheAge = now - this.statusCache.timestamp
  
  if (cacheAge < 30000) { // 30秒内的缓存有效
    return this.statusCache.data
  } else {
    return this.collectRealTimeStatus()
  }
}
```

### 2. 错误处理

```javascript
async performAIDiagnosis(turbineId) {
  try {
    // 收集状态数据
    const statusData = this.collectRealTimeStatus()
    
    // 验证必需字段
    this.validateRequiredFields(statusData)
    
    // 发送诊断请求
    const response = await this.$http.post(`/api/ai-diagnosis/${turbineId}`, {
      status_data: statusData
    })
    
    return response.data
    
  } catch (error) {
    if (error.response?.status === 400) {
      this.$message.error('数据不完整，请检查设备状态')
    } else if (error.response?.status === 503) {
      this.$message.error('AI服务暂时不可用，请稍后重试')
    } else {
      this.$message.error('诊断失败，请检查网络连接')
    }
    throw error
  }
}
```

### 3. 性能优化

#### 防抖处理
```javascript
// 防止频繁调用
const debouncedDiagnosis = debounce(this.performAIDiagnosis, 2000)

// 用户触发诊断
handleDiagnosisClick() {
  debouncedDiagnosis(this.currentTurbineId)
}
```

#### 加载状态管理
```javascript
data() {
  return {
    diagnosisLoading: false,
    diagnosisProgress: 0
  }
},

async performAIDiagnosis() {
  this.diagnosisLoading = true
  this.diagnosisProgress = 0
  
  try {
    // 模拟进度更新
    this.diagnosisProgress = 30
    
    const response = await this.$http.post(...)
    
    this.diagnosisProgress = 100
    return response.data
    
  } finally {
    this.diagnosisLoading = false
  }
}
```

---

## 📈 数据流程图

```
界面实时数据
     ↓
收集状态数据
     ↓
验证必需字段
     ↓
POST请求发送
     ↓
后端处理流程:
├── 获取基础信息 (数据库)
├── 使用前端数据 (实时)
├── 获取告警历史 (数据库)
├── 计算设备健康度
├── 调用DeepSeek AI
└── 返回诊断结果
     ↓
前端展示结果
```

---

## ⚠️ 注意事项

### 1. 数据质量
- 确保传递的状态数据准确可靠
- 设备状态值必须使用标准枚举值
- 温度等数值应在合理范围内

### 2. 性能考虑
- AI诊断可能需要5-10秒时间
- 建议添加加载状态和超时处理
- 避免频繁调用，建议添加防抖

### 3. 错误处理
- 必需字段缺失会返回400错误
- 网络超时应有重试机制
- AI服务不可用时应有降级方案

### 4. 安全性
- 验证输入数据的合法性
- 防止恶意数据注入
- 记录诊断请求日志

---

## 🔄 迁移指南

### 从v1.0迁移到v2.0

#### 1. 修改请求方法
```javascript
// v1.0 (旧版本)
const response = await this.$http.get(`/api/ai-diagnosis/${turbineId}`)

// v2.0 (新版本)
const response = await this.$http.post(`/api/ai-diagnosis/${turbineId}`, {
  status_data: realTimeStatusData
})
```

#### 2. 添加数据收集逻辑
```javascript
// 新增：收集实时状态数据
collectRealTimeStatus() {
  return {
    status: this.currentStatus,
    power_output: this.currentPowerOutput,
    // ... 其他必需字段
  }
}
```

#### 3. 更新错误处理
```javascript
// 新增：处理400错误（缺少字段）
if (error.response?.status === 400) {
  const requiredFields = error.response.data.required_fields
  console.log('缺少必需字段:', requiredFields)
}
```

---

## 🎯 最佳实践

1. **数据收集**: 建立统一的状态数据收集机制
2. **缓存策略**: 合理使用缓存减少重复收集
3. **错误处理**: 完善的错误处理和用户提示
4. **性能优化**: 防抖、加载状态、超时处理
5. **用户体验**: 清晰的进度指示和结果展示

通过这些改进，AI诊断系统将能够基于真正的实时数据进行分析，提供更准确、更及时的诊断结果。 