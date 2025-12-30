# ⚙️ 故障诊断API完整接口文档

> **版本**: v1.0  
> **基础URL**: `http://127.0.0.1:5000/api/fault-diagnosis`  
> **更新时间**: 2025年1月18日  
> **基于**: CNN深度学习模型 + 小波变换

## 📋 目录

- [项目简介](#项目简介)
- [快速开始](#快速开始)
- [API接口](#api接口)
- [请求格式](#请求格式)
- [响应格式](#响应格式)
- [前端集成](#前端集成)
- [错误处理](#错误处理)
- [性能优化](#性能优化)
- [部署指南](#部署指南)
- [常见问题](#常见问题)

## 🎯 项目简介

### 功能特点

- ✅ **深度学习诊断**: 基于CNN深度学习模型的风机故障诊断
- ✅ **小波变换**: 将振动信号转换为时频图像进行分析
- ✅ **四类故障识别**: 支持内圈故障、外圈故障、滚动体故障、正常状态识别
- ✅ **实时预测**: 单个序列预测响应时间 < 1秒
- ✅ **批量处理**: 支持批量故障诊断，最多50个序列
- ✅ **严重程度评估**: 自动评估故障严重程度和维护建议
- ✅ **趋势分析**: 时序数据趋势分析和故障演化追踪
- ✅ **高精度**: 模型准确率 > 95%

### 技术架构

```
振动信号数据 → 小波变换 → CNN模型 → 故障分类 → 严重程度评估
     ↓             ↓         ↓         ↓           ↓
  1024点序列   时频图像   特征提取   四类故障   维护建议
```

### 故障类别

| 类别ID | 故障类型 | 严重程度 | 典型特征 |
|--------|----------|----------|----------|
| `n600_3_2_new` | 正常 | 正常 | 振动信号平稳，无异常频率成分 |
| `ib600_2_new` | 内圈故障 | 严重 | 高频冲击特征，需立即处理 |
| `ob600_2_new` | 外圈故障 | 警告 | 周期性冲击，需安排维护 |
| `tb600_2_new` | 滚动体故障 | 警告 | 不规则冲击，需专业检测 |

## 🚀 快速开始

### 1. 环境要求

```bash
# Python 版本
Python >= 3.8

# 核心依赖
torch >= 1.9.0
PyWavelets >= 1.1.1
matplotlib >= 3.3.0
scipy >= 1.7.0
numpy >= 1.21.0
Flask >= 2.0.0
```

### 2. 安装依赖

```bash
# 安装依赖包
pip install -r requirements.txt

# 验证安装
python -c "import torch, pywt, matplotlib; print('✅ 依赖安装成功')"
```

### 3. 启动服务

```bash
# 启动Flask应用
python app.py

# 服务将在以下地址启动
# http://127.0.0.1:5000
```

### 4. 验证安装

成功启动后，健康检查应返回：
```json
{
    "success": true,
    "status": "healthy",
    "service_name": "故障诊断服务",
    "model_loaded": true,
    "device": "cpu"
}
```

## 📚 API接口

### 接口概览

| 接口 | 方法 | 功能 | 说明 |
|------|------|------|------|
| `/health` | GET | 健康检查 | 获取服务状态和模型信息 |
| `/model-info` | GET | 模型信息 | 获取详细模型参数 |
| `/predict` | POST | 单序列预测 | 单个1024长度序列故障诊断 |
| `/predict-batch` | POST | 批量预测 | 批量处理多个序列 |
| `/analyze-trend` | POST | 趋势分析 | 时序数据故障趋势分析 |
| `/test` | GET | 测试端点 | 快速测试接口可用性 |

---

## 🔍 详细接口说明

### 1. 健康检查接口

**接口**: `GET /api/fault-diagnosis/health`

**功能**: 检查故障诊断服务状态和模型加载情况

**请求参数**: 无

**响应示例**:
```json
{
    "success": true,
    "timestamp": "2025-01-18T10:30:00.000000",
    "service_name": "故障诊断服务",
    "status": "healthy",
    "model_loaded": true,
    "device": "cpu",
    "version": "1.0.0",
    "endpoints": {
        "health": "/api/fault-diagnosis/health",
        "model_info": "/api/fault-diagnosis/model-info",
        "predict": "/api/fault-diagnosis/predict",
        "predict_batch": "/api/fault-diagnosis/predict-batch",
        "test": "/api/fault-diagnosis/test"
    }
}
```

**前端使用**:
```javascript
const checkHealth = async () => {
    const response = await fetch('/api/fault-diagnosis/health');
    const data = await response.json();
    
    if (data.success && data.model_loaded) {
        console.log('故障诊断服务正常');
        console.log('运行设备:', data.device);
    }
};
```

---

### 2. 模型信息接口

**接口**: `GET /api/fault-diagnosis/model-info`

**功能**: 获取故障诊断模型的详细信息

**请求参数**: 无

**响应示例**:
```json
{
    "success": true,
    "timestamp": "2025-01-18T10:30:00.000000",
    "model_info": {
        "model_loaded": true,
        "device": "cpu",
        "model_path": "fault diagnosis/fault_cnn_model.pth",
        "class_names": [
            "ib600_2_new",
            "n600_3_2_new", 
            "ob600_2_new",
            "tb600_2_new"
        ],
        "fault_types": [
            "内圈故障",
            "正常",
            "外圈故障",
            "滚动体故障"
        ],
        "fault_descriptions": {
            "ib600_2_new": "轴承内圈故障，需要立即检查和维修",
            "n600_3_2_new": "设备运行正常，无需特殊处理",
            "ob600_2_new": "轴承外圈故障，建议安排维护",
            "tb600_2_new": "轴承滚动体故障，需要专业检测"
        },
        "input_requirements": {
            "sequence_length": 1024,
            "data_type": "float32",
            "format": "JSON array",
            "description": "1024长度的振动信号时序数据"
        }
    }
}
```

---

### 3. 单序列故障诊断接口

**接口**: `POST /api/fault-diagnosis/predict`

**功能**: 对单个1024长度的振动信号序列进行故障诊断

**请求参数**:

**JSON参数**:
- `sequence` (array, 必需): 1024长度的振动信号数组
- `turbine_id` (string, 可选): 风机ID标识
- `timestamp` (string, 可选): 数据采集时间戳

**请求示例**:

```bash
# cURL 示例
curl -X POST http://127.0.0.1:5000/api/fault-diagnosis/predict \
  -H "Content-Type: application/json" \
  -d '{
    "sequence": [0.1, -0.2, 0.15, ..., 0.08],
    "turbine_id": "T001",
    "timestamp": "2025-01-18T10:30:00"
  }'
```

```python
# Python requests 示例
import requests
import numpy as np

# 生成测试数据
test_sequence = np.random.normal(0, 1, 1024).tolist()

url = "http://127.0.0.1:5000/api/fault-diagnosis/predict"
data = {
    "sequence": test_sequence,
    "turbine_id": "T001",
    "timestamp": "2025-01-18T10:30:00"
}

response = requests.post(url, json=data)
result = response.json()
```

**响应示例**:
```json
{
    "success": true,
    "timestamp": "2025-01-18T10:30:00.000000",
    "processing_time": 0.234,
    "device": "cpu",
    "prediction": {
        "predicted_class": "ib600_2_new",
        "fault_type": "内圈故障",
        "description": "轴承内圈故障，需要立即检查和维修",
        "confidence": 0.9234,
        "reliability": "high",
        "reliability_text": "高",
        "severity": "critical",
        "severity_text": "严重",
        "recommendation": "立即停机检查，安排紧急维修"
    },
    "probabilities": {
        "ib600_2_new": {
            "fault_type": "内圈故障",
            "probability": 0.9234,
            "is_predicted": true,
            "description": "轴承内圈故障，需要立即检查和维修"
        },
        "n600_3_2_new": {
            "fault_type": "正常",
            "probability": 0.0456,
            "is_predicted": false,
            "description": "设备运行正常，无需特殊处理"
        },
        "ob600_2_new": {
            "fault_type": "外圈故障",
            "probability": 0.0234,
            "is_predicted": false,
            "description": "轴承外圈故障，建议安排维护"
        },
        "tb600_2_new": {
            "fault_type": "滚动体故障",
            "probability": 0.0076,
            "is_predicted": false,
            "description": "轴承滚动体故障，需要专业检测"
        }
    },
    "analysis": {
        "top_prob_difference": 0.8778,
        "is_uncertain": false,
        "data_range": {
            "min": -2.345,
            "max": 1.876,
            "mean": 0.123,
            "std": 0.456
        }
    },
    "request_info": {
        "turbine_id": "T001",
        "input_timestamp": "2025-01-18T10:30:00",
        "sequence_length": 1024,
        "endpoint": "/api/fault-diagnosis/predict"
    }
}
```

**响应字段说明**:

| 字段 | 类型 | 说明 |
|------|------|------|
| `prediction.fault_type` | string | 预测的故障类型 |
| `prediction.confidence` | float | 预测置信度 (0-1) |
| `prediction.severity` | string | 故障严重程度等级 |
| `prediction.recommendation` | string | 维护建议 |
| `probabilities` | object | 各类别的详细概率 |
| `analysis.is_uncertain` | boolean | 是否预测不确定 |

---

### 4. 批量故障诊断接口

**接口**: `POST /api/fault-diagnosis/predict-batch`

**功能**: 批量处理多个振动信号序列进行故障诊断

**请求参数**:

**JSON参数**:
- `sequences` (array[], 必需): 多个1024长度序列的数组
- `turbine_ids` (string[], 可选): 对应的风机ID列表
- `batch_name` (string, 可选): 批次名称

**限制**: 最多同时处理50个序列

**请求示例**:

```python
import requests
import numpy as np

# 生成3个测试序列
sequences = []
for i in range(3):
    sequence = np.random.normal(0, 1, 1024).tolist()
    sequences.append(sequence)

url = "http://127.0.0.1:5000/api/fault-diagnosis/predict-batch"
data = {
    "sequences": sequences,
    "turbine_ids": ["T001", "T002", "T003"],
    "batch_name": "morning_inspection_batch"
}

response = requests.post(url, json=data)
result = response.json()
```

**响应示例**:
```json
{
    "success": true,
    "timestamp": "2025-01-18T10:30:00.000000",
    "batch_info": {
        "batch_name": "morning_inspection_batch",
        "total_sequences": 3,
        "processing_time": 0.672
    },
    "results": [
        {
            "index": 0,
            "success": true,
            "turbine_id": "T001",
            "predicted_class": "ib600_2_new",
            "fault_type": "内圈故障",
            "confidence": 0.8765,
            "severity": "critical",
            "probabilities": [0.8765, 0.0856, 0.0234, 0.0145]
        },
        {
            "index": 1,
            "success": true,
            "turbine_id": "T002",
            "predicted_class": "n600_3_2_new",
            "fault_type": "正常",
            "confidence": 0.9567,
            "severity": "normal",
            "probabilities": [0.0123, 0.9567, 0.0234, 0.0076]
        }
    ],
    "summary": {
        "total_processed": 3,
        "successful": 3,
        "failed": 0,
        "success_rate": 100.0
    },
    "endpoint": "/api/fault-diagnosis/predict-batch"
}
```

---

### 5. 故障趋势分析接口

**接口**: `POST /api/fault-diagnosis/analyze-trend`

**功能**: 分析时序振动数据的故障发展趋势

**请求参数**:

**JSON参数**:
- `sequences` (array[], 必需): 时序排列的多个序列
- `timestamps` (string[], 可选): 对应的时间戳列表
- `turbine_id` (string, 可选): 风机ID

**最少序列要求**: 至少2个序列

**请求示例**:

```python
import requests
import numpy as np
from datetime import datetime, timedelta

# 生成5个时序数据
sequences = []
timestamps = []

base_time = datetime.now()
for i in range(5):
    # 生成测试序列
    sequence = np.random.normal(0, 1, 1024).tolist()
    sequences.append(sequence)
    
    # 生成时间戳（间隔1小时）
    timestamp = (base_time + timedelta(hours=i)).isoformat()
    timestamps.append(timestamp)

url = "http://127.0.0.1:5000/api/fault-diagnosis/analyze-trend"
data = {
    "sequences": sequences,
    "timestamps": timestamps,
    "turbine_id": "T001"
}

response = requests.post(url, json=data)
result = response.json()
```

**响应示例**:
```json
{
    "success": true,
    "timestamp": "2025-01-18T10:30:00.000000",
    "trend_analysis": {
        "turbine_id": "T001",
        "sequence_count": 5,
        "predictions": [
            {
                "index": 0,
                "timestamp": "2025-01-18T10:00:00",
                "fault_type": "正常",
                "confidence": 0.8567,
                "severity": "normal"
            },
            {
                "index": 1,
                "timestamp": "2025-01-18T11:00:00",
                "fault_type": "外圈故障",
                "confidence": 0.7234,
                "severity": "attention"
            },
            {
                "index": 2,
                "timestamp": "2025-01-18T12:00:00",
                "fault_type": "外圈故障",
                "confidence": 0.8456,
                "severity": "warning"
            }
        ],
        "trend_summary": {
            "dominant_fault": "外圈故障",
            "fault_distribution": {
                "正常": 1,
                "外圈故障": 2,
                "内圈故障": 0,
                "滚动体故障": 0
            },
            "average_confidence": 0.8086,
            "confidence_stability": 0.0612,
            "total_analyzed": 3
        }
    }
}
```

---

### 6. 测试接口

**接口**: `GET /api/fault-diagnosis/test`

**功能**: 快速测试故障诊断服务是否正常工作

**请求参数**: 无

**响应示例**:
```json
{
    "success": true,
    "message": "故障诊断API测试成功",
    "test_passed": true,
    "timestamp": "2025-01-18T10:30:00.000000",
    "test_info": {
        "sequence_length": 1024,
        "processing_time": 0.214,
        "predicted_fault": "正常",
        "confidence": 0.8234,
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

## 📝 请求格式

### Content-Type

所有POST请求需要使用 `application/json` 格式：

```javascript
const response = await fetch('/api/fault-diagnosis/predict', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json'
    },
    body: JSON.stringify({
        sequence: vibrationData,
        turbine_id: 'T001'
    })
});
```

### 数据格式要求

| 参数 | 类型 | 长度/范围 | 说明 |
|------|------|-----------|------|
| `sequence` | array | 1024 | 振动信号数值数组 |
| `sequences` | array[] | ≤50个序列 | 批量处理序列数组 |
| `turbine_id` | string | - | 风机标识符 |
| `timestamp` | string | ISO格式 | 时间戳 |

### 数据预处理建议

```python
import numpy as np

def preprocess_vibration_data(raw_data):
    """
    振动数据预处理
    """
    # 1. 数据清洗 - 移除异常值
    data = np.array(raw_data)
    mean = np.mean(data)
    std = np.std(data)
    data = np.clip(data, mean - 3*std, mean + 3*std)
    
    # 2. 标准化
    data = (data - np.mean(data)) / np.std(data)
    
    # 3. 确保长度为1024
    if len(data) > 1024:
        data = data[:1024]
    elif len(data) < 1024:
        # 零填充
        data = np.pad(data, (0, 1024 - len(data)), 'constant')
    
    return data.tolist()
```

## 📊 响应格式

### 统一响应结构

```json
{
    "success": boolean,        // 请求是否成功
    "timestamp": string,       // 处理时间戳
    "processing_time": float,  // 处理耗时(秒)
    "device": string,         // 模型运行设备
    "data": object,          // 具体响应数据
    "error": string          // 错误信息（仅在失败时）
}
```

### 故障严重程度等级

| 等级 | 英文 | 中文 | 颜色 | 处理建议 |
|------|------|------|------|----------|
| `normal` | Normal | 正常 | 🟢 | 继续正常运行 |
| `attention` | Attention | 注意 | 🟡 | 加强监测 |
| `warning` | Warning | 警告 | 🟠 | 安排维护 |
| `critical` | Critical | 严重 | 🔴 | 立即处理 |

## 🌐 前端集成

### JavaScript原生实现

```javascript
class FaultDiagnosisAPI {
    constructor(baseURL = 'http://127.0.0.1:5000/api/fault-diagnosis') {
        this.baseURL = baseURL;
    }

    // 健康检查
    async checkHealth() {
        try {
            const response = await fetch(`${this.baseURL}/health`);
            return await response.json();
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // 单个序列故障诊断
    async diagnoseFault(sequence, options = {}) {
        const {
            turbine_id = 'unknown',
            timestamp = new Date().toISOString()
        } = options;

        try {
            const response = await fetch(`${this.baseURL}/predict`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    sequence,
                    turbine_id,
                    timestamp
                })
            });
            
            return await response.json();
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // 批量故障诊断
    async batchDiagnose(sequences, options = {}) {
        const {
            turbine_ids = [],
            batch_name = `batch_${Date.now()}`
        } = options;

        try {
            const response = await fetch(`${this.baseURL}/predict-batch`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    sequences,
                    turbine_ids,
                    batch_name
                })
            });
            
            return await response.json();
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // 故障趋势分析
    async analyzeTrend(sequences, options = {}) {
        const {
            timestamps = [],
            turbine_id = 'unknown'
        } = options;

        try {
            const response = await fetch(`${this.baseURL}/analyze-trend`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    sequences,
                    timestamps,
                    turbine_id
                })
            });
            
            return await response.json();
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // 获取模型信息
    async getModelInfo() {
        try {
            const response = await fetch(`${this.baseURL}/model-info`);
            return await response.json();
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
}

// 使用示例
const api = new FaultDiagnosisAPI();

// 故障诊断示例
async function performDiagnosis() {
    // 检查服务状态
    const health = await api.checkHealth();
    if (!health.success) {
        console.error('故障诊断服务不可用');
        return;
    }

    // 模拟振动数据（实际应用中从传感器获取）
    const vibrationData = generateVibrationData(1024);
    
    // 进行故障诊断
    const result = await api.diagnoseFault(vibrationData, {
        turbine_id: 'T001',
        timestamp: new Date().toISOString()
    });

    if (result.success) {
        const prediction = result.prediction;
        console.log('故障诊断结果:');
        console.log(`故障类型: ${prediction.fault_type}`);
        console.log(`置信度: ${(prediction.confidence * 100).toFixed(1)}%`);
        console.log(`严重程度: ${prediction.severity_text}`);
        console.log(`建议: ${prediction.recommendation}`);
        
        // 根据严重程度显示不同颜色的警告
        displayDiagnosisResult(prediction);
    } else {
        console.error('诊断失败:', result.error);
    }
}

function generateVibrationData(length) {
    // 生成模拟振动数据
    const data = [];
    for (let i = 0; i < length; i++) {
        data.push(Math.random() * 2 - 1); // -1 到 1 的随机数
    }
    return data;
}

function displayDiagnosisResult(prediction) {
    const severityColors = {
        'normal': '#28a745',
        'attention': '#ffc107', 
        'warning': '#fd7e14',
        'critical': '#dc3545'
    };
    
    const color = severityColors[prediction.severity] || '#6c757d';
    
    console.log(`%c${prediction.fault_type}`, 
        `color: ${color}; font-weight: bold; font-size: 16px;`);
}
```

### React组件示例

```jsx
import React, { useState, useEffect } from 'react';

const FaultDiagnosisComponent = ({ turbineId, vibrationData }) => {
    const [diagnosis, setDiagnosis] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const api = new FaultDiagnosisAPI();

    const performDiagnosis = async () => {
        if (!vibrationData || vibrationData.length !== 1024) {
            setError('需要1024长度的振动数据');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const result = await api.diagnoseFault(vibrationData, {
                turbine_id: turbineId,
                timestamp: new Date().toISOString()
            });

            if (result.success) {
                setDiagnosis(result);
            } else {
                setError(result.error);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const getSeverityStyle = (severity) => {
        const styles = {
            normal: { backgroundColor: '#d4edda', color: '#155724' },
            attention: { backgroundColor: '#fff3cd', color: '#856404' },
            warning: { backgroundColor: '#ffeaa7', color: '#d63031' },
            critical: { backgroundColor: '#f8d7da', color: '#721c24' }
        };
        return styles[severity] || styles.normal;
    };

    return (
        <div className="fault-diagnosis">
            <h3>故障诊断 - 风机 {turbineId}</h3>
            
            <button 
                onClick={performDiagnosis} 
                disabled={loading || !vibrationData}
                className="diagnose-btn"
            >
                {loading ? '诊断中...' : '开始诊断'}
            </button>

            {error && (
                <div className="error">
                    ❌ {error}
                </div>
            )}

            {diagnosis && diagnosis.success && (
                <div className="diagnosis-result">
                    <div className="prediction-card" 
                         style={getSeverityStyle(diagnosis.prediction.severity)}>
                        <h4>{diagnosis.prediction.fault_type}</h4>
                        <p>置信度: {(diagnosis.prediction.confidence * 100).toFixed(1)}%</p>
                        <p>严重程度: {diagnosis.prediction.severity_text}</p>
                        <p>建议: {diagnosis.prediction.recommendation}</p>
                    </div>

                    <div className="probabilities">
                        <h5>各类别概率分布</h5>
                        {Object.entries(diagnosis.probabilities).map(([key, prob]) => (
                            <div key={key} className="probability-item">
                                <span>{prob.fault_type}</span>
                                <div className="probability-bar">
                                    <div 
                                        className="probability-fill"
                                        style={{ 
                                            width: `${prob.probability * 100}%`,
                                            backgroundColor: prob.is_predicted ? '#007bff' : '#e9ecef'
                                        }}
                                    />
                                </div>
                                <span>{(prob.probability * 100).toFixed(1)}%</span>
                            </div>
                        ))}
                    </div>

                    <div className="analysis-info">
                        <p>处理时间: {diagnosis.processing_time}秒</p>
                        <p>数据范围: {diagnosis.analysis.data_range.min.toFixed(3)} ~ {diagnosis.analysis.data_range.max.toFixed(3)}</p>
                        <p>预测确定性: {diagnosis.analysis.is_uncertain ? '不确定' : '确定'}</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FaultDiagnosisComponent;
```

### Vue.js组件示例

```vue
<template>
  <div class="fault-diagnosis">
    <h3>故障诊断 - 风机 {{ turbineId }}</h3>
    
    <button 
      @click="performDiagnosis" 
      :disabled="loading || !vibrationData"
      class="diagnose-btn"
    >
      {{ loading ? '诊断中...' : '开始诊断' }}
    </button>

    <div v-if="error" class="error">
      ❌ {{ error }}
    </div>

    <div v-if="diagnosis && diagnosis.success" class="diagnosis-result">
      <div class="prediction-card" :style="getSeverityStyle(diagnosis.prediction.severity)">
        <h4>{{ diagnosis.prediction.fault_type }}</h4>
        <p>置信度: {{ (diagnosis.prediction.confidence * 100).toFixed(1) }}%</p>
        <p>严重程度: {{ diagnosis.prediction.severity_text }}</p>
        <p>建议: {{ diagnosis.prediction.recommendation }}</p>
      </div>

      <div class="probabilities">
        <h5>各类别概率分布</h5>
        <div 
          v-for="(prob, key) in diagnosis.probabilities" 
          :key="key" 
          class="probability-item"
        >
          <span>{{ prob.fault_type }}</span>
          <div class="probability-bar">
            <div 
              class="probability-fill"
              :style="{ 
                width: `${prob.probability * 100}%`,
                backgroundColor: prob.is_predicted ? '#007bff' : '#e9ecef'
              }"
            />
          </div>
          <span>{{ (prob.probability * 100).toFixed(1) }}%</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'FaultDiagnosisComponent',
  props: {
    turbineId: {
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
      diagnosis: null,
      loading: false,
      error: null,
      api: new FaultDiagnosisAPI()
    };
  },
  methods: {
    async performDiagnosis() {
      if (!this.vibrationData || this.vibrationData.length !== 1024) {
        this.error = '需要1024长度的振动数据';
        return;
      }

      this.loading = true;
      this.error = null;

      try {
        const result = await this.api.diagnoseFault(this.vibrationData, {
          turbine_id: this.turbineId,
          timestamp: new Date().toISOString()
        });

        if (result.success) {
          this.diagnosis = result;
        } else {
          this.error = result.error;
        }
      } catch (err) {
        this.error = err.message;
      } finally {
        this.loading = false;
      }
    },
    
    getSeverityStyle(severity) {
      const styles = {
        normal: { backgroundColor: '#d4edda', color: '#155724' },
        attention: { backgroundColor: '#fff3cd', color: '#856404' },
        warning: { backgroundColor: '#ffeaa7', color: '#d63031' },
        critical: { backgroundColor: '#f8d7da', color: '#721c24' }
      };
      return styles[severity] || styles.normal;
    }
  }
};
</script>

<style scoped>
.fault-diagnosis {
  padding: 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
  margin: 10px 0;
}

.diagnose-btn {
  background: #007bff;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 5px;
  cursor: pointer;
}

.diagnose-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.prediction-card {
  padding: 15px;
  border-radius: 8px;
  margin: 15px 0;
}

.probability-item {
  display: flex;
  align-items: center;
  margin: 5px 0;
}

.probability-bar {
  flex: 1;
  height: 20px;
  background: #f0f0f0;
  border-radius: 10px;
  margin: 0 10px;
  overflow: hidden;
}

.probability-fill {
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

---

## ❌ 错误处理

### HTTP状态码

| 状态码 | 说明 |
|--------|------|
| 200 | 请求成功 |
| 400 | 请求参数错误 |
| 404 | 接口不存在 |
| 500 | 服务器内部错误 |
| 503 | 服务不可用 |

### 常见错误类型

#### 1. 服务不可用
```json
{
    "success": false,
    "error": "故障诊断模块不可用",
    "message": "请检查模型文件和依赖库"
}
```

**解决方案**:
- 检查模型文件: `fault diagnosis/fault_cnn_model.pth`
- 确认依赖安装: `pip install PyWavelets scipy matplotlib`
- 检查Python版本: >= 3.8

#### 2. 序列长度错误
```json
{
    "success": false,
    "error": "序列长度错误",
    "message": "序列长度必须为1024，当前长度为512"
}
```

#### 3. 数据格式错误
```json
{
    "success": false,
    "error": "序列数据格式错误",
    "message": "序列数据必须是数组格式"
}
```

#### 4. 批量大小超限
```json
{
    "success": false,
    "error": "批量大小超限",
    "message": "批量预测最多支持50个序列，当前数量:100"
}
```

### 错误处理最佳实践

```javascript
async function safeDiagnosis(vibrationData, options = {}) {
    try {
        // 前端数据验证
        if (!Array.isArray(vibrationData)) {
            throw new Error('振动数据必须是数组格式');
        }
        
        if (vibrationData.length !== 1024) {
            throw new Error(`数据长度必须为1024，当前长度：${vibrationData.length}`);
        }
        
        // 数值有效性检查
        if (vibrationData.some(val => typeof val !== 'number' || isNaN(val))) {
            throw new Error('数据包含无效数值');
        }
        
        // 调用API
        const api = new FaultDiagnosisAPI();
        const result = await api.diagnoseFault(vibrationData, options);
        
        if (!result.success) {
            throw new Error(result.error);
        }
        
        return result;
        
    } catch (error) {
        console.error('故障诊断失败:', error);
        
        // 根据错误类型进行不同处理
        if (error.message.includes('网络')) {
            return { 
                success: false, 
                error: '网络连接失败，请重试', 
                retryable: true 
            };
        } else if (error.message.includes('长度')) {
            return { 
                success: false, 
                error: error.message, 
                retryable: false 
            };
        } else {
            return { 
                success: false, 
                error: error.message, 
                retryable: false 
            };
        }
    }
}
```

---

## ⚡ 性能优化

### 1. 客户端优化

#### 数据预处理
```javascript
// 振动数据预处理
function preprocessVibrationData(rawData) {
    // 1. 数据滤波
    const filteredData = lowPassFilter(rawData, 0.1);
    
    // 2. 数据标准化
    const mean = filteredData.reduce((a, b) => a + b) / filteredData.length;
    const std = Math.sqrt(
        filteredData.reduce((sq, val) => sq + Math.pow(val - mean, 2), 0) / filteredData.length
    );
    
    return filteredData.map(val => (val - mean) / std);
}

// 批量处理优化
async function optimizedBatchDiagnosis(dataArray, batchSize = 10) {
    const results = [];
    
    for (let i = 0; i < dataArray.length; i += batchSize) {
        const batch = dataArray.slice(i, i + batchSize);
        const batchResult = await api.batchDiagnose(batch);
        
        if (batchResult.success) {
            results.push(...batchResult.results);
        }
        
        // 进度更新
        console.log(`处理进度: ${Math.min(i + batchSize, dataArray.length)}/${dataArray.length}`);
    }
    
    return results;
}
```

### 2. 服务器端优化

#### 模型优化
- 模型自动缓存，避免重复加载
- GPU自动检测和使用
- 批量处理优化

#### 内存管理
```python
# 在工具类中已实现的优化
def _sequence_to_image(self, sequence):
    with self.plot_lock:
        # 显式资源清理
        plt.close(fig)
        plt.close('all')
        buf.close()
```

### 3. 性能监控

```javascript
class DiagnosisPerformanceMonitor {
    constructor() {
        this.stats = {
            totalRequests: 0,
            successfulRequests: 0,
            totalProcessingTime: 0,
            averageProcessingTime: 0
        };
    }
    
    recordDiagnosis(result) {
        this.stats.totalRequests++;
        
        if (result.success) {
            this.stats.successfulRequests++;
            this.stats.totalProcessingTime += result.processing_time;
            this.stats.averageProcessingTime = 
                this.stats.totalProcessingTime / this.stats.successfulRequests;
        }
    }
    
    getStats() {
        return {
            ...this.stats,
            successRate: (this.stats.successfulRequests / this.stats.totalRequests * 100).toFixed(2) + '%'
        };
    }
}

// 使用示例
const monitor = new DiagnosisPerformanceMonitor();

// 在每次诊断后记录
const result = await api.diagnoseFault(vibrationData);
monitor.recordDiagnosis(result);
console.log('性能统计:', monitor.getStats());
```

---

## 🚀 部署指南

### 1. 环境准备

#### 系统要求
- **操作系统**: Linux/Windows/macOS
- **Python**: 3.8+
- **内存**: 最少4GB，推荐8GB+
- **GPU**: 可选，支持CUDA加速

#### 依赖安装
```bash
# 安装核心依赖
pip install torch>=1.9.0
pip install PyWavelets>=1.1.1
pip install matplotlib>=3.3.0
pip install scipy>=1.7.0

# 或直接安装所有依赖
pip install -r requirements.txt
```

### 2. 模型部署

#### 模型文件检查
```bash
# 检查模型文件
ls -la "fault diagnosis/fault_cnn_model.pth"

# 验证模型加载
python -c "
import torch
model = torch.load('fault diagnosis/fault_cnn_model.pth', map_location='cpu')
print('模型加载成功')
"
```

### 3. 服务启动

#### 开发环境
```bash
# 启动开发服务器
python app.py

# 默认地址: http://127.0.0.1:5000
```

#### 生产环境
```bash
# 使用Gunicorn
pip install gunicorn

# 启动生产服务器
gunicorn -w 4 -b 0.0.0.0:5000 --timeout 300 app:app
```

### 4. 服务验证

```bash
# 运行完整测试
python test_fault_diagnosis.py

# 快速健康检查
curl http://127.0.0.1:5000/api/fault-diagnosis/health
```

---

## ❓ 常见问题

### Q1: 模型加载失败怎么办？

**症状**: 健康检查返回"故障诊断模型未加载"

**解决步骤**:
1. 检查模型文件: `ls -la "fault diagnosis/fault_cnn_model.pth"`
2. 验证文件完整性: `file "fault diagnosis/fault_cnn_model.pth"`
3. 检查依赖: `pip list | grep -E "(torch|PyWavelets|matplotlib)"`

```bash
# 手动测试模型加载
python -c "
from utils.fault_diagnosis import FaultDiagnosisPredictor
predictor = FaultDiagnosisPredictor()
print('模型状态:', predictor.is_loaded)
"
```

### Q2: 预测速度慢怎么优化？

**原因分析**:
- CPU运行模式
- 小波变换计算密集
- matplotlib图像生成耗时

**优化方案**:
1. **GPU加速**:
```bash
# 检查CUDA
python -c "import torch; print(torch.cuda.is_available())"
```

2. **并行处理**:
```python
# 批量处理而非单个处理
sequences = [data1, data2, data3, ...]
result = await api.batchDiagnose(sequences)
```

### Q3: 预测结果不准确怎么办？

**可能原因**:
- 输入数据质量问题
- 采样频率不匹配
- 数据预处理不当

**解决方案**:
1. **数据质量检查**:
```python
def validate_vibration_data(data):
    # 检查数值范围
    data_range = max(data) - min(data)
    if data_range < 0.001:
        return False, "数据变化太小"
    
    # 检查异常值
    mean = np.mean(data)
    std = np.std(data)
    outliers = [x for x in data if abs(x - mean) > 3 * std]
    if len(outliers) > len(data) * 0.1:
        return False, "异常值过多"
    
    return True, "数据质量良好"
```

2. **采样频率标准化**:
```python
def resample_to_1024(data, original_freq, target_freq=1024):
    from scipy import signal
    # 重采样到1024点
    resampled = signal.resample(data, 1024)
    return resampled
```

### Q4: 内存占用过高怎么处理？

**监控内存**:
```bash
# 监控进程内存
ps aux | grep python
```

**优化策略**:
1. **限制批量大小**:
```python
# 减少同时处理的序列数量
max_batch_size = 10  # 从50减少到10
```

2. **清理图像资源**:
```python
# 在工具类中已实现
plt.close('all')  # 关闭所有matplotlib图形
```

### Q5: 如何集成到现有监控系统？

**数据库集成**:
```python
# 保存诊断结果到数据库
def save_diagnosis_result(turbine_id, result):
    from models import db, DiagnosisRecord
    
    record = DiagnosisRecord(
        turbine_id=turbine_id,
        fault_type=result['prediction']['fault_type'],
        confidence=result['prediction']['confidence'],
        severity=result['prediction']['severity'],
        timestamp=datetime.now()
    )
    
    db.session.add(record)
    db.session.commit()
```

**告警集成**:
```python
def check_and_alert(result):
    if result['prediction']['severity'] in ['critical', 'warning']:
        # 发送告警
        send_alert({
            'level': result['prediction']['severity'],
            'message': result['prediction']['recommendation'],
            'turbine_id': result['request_info']['turbine_id']
        })
```

---

## 📞 技术支持

### 联系方式
- **项目维护**: 开发团队
- **技术文档**: 本README文件
- **问题反馈**: GitHub Issues

### 日志查看
```bash
# 查看应用日志
tail -f app.log

# 查看故障诊断模块日志
grep "故障诊断" app.log
```

### 性能监控
```bash
# 检查服务状态
curl http://127.0.0.1:5000/api/fault-diagnosis/health

# 运行完整测试
python test_fault_diagnosis.py
```

---

## 📄 更新日志

### v1.0 (2025-01-18)
- ✅ 初始版本发布
- ✅ 支持四类故障诊断
- ✅ 小波变换图像生成
- ✅ CNN深度学习模型
- ✅ 批量处理功能
- ✅ 趋势分析功能
- ✅ 完整API接口
- ✅ 前端集成示例

### 计划功能
- 🔄 更多故障类型支持
- 🔄 实时数据流处理
- 🔄 模型在线学习
- 🔄 多传感器融合诊断

---

## 📜 许可证

本项目采用 MIT 许可证，详情请参见 LICENSE 文件。

---

*本文档随着API更新而更新，请关注版本变更。* 