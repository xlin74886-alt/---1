# 风机功率预测API使用指南

## 🎯 系统概述

本系统提供了完整的风机功率预测功能，基于机器学习模型对风机的功率输出进行准确预测。支持单点预测、批量预测、模型评估和对比等功能。

### 📋 核心功能
- ✅ **单点功率预测** - 基于风速、温度等参数预测单个时刻的功率
- ✅ **批量功率预测** - 一次性预测多个数据点的功率
- ✅ **模型管理** - 自动加载和管理多个预测模型
- ✅ **模型评估** - 使用测试数据评估模型性能
- ✅ **模型对比** - 比较不同模型的预测性能
- ✅ **健康检查** - 监控预测服务状态

### 🤖 可用模型
系统包含6个预训练模型：
- **随机森林模型**: 3个 (准确率: 96.3% - 96.7%)
- **神经网络模型**: 3个 (准确率: 92.9% - 95.9%)
- **支持风机**: 风机1、风机2、风机3

## 🚀 快速开始

### 1. 启动服务
```bash
python app.py
```
服务将在 `http://127.0.0.1:5000` 启动

### 2. 快速测试
```bash
python quick_test_power_prediction.py
```

### 3. 完整测试
```bash
python test_power_prediction.py
```

## 📚 API接口详解

### 🔍 健康检查
**接口**: `GET /api/power-prediction/health`

**功能**: 检查预测服务状态和模型加载情况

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
    }
  ],
  "success": true
}
```

### 📋 获取模型列表
**接口**: `GET /api/power-prediction/models`

**功能**: 获取所有可用预测模型的信息

**响应示例**:
```json
{
  "models": [
    {
      "model_id": 6,
      "model_type": "随机森林",
      "score": 0.967,
      "comment": "风机1的模型",
      "dataset_name": "风机1",
      "is_loaded": false
    }
  ],
  "total_count": 6
}
```

### ⚡ 单点功率预测
**接口**: `POST /api/power-prediction/predict`

**功能**: 预测单个数据点的功率输出

**请求参数**:
```json
{
  "windspeed": 8.5,           // 必需: 风速 (m/s)
  "temperature": 15.0,        // 必需: 温度 (°C)
  "humidity": 65.0,           // 必需: 湿度 (%)
  "pressure": 1013.25,        // 必需: 压力 (hPa)
  "winddirection": 270,       // 可选: 风向 (度，默认270)
  "model_id": 6,              // 可选: 指定模型ID (默认自动选择最优)
  "turbine_id": "F01"         // 可选: 风机ID (默认F01)
}
```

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
  "prediction_time": "2024-01-15T10:30:00",
  "success": true
}
```

### 📊 批量功率预测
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
      "pressure": 1015.0
    },
    {
      "windspeed": 9.5,
      "temperature": 18.0,
      "humidity": 60.0,
      "pressure": 1012.0,
      "winddirection": 180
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
        "winddirection": 270
      },
      "success": true
    }
  ],
  "summary": {
    "total_points": 2,
    "successful": 2,
    "failed": 0,
    "success_rate": 100.0
  },
  "success": true
}
```

### 📈 模型评估
**接口**: `POST /api/power-prediction/evaluate`

**功能**: 使用测试数据评估模型性能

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
      "power": 85000.0          // 实际功率值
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
  "success": true
}
```

### 🏆 模型对比
**接口**: `POST /api/power-prediction/model-comparison`

