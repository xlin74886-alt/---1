# 前端AI诊断接口详细应用文档

## 📋 接口基本信息

- **接口名称**: 风机AI智能诊断
- **请求方法**: POST
- **接口地址**: `/api/ai-diagnosis/{turbineId}`
- **功能说明**: 基于实时风机状态数据，使用AI大模型进行智能诊断并提供维护建议

---

## 🔗 完整请求示例

### 请求URL
```
POST /api/ai-diagnosis/F01
```

### 请求头
```
Content-Type: application/json
```

### 请求体
```json
{
  "status_data": {
    "status": "并网发电",
    "power_output": 1450.0,
    "wind_speed": 8.2,
    "vibration": 0.7,
    "temperature": 45.0,
    "speed": 20.0,
    "pitch_system_status": "正常",
    "yaw_system_status": "正常",
    "main_bearing_status": "预警",
    "gearbox_status": "正常",
    "generator_status": "故障",
    "converter_status": "正常",
    "pitch_system_temp": 42.0,
    "yaw_system_temp": 39.0,
    "main_bearing_temp": 55.0,
    "gearbox_temp": 48.0,
    "generator_temp": 47.0,
    "converter_temp": 44.0,
    "fan1_status": "正常",
    "fan2_status": "正常",
    "fan3_status": "预警"
  }
}
```

---

## 📊 完整返回结构详解

### 成功响应 (HTTP 200)
```json
{
  "turbine_id": "F01",
  "analysis_time": "2025-01-07T10:30:00.000Z",
  "data_summary": {
    "health_percentage": 66.7,
    "problem_count": 3,
    "alert_count": 1,
    "current_status": "并网发电"
  },
  "ai_diagnosis": {
    "diagnosis": [
      "设备状态诊断：主轴承和风扇3处于预警状态，发电机故障，整体健康度66.7%，需重点关注。",
      "运行性能诊断：功率输出1450kW，振动水平0.7mm/s，运行效率正常，无异常波动。",
      "温度状况诊断：主轴承温度45.5℃，发电机温度48.0℃，均偏高，需检查冷却系统。",
      "告警情况诊断：近期无告警记录，但设备存在预警和故障状态，需及时处理。"
    ],
    "suggestions": [
      "立即检查发电机故障原因，并安排维修或更换。",
      "检查主轴承和风扇3的预警原因，确保设备正常运行。",
      "检查冷却系统，确保主轴承和发电机温度恢复正常。"
    ]
  },
  "detailed_data": {
    "turbine_id": "F01",
    "basic_info": {
      "turbine_id": "F01",
      "model": "GE 2.5-120",
      "capacity": 2.5,
      "location": "风场A区",
      "manufacturer": "GE",
      "installation_date": "2020-05-15"
    },
    "current_status": {
      "status": "并网发电",
      "power_output": 1450.0,
      "wind_speed": 8.2,
      "vibration": 0.7,
      "temperature": 45.0,
      "speed": 20.0,
      "pitch_system_status": "正常",
      "yaw_system_status": "正常",
      "main_bearing_status": "预警",
      "gearbox_status": "正常",
      "generator_status": "故障",
      "converter_status": "正常",
      "pitch_system_temp": 42.0,
      "yaw_system_temp": 39.0,
      "main_bearing_temp": 55.0,
      "gearbox_temp": 48.0,
      "generator_temp": 47.0,
      "converter_temp": 44.0,
      "fan1_status": "正常",
      "fan2_status": "正常",
      "fan3_status": "预警"
    },
    "device_health": {
      "total": 9,
      "normal": 6,
      "warning": 2,
      "fault": 1,
      "health_percentage": 66.7
    },
    "problem_devices": [
      {
        "name": "主轴承",
        "status": "预警",
        "temperature": 55.0
      },
      {
        "name": "发电机",
        "status": "故障",
        "temperature": 47.0
      },
      {
        "name": "风扇3",
        "status": "预警",
        "temperature": null
      }
    ],
    "recent_alerts": [
      {
        "id": 1,
        "turbine_id": "F01",
        "alert_type": "温度异常",
        "alert_level": "warning",
        "alert_message": "主轴承温度过高",
        "alert_time": "2025-01-06T14:30:00.000Z"
      }
    ],
    "analysis_time": "2025-01-07T10:30:00.000Z"
  },
  "token_usage": {
    "prompt_tokens": 156,
    "completion_tokens": 89,
    "total_tokens": 245
  }
}
```

