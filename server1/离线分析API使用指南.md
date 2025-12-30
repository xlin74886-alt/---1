# 🔬 离线分析API使用指南

> **版本**: v1.0  
> **更新时间**: 2025年7月2日  
> **适用场景**: 批量CSV文件分析、模型性能评估、历史数据预测

## 📊 功能概览

离线分析API提供强大的批量数据分析功能，支持：

- **📈 预测分析**: 对历史数据进行批量功率预测
- **🔍 模型评估**: 评估模型在实际数据上的性能
- **⚖️ 模型对比**: 对比多个模型的性能表现
- **📤 结果导出**: 支持CSV、JSON格式结果导出

## 🚀 快速开始

### 基础URL
```
http://127.0.0.1:5000/api/offline-analysis
```

### 健康检查
```bash
GET /offline-analysis/health
```

**响应示例**:
```json
{
    "service_status": "healthy",
    "supported_formats": ["csv"],
    "supported_analysis_types": ["prediction", "evaluation", "comparison"],
    "max_file_size": "16MB",
    "success": true
}
```

## 📋 API接口详解

### 1. 文件上传与分析
**接口**: `POST /offline-analysis/upload`

**请求格式**: `multipart/form-data`

**参数说明**:
- `file` (必需): CSV文件
- `analysis_type` (可选): 分析类型，默认为`prediction`
  - `prediction`: 预测分析
  - `evaluation`: 模型评估
  - `comparison`: 模型对比
- `model_id` (可选): 指定模型ID，默认自动选择最优模型

**CSV文件要求**:
- **必需列**: `WINDSPEED`, `TEMPERATURE`, `HUMIDITY`, `PRESSURE`
- **可选列**: `WINDDIRECTION`, `PREPOWER`, `YD15`, `POWER`
- **文件大小**: 最大16MB
- **编码格式**: UTF-8

#### 🔧 使用示例

##### Python请求示例
```python
import requests

# 预测分析
with open('11.csv', 'rb') as f:
    files = {'file': f}
    data = {
        'analysis_type': 'prediction',
        'model_id': 6
    }
    response = requests.post(
        'http://127.0.0.1:5000/api/offline-analysis/upload',
        files=files,
        data=data
    )
    result = response.json()
    print(result)
```

##### curl示例
```bash
curl -X POST http://127.0.0.1:5000/api/offline-analysis/upload \
  -F "file=@11.csv" \
  -F "analysis_type=prediction" \
  -F "model_id=6"
```

### 2. 结果导出
**接口**: `POST /offline-analysis/export-results`

**请求体**:
```json
{
    "analysis_result": { /* 分析结果数据 */ },
    "format": "csv"  // 或 "json"
}
```

**响应示例**:
```json
{
    "success": true,
    "filename": "analysis_results_20250702_120000.csv",
    "csv_data": "row_index,predicted_power,windspeed,...",
    "download_url": "/api/offline-analysis/download-csv"
}
```

## 📊 分析类型详解

### 1. 预测分析 (prediction)

**用途**: 对历史数据进行批量功率预测