**功能**: 比较多个模型在相同测试数据上的性能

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
  "turbine_id": "F01",        // 风机ID (会比较该风机的所有模型)
  "model_ids": [6, 9]         // 可选: 指定要比较的模型ID列表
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
    }
  ],
  "best_model": {
    "model_id": 6,
    "model_info": {...},
    "metrics": {...}
  },
  "test_size": 100,
  "success": true
}
```

## 🧪 测试说明

### 测试数据集
- **文件**: `11.csv`
- **内容**: 包含风速、温度、湿度、压力、风向和实际功率数据
- **数据量**: 23,140条记录
- **时间跨度**: 2021年11月的风机运行数据

### 测试脚本

#### 1. 快速测试 (`quick_test_power_prediction.py`)
- ✅ 服务健康检查
- ✅ 获取模型列表
- ✅ 单点预测测试
- ✅ 批量预测测试
- ✅ 错误处理测试

#### 2. 完整测试 (`test_power_prediction.py`)
- ✅ 所有快速测试项目
- ✅ 模型评估测试 (使用11.csv数据)
- ✅ 模型对比测试
- ✅ 详细的错误场景测试
- ✅ 自动生成测试报告

### 运行测试
```bash
# 快速测试 (约30秒)
python quick_test_power_prediction.py

# 完整测试 (约2-3分钟)
python test_power_prediction.py
```

## 🔧 系统架构

### 核心组件
```
routes/power_prediction_routes.py    # API路由
utils/model_manager.py              # 模型管理器
utils/data_preprocessor.py          # 数据预处理器
predict_models/                     # 模型文件目录
  ├── models_manifest.json          # 模型清单
  ├── model_6_随机森林_0.967/       # 模型文件夹
  │   ├── model_random.pkl          # 模型文件
  │   ├── scaler_x.pkl              # 输入标准化器
  │   ├── scaler_y.pkl              # 输出标准化器
  │   └── args.pkl                  # 模型参数
  └── ...
```

### 数据流程
1. **输入验证**: 检查必需字段和数据范围
2. **预处理**: 标准化特征数据
3. **模型选择**: 自动选择最优模型或使用指定模型
4. **预测执行**: 加载模型并进行预测
5. **后处理**: 反标准化结果并格式化输出

## ⚠️ 注意事项

### 输入要求
- **风速**: 0-30 m/s
- **温度**: -30-60 °C
- **湿度**: 0-100 %
- **压力**: 800-1100 hPa
- **风向**: 0-360 度 (可选，默认270)

### 性能建议
- 单点预测响应时间: < 1秒
- 批量预测 (100点): < 5秒
- 模型评估 (1000点): < 10秒
- 建议批量预测时每次不超过1000个数据点

### 错误处理
- 400: 输入参数错误
- 404: 模型未找到
- 500: 服务器内部错误
- 503: 预测服务不可用

## 📊 模型性能

| 模型ID | 类型 | 准确率 | 适用风机 | 状态 |
|--------|------|--------|----------|------|
| 6 | 随机森林 | 96.7% | 风机1 | ✅ 可用 |
| 9 | 随机森林 | 96.6% | 风机1 | ✅ 可用 |
| 11 | 随机森林 | 96.3% | 风机3 | ✅ 可用 |
| 7 | 神经网络 | 95.9% | 风机2 | ⚠️ 待支持 |
| 5 | 神经网络 | 93.5% | 风机1 | ⚠️ 待支持 |
| 8 | 神经网络 | 92.9% | 风机1 | ⚠️ 待支持 |

*注：目前仅支持随机森林模型，神经网络模型支持正在开发中*

## 🔧 开发指南

### 添加新模型
1. 将模型文件放入 `predict_models/` 目录
2. 更新 `models_manifest.json` 文件
3. 确保包含必需的文件：
   - `model_*.pkl` (随机森林) 或 `model_*.pdparams` (神经网络)
   - `scaler_x.pkl` (输入标准化器)
   - `scaler_y.pkl` (输出标准化器)  
   - `args.pkl` (模型参数)

### 扩展功能
- 修改 `ModelManager` 类添加新的模型类型支持
- 在 `DataPreprocessor` 中添加新的特征工程逻辑
- 在路由文件中添加新的API端点

## 📞 技术支持

如有问题请检查：
1. 服务是否正常启动 (`python app.py`)
2. 模型文件是否完整
3. 输入数据格式是否正确
4. 运行测试脚本进行诊断 