---

## 🔍 字段详细说明

### 1. 根级字段
| 字段名 | 类型 | 说明 |
|--------|------|------|
| `turbine_id` | string | 风机编号 |
| `analysis_time` | string | 分析时间 (ISO格式) |
| `data_summary` | object | 数据摘要 |
| `ai_diagnosis` | object | **AI诊断结果** |
| `detailed_data` | object | 详细数据 |
| `token_usage` | object | AI服务使用情况 |

### 2. data_summary 字段
| 字段名 | 类型 | 说明 |
|--------|------|------|
| `health_percentage` | number | 设备健康度百分比 |
| `problem_count` | number | 问题设备数量 |
| `alert_count` | number | 告警数量 |
| `current_status` | string | 当前状态 |

### 3. ai_diagnosis 字段 (重点)
| 字段名 | 类型 | 说明 |
|--------|------|------|
| `diagnosis` | array | **诊断结论数组** (4条) |
| `suggestions` | array | **维护建议数组** (3-4条) |

### 4. detailed_data 字段
| 字段名 | 类型 | 说明 |
|--------|------|------|
| `basic_info` | object | 风机基本信息 |
| `current_status` | object | 当前状态数据 |
| `device_health` | object | 设备健康统计 |
| `problem_devices` | array | 问题设备列表 |
| `recent_alerts` | array | 近期告警记录 |

---

## 💻 前端提取方法

### 方法1: 直接提取核心信息
```javascript
fetch('/api/ai-diagnosis/F01', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ status_data: statusData })
})
.then(response => response.json())
.then(data => {
  // 🎯 提取AI诊断结果
  const diagnosis = data.ai_diagnosis.diagnosis;        // 诊断结论数组
  const suggestions = data.ai_diagnosis.suggestions;    // 维护建议数组
  
  // 🎯 提取数据摘要
  const healthPercentage = data.data_summary.health_percentage;  // 健康度
  const problemCount = data.data_summary.problem_count;          // 问题数量
  
  // 🎯 提取问题设备
  const problemDevices = data.detailed_data.problem_devices;     // 问题设备列表
  
  console.log('诊断结论:', diagnosis);
  console.log('维护建议:', suggestions);
  console.log('健康度:', healthPercentage + '%');
  console.log('问题设备:', problemDevices);
});
```

