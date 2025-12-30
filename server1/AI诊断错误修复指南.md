# 🔧 AI诊断错误修复指南

## 🚨 错误分析

您遇到的错误：
- `❌ [API] 基于实时数据的AI诊断请求失败`
- `❌ [新版AI诊断] AI诊断失败`
- `❌ 诊断错误: request is not defined`

**根本原因**: 前端代码中使用了未定义的 `request` 变量。

---

## 🎯 快速修复方案

### 方案1: 替换为 fetch API（推荐）

找到您的 `windFarm.js` 和 `fan.vue` 文件中的AI诊断相关代码，将：

```javascript
// ❌ 错误的代码（使用未定义的request）
const response = await request.post(`/api/ai-diagnosis/${turbineId}`, {
  status_data: statusData
});
```

**替换为：**

```javascript
// ✅ 正确的代码（使用fetch API）
const response = await fetch(`/api/ai-diagnosis/${turbineId}`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    status_data: statusData
  })
});

if (!response.ok) {
  throw new Error(`HTTP error! status: ${response.status}`);
}

const result = await response.json();
```

### 方案2: 使用 axios（如果已安装）

```javascript
// ✅ 使用axios
const response = await axios.post(`/api/ai-diagnosis/${turbineId}`, {
  status_data: statusData
});

const result = response.data;
```

### 方案3: 使用 Vue.js 的 $http 或 $axios

```javascript
// ✅ 使用Vue的$http
const response = await this.$http.post(`/api/ai-diagnosis/${turbineId}`, {
  status_data: statusData
});

// 或者使用$axios
const response = await this.$axios.post(`/api/ai-diagnosis/${turbineId}`, {
  status_data: statusData
});
```

---

## 🔍 具体修复步骤

### 步骤1: 找到问题代码

在您的项目中搜索以下关键词：
- `request.post`
- `基于实时数据的AI诊断`
- `ai-diagnosis`

### 步骤2: 检查数据收集

确保您的状态数据收集函数包含所有必需字段：

```javascript
// ✅ 完整的状态数据收集
function collectCurrentTurbineStatus() {
  return {
    // 必需字段
    status: this.currentStatus || '并网发电',
    power_output: this.currentPowerOutput || 0,
    wind_speed: this.currentWindSpeed || 0,
    vibration: this.currentVibration || 0,
    
    // 9个设备状态
    pitch_system_status: this.deviceStatus?.pitch_system || '正常',
    yaw_system_status: this.deviceStatus?.yaw_system || '正常',
    main_bearing_status: this.deviceStatus?.main_bearing || '正常',
    gearbox_status: this.deviceStatus?.gearbox || '正常',
    generator_status: this.deviceStatus?.generator || '正常',
    converter_status: this.deviceStatus?.converter || '正常',
    fan1_status: this.deviceStatus?.fan1 || '正常',
    fan2_status: this.deviceStatus?.fan2 || '正常',
    fan3_status: this.deviceStatus?.fan3 || '正常',
    
    // 可选字段
    temperature: this.currentTemperature,
    speed: this.currentSpeed,
    
    // 设备温度
    pitch_system_temp: this.deviceTemperature?.pitch_system,
    yaw_system_temp: this.deviceTemperature?.yaw_system,
    main_bearing_temp: this.deviceTemperature?.main_bearing,
    gearbox_temp: this.deviceTemperature?.gearbox,
    generator_temp: this.deviceTemperature?.generator,
    converter_temp: this.deviceTemperature?.converter
  };
}
```

### 步骤3: 完整的AI诊断函数

```javascript
// ✅ 完整的AI诊断函数
async performAIDiagnosis(turbineId) {
  try {
    console.log('🧠 开始AI诊断:', turbineId);
    
    // 1. 收集实时状态数据
    const statusData = this.collectCurrentTurbineStatus();
    console.log('📊 状态数据:', statusData);
    
    // 2. 验证必需字段
    const requiredFields = [
      'status', 'power_output', 'wind_speed', 'vibration',
      'pitch_system_status', 'yaw_system_status', 'main_bearing_status',
      'gearbox_status', 'generator_status', 'converter_status',
      'fan1_status', 'fan2_status', 'fan3_status'
    ];
    
    const missingFields = requiredFields.filter(field => 
      statusData[field] === undefined || statusData[field] === null
    );
    
    if (missingFields.length > 0) {
      throw new Error(`缺少必需字段: ${missingFields.join(', ')}`);
    }
    
    // 3. 发送请求
    const response = await fetch(`/api/ai-diagnosis/${turbineId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        status_data: statusData
      })
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || `HTTP ${response.status}`);
    }
    
    const result = await response.json();
    console.log('✅ AI诊断成功:', result);
    
    // 4. 处理结果
    this.aiDiagnosis = result.ai_diagnosis?.diagnosis || [];
    this.aiSuggestions = result.ai_diagnosis?.suggestions || [];
    
    if (this.$message) {
      this.$message.success('AI诊断完成！');
    }
    
    return {
      success: true,
      data: result
    };
    
  } catch (error) {
    console.error('❌ AI诊断失败:', error);
    
    let errorMessage = '诊断失败';
    if (error.message.includes('缺少必需字段')) {
      errorMessage = '数据不完整，请检查设备状态';
    } else if (error.message.includes('HTTP 400')) {
      errorMessage = '请求参数错误';
    } else if (error.message.includes('HTTP 404')) {
      errorMessage = '风机不存在';
    } else if (error.message.includes('HTTP 503')) {
      errorMessage = 'AI服务暂时不可用';
    }
    
    if (this.$message) {
      this.$message.error(errorMessage);
    }
    
    return {
      success: false,
      error: errorMessage
    };
  }
}
```

---

## 🧪 测试验证

修复后，使用以下方法测试：

### 1. 浏览器控制台测试

```javascript
// 在浏览器控制台中测试
const testData = {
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
};

fetch('/api/ai-diagnosis/F01', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ status_data: testData })
})
.then(response => response.json())
.then(data => console.log('测试结果:', data))
.catch(error => console.error('测试失败:', error));
```

### 2. 检查网络请求

在浏览器开发者工具的Network标签中：
- 确认请求方法是 `POST`
- 确认请求URL是 `/api/ai-diagnosis/F01`
- 确认请求体包含 `status_data` 对象
- 确认Content-Type是 `application/json`

---

## 🔧 常见问题解决

### Q1: 仍然提示"request is not defined"
**解决**: 确保完全删除了所有使用 `request` 的代码行

### Q2: 提示"缺少必需字段"
**解决**: 检查数据收集函数，确保返回所有13个必需字段

### Q3: 网络请求失败
**解决**: 
- 检查后端服务是否启动
- 确认API地址是否正确
- 检查CORS设置

### Q4: Vue组件中this.$http未定义
**解决**: 使用原生fetch API或安装axios

---

## 📝 修复检查清单

- [ ] 删除所有 `request.post` 调用
- [ ] 使用 `fetch` 或 `axios` 替代
- [ ] 确保数据收集函数返回所有必需字段
- [ ] 添加适当的错误处理
- [ ] 在浏览器控制台测试功能
- [ ] 检查网络请求是否正确发送

完成以上修复后，您的AI诊断功能应该能够正常工作。如果还有问题，请提供具体的错误信息和代码片段，我会进一步帮助您解决。 