**响应结构**:
```json
{
    "success": true,
    "analysis_type": "prediction",
    "file_info": {
        "filename": "11.csv",
        "rows": 23140,
        "columns": ["WINDSPEED", "TEMPERATURE", ...]
    },
    "analysis_result": {
        "predictions": [
            {
                "row_index": 0,
                "predicted_power": 13213.82,
                "input_features": {
                    "windspeed": 8.5,
                    "temperature": 15.0,
                    "humidity": 65.0,
                    "pressure": 1013.25,
                    "winddirection": 270
                },
                "actual_power": 13000.0,      // 如果有实际功率数据
                "error": 213.82,             // 预测误差
                "relative_error": 1.64       // 相对误差百分比
            }
        ],
        "statistics": {
            "total_rows": 23140,
            "successful_predictions": 23138,
            "failed_predictions": 2,
            "success_rate": 99.99,
            "predicted_power_stats": {
                "mean": 15420.35,
                "std": 8924.17,
                "min": 0.0,
                "max": 28500.0,
                "total": 356845123.45
            },
            "accuracy_metrics": {          // 仅当有实际功率数据时
                "mae": 245.67,
                "rmse": 389.21,
                "mape": 2.35,
                "r2_score": 0.9734
            }
        }
    },
    "analysis_report": {
        "data_summary": {
            "total_rows": 23140,
            "columns": ["WINDSPEED", "TEMPERATURE", ...],
            "data_range": {
                "WINDSPEED": {
                    "min": 0.1,
                    "max": 24.8,
                    "mean": 8.45,
                    "std": 4.21
                }
            }
        },
        "analysis_summary": {
            "prediction_success_rate": "99.99%",
            "average_predicted_power": "15420.35 kW",
            "total_predicted_power": "356845123.45 kW",
            "power_range": "0.00 - 28500.00 kW",
            "accuracy_metrics": {
                "mae": "245.67 kW",
                "rmse": "389.21 kW",
                "mape": "2.35%",
                "r2_score": "0.9734"
            }
        },
        "recommendations": [
            "模型预测精度很高，可用于生产环境"
        ]
    }
}
```

### 2. 模型评估 (evaluation)

**用途**: 评估指定模型在实际数据上的性能表现

**前提条件**: CSV文件必须包含实际功率数据列(`PREPOWER`, `YD15`, 或 `POWER`)

**响应结构**:
```json
{
    "success": true,
    "analysis_type": "evaluation",
    "analysis_result": {
        "evaluation_metrics": {
            "r2_score": 0.9734,
            "mae": 245.67,
            "rmse": 389.21,
            "mape": 2.35
        },
        "model_info": {
            "model_id": 6,
            "model_type": "随机森林",
            "score": 0.967
        },
        "evaluation_size": 23138,
        "power_column_used": "PREPOWER"
    }
}
```

### 3. 模型对比 (comparison)

**用途**: 对比多个模型在同一数据集上的性能

**前提条件**: CSV文件必须包含实际功率数据列

**响应结构**:
```json
{
    "success": true,
    "analysis_type": "comparison",
    "analysis_result": {
        "model_comparisons": [
            {
                "model_id": 6,
                "model_info": {
                    "model_type": "随机森林",
                    "score": 0.967
                },
                "metrics": {
                    "r2_score": 0.9734,
                    "mae": 245.67,
                    "rmse": 389.21,
                    "mape": 2.35
                }
            },
            {
                "model_id": 9,
                "model_info": {
                    "model_type": "随机森林",
                    "score": 0.966
                },
                "metrics": {
                    "r2_score": 0.9682,
                    "mae": 267.34,
                    "rmse": 412.89,
                    "mape": 2.67
                }
            }
        ],
        "best_model": {
            "model_id": 6,
            "model_info": {
                "model_type": "随机森林",
                "score": 0.967
            },
            "metrics": {
                "r2_score": 0.9734,
                "mae": 245.67
            }
        },
        "comparison_size": 23138,
        "power_column_used": "PREPOWER"
    }
}
```

## 📈 性能指标说明

| 指标 | 含义 | 范围 | 越大越好? |
|------|------|------|-----------|
| **R²分数** | 决定系数，衡量模型解释数据变异的能力 | 0-1 | ✓ |
| **MAE** | 平均绝对误差 | ≥0 | ✗ |
| **RMSE** | 均方根误差 | ≥0 | ✗ |
| **MAPE** | 平均绝对百分比误差 | ≥0 | ✗ |

**质量评级**:
- **优秀**: R² > 0.9, MAPE < 5%
- **良好**: R² > 0.8, MAPE < 10%
- **一般**: R² > 0.6, MAPE < 20%
- **需改进**: R² < 0.6, MAPE > 20%

## 🔧 前端集成示例

