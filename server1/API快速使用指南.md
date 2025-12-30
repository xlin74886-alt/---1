# 🚀 风机功率预测API快速使用指南

> 5分钟快速上手指南

## 📋 基础信息

- **服务地址**: `http://127.0.0.1:5000`
- **接口前缀**: `/api`
- **请求格式**: `application/json`

## 🎯 核心接口

### 1. 检查服务状态
```bash
GET /api/power-prediction/health
```

### 2. 获取可用模型
```bash
GET /api/power-prediction/models
```

### 3. 单点预测（主要接口）
```bash
POST /api/power-prediction/predict
```

## 💡 前端集成代码

### JavaScript 原生实现

```javascript
class PowerPredictionAPI {
  constructor(baseURL = 'http://127.0.0.1:5000/api') {
    this.baseURL = baseURL;
    this.models = [];
    this.selectedModelId = null;
  }

  // 初始化 - 获取模型列表
  async init() {
    try {
      const response = await fetch(`${this.baseURL}/power-prediction/models`);
      const data = await response.json();
      
      if (data.success) {
        this.models = data.models;
        this.selectedModelId = data.models[0]?.model_id;
        console.log('✅ API初始化成功，找到', data.models.length, '个模型');
        return true;
      }
    } catch (error) {
      console.error('❌ API初始化失败:', error);
      return false;
    }
  }

  // 单点预测
  async predict(windspeed, temperature, humidity, pressure, winddirection = 270) {
    const requestData = {
      windspeed: parseFloat(windspeed),
      temperature: parseFloat(temperature),
      humidity: parseFloat(humidity),
      pressure: parseFloat(pressure),
      winddirection: parseFloat(winddirection)
    };

    // 如果指定了模型ID
    if (this.selectedModelId) {
      requestData.model_id = this.selectedModelId;
    }

    try {
      const response = await fetch(`${this.baseURL}/power-prediction/predict`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestData)
      });

      const result = await response.json();
      
      if (result.success) {
        return {
          power: result.prediction,
          model: result.model_info,
          success: true
        };
      } else {
        return {
          error: result.error,
          success: false
        };
      }
    } catch (error) {
      return {
        error: error.message,
        success: false
      };
    }
  }

  // 批量预测
  async batchPredict(dataPoints) {
    const requestData = {
      data_points: dataPoints.map(point => ({
        windspeed: parseFloat(point.windspeed),
        temperature: parseFloat(point.temperature),
        humidity: parseFloat(point.humidity),
        pressure: parseFloat(point.pressure),
        winddirection: parseFloat(point.winddirection || 270)
      }))
    };

    if (this.selectedModelId) {
      requestData.model_id = this.selectedModelId;
    }

    try {
      const response = await fetch(`${this.baseURL}/power-prediction/batch-predict`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestData)
      });

      return await response.json();
    } catch (error) {
      return {
        error: error.message,
        success: false
      };
    }
  }

  // 切换模型
  setModel(modelId) {
    this.selectedModelId = modelId;
    console.log('🔄 切换到模型:', modelId);
  }

  // 获取模型列表
  getModels() {
    return this.models;
  }
}
```

### 使用示例

```javascript
// 1. 初始化API
const api = new PowerPredictionAPI();

// 2. 启动应用
async function startApp() {
  // 初始化API
  const success = await api.init();
  if (!success) {
    alert('API初始化失败，请检查服务是否启动');
    return;
  }

  // 创建模型选择器
  createModelSelector();
  
  // 绑定预测按钮
  document.getElementById('predictBtn').onclick = handlePredict;
}

// 3. 创建模型选择器
function createModelSelector() {
  const selector = document.getElementById('modelSelect');
  selector.innerHTML = '';
  
  api.getModels().forEach(model => {
    const option = document.createElement('option');
    option.value = model.model_id;
    option.textContent = `${model.model_type} (${(model.score * 100).toFixed(1)}%)`;
    selector.appendChild(option);
  });
  
  // 监听模型切换
  selector.onchange = (e) => {
    api.setModel(parseInt(e.target.value));
  };
}

// 4. 处理预测请求
async function handlePredict() {
  const windspeed = document.getElementById('windspeed').value;
  const temperature = document.getElementById('temperature').value;
  const humidity = document.getElementById('humidity').value;
  const pressure = document.getElementById('pressure').value;

  // 验证输入
  if (!windspeed || !temperature || !humidity || !pressure) {
    alert('请填写所有必需字段');
    return;
  }

  // 显示加载状态
  const resultDiv = document.getElementById('result');
  resultDiv.innerHTML = '⏳ 预测中...';

  try {
    const result = await api.predict(windspeed, temperature, humidity, pressure);
    
    if (result.success) {
      resultDiv.innerHTML = `
        <div style="color: green;">
          <h3>✅ 预测成功</h3>
          <p><strong>预测功率:</strong> ${result.power.toFixed(2)} kW</p>
          <p><strong>使用模型:</strong> ${result.model.model_type}</p>
          <p><strong>模型准确率:</strong> ${(result.model.score * 100).toFixed(1)}%</p>
        </div>
      `;
    } else {
      resultDiv.innerHTML = `
        <div style="color: red;">
          <h3>❌ 预测失败</h3>
          <p>${result.error}</p>
        </div>
      `;
    }
  } catch (error) {
    resultDiv.innerHTML = `
      <div style="color: red;">
        <h3>❌ 网络错误</h3>
        <p>${error.message}</p>
      </div>
    `;
  }
}

// 启动应用
document.addEventListener('DOMContentLoaded', startApp);
```