### 方法2: 完整结构化提取
```javascript
async function performAIDiagnosis(turbineId, statusData) {
  try {
    const response = await fetch(`/api/ai-diagnosis/${turbineId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status_data: statusData })
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    
    const data = await response.json();
    
    // 🎯 结构化提取所有信息
    const result = {
      // 基本信息
      turbineId: data.turbine_id,
      analysisTime: data.analysis_time,
      
      // 核心诊断结果
      diagnosis: data.ai_diagnosis.diagnosis,           // 诊断结论数组
      suggestions: data.ai_diagnosis.suggestions,       // 维护建议数组
      
      // 数据摘要
      healthPercentage: data.data_summary.health_percentage,
      problemCount: data.data_summary.problem_count,
      alertCount: data.data_summary.alert_count,
      currentStatus: data.data_summary.current_status,
      
      // 详细信息
      basicInfo: data.detailed_data.basic_info,
      deviceHealth: data.detailed_data.device_health,
      problemDevices: data.detailed_data.problem_devices,
      recentAlerts: data.detailed_data.recent_alerts,
      
      // 原始数据
      rawData: data
    };
    
    return result;
    
  } catch (error) {
    console.error('AI诊断失败:', error);
    throw error;
  }
}
```

---

## 🎨 前端界面展示示例

### 1. 诊断结论展示
```javascript
// 展示4条诊断结论
function displayDiagnosis(diagnosis) {
  const diagnosisContainer = document.getElementById('diagnosis-list');
  diagnosisContainer.innerHTML = '';
  
  diagnosis.forEach((item, index) => {
    const diagnosisItem = document.createElement('div');
    diagnosisItem.className = 'diagnosis-item';
    diagnosisItem.innerHTML = `
      <div class="diagnosis-number">${index + 1}</div>
      <div class="diagnosis-content">${item}</div>
    `;
    diagnosisContainer.appendChild(diagnosisItem);
  });
}
```

### 2. 维护建议展示
```javascript
// 展示3-4条维护建议
function displaySuggestions(suggestions) {
  const suggestionsContainer = document.getElementById('suggestions-list');
  suggestionsContainer.innerHTML = '';
  
  suggestions.forEach((item, index) => {
    const suggestionItem = document.createElement('div');
    suggestionItem.className = 'suggestion-item';
    suggestionItem.innerHTML = `
      <div class="suggestion-icon">💡</div>
      <div class="suggestion-content">${item}</div>
    `;
    suggestionsContainer.appendChild(suggestionItem);
  });
}
```

### 3. 健康度展示
```javascript
// 展示设备健康度
function displayHealthStatus(healthPercentage, problemCount) {
  const healthBar = document.getElementById('health-bar');
  const healthText = document.getElementById('health-text');
  
  // 设置健康度进度条
  healthBar.style.width = healthPercentage + '%';
  healthText.textContent = `设备健康度: ${healthPercentage}%`;
  
  // 根据健康度设置颜色
  if (healthPercentage >= 80) {
    healthBar.className = 'health-bar good';
  } else if (healthPercentage >= 60) {
    healthBar.className = 'health-bar warning';
  } else {
    healthBar.className = 'health-bar danger';
  }
  
  // 显示问题数量
  const problemText = document.getElementById('problem-count');
  problemText.textContent = `发现 ${problemCount} 个问题设备`;
}
```

### 4. 问题设备展示
```javascript
// 展示问题设备列表
function displayProblemDevices(problemDevices) {
  const devicesContainer = document.getElementById('problem-devices');
  devicesContainer.innerHTML = '';
  
  problemDevices.forEach(device => {
    const deviceItem = document.createElement('div');
    deviceItem.className = `device-item ${device.status.toLowerCase()}`;
    
    const tempInfo = device.temperature ? `${device.temperature}°C` : '无温度数据';
    
    deviceItem.innerHTML = `
      <div class="device-name">${device.name}</div>
      <div class="device-status">${device.status}</div>
      <div class="device-temp">${tempInfo}</div>
    `;
    devicesContainer.appendChild(deviceItem);
  });
}
```

---

## 🔧 完整Vue.js组件示例

```vue
<template>
  <div class="ai-diagnosis-panel">
    <!-- 诊断按钮 -->
    <button @click="performDiagnosis" :disabled="loading" class="diagnosis-btn">
      {{ loading ? '诊断中...' : '🧠 AI智能诊断' }}
    </button>
    
    <!-- 诊断结果 -->
    <div v-if="diagnosisResult" class="diagnosis-result">
      <!-- 健康度 -->
      <div class="health-section">
        <h3>设备健康度</h3>
        <div class="health-bar-container">
          <div class="health-bar" :style="{ width: diagnosisResult.healthPercentage + '%' }"></div>
        </div>
        <p>{{ diagnosisResult.healthPercentage }}% ({{ diagnosisResult.problemCount }}个问题)</p>
      </div>
      
      <!-- 诊断结论 -->
      <div class="diagnosis-section">
        <h3>AI诊断结论</h3>
        <div class="diagnosis-list">
          <div v-for="(item, index) in diagnosisResult.diagnosis" :key="index" class="diagnosis-item">
            <span class="diagnosis-number">{{ index + 1 }}</span>
            <span class="diagnosis-content">{{ item }}</span>
          </div>
        </div>
      </div>
      
      <!-- 维护建议 -->
      <div class="suggestions-section">
        <h3>维护建议</h3>
        <div class="suggestions-list">
          <div v-for="(item, index) in diagnosisResult.suggestions" :key="index" class="suggestion-item">
            <span class="suggestion-icon">💡</span>
            <span class="suggestion-content">{{ item }}</span>
          </div>
        </div>
      </div>
      
      <!-- 问题设备 -->
      <div v-if="diagnosisResult.problemDevices.length > 0" class="problem-devices-section">
        <h3>问题设备</h3>
        <div class="problem-devices-list">
          <div v-for="device in diagnosisResult.problemDevices" :key="device.name" 
               :class="['device-item', device.status.toLowerCase()]">
            <span class="device-name">{{ device.name }}</span>
            <span class="device-status">{{ device.status }}</span>
            <span class="device-temp">{{ device.temperature ? device.temperature + '°C' : '无温度数据' }}</span>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 错误信息 -->
    <div v-if="error" class="error-message">
      {{ error }}
    </div>
  </div>
