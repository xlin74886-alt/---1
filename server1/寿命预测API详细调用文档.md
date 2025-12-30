# 📊 轴承寿命预测API详细调用文档

> **版本**: v1.0  
> **基础URL**: `http://127.0.0.1:5000/api/lifespan-prediction`  
> **更新时间**: 2025年1月18日  
> **技术架构**: BiLSTM-KAN深度学习网络

## 📋 目录

- [API概述](#api概述)
- [快速开始](#快速开始)
- [接口详情](#接口详情)
- [数据格式](#数据格式)
- [前端集成](#前端集成)
- [错误处理](#错误处理)
- [最佳实践](#最佳实践)
- [示例代码](#示例代码)

## 🎯 API概述

### 功能特点

- ✅ **深度学习预测**: 基于BiLSTM-KAN网络的先进寿命预测算法
- ✅ **FFT信号处理**: 自动进行快速傅里叶变换和数据归一化
- ✅ **实时预测**: 单次预测响应时间 < 100ms
- ✅ **批量处理**: 支持最多20个样本的批量预测
- ✅ **健康评估**: 5级健康状态分级系统
- ✅ **趋势分析**: 时序数据的健康趋势分析
- ✅ **高准确性**: 基于IEEE PHM 2012数据集训练

### 技术规格

| 项目 | 规格 |
|------|------|
| 输入数据长度 | 2560个浮点数 |
| 数据类型 | 振动信号时序数据 |
| 采样频率 | 25.6kHz（推荐） |
| 预测范围 | 0-100%剩余寿命 |
| 响应时间 | <100ms（单次），<1s（批量） |
| 并发支持 | 多线程安全 |

## 🚀 快速开始

### 1. 健康检查

首先验证服务是否正常运行：

```bash
curl -X GET http://127.0.0.1:5000/api/lifespan-prediction/health
```

**期望响应**:
```json
{
    "success": true,
    "status": "healthy",
    "model_loaded": true,
    "device": "cpu"
}
```

### 2. 简单预测示例

```bash
curl -X POST http://127.0.0.1:5000/api/lifespan-prediction/predict \
  -H "Content-Type: application/json" \
  -d '{
    "data": [0.1, -0.2, 0.15, ..., 0.08],
    "bearing_id": "B001"
  }'
```

## 📚 接口详情

### 接口一览

| 接口路径 | 方法 | 功能 | 说明 |
|----------|------|------|------|
| `/health` | GET | 健康检查 | 检查服务状态和模型加载情况 |
| `/model-info` | GET | 模型信息 | 获取模型详细参数和要求 |
| `/predict` | POST | 单个预测 | 单个轴承寿命预测 |
| `/predict-batch` | POST | 批量预测 | 批量轴承寿命预测 |
| `/analyze-health-trend` | POST | 趋势分析 | 时序健康趋势分析 |
| `/test` | GET | 接口测试 | 快速测试接口可用性 |

---

## 🔍 详细接口说明

### 1. 健康检查接口

**接口**: `GET /api/lifespan-prediction/health`

**功能**: 检查寿命预测服务状态和模型加载情况

**请求参数**: 无

**响应格式**:
```json
{
    "success": true,
    "timestamp": "2025-01-18T10:30:00.000000",
    "service_name": "轴承寿命预测服务",
    "status": "healthy",
    "model_loaded": true,
    "device": "cpu",
    "version": "1.0.0",
    "kan_available": true,
    "endpoints": {
        "health": "/api/lifespan-prediction/health",
        "model_info": "/api/lifespan-prediction/model-info",
        "predict": "/api/lifespan-prediction/predict",
        "predict_batch": "/api/lifespan-prediction/predict-batch",
        "test": "/api/lifespan-prediction/test"
    }
}
```

**JavaScript调用**:
```javascript
const response = await fetch('/api/lifespan-prediction/health');
const data = await response.json();

if (data.success && data.model_loaded) {
    console.log('寿命预测服务正常运行');
}
```

---

### 2. 模型信息接口

**接口**: `GET /api/lifespan-prediction/model-info`

**功能**: 获取寿命预测模型的详细信息和参数

**请求参数**: 无

**响应格式**:
```json
{
    "success": true,
    "timestamp": "2025-01-18T10:30:00.000000",
    "model_info": {
        "model_loaded": true,
        "device": "cpu",
        "model_path": "模型预测\\Save_models\\BiLSTM_KAN_model.joblib",
        "model_type": "BiLSTM-KAN",
        "input_requirements": {
            "sequence_length": 2560,
            "data_type": "float32",
            "format": "JSON array",
            "description": "2560长度的振动信号时序数据"
        },
        "output_format": {
            "predicted_life": "预测剩余寿命 (0-1)",
            "life_percentage": "寿命百分比 (0-100%)",
            "health_status": "健康状态评估",
            "recommendation": "维护建议"
        },
        "model_parameters": {
            "input_dim": 2560,
            "hidden_dim": 128,
            "num_layers": 2,
            "output_dim": 1
        }
    }
}
```

---

### 3. 单个轴承寿命预测接口 ⭐

**接口**: `POST /api/lifespan-prediction/predict`

**功能**: 预测单个轴承的剩余寿命

#### 请求参数

**Content-Type**: `application/json`

| 参数 | 类型 | 必需 | 说明 |
|------|------|------|------|
| `data` | array | ✅ | 2560长度的振动信号数组 |
| `bearing_id` | string | ❌ | 轴承ID标识符 |
| `timestamp` | string | ❌ | 数据采集时间戳(ISO格式) |

#### 请求示例

```json
{
    "data": [0.123, -0.456, 0.789, ..., 0.321],
    "bearing_id": "B001",
    "timestamp": "2025-01-18T10:30:00"
}
```

#### 响应格式

```json
{
    "success": true,
    "timestamp": "2025-01-18T10:30:00.000000",
    "processing_time": 0.0234,
    "prediction": {
        "predicted_life": 0.8576,
        "life_percentage": 85.76,
        "health_status": "健康",
        "health_level": "excellent",
        "recommendation": "设备状态良好，继续正常运行",
        "urgency": "low"
    },
    "data_analysis": {
        "original_length": 2560,
        "processed_length": 2560,
        "data_stats": {
            "min": -2.345,
            "max": 1.876,
            "mean": 0.123,
            "std": 0.456,
            "rms": 0.567
        },
        "fft_applied": true
    },
    "model_info": {
        "model_type": "BiLSTM-KAN",
        "device": "cpu",
        "sequence_length": 2560,
        "feature_dim": 2560
    },
    "request_info": {
        "bearing_id": "B001",
        "input_timestamp": "2025-01-18T10:30:00",
        "data_length": 2560,
        "endpoint": "/api/lifespan-prediction/predict"
    }
}
```

#### 健康状态等级

| 寿命% | 状态 | 等级 | 紧急程度 | 颜色 | 建议 |
|-------|------|------|----------|------|------|
| ≥80% | 健康 | excellent | low | 🟢 | 继续正常运行 |
| ≥60% | 良好 | good | low | 🟢 | 建议定期监测 |
| ≥40% | 注意 | attention | medium | 🟡 | 增加监测频率 |
| ≥20% | 警告 | warning | high | 🟠 | 安排维护检修 |
| <20% | 危险 | critical | critical | 🔴 | 立即停机检修 |

#### JavaScript调用示例

```javascript
async function predictBearingLifespan(vibrationData, bearingId) {
    try {
        const response = await fetch('/api/lifespan-prediction/predict', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                data: vibrationData,
                bearing_id: bearingId,
                timestamp: new Date().toISOString()
            })
        });

        const result = await response.json();
        
        if (result.success) {
            const prediction = result.prediction;
            console.log(`轴承${bearingId}预测结果:`);
            console.log(`剩余寿命: ${prediction.life_percentage.toFixed(1)}%`);
            console.log(`健康状态: ${prediction.health_status}`);
            console.log(`建议: ${prediction.recommendation}`);
            
            return {
                lifePercentage: prediction.life_percentage,
                healthStatus: prediction.health_status,
                urgency: prediction.urgency,
                recommendation: prediction.recommendation
            };
        } else {
            throw new Error(result.error);
        }
    } catch (error) {
        console.error('寿命预测失败:', error);
        throw error;
    }
}
```

---

### 4. 批量寿命预测接口

**接口**: `POST /api/lifespan-prediction/predict-batch`

**功能**: 批量预测多个轴承的剩余寿命

#### 请求参数

| 参数 | 类型 | 必需 | 说明 |
|------|------|------|------|
| `data_list` | array[] | ✅ | 多个2560长度序列的数组 |
| `bearing_ids` | string[] | ❌ | 对应的轴承ID列表 |
| `batch_name` | string | ❌ | 批次名称 |

**限制**: 最多20个序列

#### 请求示例

```json
{
    "data_list": [
        [2560个数值的序列1],
        [2560个数值的序列2],
        [2560个数值的序列3]
    ],
    "bearing_ids": ["B001", "B002", "B003"],
    "batch_name": "morning_inspection_2025_01_18"
}
```

#### 响应格式

```json
{
    "success": true,
    "timestamp": "2025-01-18T10:30:00.000000",
    "batch_info": {
        "batch_name": "morning_inspection_2025_01_18",
        "total_sequences": 3,
        "processing_time": 0.0672
    },
    "results": [
        {
            "index": 0,
            "success": true,
            "bearing_id": "B001",
            "predicted_life": 0.8765,
            "life_percentage": 87.65,
            "health_status": "健康",
            "health_level": "excellent"
        },
        {
            "index": 1,
            "success": true,
            "bearing_id": "B002",
            "predicted_life": 0.6543,
            "life_percentage": 65.43,
            "health_status": "良好",
            "health_level": "good"
        }
    ],
    "summary": {
        "total_processed": 3,
        "successful": 3,
        "failed": 0,
        "success_rate": 100.0
    },
    "batch_statistics": {
        "mean_life": 0.7654,
        "min_life": 0.6543,
        "max_life": 0.8765,
        "std_life": 0.1111
    }
}
```

#### JavaScript调用示例

```javascript
async function batchPredictLifespan(dataList, bearingIds, batchName) {
    try {
        const response = await fetch('/api/lifespan-prediction/predict-batch', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                data_list: dataList,
                bearing_ids: bearingIds,
                batch_name: batchName || `batch_${Date.now()}`
            })
        });

        const result = await response.json();
        
        if (result.success) {
            console.log(`批量预测完成: ${result.summary.successful}/${result.summary.total_processed} 成功`);
            
            // 处理每个预测结果
            result.results.forEach((item, index) => {
                if (item.success) {
                    console.log(`${item.bearing_id}: ${item.life_percentage.toFixed(1)}% - ${item.health_status}`);
                }
            });
            
            return result;
        } else {
            throw new Error(result.error);
        }
    } catch (error) {
        console.error('批量预测失败:', error);
        throw error;
    }
}
```

---

### 5. 健康趋势分析接口

**接口**: `POST /api/lifespan-prediction/analyze-health-trend`

**功能**: 分析轴承健康状态的时序变化趋势

#### 请求参数

| 参数 | 类型 | 必需 | 说明 |
|------|------|------|------|
| `data_list` | array[] | ✅ | 时序排列的多个序列 |
| `timestamps` | string[] | ❌ | 对应的时间戳列表 |
| `bearing_id` | string | ❌ | 轴承ID |

**要求**: 至少2个序列

#### 请求示例

```json
{
    "data_list": [
        [第1个时间点的2560个数值],
        [第2个时间点的2560个数值],
        [第3个时间点的2560个数值]
    ],
    "timestamps": [
        "2025-01-18T08:00:00",
        "2025-01-18T12:00:00", 
        "2025-01-18T16:00:00"
    ],
    "bearing_id": "B001"
}
```

#### 响应格式

```json
{
    "success": true,
    "timestamp": "2025-01-18T10:30:00.000000",
    "trend_analysis": {
        "bearing_id": "B001",
        "sequence_count": 3,
        "predictions": [
            {
                "index": 0,
                "timestamp": "2025-01-18T08:00:00",
                "predicted_life": 0.8567,
                "life_percentage": 85.67,
                "health_status": "健康",
                "health_level": "excellent"
            },
            {
                "index": 1,
                "timestamp": "2025-01-18T12:00:00",
                "predicted_life": 0.8234,
                "life_percentage": 82.34,
                "health_status": "健康",
                "health_level": "excellent"
            }
        ],
        "trend_summary": {
            "dominant_health_status": "excellent",
            "health_distribution": {
                "excellent": 2,
                "good": 1
            },
            "average_life_percentage": 83.45,
            "life_range": {
                "min": 79.67,
                "max": 85.67
            },
            "trend_direction": "degrading",
            "total_analyzed": 3
        }
    }
}
```

#### 趋势方向说明

| 趋势 | 说明 |
|------|------|
| `improving` | 健康状况改善（斜率>0.1） |
| `stable` | 健康状况稳定（-0.1≤斜率≤0.1） |
| `degrading` | 健康状况恶化（斜率<-0.1） |
| `insufficient_data` | 数据不足以判断趋势 |

---

### 6. 测试接口

**接口**: `GET /api/lifespan-prediction/test`

**功能**: 快速测试寿命预测服务是否正常工作

**请求参数**: 无

**响应格式**:
```json
{
    "success": true,
    "message": "寿命预测API测试成功",
    "test_passed": true,
    "timestamp": "2025-01-18T10:30:00.000000",
    "test_info": {
        "data_length": 2560,
        "processing_time": 0.0214,
        "predicted_life": 0.8234,
        "life_percentage": 82.34,
        "health_status": "健康",
        "device": "cpu"
    },
    "service_status": {
        "model_loaded": true,
        "predictor_available": true,
        "endpoint_functional": true
    }
}
```

---

## 📊 数据格式

### 输入数据要求

#### 振动信号格式

```json
{
    "data": [
        0.123,    // 第1个采样点
        -0.456,   // 第2个采样点
        0.789,    // 第3个采样点
        // ... 总共2560个数值
        0.321     // 第2560个采样点
    ]
}
```

#### 数据质量要求

| 项目 | 要求 | 说明 |
|------|------|------|
| 数据长度 | 必须为2560 | 系统会自动调整，但建议严格按要求 |
| 数值类型 | 浮点数 | 支持科学计数法 |
| 数值范围 | -10 ~ +10 | 建议范围，超出会自动归一化 |
| 采样频率 | 25.6kHz | 推荐频率，影响分析精度 |
| 信号类型 | 振动加速度 | 轴承振动信号 |

#### 数据预处理流程

```
原始振动信号 → FFT变换 → 归一化 → BiLSTM-KAN → 寿命预测
     ↓             ↓        ↓         ↓          ↓
  2560点时域    2560点频域   [0,1]范围   深度特征    寿命百分比
```

### 响应数据说明

#### 核心预测结果

```json
{
    "prediction": {
        "predicted_life": 0.8576,      // 原始预测值 (0-1)
        "life_percentage": 85.76,      // 百分比形式 (0-100%)
        "health_status": "健康",        // 中文健康状态
        "health_level": "excellent",   // 英文等级标识
        "recommendation": "设备状态良好，继续正常运行",
        "urgency": "low"               // 紧急程度
    }
}
```

#### 数据分析信息

```json
{
    "data_analysis": {
        "original_length": 2560,       // 原始数据长度
        "processed_length": 2560,      // 处理后数据长度
        "data_stats": {
            "min": -2.345,             // 最小值
            "max": 1.876,              // 最大值
            "mean": 0.123,             // 平均值
            "std": 0.456,              // 标准差
            "rms": 0.567               // 均方根值
        },
        "fft_applied": true            // 是否应用了FFT
    }
}
```

---

## 🌐 前端集成

### React组件示例

```jsx
import React, { useState, useEffect } from 'react';

const BearingLifespanMonitor = ({ bearingId, vibrationData }) => {
    const [prediction, setPrediction] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const predictLifespan = async () => {
        if (!vibrationData || vibrationData.length !== 2560) {
            setError('需要2560长度的振动数据');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const response = await fetch('/api/lifespan-prediction/predict', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    data: vibrationData,
                    bearing_id: bearingId,
                    timestamp: new Date().toISOString()
                })
            });

            const result = await response.json();

            if (result.success) {
                setPrediction(result.prediction);
            } else {
                setError(result.error);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const getHealthColor = (level) => {
        const colors = {
            'excellent': '#28a745',
            'good': '#28a745',
            'attention': '#ffc107',
            'warning': '#fd7e14',
            'critical': '#dc3545'
        };
        return colors[level] || '#6c757d';
    };

    return (
        <div className="bearing-monitor">
            <h3>轴承寿命监测 - {bearingId}</h3>
            
            <button 
                onClick={predictLifespan} 
                disabled={loading || !vibrationData}
                className="predict-btn"
            >
                {loading ? '预测中...' : '预测寿命'}
            </button>

            {error && (
                <div className="error-message">
                    ❌ {error}
                </div>
            )}

            {prediction && (
                <div className="prediction-result">
                    <div 
                        className="health-status"
                        style={{ 
                            backgroundColor: getHealthColor(prediction.health_level),
                            color: 'white',
                            padding: '10px',
                            borderRadius: '5px',
                            marginBottom: '10px'
                        }}
                    >
                        <h4>{prediction.health_status}</h4>
                        <p>剩余寿命: {prediction.life_percentage.toFixed(1)}%</p>
                    </div>

                    <div className="details">
                        <p><strong>紧急程度:</strong> {prediction.urgency}</p>
                        <p><strong>建议:</strong> {prediction.recommendation}</p>
                    </div>

                    <div className="progress-bar">
                        <div 
                            className="progress-fill"
                            style={{
                                width: `${prediction.life_percentage}%`,
                                backgroundColor: getHealthColor(prediction.health_level),
                                height: '20px',
                                borderRadius: '10px',
                                transition: 'width 0.3s ease'
                            }}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default BearingLifespanMonitor;
```

### Vue.js组件示例

```vue
<template>
  <div class="bearing-lifespan-monitor">
    <h3>轴承寿命预测 - {{ bearingId }}</h3>
    
    <button 
      @click="predictLifespan" 
      :disabled="loading || !vibrationData"
      class="predict-button"
    >
      {{ loading ? '预测中...' : '开始预测' }}
    </button>

    <div v-if="error" class="error">
      ❌ {{ error }}
    </div>

    <div v-if="prediction" class="prediction-result">
      <div 
        class="health-card" 
        :style="{ backgroundColor: getHealthColor(prediction.health_level) }"
      >
        <h4>{{ prediction.health_status }}</h4>
        <div class="lifespan-display">
          {{ prediction.life_percentage.toFixed(1) }}%
        </div>
        <p>剩余使用寿命</p>
      </div>

      <div class="recommendation">
        <strong>维护建议:</strong>
        <p>{{ prediction.recommendation }}</p>
      </div>

      <div class="progress-container">
        <div class="progress-bar">
          <div 
            class="progress-fill"
            :style="{ 
              width: `${prediction.life_percentage}%`,
              backgroundColor: getHealthColor(prediction.health_level)
            }"
          />
        </div>
        <span class="progress-text">
          {{ prediction.life_percentage.toFixed(1) }}%
        </span>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'BearingLifespanMonitor',
  props: {
    bearingId: {
      type: String,
      required: true
    },
    vibrationData: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      prediction: null,
      loading: false,
      error: null
    };
  },
  methods: {
    async predictLifespan() {
      if (!this.vibrationData || this.vibrationData.length !== 2560) {
        this.error = '需要2560长度的振动数据';
        return;
      }

      this.loading = true;
      this.error = null;

      try {
        const response = await fetch('/api/lifespan-prediction/predict', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            data: this.vibrationData,
            bearing_id: this.bearingId,
            timestamp: new Date().toISOString()
          })
        });

        const result = await response.json();

        if (result.success) {
          this.prediction = result.prediction;
        } else {
          this.error = result.error;
        }
      } catch (err) {
        this.error = err.message;
      } finally {
        this.loading = false;
      }
    },

    getHealthColor(level) {
      const colors = {
        excellent: '#28a745',
        good: '#28a745', 
        attention: '#ffc107',
        warning: '#fd7e14',
        critical: '#dc3545'
      };
      return colors[level] || '#6c757d';
    }
  }
};
</script>

<style scoped>
.bearing-lifespan-monitor {
  padding: 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
  max-width: 400px;
}

.predict-button {
  background: #007bff;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 5px;
  cursor: pointer;
  width: 100%;
  margin-bottom: 15px;
}

.predict-button:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.health-card {
  color: white;
  padding: 20px;
  border-radius: 8px;
  text-align: center;
  margin-bottom: 15px;
}

.lifespan-display {
  font-size: 2em;
  font-weight: bold;
  margin: 10px 0;
}

.recommendation {
  background: #f8f9fa;
  padding: 15px;
  border-radius: 5px;
  margin-bottom: 15px;
}

.progress-container {
  display: flex;
  align-items: center;
  gap: 10px;
}

.progress-bar {
  flex: 1;
  height: 20px;
  background: #e9ecef;
  border-radius: 10px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  transition: width 0.3s ease;
}

.error {
  color: #dc3545;
  background: #f8d7da;
  padding: 10px;
  border-radius: 5px;
  margin: 10px 0;
}
</style>
```

### JavaScript类库示例

```javascript
class BearingLifespanAPI {
    constructor(baseURL = '/api/lifespan-prediction') {
        this.baseURL = baseURL;
    }

    /**
     * 检查服务健康状态
     */
    async checkHealth() {
        try {
            const response = await fetch(`${this.baseURL}/health`);
            return await response.json();
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    /**
     * 获取模型信息
     */
    async getModelInfo() {
        try {
            const response = await fetch(`${this.baseURL}/model-info`);
            return await response.json();
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    /**
     * 预测单个轴承寿命
     * @param {Array} vibrationData - 2560长度的振动数据
     * @param {Object} options - 可选参数
     */
    async predictLifespan(vibrationData, options = {}) {
        const {
            bearing_id = 'unknown',
            timestamp = new Date().toISOString()
        } = options;

        // 数据验证
        if (!Array.isArray(vibrationData)) {
            throw new Error('振动数据必须是数组格式');
        }

        if (vibrationData.length !== 2560) {
            throw new Error(`数据长度必须为2560，当前长度：${vibrationData.length}`);
        }

        if (vibrationData.some(val => typeof val !== 'number' || isNaN(val))) {
            throw new Error('数据包含无效数值');
        }

        try {
            const response = await fetch(`${this.baseURL}/predict`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    data: vibrationData,
                    bearing_id,
                    timestamp
                })
            });

            const result = await response.json();

            if (!result.success) {
                throw new Error(result.error);
            }

            return result;
        } catch (error) {
            throw new Error(`寿命预测失败: ${error.message}`);
        }
    }

    /**
     * 批量预测轴承寿命
     * @param {Array} dataList - 多个振动数据序列
     * @param {Object} options - 可选参数
     */
    async batchPredict(dataList, options = {}) {
        const {
            bearing_ids = [],
            batch_name = `batch_${Date.now()}`
        } = options;

        // 验证批量大小
        if (dataList.length > 20) {
            throw new Error('批量预测最多支持20个序列');
        }

        try {
            const response = await fetch(`${this.baseURL}/predict-batch`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    data_list: dataList,
                    bearing_ids,
                    batch_name
                })
            });

            const result = await response.json();

            if (!result.success) {
                throw new Error(result.error);
            }

            return result;
        } catch (error) {
            throw new Error(`批量预测失败: ${error.message}`);
        }
    }

    /**
     * 分析健康趋势
     * @param {Array} dataList - 时序数据列表
     * @param {Object} options - 可选参数
     */
    async analyzeTrend(dataList, options = {}) {
        const {
            timestamps = [],
            bearing_id = 'unknown'
        } = options;

        if (dataList.length < 2) {
            throw new Error('趋势分析至少需要2个数据序列');
        }

        try {
            const response = await fetch(`${this.baseURL}/analyze-health-trend`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    data_list: dataList,
                    timestamps,
                    bearing_id
                })
            });

            const result = await response.json();

            if (!result.success) {
                throw new Error(result.error);
            }

            return result;
        } catch (error) {
            throw new Error(`趋势分析失败: ${error.message}`);
        }
    }

    /**
     * 测试API可用性
     */
    async testAPI() {
        try {
            const response = await fetch(`${this.baseURL}/test`);
            return await response.json();
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
}

// 使用示例
const api = new BearingLifespanAPI();

// 示例：预测轴承寿命
async function example() {
    try {
        // 检查服务状态
        const health = await api.checkHealth();
        if (!health.success) {
            console.error('服务不可用');
            return;
        }

        // 模拟振动数据
        const vibrationData = Array.from(
            { length: 2560 }, 
            () => Math.random() * 2 - 1
        );

        // 预测寿命
        const result = await api.predictLifespan(vibrationData, {
            bearing_id: 'B001'
        });

        console.log('预测结果:', {
            寿命百分比: result.prediction.life_percentage,
            健康状态: result.prediction.health_status,
            建议: result.prediction.recommendation
        });

    } catch (error) {
        console.error('预测失败:', error.message);
    }
}
```

---

## ❌ 错误处理

### HTTP状态码

| 状态码 | 含义 | 说明 |
|--------|------|------|
| 200 | 成功 | 请求处理成功 |
| 400 | 客户端错误 | 请求参数错误 |
| 404 | 未找到 | 接口路径错误 |
| 405 | 方法不允许 | HTTP方法错误 |
| 413 | 请求实体过大 | 数据量超出限制 |
| 500 | 服务器错误 | 内部处理错误 |
| 503 | 服务不可用 | 模型未加载或服务故障 |

### 常见错误及解决方案

#### 1. 数据长度错误

**错误信息**:
```json
{
    "success": false,
    "error": "数据长度错误",
    "message": "数据长度必须为2560，当前长度为1024"
}
```

**解决方案**:
- 确保振动数据精确为2560个数值
- 检查数据采集设置
- 进行数据补零或截断处理

```javascript
function adjustDataLength(data, targetLength = 2560) {
    if (data.length === targetLength) {
        return data;
    } else if (data.length > targetLength) {
        // 截断
        return data.slice(0, targetLength);
    } else {
        // 补零
        const padded = [...data];
        while (padded.length < targetLength) {
            padded.push(0);
        }
        return padded;
    }
}
```

#### 2. 数据格式错误

**错误信息**:
```json
{
    "success": false,
    "error": "数据格式错误",
    "message": "数据必须是数组格式"
}
```

**解决方案**:
- 确保数据是JavaScript数组
- 检查JSON序列化是否正确
- 验证数值类型

```javascript
function validateVibrationData(data) {
    if (!Array.isArray(data)) {
        throw new Error('数据必须是数组格式');
    }
    
    if (data.length !== 2560) {
        throw new Error(`数据长度错误，期望2560，实际${data.length}`);
    }
    
    for (let i = 0; i < data.length; i++) {
        if (typeof data[i] !== 'number' || isNaN(data[i])) {
            throw new Error(`数据第${i+1}位包含无效数值: ${data[i]}`);
        }
    }
    
    return true;
}
```

#### 3. 服务不可用

**错误信息**:
```json
{
    "success": false,
    "status": "error",
    "message": "寿命预测模块不可用"
}
```

**解决方案**:
- 检查服务是否启动
- 验证模型文件是否存在
- 检查依赖库是否安装

```javascript
async function checkServiceAvailability() {
    try {
        const response = await fetch('/api/lifespan-prediction/health');
        const data = await response.json();
        
        if (!data.success || !data.model_loaded) {
            throw new Error('寿命预测服务不可用');
        }
        
        return true;
    } catch (error) {
        console.error('服务检查失败:', error);
        return false;
    }
}
```

#### 4. 批量处理限制

**错误信息**:
```json
{
    "success": false,
    "error": "批量大小超限",
    "message": "批量预测最多支持20个序列，当前数量:25"
}
```

**解决方案**:
- 分批处理大量数据
- 实现数据分片机制

```javascript
async function processLargeBatch(dataList, batchSize = 20) {
    const results = [];
    
    for (let i = 0; i < dataList.length; i += batchSize) {
        const batch = dataList.slice(i, i + batchSize);
        
        try {
            const batchResult = await api.batchPredict(batch);
            results.push(...batchResult.results);
        } catch (error) {
            console.error(`批次${Math.floor(i/batchSize)+1}处理失败:`, error);
        }
    }
    
    return results;
}
```

### 错误处理最佳实践

```javascript
class BearingLifespanPredictor {
    constructor() {
        this.api = new BearingLifespanAPI();
        this.retryAttempts = 3;
        this.retryDelay = 1000; // 1秒
    }

    async predictWithRetry(vibrationData, options = {}) {
        let lastError;
        
        for (let attempt = 1; attempt <= this.retryAttempts; attempt++) {
            try {
                // 数据预验证
                this.validateData(vibrationData);
                
                // 执行预测
                const result = await this.api.predictLifespan(vibrationData, options);
                
                // 记录成功
                console.log(`预测成功 (第${attempt}次尝试)`);
                return result;
                
            } catch (error) {
                lastError = error;
                console.warn(`预测失败 (第${attempt}次尝试): ${error.message}`);
                
                // 判断是否应该重试
                if (!this.shouldRetry(error) || attempt === this.retryAttempts) {
                    break;
                }
                
                // 等待后重试
                await this.delay(this.retryDelay * attempt);
            }
        }
        
        throw new Error(`预测最终失败: ${lastError.message}`);
    }

    validateData(data) {
        if (!Array.isArray(data)) {
            throw new Error('数据格式错误：必须是数组');
        }
        
        if (data.length !== 2560) {
            throw new Error(`数据长度错误：期望2560，实际${data.length}`);
        }
        
        // 检查数据质量
        const validCount = data.filter(val => 
            typeof val === 'number' && !isNaN(val)
        ).length;
        
        if (validCount < data.length * 0.95) {
            throw new Error('数据质量不佳：无效数值过多');
        }
    }

    shouldRetry(error) {
        // 网络错误或服务器错误可以重试
        return error.message.includes('网络') || 
               error.message.includes('500') ||
               error.message.includes('503');
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
```

---

## 💡 最佳实践

### 1. 数据采集建议

#### 采样参数

```javascript
const RECOMMENDED_SETTINGS = {
    samplingRate: 25600,    // 采样频率 25.6kHz
    sampleLength: 2560,     // 样本长度
    filterFreq: 10000,      // 低通滤波频率
    amplificationGain: 1000 // 放大倍数
};
```

#### 数据质量检查

```javascript
function checkDataQuality(vibrationData) {
    const stats = {
        mean: vibrationData.reduce((a, b) => a + b) / vibrationData.length,
        max: Math.max(...vibrationData),
        min: Math.min(...vibrationData),
        rms: Math.sqrt(vibrationData.reduce((sum, val) => sum + val * val, 0) / vibrationData.length)
    };
    
    const warnings = [];
    
    // 检查信号幅值
    if (stats.max - stats.min < 0.01) {
        warnings.push('信号幅值过小，可能影响预测精度');
    }
    
    // 检查直流偏置
    if (Math.abs(stats.mean) > 1.0) {
        warnings.push('信号存在较大直流偏置');
    }
    
    // 检查饱和
    if (Math.abs(stats.max) > 10 || Math.abs(stats.min) > 10) {
        warnings.push('信号可能饱和，请检查传感器设置');
    }
    
    return {
        stats,
        warnings,
        quality: warnings.length === 0 ? 'good' : 'warning'
    };
}
```

### 2. 缓存策略

```javascript
class PredictionCache {
    constructor(maxSize = 100, ttl = 5 * 60 * 1000) { // 5分钟TTL
        this.cache = new Map();
        this.maxSize = maxSize;
        this.ttl = ttl;
    }

    generateKey(vibrationData) {
        // 生成数据指纹作为缓存键
        const hash = this.simpleHash(vibrationData.slice(0, 100).join(','));
        return `prediction_${hash}`;
    }

    set(vibrationData, result) {
        const key = this.generateKey(vibrationData);
        
        // 清理过期缓存
        this.cleanup();
        
        // 控制缓存大小
        if (this.cache.size >= this.maxSize) {
            const firstKey = this.cache.keys().next().value;
            this.cache.delete(firstKey);
        }
        
        this.cache.set(key, {
            result,
            timestamp: Date.now()
        });
    }

    get(vibrationData) {
        const key = this.generateKey(vibrationData);
        const cached = this.cache.get(key);
        
        if (!cached) return null;
        
        // 检查是否过期
        if (Date.now() - cached.timestamp > this.ttl) {
            this.cache.delete(key);
            return null;
        }
        
        return cached.result;
    }

    cleanup() {
        const now = Date.now();
        for (const [key, value] of this.cache) {
            if (now - value.timestamp > this.ttl) {
                this.cache.delete(key);
            }
        }
    }

    simpleHash(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // 转换为32位整数
        }
        return Math.abs(hash);
    }
}

// 使用示例
const cache = new PredictionCache();

async function cachedPredict(vibrationData, options = {}) {
    // 尝试从缓存获取
    const cached = cache.get(vibrationData);
    if (cached) {
        console.log('使用缓存结果');
        return cached;
    }
    
    // 执行预测
    const result = await api.predictLifespan(vibrationData, options);
    
    // 缓存结果
    cache.set(vibrationData, result);
    
    return result;
}
```

### 3. 实时监控

```javascript
class RealTimeMonitor {
    constructor(bearingId, updateInterval = 5000) {
        this.bearingId = bearingId;
        this.updateInterval = updateInterval;
        this.isMonitoring = false;
        this.callbacks = {
            onUpdate: [],
            onAlert: [],
            onError: []
        };
        this.lastPrediction = null;
    }

    start() {
        if (this.isMonitoring) return;
        
        this.isMonitoring = true;
        this.monitorLoop();
    }

    stop() {
        this.isMonitoring = false;
    }

    on(event, callback) {
        if (this.callbacks[event]) {
            this.callbacks[event].push(callback);
        }
    }

    async monitorLoop() {
        while (this.isMonitoring) {
            try {
                // 获取最新振动数据（需要实现数据采集接口）
                const vibrationData = await this.getLatestVibrationData();
                
                // 执行预测
                const result = await api.predictLifespan(vibrationData, {
                    bearing_id: this.bearingId
                });
                
                // 检查预警条件
                this.checkAlerts(result);
                
                // 通知更新
                this.notify('onUpdate', result);
                
                this.lastPrediction = result;
                
            } catch (error) {
                this.notify('onError', error);
            }
            
            // 等待下次更新
            await this.delay(this.updateInterval);
        }
    }

    checkAlerts(result) {
        const prediction = result.prediction;
        
        // 检查紧急情况
        if (prediction.urgency === 'critical') {
            this.notify('onAlert', {
                level: 'critical',
                message: `轴承${this.bearingId}处于危险状态，剩余寿命${prediction.life_percentage.toFixed(1)}%`,
                recommendation: prediction.recommendation
            });
        } else if (prediction.urgency === 'high') {
            this.notify('onAlert', {
                level: 'warning',
                message: `轴承${this.bearingId}需要关注，剩余寿命${prediction.life_percentage.toFixed(1)}%`,
                recommendation: prediction.recommendation
            });
        }
        
        // 检查寿命急剧下降
        if (this.lastPrediction) {
            const lifeDrop = this.lastPrediction.prediction.life_percentage - prediction.life_percentage;
            if (lifeDrop > 10) { // 寿命下降超过10%
                this.notify('onAlert', {
                    level: 'degradation',
                    message: `轴承${this.bearingId}寿命快速下降${lifeDrop.toFixed(1)}%`,
                    recommendation: '建议立即检查轴承状态'
                });
            }
        }
    }

    notify(event, data) {
        this.callbacks[event].forEach(callback => {
            try {
                callback(data);
            } catch (error) {
                console.error('回调函数执行失败:', error);
            }
        });
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async getLatestVibrationData() {
        // 这里需要实现与数据采集系统的接口
        // 示例：从WebSocket、HTTP接口或传感器SDK获取数据
        throw new Error('需要实现数据采集接口');
    }
}

// 使用示例
const monitor = new RealTimeMonitor('B001', 10000); // 10秒更新一次

monitor.on('onUpdate', (result) => {
    console.log('寿命更新:', result.prediction.life_percentage.toFixed(1) + '%');
});

monitor.on('onAlert', (alert) => {
    console.warn('预警:', alert.message);
    // 发送通知、记录日志等
});

monitor.on('onError', (error) => {
    console.error('监控错误:', error.message);
});

monitor.start();
```

### 4. 性能优化

```javascript
// 批量处理优化
class BatchProcessor {
    constructor(batchSize = 10, concurrency = 3) {
        this.batchSize = batchSize;
        this.concurrency = concurrency;
        this.queue = [];
        this.processing = false;
    }

    async addTasks(dataList) {
        // 分批处理
        for (let i = 0; i < dataList.length; i += this.batchSize) {
            const batch = dataList.slice(i, i + this.batchSize);
            this.queue.push(batch);
        }

        if (!this.processing) {
            this.process();
        }
    }

    async process() {
        this.processing = true;
        
        while (this.queue.length > 0) {
            // 并发处理多个批次
            const batches = this.queue.splice(0, this.concurrency);
            
            const promises = batches.map(batch => 
                api.batchPredict(batch).catch(error => {
                    console.error('批次处理失败:', error);
                    return { success: false, error: error.message };
                })
            );
            
            const results = await Promise.all(promises);
            
            // 处理结果
            results.forEach(result => {
                if (result.success) {
                    console.log('批次处理成功:', result.summary);
                }
            });
        }
        
        this.processing = false;
    }
}
```

---

## 📋 示例代码

### 完整使用示例

```javascript
// 完整的轴承寿命预测应用示例
class BearingLifespanApp {
    constructor() {
        this.api = new BearingLifespanAPI();
        this.cache = new PredictionCache();
        this.monitors = new Map();
        
        this.init();
    }

    async init() {
        // 检查服务可用性
        const health = await this.api.checkHealth();
        if (!health.success) {
            throw new Error('寿命预测服务不可用');
        }

        console.log('✅ 寿命预测服务已就绪');
    }

    // 单个轴承预测
    async predictSingle(bearingId, vibrationData) {
        try {
            // 数据质量检查
            const quality = checkDataQuality(vibrationData);
            if (quality.warnings.length > 0) {
                console.warn('数据质量警告:', quality.warnings);
            }

            // 尝试缓存
            let result = this.cache.get(vibrationData);
            if (result) {
                console.log('使用缓存结果');
                return result;
            }

            // 执行预测
            result = await this.api.predictLifespan(vibrationData, {
                bearing_id: bearingId
            });

            // 缓存结果
            this.cache.set(vibrationData, result);

            // 输出结果
            console.log(`轴承${bearingId}预测结果:`);
            console.log(`- 剩余寿命: ${result.prediction.life_percentage.toFixed(1)}%`);
            console.log(`- 健康状态: ${result.prediction.health_status}`);
            console.log(`- 建议: ${result.prediction.recommendation}`);

            return result;

        } catch (error) {
            console.error(`轴承${bearingId}预测失败:`, error.message);
            throw error;
        }
    }

    // 批量预测
    async predictBatch(bearingDataMap) {
        const bearingIds = Object.keys(bearingDataMap);
        const dataList = Object.values(bearingDataMap);

        try {
            const result = await this.api.batchPredict(dataList, {
                bearing_ids: bearingIds,
                batch_name: `batch_${new Date().toISOString()}`
            });

            console.log(`批量预测完成: ${result.summary.successful}/${result.summary.total_processed} 成功`);

            // 输出详细结果
            result.results.forEach(item => {
                if (item.success) {
                    console.log(`${item.bearing_id}: ${item.life_percentage.toFixed(1)}% - ${item.health_status}`);
                }
            });

            return result;

        } catch (error) {
            console.error('批量预测失败:', error.message);
            throw error;
        }
    }

    // 趋势分析
    async analyzeTrend(bearingId, timeSeriesData) {
        try {
            const result = await this.api.analyzeTrend(timeSeriesData.data, {
                timestamps: timeSeriesData.timestamps,
                bearing_id: bearingId
            });

            const summary = result.trend_analysis.trend_summary;
            
            console.log(`轴承${bearingId}趋势分析:`);
            console.log(`- 趋势方向: ${summary.trend_direction}`);
            console.log(`- 平均寿命: ${summary.average_life_percentage.toFixed(1)}%`);
            console.log(`- 主要状态: ${summary.dominant_health_status}`);

            return result;

        } catch (error) {
            console.error(`轴承${bearingId}趋势分析失败:`, error.message);
            throw error;
        }
    }

    // 启动实时监控
    startMonitoring(bearingId, dataSource, options = {}) {
        if (this.monitors.has(bearingId)) {
            console.warn(`轴承${bearingId}已在监控中`);
            return;
        }

        const monitor = new RealTimeMonitor(bearingId, options.interval || 10000);

        // 设置回调
        monitor.on('onUpdate', (result) => {
            console.log(`[${bearingId}] 寿命: ${result.prediction.life_percentage.toFixed(1)}%`);
        });

        monitor.on('onAlert', (alert) => {
            console.warn(`[${bearingId}] 预警: ${alert.message}`);
            // 可以在这里集成通知系统
            this.sendAlert(bearingId, alert);
        });

        monitor.on('onError', (error) => {
            console.error(`[${bearingId}] 监控错误: ${error.message}`);
        });

        this.monitors.set(bearingId, monitor);
        monitor.start();

        console.log(`✅ 开始监控轴承${bearingId}`);
    }

    // 停止监控
    stopMonitoring(bearingId) {
        const monitor = this.monitors.get(bearingId);
        if (monitor) {
            monitor.stop();
            this.monitors.delete(bearingId);
            console.log(`⏹ 停止监控轴承${bearingId}`);
        }
    }

    // 发送预警
    sendAlert(bearingId, alert) {
        // 实现预警通知逻辑
        // 例如：发送邮件、短信、推送通知等
        console.log(`🚨 轴承${bearingId}预警: ${alert.message}`);
    }

    // 生成报告
    async generateReport(bearingIds, timeRange) {
        const report = {
            generated_at: new Date().toISOString(),
            time_range: timeRange,
            bearings: []
        };

        for (const bearingId of bearingIds) {
            try {
                // 获取历史数据（需要实现）
                const historicalData = await this.getHistoricalData(bearingId, timeRange);
                
                // 分析趋势
                const trendResult = await this.analyzeTrend(bearingId, historicalData);
                
                report.bearings.push({
                    bearing_id: bearingId,
                    current_status: trendResult.trend_analysis.trend_summary,
                    recommendations: this.generateRecommendations(trendResult)
                });

            } catch (error) {
                console.error(`生成轴承${bearingId}报告失败:`, error.message);
            }
        }

        return report;
    }

    generateRecommendations(trendResult) {
        const summary = trendResult.trend_analysis.trend_summary;
        const recommendations = [];

        if (summary.trend_direction === 'degrading') {
            recommendations.push('建议增加监测频率');
            if (summary.average_life_percentage < 50) {
                recommendations.push('安排预防性维护');
            }
        }

        if (summary.dominant_health_status === 'critical') {
            recommendations.push('立即停机检查');
        }

        return recommendations;
    }

    async getHistoricalData(bearingId, timeRange) {
        // 实现历史数据获取逻辑
        // 这里返回模拟数据
        return {
            data: [
                // 模拟时序振动数据
            ],
            timestamps: [
                // 对应的时间戳
            ]
        };
    }
}

// 使用示例
async function main() {
    try {
        // 初始化应用
        const app = new BearingLifespanApp();

        // 模拟振动数据
        const vibrationData = Array.from({ length: 2560 }, () => Math.random() * 2 - 1);

        // 单个预测
        await app.predictSingle('B001', vibrationData);

        // 批量预测
        await app.predictBatch({
            'B001': vibrationData,
            'B002': vibrationData,
            'B003': vibrationData
        });

        // 启动监控
        app.startMonitoring('B001');

        // 10秒后停止监控
        setTimeout(() => {
            app.stopMonitoring('B001');
        }, 10000);

    } catch (error) {
        console.error('应用启动失败:', error.message);
    }
}

// 启动应用
main();
```

---

## 📞 技术支持

### 联系方式
- **项目维护**: 开发团队
- **技术文档**: 本README文件
- **API测试**: `GET /api/lifespan-prediction/test`

### 常见问题快速诊断

```bash
# 检查服务状态
curl http://127.0.0.1:5000/api/lifespan-prediction/health

# 检查模型信息
curl http://127.0.0.1:5000/api/lifespan-prediction/model-info

# 运行测试
curl http://127.0.0.1:5000/api/lifespan-prediction/test
```

### 性能监控

```javascript
// 性能监控示例
class PerformanceMonitor {
    constructor() {
        this.metrics = {
            totalRequests: 0,
            successfulRequests: 0,
            averageResponseTime: 0,
            errors: []
        };
    }

    async monitorRequest(requestFn) {
        const startTime = Date.now();
        this.metrics.totalRequests++;

        try {
            const result = await requestFn();
            this.metrics.successfulRequests++;
            
            const responseTime = Date.now() - startTime;
            this.updateAverageResponseTime(responseTime);
            
            return result;
        } catch (error) {
            this.metrics.errors.push({
                timestamp: new Date().toISOString(),
                error: error.message
            });
            throw error;
        }
    }

    updateAverageResponseTime(newTime) {
        const count = this.metrics.successfulRequests;
        this.metrics.averageResponseTime = 
            (this.metrics.averageResponseTime * (count - 1) + newTime) / count;
    }

    getStats() {
        return {
            ...this.metrics,
            successRate: (this.metrics.successfulRequests / this.metrics.totalRequests * 100).toFixed(2) + '%'
        };
    }
}
```

---

## 📄 更新日志

### v1.0 (2025-01-18)
- ✅ 初始版本发布
- ✅ BiLSTM-KAN深度学习模型集成
- ✅ FFT信号预处理
- ✅ 5级健康状态评估
- ✅ 批量预测功能
- ✅ 趋势分析功能
- ✅ 完整API接口
- ✅ 前端集成示例

---

## 📜 许可证

本项目采用 MIT 许可证，详情请参见 LICENSE 文件。

---

*本文档随着API更新而更新，请关注版本变更。* 