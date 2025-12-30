# 故障诊断系统 - 安装指南

## 系统要求

- Python 3.9 或更高版本
- Windows 10/11 或 Linux
- 至少 8GB RAM
- 可选：NVIDIA GPU (用于加速训练和推理)

## 安装步骤

由于项目基于Python 3.9开发，推荐使用以下版本的包：

```bash
# 确保使用Python 3.9
python --version  # 应该显示 Python 3.9.x

# 如果使用conda，创建Python 3.9环境
conda create -n fault_diagnosis python=3.9
conda activate fault_diagnosis

# 安装依赖
pip install -r requirements-simple.txt
```

## 验证安装

### 方法1: 使用验证脚本 (推荐)

```bash
python test_install.py
```

这个脚本会进行全面的环境检查，包括：

- Python版本验证
- 所有依赖包的安装状态
- PyTorch和CUDA支持检查
- 核心功能测试

### 方法2: 快速验证

```python
# 快速测试脚本
python -c "
import torch
import numpy as np
import pandas as pd
import pywt
import matplotlib.pyplot as plt
from PIL import Image
from flask import Flask
print('✓ 所有依赖包安装成功!')
print(f'✓ PyTorch版本: {torch.__version__}')
print(f'✓ CUDA可用: {torch.cuda.is_available()}')
print(f'✓ Python版本: {__import__('sys').version}')
"
```

## 运行系统

### 1. 测试模型推理

```bash
python test_model.py
```

### 2. 启动Web API服务

```bash
python infer_api.py
```

服务将在 `http://localhost:5000` 启动

### 3. 测试API接口

```bash
python test_api.py
```

这个脚本会自动测试所有API接口的功能，包括：

- 健康检查
- 模型信息获取
- 单次预测
- 批量预测
- 错误处理
- 无效端点处理

### 4. 使用Jupyter Notebook

```bash
jupyter notebook my.ipynb
```

## API接口说明

启动Flask API服务后，可以通过以下接口进行故障诊断：

### 1. 健康检查接口

**接口地址:** `GET /health`

**功能:** 检查服务状态和模型加载情况

**示例:**

```bash
curl http://localhost:5000/health
```

**响应:**

```json
{
    "status": "healthy",
    "model_loaded": true,
    "device": "cpu"
}
```

### 2. 单次预测接口

**接口地址:** `POST /predict`

**功能:** 接收单个1024长度的序列数据进行故障诊断

**请求格式:**

```json
{
    "sequence": [数值1, 数值2, 数值3, ..., 数值1024]
}
```

**示例:**

```bash
curl -X POST http://localhost:5000/predict \
  -H "Content-Type: application/json" \
  -d '{
    "sequence": [0.1, -0.2, 0.15, ...] 
  }'
```

**响应格式:**

```json
{
    "success": true,
    "prediction": {
        "predicted_class": "ib600_2_new",
        "fault_type": "内圈故障",
        "confidence": 0.9234,
        "reliability": "high",
        "reliability_text": "高"
    },
    "probabilities": {
        "ib600_2_new": {
            "fault_type": "内圈故障",
            "probability": 0.9234,
            "is_predicted": true
        },
        "n600_3_2_new": {
            "fault_type": "正常",
            "probability": 0.0456,
            "is_predicted": false
        },
        "ob600_2_new": {
            "fault_type": "外圈故障",
            "probability": 0.0234,
            "is_predicted": false
        },
        "tb600_2_new": {
            "fault_type": "滚动体故障",
            "probability": 0.0076,
            "is_predicted": false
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
    "message": "推理完成"
}
```

### 3. 批量预测接口

**接口地址:** `POST /predict_batch`

**功能:** 批量处理多个序列进行故障诊断

**请求格式:**

```json
{
    "sequences": [
        [序列1的1024个数值],
        [序列2的1024个数值],
        [序列3的1024个数值]
    ]
}
```

**示例:**

```bash
curl -X POST http://localhost:5000/predict_batch \
  -H "Content-Type: application/json" \
  -d '{
    "sequences": [
        [0.1, -0.2, 0.15, ...],
        [0.2, -0.1, 0.25, ...],
        [0.3, -0.3, 0.35, ...]
    ]
  }'
```

**响应格式:**

```json
{
    "success": true,
    "results": [
        {
            "index": 0,
            "success": true,
            "predicted_class": "ib600_2_new",
            "fault_type": "内圈故障",
            "confidence": 0.9234,
            "probabilities": [0.9234, 0.0456, 0.0234, 0.0076]
        },
        {
            "index": 1,
            "success": true,
            "predicted_class": "n600_3_2_new",
            "fault_type": "正常",
            "confidence": 0.8567,
            "probabilities": [0.0234, 0.8567, 0.0876, 0.0323]
        }
    ],
    "total_processed": 2
}
```

### 4. 模型信息接口

**接口地址:** `GET /model_info`

**功能:** 获取模型相关信息和输入要求

**示例:**

```bash
curl http://localhost:5000/model_info
```

**响应:**

```json
{
    "model_loaded": true,
    "device": "cpu",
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
    "input_requirements": {
        "sequence_length": 1024,
        "data_type": "float32",
        "format": "JSON array"
    }
}
```

### 5. 错误处理

当请求出现错误时，API会返回相应的错误信息：