</template>

<script>
export default {
  name: 'AIDiagnosisPanel',
  data() {
    return {
      loading: false,
      diagnosisResult: null,
      error: null
    };
  },
  methods: {
    async performDiagnosis() {
      this.loading = true;
      this.error = null;
      
      try {
        // 收集状态数据
        const statusData = this.collectStatusData();
        
        // 发送诊断请求
        const response = await fetch(`/api/ai-diagnosis/${this.turbineId}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status_data: statusData })
        });
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        
        const data = await response.json();
        
        // 🎯 提取诊断结果
        this.diagnosisResult = {
          diagnosis: data.ai_diagnosis.diagnosis,
          suggestions: data.ai_diagnosis.suggestions,
          healthPercentage: data.data_summary.health_percentage,
          problemCount: data.data_summary.problem_count,
          problemDevices: data.detailed_data.problem_devices,
          analysisTime: data.analysis_time
        };
        
        this.$message.success('AI诊断完成！');
        
      } catch (error) {
        console.error('AI诊断失败:', error);
        this.error = '诊断失败，请重试';
        this.$message.error('AI诊断失败');
      } finally {
        this.loading = false;
      }
    },
    
    collectStatusData() {
      // 收集当前风机状态数据
      return {
        status: this.currentStatus,
        power_output: this.powerOutput,
        wind_speed: this.windSpeed,
        vibration: this.vibration,
        temperature: this.temperature,
        speed: this.speed,
        pitch_system_status: this.pitchSystemStatus,
        yaw_system_status: this.yawSystemStatus,
        main_bearing_status: this.mainBearingStatus,
        gearbox_status: this.gearboxStatus,
        generator_status: this.generatorStatus,
        converter_status: this.converterStatus,
        pitch_system_temp: this.pitchSystemTemp,
        yaw_system_temp: this.yawSystemTemp,
        main_bearing_temp: this.mainBearingTemp,
        gearbox_temp: this.gearboxTemp,
        generator_temp: this.generatorTemp,
        converter_temp: this.converterTemp,
        fan1_status: this.fan1Status,
        fan2_status: this.fan2Status,
        fan3_status: this.fan3Status
      };
    }
  }
};
</script>
```

---

## ⚠️ 错误处理

### 常见错误响应

#### 400 - 缺少必需字段
```json
{
  "error": "缺少必需的状态数据字段: wind_speed, vibration",
  "required_fields": ["status", "power_output", "wind_speed", "vibration", ...]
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

### 错误处理代码
```javascript
.catch(error => {
  let errorMessage = '诊断失败';
  
  if (error.response) {
    const status = error.response.status;
    const data = error.response.data;
    
    if (status === 400) {
      errorMessage = '数据不完整: ' + data.error;
    } else if (status === 404) {
      errorMessage = '风机不存在';
    } else if (status === 503) {
      errorMessage = 'AI服务暂时不可用，请稍后重试';
    }
  }
  
  console.error('AI诊断失败:', errorMessage);
  this.$message.error(errorMessage);
});
```

---

## 🎯 重点提醒

1. **诊断结论**: `data.ai_diagnosis.diagnosis` (数组，4条)
2. **维护建议**: `data.ai_diagnosis.suggestions` (数组，3-4条)
3. **健康度**: `data.data_summary.health_percentage` (数字)
4. **问题设备**: `data.detailed_data.problem_devices` (数组)
5. **不要使用**: `data.data.xxx` 或 `data.success` (不存在)

---

## 📞 联系支持

如需进一步支持或有疑问，请联系后端开发团队！ 