# 🌟 风机功率预测API接口文档

> **版本**: v2.0  
> **基础URL**: `http://127.0.0.1:5000/api`  
> **更新时间**: 2025年1月18日

## 📋 目录

- [接口概览](#接口概览)
- [认证方式](#认证方式)
- [公共参数](#公共参数)
- [错误处理](#错误处理)
- [接口详情](#接口详情)
  - [1. 健康检查](#1-健康检查)
  - [2. 获取模型列表](#2-获取模型列表)
  - [3. 单点功率预测](#3-单点功率预测)
  - [4. 批量功率预测](#4-批量功率预测)
  - [5. 模型性能评估](#5-模型性能评估)
  - [6. 模型对比分析](#6-模型对比分析)
  - [7. 离线分析上传](#7-离线分析上传)
- [前端集成示例](#前端集成示例)
- [常见问题](#常见问题)

## 🎯 接口概览

| 功能模块 | 接口路径 | 方法 | 描述 |
|---------|----------|------|------|
| 服务状态 | `/power-prediction/health` | GET | 检查服务健康状态 |
| 模型管理 | `/power-prediction/models` | GET | 获取所有可用模型 |
| 实时预测 | `/power-prediction/predict` | POST | 单点功率预测 |
| 批量预测 | `/power-prediction/batch-predict` | POST | 批量功率预测 |
| 模型评估 | `/power-prediction/evaluate` | POST | 评估模型性能 |
| 模型对比 | `/power-prediction/model-comparison` | POST | 对比多个模型 |
| 离线分析 | `/offline-analysis/upload` | POST | 上传文件分析 |

## 🔐 认证方式

当前版本无需认证，后续版本可能需要API Key。

## 📝 公共参数

### Content-Type
所有POST请求需要设置：
```
Content-Type: application/json
```

### 通用响应格式
```json
{
  "success": true,          // 请求是否成功
  "data": {},              // 响应数据
  "error": "",             // 错误信息（仅在success=false时）
  "timestamp": "2025-01-18T10:30:00Z"  // 响应时间
}
```

## ❌ 错误处理

### HTTP状态码
- `200` - 请求成功
- `400` - 请求参数错误
- `404` - 资源不存在
- `500` - 服务器内部错误
- `503` - 服务不可用

### 错误响应示例
```json
{
  "success": false,
  "error": "缺少必需字段: windspeed",
  "error_code": "MISSING_FIELD",
  "timestamp": "2025-01-18T10:30:00Z"
}
```

## 📚 接口详情

### 1. 健康检查

**接口**: `GET /api/power-prediction/health`

**功能**: 检查预测服务状态和模型加载情况

**请求参数**: 无

**响应示例**:
```json
{
  "service_status": "healthy",
  "models_loaded": 3,
  "total_models": 6,
  "available_models": [
    {
      "model_id": 6,
      "model_type": "随机森林",
      "score": 0.967,
      "is_available": true,
      "is_loaded": true
    },
    {
      "model_id": 9,
      "model_type": "随机森林", 
      "score": 0.966,
      "is_available": true,
      "is_loaded": false
    }
  ],
  "success": true
}
```

**前端使用**:
```javascript
const checkHealth = async () => {
  const response = await fetch('/api/power-prediction/health');
  const data = await response.json();
  
  if (data.success) {
    console.log('服务状态:', data.service_status);
    console.log('可用模型数:', data.models_loaded);
  }
};
```

---

### 2. 获取模型列表

**接口**: `GET /api/power-prediction/models`

**功能**: 获取所有可用预测模型的详细信息

**请求参数**: 无

**响应示例**:
```json
{
  "models": [
    {
      "model_id": 6,
      "model_type": "随机森林",
      "score": 0.967,
      "comment": "风机1的高精度模型",
      "dataset_name": "风机1",
      "table_name": "01",
      "is_loaded": true,
      "training_date": "2024-12-01",
      "features": ["windspeed", "temperature", "humidity", "pressure", "winddirection"]
    },
    {
      "model_id": 9,
      "model_type": "随机森林",
      "score": 0.966,
      "comment": "风机1的备用模型",
      "dataset_name": "风机1", 
      "table_name": "01",
      "is_loaded": false,
      "training_date": "2024-11-15",
      "features": ["windspeed", "temperature", "humidity", "pressure", "winddirection"]
    }
  ],
  "total_count": 6,
  "success": true
}
```

**前端使用**:
```javascript
const getModels = async () => {
  const response = await fetch('/api/power-prediction/models');
  const data = await response.json();
  
  // 构建模型选择器
  const modelSelect = document.getElementById('modelSelect');
  data.models.forEach(model => {
    const option = document.createElement('option');
    option.value = model.model_id;
    option.text = `${model.model_type} (准确率: ${(model.score * 100).toFixed(1)}%)`;
    modelSelect.appendChild(option);
  });
};
```

---

### 3. 单点功率预测

**接口**: `POST /api/power-prediction/predict`

**功能**: 基于输入参数预测单个时刻的风机功率

**请求参数**:
```json
{
  "windspeed": 8.5,          // 必需: 风速 (m/s), 范围: 0-50
  "temperature": 15.0,       // 必需: 温度 (°C), 范围: -40-80
  "humidity": 65.0,          // 必需: 湿度 (%), 范围: 0-100
  "pressure": 1013.25,       // 必需: 压力 (hPa), 范围: 900-1100
  "winddirection": 270,      // 可选: 风向 (度), 范围: 0-360, 默认: 270
  "model_id": 6,             // 可选: 指定模型ID, 默认: 自动选择最优
  "turbine_id": "F01"        // 可选: 风机ID, 默认: F01
}
```

**参数验证规则**:
- `windspeed`: 数值类型，0-50 m/s
- `temperature`: 数值类型，-40-80°C
- `humidity`: 数值类型，0-100%
- `pressure`: 数值类型，900-1100 hPa
- `winddirection`: 数值类型，0-360度（可选）
- `model_id`: 整数类型（可选，见模型列表）
- `turbine_id`: 字符串类型（可选）

**响应示例**:
```json
{
  "prediction": 85432.5,
  "model_info": {
    "model_id": 6,
    "model_type": "随机森林",
    "score": 0.967,
    "dataset_name": "风机1"
  },
  "input_features": {
    "windspeed": 8.5,
    "temperature": 15.0,
    "humidity": 65.0,
    "pressure": 1013.25,
    "winddirection": 270
  },
  "prediction_time": "2025-01-18T10:30:00",
  "confidence_interval": {
    "lower": 80000.0,
    "upper": 90000.0,
    "confidence": 0.95
  },
  "success": true
}
```

**前端使用**:
```javascript
const predictPower = async (inputData, modelId = null) => {
  const requestBody = {
    windspeed: parseFloat(inputData.windspeed),
    temperature: parseFloat(inputData.temperature),
    humidity: parseFloat(inputData.humidity),
    pressure: parseFloat(inputData.pressure),
    winddirection: parseFloat(inputData.winddirection || 270)
  };
  
  // 如果指定了模型ID
  if (modelId) {
    requestBody.model_id = parseInt(modelId);
  }
  
  try {
    const response = await fetch('/api/power-prediction/predict', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });
    
    const result = await response.json();
    
    if (result.success) {
      return {
        power: result.prediction,
        model: result.model_info,
        confidence: result.confidence_interval
      };
    } else {
      throw new Error(result.error);
    }
  } catch (error) {
    console.error('预测失败:', error);
    throw error;
  }
};

// 使用示例
const inputData = {
  windspeed: 8.5,
  temperature: 15.0,
  humidity: 65.0,
  pressure: 1013.25
};

predictPower(inputData, 6).then(result => {
  console.log('预测功率:', result.power, 'kW');
  console.log('使用模型:', result.model.model_type);
});
```

---

### 4. 批量功率预测

**接口**: `POST /api/power-prediction/batch-predict`

**功能**: 批量预测多个数据点的功率

**请求参数**:
```json
{
  "data_points": [
    {
      "windspeed": 6.0,
      "temperature": 10.0,
      "humidity": 70.0,
      "pressure": 1015.0,
      "winddirection": 280
    },
    {
      "windspeed": 9.5,
      "temperature": 18.0,
      "humidity": 60.0,
      "pressure": 1012.0,
      "winddirection": 290
    }
  ],
  "model_id": 6,              // 可选: 指定模型
  "turbine_id": "F01"         // 可选: 风机ID
}
```

**响应示例**:
```json
{
  "results": [
    {
      "index": 0,
      "prediction": 45230.8,
      "input_features": {
        "windspeed": 6.0,
        "temperature": 10.0,
        "humidity": 70.0,
        "pressure": 1015.0,
        "winddirection": 280
      },
      "success": true
    },
    {
      "index": 1,
      "prediction": 78642.1,
      "input_features": {
        "windspeed": 9.5,
        "temperature": 18.0,
        "humidity": 60.0,
        "pressure": 1012.0,
        "winddirection": 290
      },
      "success": true
    }
  ],
  "summary": {
    "total_points": 2,
    "successful": 2,
    "failed": 0,
    "success_rate": 100.0,
    "avg_power": 61936.45,
    "total_power": 123872.9
  },
  "model_info": {
    "model_id": 6,
    "model_type": "随机森林",
    "score": 0.967
  },
  "success": true
}
```

**前端使用**:
```javascript
const batchPredict = async (dataPoints, modelId = null) => {
  const requestBody = {
    data_points: dataPoints.map(point => ({
      windspeed: parseFloat(point.windspeed),
      temperature: parseFloat(point.temperature),
      humidity: parseFloat(point.humidity),
      pressure: parseFloat(point.pressure),
      winddirection: parseFloat(point.winddirection || 270)
    }))
  };
  
  if (modelId) {
    requestBody.model_id = parseInt(modelId);
  }
  
  const response = await fetch('/api/power-prediction/batch-predict', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(requestBody)
  });
  
  return await response.json();
};
```

---

### 5. 模型性能评估

**接口**: `POST /api/power-prediction/evaluate`

**功能**: 使用测试数据评估指定模型的性能

**请求参数**:
```json
{
  "test_data": [
    {
      "windspeed": 8.5,
      "temperature": 15.0,
      "humidity": 65.0,
      "pressure": 1013.25,
      "winddirection": 270,
      "power": 85000.0        // 实际功率值
    }
  ],
  "model_id": 6,              // 可选: 指定模型
  "turbine_id": "F01"         // 可选: 风机ID
}
```

**响应示例**:
```json
{
  "evaluation_metrics": {
    "mse": 12345678.9,          // 均方误差
    "mae": 3456.78,             // 平均绝对误差
    "rmse": 3514.21,            // 均方根误差
    "r2_score": 0.9234,         // R²分数
    "mape": 4.56                // 平均绝对百分比误差
  },
  "model_info": {
    "model_id": 6,
    "model_type": "随机森林",
    "score": 0.967
  },
  "test_size": 100,
  "detailed_results": [
    {
      "actual": 85000.0,
      "predicted": 83421.5,
      "error": 1578.5,
      "relative_error": 1.86
    }
  ],
  "success": true
}
```

---

### 6. 模型对比分析

**接口**: `POST /api/power-prediction/model-comparison`

**功能**: 在相同测试数据上对比多个模型的性能

**请求参数**:
```json
{
  "test_data": [
    {
      "windspeed": 8.5,
      "temperature": 15.0,
      "humidity": 65.0,
      "pressure": 1013.25,
      "winddirection": 270,
      "power": 85000.0
    }
  ],
  "model_ids": [6, 9],        // 要对比的模型ID列表
  "turbine_id": "F01"         // 可选: 风机ID
}
```

**响应示例**:
```json
{
  "model_comparisons": [
    {
      "model_id": 6,
      "model_info": {
        "model_id": 6,
        "model_type": "随机森林",
        "score": 0.967
      },
      "metrics": {
        "mse": 12345678.9,
        "mae": 3456.78,
        "rmse": 3514.21,
        "r2_score": 0.9234,
        "mape": 4.56
      }
    },
    {
      "model_id": 9,
      "model_info": {
        "model_id": 9,
        "model_type": "随机森林",
        "score": 0.966
      },
      "metrics": {
        "mse": 13456789.0,
        "mae": 3678.90,
        "rmse": 3668.42,
        "r2_score": 0.9156,
        "mape": 4.89
      }
    }
  ],
  "best_model": {
    "model_id": 6,
    "reason": "最低RMSE和最高R²分数"
  },
  "test_size": 100,
  "success": true
}
```

---

### 7. 离线分析上传

**接口**: `POST /api/offline-analysis/upload`

**功能**: 上传CSV文件进行离线分析和预测

**请求参数**: `multipart/form-data`
- `file`: CSV文件
- `analysis_type`: 分析类型 ("prediction", "evaluation", "comparison")
- `model_id`: 可选，指定模型ID
- `time_period`: 可选，时间段 ("24h", "8h", "custom")

**响应示例**:
```json
{
  "success": true,
  "analysis_type": "prediction",
  "file_info": {
    "filename": "wind_data.csv",
    "rows": 97,
    "columns": ["WINDSPEED", "TEMPERATURE", "HUMIDITY", "PRESSURE", "DATATIME"],
    "has_time_data": true,
    "time_range": {
      "start": "2022-06-29T23:45:00",
      "end": "2022-06-30T23:45:00"
    }
  },
  "prediction_result": {
    "time_series": {
      "data": [
        {
          "time_point": "2022-06-29T23:45:00",
          "predicted_power": 18110.10,
          "input_features": {
            "windspeed": 8.5,
            "temperature": 15.0,
            "humidity": 65.0,
            "pressure": 1013.25
          }
        }
      ],
      "summary": {
        "total_points": 97,
        "success_rate": 100.0,
        "avg_power": 15735.50,
        "peak_power": 19259.10,
        "time_span": "24小时"
      }
    }
  }
}
```

**前端使用**:
```javascript
const uploadFile = async (file, analysisType = 'prediction', modelId = null) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('analysis_type', analysisType);
  
  if (modelId) {
    formData.append('model_id', modelId);
  }
  
  const response = await fetch('/api/offline-analysis/upload', {
    method: 'POST',
    body: formData
  });
  
  return await response.json();
};
```

## 🌐 前端集成示例

### React Hook 示例

```javascript
import { useState, useEffect } from 'react';

const usePowerPrediction = () => {
  const [models, setModels] = useState([]);
  const [selectedModel, setSelectedModel] = useState(null);
  const [loading, setLoading] = useState(false);
  
  // 获取模型列表
  useEffect(() => {
    const fetchModels = async () => {
      try {
        const response = await fetch('/api/power-prediction/models');
        const data = await response.json();
        if (data.success) {
          setModels(data.models);
          setSelectedModel(data.models[0]?.model_id);
        }
      } catch (error) {
        console.error('获取模型列表失败:', error);
      }
    };
    
    fetchModels();
  }, []);
  
  // 预测功率
  const predictPower = async (inputData) => {
    setLoading(true);
    try {
      const response = await fetch('/api/power-prediction/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...inputData,
          model_id: selectedModel
        })
      });
      
      const result = await response.json();
      return result;
    } catch (error) {
      console.error('预测失败:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };
  
  return {
    models,
    selectedModel,
    setSelectedModel,
    predictPower,
    loading
  };
};

// 使用组件
const PowerPredictionComponent = () => {
  const { models, selectedModel, setSelectedModel, predictPower, loading } = usePowerPrediction();
  const [prediction, setPrediction] = useState(null);
  
  const handlePredict = async () => {
    const inputData = {
      windspeed: 8.5,
      temperature: 15.0,
      humidity: 65.0,
      pressure: 1013.25
    };
    
    try {
      const result = await predictPower(inputData);
      if (result.success) {
        setPrediction(result.prediction);
      }
    } catch (error) {
      alert('预测失败: ' + error.message);
    }
  };
  
  return (
    <div>
      <select 
        value={selectedModel} 
        onChange={(e) => setSelectedModel(parseInt(e.target.value))}
      >
        {models.map(model => (
          <option key={model.model_id} value={model.model_id}>
            {model.model_type} (准确率: {(model.score * 100).toFixed(1)}%)
          </option>
        ))}
      </select>
      
      <button onClick={handlePredict} disabled={loading}>
        {loading ? '预测中...' : '开始预测'}
      </button>
      
      {prediction && (
        <div>
          预测功率: {prediction.toFixed(2)} kW
        </div>
      )}
    </div>
  );
};
```

### Vue.js 示例

```javascript
<template>
  <div class="power-prediction">
    <div class="model-selector">
      <label>选择预测模型:</label>
      <select v-model="selectedModel">
        <option v-for="model in models" :key="model.model_id" :value="model.model_id">
          {{ model.model_type }} ({{ (model.score * 100).toFixed(1) }}%)
        </option>
      </select>
    </div>
    
    <div class="input-form">
      <input v-model.number="inputData.windspeed" placeholder="风速 (m/s)" />
      <input v-model.number="inputData.temperature" placeholder="温度 (°C)" />
      <input v-model.number="inputData.humidity" placeholder="湿度 (%)" />
      <input v-model.number="inputData.pressure" placeholder="压力 (hPa)" />
    </div>
    
    <button @click="predictPower" :disabled="loading">
      {{ loading ? '预测中...' : '开始预测' }}
    </button>
    
    <div v-if="prediction" class="result">
      <h3>预测结果</h3>
      <p>功率: {{ prediction.power }} kW</p>
      <p>模型: {{ prediction.model.model_type }}</p>
      <p>准确率: {{ (prediction.model.score * 100).toFixed(1) }}%</p>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      models: [],
      selectedModel: null,
      inputData: {
        windspeed: 8.5,
        temperature: 15.0,
        humidity: 65.0,
        pressure: 1013.25
      },
      prediction: null,
      loading: false
    };
  },
  
  async mounted() {
    await this.fetchModels();
  },
  
  methods: {
    async fetchModels() {
      try {
        const response = await fetch('/api/power-prediction/models');
        const data = await response.json();
        if (data.success) {
          this.models = data.models;
          this.selectedModel = data.models[0]?.model_id;
        }
      } catch (error) {
        console.error('获取模型失败:', error);
      }
    },
    
    async predictPower() {
      this.loading = true;
      try {
        const response = await fetch('/api/power-prediction/predict', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            ...this.inputData,
            model_id: this.selectedModel
          })
        });
        
        const result = await response.json();
        if (result.success) {
          this.prediction = {
            power: result.prediction,
            model: result.model_info
          };
        } else {
          alert('预测失败: ' + result.error);
        }
      } catch (error) {
        console.error('预测失败:', error);
        alert('预测失败: ' + error.message);
      } finally {
        this.loading = false;
      }
    }
  }
};
</script>
```

## ❓ 常见问题

### Q1: 为什么预测结果都是一条直线？

**A**: 这通常是因为输入数据变化不足导致的。请检查：
- 风速是否有明显变化（建议范围：3-15 m/s）
- 其他特征（温度、湿度、压力）是否有变化
- 数据格式是否正确（列名匹配）

**解决方案**:
```javascript
// 检查数据变化
const checkDataVariation = (dataPoints) => {
  const windSpeeds = dataPoints.map(d => d.windspeed);
  const uniqueWindSpeeds = [...new Set(windSpeeds)];
  
  if (uniqueWindSpeeds.length === 1) {
    console.warn('警告: 所有风速值相同，这会导致预测结果相同');
    return false;
  }
  
  return true;
};
```

### Q2: 如何选择最合适的模型？

**A**: 可以通过以下方式选择：
1. 查看模型的准确率分数（score字段）
2. 使用模型对比接口比较性能
3. 根据具体风机类型选择对应的模型

### Q3: 批量预测有数量限制吗？

**A**: 建议单次批量预测不超过1000个数据点，以确保响应速度。如需处理更大数据量，请使用离线分析接口。

### Q4: 如何处理异常风速值？

**A**: API会自动验证输入范围，超出范围的值会被拒绝。建议预处理数据：
```javascript
const validateInput = (data) => {
  const rules = {
    windspeed: [0, 50],
    temperature: [-40, 80],
    humidity: [0, 100],
    pressure: [900, 1100]
  };
  
  for (const [field, [min, max]] of Object.entries(rules)) {
    if (data[field] < min || data[field] > max) {
      throw new Error(`${field} 值 ${data[field]} 超出有效范围 [${min}, ${max}]`);
    }
  }
  
  return true;
};
```

### Q5: 如何监控API调用性能？

**A**: 可以在前端添加性能监控：
```javascript
const monitorAPICall = async (apiCall) => {
  const startTime = performance.now();
  
  try {
    const result = await apiCall();
    const endTime = performance.now();
    console.log(`API调用耗时: ${endTime - startTime}ms`);
    return result;
  } catch (error) {
    const endTime = performance.now();
    console.error(`API调用失败，耗时: ${endTime - startTime}ms`, error);
    throw error;
  }
};
```

---

## 📞 技术支持

如有问题请检查：
1. 服务是否启动 (`/api/power-prediction/health`)
2. 输入数据格式和范围是否正确
3. 模型是否正常加载

**联系方式**: 项目维护团队  
**更新日志**: 查看项目仓库的CHANGELOG.md

---

*本文档会随着API更新而更新，请关注版本变更。* 