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
    "data": [0.1, -0.2, 0.15, "...(2560个数值)", 0.08],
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

### 2. 单个轴承寿命预测接口 ⭐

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
    "data": [0.123, -0.456, 0.789, "...(总共2560个数值)", 0.321],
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

### 3. 批量寿命预测接口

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
        ["2560个数值的序列1"],
        ["2560个数值的序列2"],
        ["2560个数值的序列3"]
    ],
    "bearing_ids": ["B001", "B002", "B003"],
    "batch_name": "morning_inspection_2025_01_18"
}
```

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

## 🌐 前端集成

### React组件示例

```jsx
import React, { useState } from 'react';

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
            >
                {loading ? '预测中...' : '预测寿命'}
            </button>

            {error && <div className="error">❌ {error}</div>}

            {prediction && (
                <div className="prediction-result">
                    <div 
                        style={{ 
                            backgroundColor: getHealthColor(prediction.health_level),
                            color: 'white',
                            padding: '10px',
                            borderRadius: '5px'
                        }}
                    >
                        <h4>{prediction.health_status}</h4>
                        <p>剩余寿命: {prediction.life_percentage.toFixed(1)}%</p>
                    </div>
                    <p><strong>建议:</strong> {prediction.recommendation}</p>
                </div>
            )}
        </div>
    );
};

export default BearingLifespanMonitor;
```

## ❌ 错误处理

### HTTP状态码

| 状态码 | 含义 | 说明 |
|--------|------|------|
| 200 | 成功 | 请求处理成功 |
| 400 | 客户端错误 | 请求参数错误 |
| 404 | 未找到 | 接口路径错误 |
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

### 2. 数据质量检查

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
    
    return {
        stats,
        warnings,
        quality: warnings.length === 0 ? 'good' : 'warning'
    };
}
```

### 3. 完整应用类示例

```javascript
class BearingLifespanAPI {
    constructor(baseURL = '/api/lifespan-prediction') {
        this.baseURL = baseURL;
    }

    async checkHealth() {
        try {
            const response = await fetch(`${this.baseURL}/health`);
            return await response.json();
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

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

    async batchPredict(dataList, options = {}) {
        const {
            bearing_ids = [],
            batch_name = `batch_${Date.now()}`
        } = options;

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
}

// 使用示例
const api = new BearingLifespanAPI();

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

*本文档提供了寿命预测API的完整使用指南，包含详细的接口说明、数据格式要求、前端集成示例和最佳实践。如有问题，请参考错误处理部分或联系技术支持。* 