### HTML示例

```html
<!DOCTYPE html>
<html>
<head>
    <title>风机功率预测</title>
    <style>
        .container { max-width: 800px; margin: 0 auto; padding: 20px; }
        .form-group { margin: 15px 0; }
        label { display: block; margin-bottom: 5px; font-weight: bold; }
        input, select { width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px; }
        button { background: #007bff; color: white; padding: 10px 20px; border: none; border-radius: 4px; cursor: pointer; }
        button:hover { background: #0056b3; }
        .result { margin: 20px 0; padding: 15px; border-radius: 4px; background: #f8f9fa; }
    </style>
</head>
<body>
    <div class="container">
        <h1>🌪️ 风机功率预测系统</h1>
        
        <div class="form-group">
            <label>选择预测模型:</label>
            <select id="modelSelect"></select>
        </div>
        
        <div class="form-group">
            <label>风速 (m/s):</label>
            <input type="number" id="windspeed" value="8.5" step="0.1" min="0" max="50">
        </div>
        
        <div class="form-group">
            <label>温度 (°C):</label>
            <input type="number" id="temperature" value="15.0" step="0.1" min="-40" max="80">
        </div>
        
        <div class="form-group">
            <label>湿度 (%):</label>
            <input type="number" id="humidity" value="65" step="1" min="0" max="100">
        </div>
        
        <div class="form-group">
            <label>压力 (hPa):</label>
            <input type="number" id="pressure" value="1013.25" step="0.01" min="900" max="1100">
        </div>
        
        <button id="predictBtn">🚀 开始预测</button>
        
        <div id="result" class="result"></div>
    </div>

    <script src="power-prediction-api.js"></script>
</body>
</html>
```

## 🔍 常见问题排查

### 1. 连接失败
```javascript
// 检查服务状态
fetch('http://127.0.0.1:5000/api/power-prediction/health')
  .then(response => response.json())
  .then(data => {
    if (data.service_status === 'healthy') {
      console.log('✅ 服务正常');
    }
  })
  .catch(error => {
    console.error('❌ 服务连接失败:', error);
  });
```

### 2. 预测结果为直线
检查输入数据是否有变化：
```javascript
const checkDataVariation = (dataPoints) => {
  const windSpeeds = dataPoints.map(d => d.windspeed);
  const uniqueValues = [...new Set(windSpeeds)];
  
  if (uniqueValues.length === 1) {
    console.warn('⚠️ 警告: 风速值完全相同，会导致预测结果相同');
    return false;
  }
  
  console.log('✅ 数据变化正常，有', uniqueValues.length, '个不同的风速值');
  return true;
};
```

### 3. 参数验证
```javascript
const validateInput = (data) => {
  const rules = {
    windspeed: [0, 50, 'm/s'],
    temperature: [-40, 80, '°C'],
    humidity: [0, 100, '%'],
    pressure: [900, 1100, 'hPa']
  };
  
  for (const [field, [min, max, unit]] of Object.entries(rules)) {
    const value = parseFloat(data[field]);
    if (isNaN(value) || value < min || value > max) {
      throw new Error(`${field} 值 ${value} 超出有效范围 [${min}, ${max}] ${unit}`);
    }
  }
  
  return true;
};
```

## 📞 技术支持

- 确保后端服务在 `http://127.0.0.1:5000` 运行
- 检查浏览器控制台的错误信息
- 使用提供的示例数据进行测试

---

**快速测试命令**:
```bash
curl -X GET http://127.0.0.1:5000/api/power-prediction/health
```

这份指南应该足以让您的前端团队快速集成预测API！🚀 