```json
{
    "success": false,
    "error": "错误类型",
    "message": "详细错误信息"
}
```

常见错误类型：

- `序列长度错误`: 输入序列长度不是1024
- `序列数据格式错误`: 数据格式不正确
- `模型未加载`: 模型加载失败
- `内部服务器错误`: 服务器处理异常

### 6. 前端调用示例

**JavaScript示例:**

```javascript
// 单次预测
async function predictSingle(sequenceData) {
    try {
        const response = await fetch('http://localhost:5000/predict', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                sequence: sequenceData  // 1024个数值的数组
            })
        });
      
        const result = await response.json();
      
        if (result.success) {
            console.log('预测结果:', result.prediction.fault_type);
            console.log('置信度:', result.prediction.confidence);
            console.log('详细概率:', result.probabilities);
        } else {
            console.error('预测失败:', result.error);
        }
      
        return result;
    } catch (error) {
        console.error('请求失败:', error);
    }
}

// 健康检查
async function checkHealth() {
    try {
        const response = await fetch('http://localhost:5000/health');
        const result = await response.json();
        console.log('服务状态:', result.status);
        console.log('模型已加载:', result.model_loaded);
    } catch (error) {
        console.error('健康检查失败:', error);
    }
}
```

**Python示例:**

```python
import requests
import json

# 单次预测
def predict_single(sequence_data):
    url = "http://localhost:5000/predict"
    payload = {"sequence": sequence_data}
  
    try:
        response = requests.post(url, json=payload)
        result = response.json()
      
        if result['success']:
            print(f"预测结果: {result['prediction']['fault_type']}")
            print(f"置信度: {result['prediction']['confidence']}")
        else:
            print(f"预测失败: {result['error']}")
          
        return result
    except Exception as e:
        print(f"请求失败: {e}")
        return None

# 使用示例
if __name__ == "__main__":
    # 创建测试数据 (1024个随机数)
    import numpy as np
    test_data = np.random.randn(1024).tolist()
  
    # 调用预测接口
    result = predict_single(test_data)
```

## 文件结构

```
fault_diagnosis/
├── requirements.txt          # 完整依赖列表
├── requirements-simple.txt   # 核心依赖
├── INSTALL.md               # 安装指南
├── test_install.py          # 环境验证脚本
├── test_api.py              # API接口测试脚本
├── fault_cnn_model.pth      # 训练好的模型
├── infer_api.py            # Flask API服务
├── test_model.py           # 模型测试脚本
├── my.ipynb                # Jupyter notebook
└── dataset/                # 数据集目录
    └── 600/
        └── ib600_2_new.csv # 测试数据
```

## 常见问题

### Q1: PyTorch安装失败

**A:** 请访问 [PyTorch官网](https://pytorch.org/) 获取适合您系统的安装命令

### Q2: CUDA版本不匹配

**A:** 使用以下命令检查CUDA版本：

```bash
nvidia-smi
```

然后安装对应版本的PyTorch

### Q3: 内存不足

**A:** 确保系统有足够的RAM，或者在推理时使用较小的batch size

### Q4: 模型文件不存在

**A:** 确保 `fault_cnn_model.pth` 文件在项目根目录

### Q5: API服务启动失败

**A:** 检查以下几点：

- 确保端口5000未被占用
- 模型文件是否存在
- 依赖包是否正确安装
- 查看控制台错误信息

### Q6: API请求失败

**A:** 常见解决方案：

- 检查服务是否正常运行 (`GET /health`)
- 确保数据格式正确 (1024长度的数组)
- 检查Content-Type设置为application/json
- 验证网络连接

### Q7: 跨域请求被阻止

**A:** 项目已配置Flask-CORS，如果仍有问题：

- 检查Flask-CORS是否正确安装
- 确保前端请求包含正确的headers
- 可以尝试使用代理或修改CORS配置

### Q8: 预测结果不准确

**A:** 可能的原因：

- 输入数据质量问题
- 数据预处理不当
- 模型可能需要重新训练
- 检查数据是否在正确的范围内

### Q9: 如何快速测试API功能

**A:** 使用提供的测试脚本：

```bash
# 1. 启动API服务
python infer_api.py

# 2. 另开终端运行测试
python test_api.py
```

测试脚本会自动验证所有API接口的功能

## 技术支持

如果遇到问题，请检查：

1. Python版本是否为3.9或更高版本
2. 依赖包是否完整安装
3. 模型文件是否存在
4. 数据文件路径是否正确
5. API服务是否正常运行
6. 网络连接是否正常

### 版本说明

- 当前项目基于Python 3.9开发和测试
- 推荐使用Python 3.9.x版本以获得最佳兼容性
- 如果使用其他Python版本，可能需要调整部分依赖包的版本

### 调试技巧

1. 使用 `python test_install.py` 验证环境
2. 检查 `python infer_api.py` 启动日志
3. 使用 `python test_api.py` 全面测试API功能
4. 使用 `curl` 手动测试特定接口
5. 查看浏览器开发者工具的网络请求
6. 检查服务器日志获取详细错误信息

### 快速诊断流程

```bash
# 1. 验证环境
python test_install.py

# 2. 启动API服务
python infer_api.py

# 3. 测试API功能
python test_api.py

# 4. 如果有问题，查看日志
# 检查infer_api.py的控制台输出
```