### JavaScript/Fetch示例
```javascript
// 文件上传分析
async function analyzeFile(file, analysisType = 'prediction', modelId = 6) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('analysis_type', analysisType);
    formData.append('model_id', modelId);
    
    try {
        const response = await fetch('/api/offline-analysis/upload', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            const result = await response.json();
            console.log('分析成功:', result);
            return result;
        } else {
            const error = await response.json();
            console.error('分析失败:', error.error);
            throw new Error(error.error);
        }
    } catch (error) {
        console.error('请求异常:', error);
        throw error;
    }
}

// 导出结果
async function exportResults(analysisResult, format = 'csv') {
    const requestData = {
        analysis_result: analysisResult,
        format: format
    };
    
    try {
        const response = await fetch('/api/offline-analysis/export-results', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestData)
        });
        
        if (response.ok) {
            const result = await response.json();
            
            if (format === 'csv' && result.csv_data) {
                // 创建下载链接
                const blob = new Blob([result.csv_data], { type: 'text/csv' });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = result.filename;
                a.click();
                window.URL.revokeObjectURL(url);
            }
            
            return result;
        } else {
            throw new Error('导出失败');
        }
    } catch (error) {
        console.error('导出异常:', error);
        throw error;
    }
}

// 使用示例
document.getElementById('fileInput').addEventListener('change', async (event) => {
    const file = event.target.files[0];
    if (file) {
        try {
            // 执行预测分析
            const result = await analyzeFile(file, 'prediction', 6);
            
            // 显示结果
            displayAnalysisResult(result);
            
            // 导出结果
            await exportResults(result.analysis_result, 'csv');
            
        } catch (error) {
            alert('分析失败: ' + error.message);
        }
    }
});
```

## ❗ 错误处理

### 常见错误码
- **400**: 请求参数错误、文件格式错误、数据验证失败
- **500**: 服务器内部错误、分析处理失败

### 错误响应格式
```json
{
    "success": false,
    "error": "错误描述信息"
}
```

### 常见错误及解决方案

| 错误信息 | 可能原因 | 解决方案 |
|----------|----------|----------|
| `没有上传文件` | 请求中未包含file参数 | 确保使用multipart/form-data格式上传文件 |
| `不支持的文件类型` | 上传的不是CSV文件 | 只支持.csv文件格式 |
| `缺少必需列: WINDSPEED` | CSV文件缺少必需的数据列 | 确保CSV包含所有必需列 |
| `缺少实际功率数据` | 评估/对比分析需要功率列 | 添加PREPOWER、YD15或POWER列 |
| `数据类型错误` | 数值列包含非数字数据 | 检查数据格式，清理异常值 |

## 📝 最佳实践

### 1. 数据准备
- **数据清洗**: 移除异常值和空值
- **列名统一**: 使用标准列名（大写英文）
- **数据范围**: 确保数据在合理范围内
  - 风速: 0-50 m/s
  - 温度: -40-80°C
  - 湿度: 0-100%
  - 压力: 900-1100 hPa

### 2. 分析选择
- **预测分析**: 用于未来功率预测，不需要实际功率数据
- **模型评估**: 用于验证模型精度，需要实际功率数据
- **模型对比**: 用于选择最佳模型，需要实际功率数据

### 3. 结果解读
- **关注R²分数**: 主要性能指标
- **检查MAPE**: 实际应用中的误差率
- **查看建议**: 系统自动生成的优化建议

## 🔄 测试工具

项目提供了完整的测试脚本：

```bash
# 运行离线分析API测试
python test_offline_analysis.py
```

测试包含：
- ✅ 健康检查
- ✅ 预测分析测试
- ✅ 评估分析测试  
- ✅ 模型对比测试
- ✅ 结果导出测试

## 📞 技术支持

如遇问题，请检查：
1. 🔧 服务器是否正常运行
2. 📁 CSV文件格式是否正确
3. 🌐 网络连接是否正常
4. 📊 数据质量是否符合要求

**系统状态检查**: `GET /api/offline-analysis/health` 