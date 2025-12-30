# 🔍 图像检测API完整接口文档

> **版本**: v1.0  
> **基础URL**: `http://127.0.0.1:5000/api/image-detection`  
> **更新时间**: 2025年1月18日  
> **基于**: YOLO深度学习模型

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

- ✅ **YOLO目标检测**: 基于最新YOLO模型，支持实时目标检测
- ✅ **多格式支持**: 支持JPG、PNG、BMP、TIFF、GIF等主流图像格式
- ✅ **单张/批量检测**: 支持单张图像和批量图像处理
- ✅ **参数可调**: 置信度阈值、IOU阈值可自定义
- ✅ **结果可视化**: 自动生成带检测框的标注图像
- ✅ **Base64输出**: 标注图像支持Base64编码输出
- ✅ **高性能**: 支持GPU加速，CPU兼容
- ✅ **RESTful API**: 标准的REST接口设计

### 技术架构

```
前端应用 → Flask API → YOLO检测器 → 检测结果
    ↓           ↓            ↓           ↓
  图像上传   参数验证    目标检测    结果处理
```

### 模型信息

- **模型路径**: `Yolo/best.pt`
- **模型类型**: YOLO (YOLOv8/YOLOv5自适应)
- **运行设备**: 自动检测 (CUDA/CPU)
- **检测类别**: 根据训练数据集确定 (当前支持: break等)
- **输入尺寸**: 自适应处理

## 🚀 快速开始

### 1. 环境要求

```bash
# Python 版本
Python >= 3.8

# 核心依赖
Flask >= 2.0.0
torch >= 1.9.0
ultralytics >= 8.0.0
opencv-python >= 4.5.0
Pillow >= 8.0.0
numpy >= 1.21.0
```

### 2. 启动服务

```bash
# 启动Flask应用
python app.py

# 服务将在以下地址启动
# http://127.0.0.1:5000
```

### 3. 快速测试

```bash
# 健康检查
curl -X GET http://127.0.0.1:5000/api/image-detection/health

# 运行完整测试
python test_image_detection.py
```

### 4. 验证安装

成功安装后，健康检查应返回：
```json
{
    "success": true,
    "service_status": "图像检测服务正常",
    "model_info": {
        "model_type": "YOLO",
        "device": "cpu",
        "classes": ["break"],
        "class_count": 1
    }
}
```

## 📚 API接口

### 接口概览

| 接口 | 方法 | 功能 | 说明 |
|------|------|------|------|
| `/health` | GET | 健康检查 | 获取服务状态和模型信息 |
| `/model-info` | GET | 模型信息 | 获取详细模型参数 |
| `/detect` | POST | 单张检测 | 检测单张图像中的目标 |
| `/batch-detect` | POST | 批量检测 | 批量处理多张图像 |
| `/test` | GET | 测试端点 | 快速测试接口可用性 |

---

## 🔍 详细接口说明

### 1. 健康检查接口

**接口**: `GET /api/image-detection/health`

**功能**: 检查图像检测服务状态和模型加载情况

**请求参数**: 无

**响应示例**:
```json
{
    "success": true,
    "service_status": "图像检测服务正常",
    "timestamp": "2025-01-18T10:30:00.000000",
    "model_info": {
        "model_path": "Yolo/best.pt",
        "device": "cpu",
        "model_type": "YOLO",
        "classes": ["break"],
        "class_count": 1
    },
    "supported_formats": ["jpg", "jpeg", "png", "bmp", "tiff"],
    "endpoints": {
        "detect": "/api/image-detection/detect",
        "batch_detect": "/api/image-detection/batch-detect",
        "model_info": "/api/image-detection/model-info"
    }
}
```

**前端使用**:
```javascript
const checkHealth = async () => {
    const response = await fetch('/api/image-detection/health');
    const data = await response.json();
    
    if (data.success) {
        console.log('服务状态:', data.service_status);
        console.log('支持的格式:', data.supported_formats);
        console.log('模型设备:', data.model_info.device);
    }
};
```

---

### 2. 模型信息接口

**接口**: `GET /api/image-detection/model-info`

**功能**: 获取YOLO模型的详细信息

**请求参数**: 无

**响应示例**:
```json
{
    "success": true,
    "timestamp": "2025-01-18T10:30:00.000000",
    "model_info": {
        "model_path": "Yolo/best.pt",
        "model_type": "YOLO",
        "device": "cpu",
        "classes": ["break"],
        "class_count": 1,
        "input_size": "auto",
        "precision": "fp32"
    }
}
```

---

### 3. 单张图像检测接口

**接口**: `POST /api/image-detection/detect`

**功能**: 检测单张图像中的目标对象

**请求参数**:

**表单参数**:
- `image` (file, 必需): 要检测的图像文件
- `confidence` (float, 可选): 置信度阈值，范围 0.0-1.0，默认 0.5
- `iou_threshold` (float, 可选): IOU阈值，范围 0.0-1.0，默认 0.5
- `save_result` (boolean, 可选): 是否生成标注图像，默认 true

**支持的文件格式**: JPG、JPEG、PNG、BMP、TIFF、GIF

**请求示例**:

```bash
# cURL 示例
curl -X POST http://127.0.0.1:5000/api/image-detection/detect \
  -F "image=@path/to/your/image.jpg" \
  -F "confidence=0.6" \
  -F "iou_threshold=0.5" \
  -F "save_result=true"
```

```python
# Python requests 示例
import requests

url = "http://127.0.0.1:5000/api/image-detection/detect"

with open('image.jpg', 'rb') as f:
    files = {'image': f}
    data = {
        'confidence': 0.6,
        'iou_threshold': 0.5,
        'save_result': 'true'
    }
    response = requests.post(url, files=files, data=data)
    result = response.json()
```

**响应示例**:
```json
{
    "success": true,
    "timestamp": "2025-01-18T10:30:00.000000",
    "device": "cpu",
    "image_info": {
        "height": 640,
        "width": 480,
        "channels": 3
    },
    "detections": [
        {
            "class_id": 0,
            "class_name": "break",
            "confidence": 0.8765,
            "bbox": {
                "x1": 100.25,
                "y1": 150.30,
                "x2": 200.75,
                "y2": 400.90,
                "width": 100.50,
                "height": 250.60
            }
        }
    ],
    "summary": {
        "total_objects": 1,
        "confidence_stats": {
            "min": 0.8765,
            "max": 0.8765,
            "avg": 0.8765
        },
        "class_counts": {
            "break": 1
        }
    },
    "annotated_image_base64": "data:image/jpeg;base64,/9j/4AAQ...",
    "api_info": {
        "processing_time": 0.214,
        "endpoint": "/api/image-detection/detect",
        "parameters": {
            "confidence": 0.6,
            "iou_threshold": 0.5,
            "save_result": true
        },
        "file_info": {
            "filename": "image.jpg",
            "content_type": "image/jpeg"
        }
    }
}
```

**响应字段说明**:

| 字段 | 类型 | 说明 |
|------|------|------|
| `success` | boolean | 请求是否成功 |
| `timestamp` | string | 处理时间戳 |
| `device` | string | 模型运行设备 (cpu/cuda) |
| `image_info` | object | 图像基本信息 |
| `detections` | array | 检测结果列表 |
| `summary` | object | 检测结果统计 |
| `annotated_image_base64` | string | 标注图像的Base64编码 |
| `api_info` | object | API处理信息 |

**检测对象字段说明**:

| 字段 | 类型 | 说明 |
|------|------|------|
| `class_id` | integer | 类别ID |
| `class_name` | string | 类别名称 |
| `confidence` | float | 检测置信度 |
| `bbox` | object | 边界框坐标信息 |

---

### 4. 批量图像检测接口

**接口**: `POST /api/image-detection/batch-detect`

**功能**: 批量检测多张图像中的目标对象

**请求参数**:

**表单参数**:
- `images` (file[], 必需): 要检测的图像文件列表
- `confidence` (float, 可选): 置信度阈值，默认 0.5
- `iou_threshold` (float, 可选): IOU阈值，默认 0.5
- `save_result` (boolean, 可选): 是否生成标注图像，默认 false

**限制**: 最多同时处理10个文件

**请求示例**:

```python
import requests

url = "http://127.0.0.1:5000/api/image-detection/batch-detect"

files = [
    ('images', open('image1.jpg', 'rb')),
    ('images', open('image2.jpg', 'rb')),
    ('images', open('image3.jpg', 'rb'))
]

data = {
    'confidence': 0.5,
    'iou_threshold': 0.5,
    'save_result': 'false'
}

response = requests.post(url, files=files, data=data)

# 关闭文件
for _, file in files:
    file.close()

result = response.json()
```

**响应示例**:
```json
{
    "success": true,
    "timestamp": "2025-01-18T10:30:00.000000",
    "batch_info": {
        "total_files": 3,
        "processed_files": 3,
        "failed_files": 0,
        "processing_time": 0.672
    },
    "results": [
        {
            "success": true,
            "file_info": {
                "filename": "image1.jpg",
                "index": 1
            },
            "detections": [
                {
                    "class_id": 0,
                    "class_name": "break",
                    "confidence": 0.8765,
                    "bbox": {
                        "x1": 100.25,
                        "y1": 150.30,
                        "x2": 200.75,
                        "y2": 400.90
                    }
                }
            ],
            "summary": {
                "total_objects": 1
            }
        }
    ],
    "failed_results": [],
    "summary": {
        "total_objects": 1,
        "class_counts": {
            "break": 1
        }
    }
}
```

---

### 5. 测试接口

**接口**: `GET /api/image-detection/test`

**功能**: 快速测试图像检测服务是否可用

**请求参数**: 无

**响应示例**:
```json
{
    "success": true,
    "message": "图像检测API测试成功",
    "timestamp": "2025-01-18T10:30:00.000000",
    "detector_available": true
}
```

---

## 📝 请求格式

### Content-Type

所有POST请求需要使用 `multipart/form-data` 格式：

```javascript
const formData = new FormData();
formData.append('image', fileInput.files[0]);
formData.append('confidence', '0.6');
formData.append('save_result', 'true');

fetch('/api/image-detection/detect', {
    method: 'POST',
    body: formData
});
```

### 参数验证规则

| 参数 | 类型 | 范围 | 默认值 | 说明 |
|------|------|------|--------|------|
| `confidence` | float | 0.0-1.0 | 0.5 | 置信度阈值 |
| `iou_threshold` | float | 0.0-1.0 | 0.5 | IOU阈值 |
| `save_result` | boolean | true/false | true | 是否生成标注图像 |

## 📊 响应格式

### 统一响应结构

```json
{
    "success": boolean,     // 请求是否成功
    "timestamp": string,    // 处理时间戳
    "data": object,        // 响应数据
    "error": string        // 错误信息（仅在失败时）
}
```

### 检测结果结构

```json
{
    "detections": [
        {
            "class_id": 0,
            "class_name": "break",
            "confidence": 0.8765,
            "bbox": {
                "x1": 100.25,      // 左上角X坐标
                "y1": 150.30,      // 左上角Y坐标
                "x2": 200.75,      // 右下角X坐标
                "y2": 400.90,      // 右下角Y坐标
                "width": 100.50,   // 边界框宽度
                "height": 250.60   // 边界框高度
            }
        }
    ],
    "summary": {
        "total_objects": 1,
        "confidence_stats": {
            "min": 0.8765,
            "max": 0.8765,
            "avg": 0.8765
        },
        "class_counts": {
            "break": 1
        }
    }
}
```

## 🌐 前端集成

### JavaScript原生实现

```javascript
class ImageDetectionAPI {
    constructor(baseURL = 'http://127.0.0.1:5000/api/image-detection') {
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

    // 单张图像检测
    async detectImage(file, options = {}) {
        const formData = new FormData();
        formData.append('image', file);
        
        // 设置参数
        const {
            confidence = 0.5,
            iou_threshold = 0.5,
            save_result = true
        } = options;
        
        formData.append('confidence', confidence.toString());
        formData.append('iou_threshold', iou_threshold.toString());
        formData.append('save_result', save_result.toString());

        try {
            const response = await fetch(`${this.baseURL}/detect`, {
                method: 'POST',
                body: formData
            });
            
            return await response.json();
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // 批量图像检测
    async batchDetect(files, options = {}) {
        const formData = new FormData();
        
        // 添加多个文件
        files.forEach(file => {
            formData.append('images', file);
        });
        
        // 设置参数
        const {
            confidence = 0.5,
            iou_threshold = 0.5,
            save_result = false
        } = options;
        
        formData.append('confidence', confidence.toString());
        formData.append('iou_threshold', iou_threshold.toString());
        formData.append('save_result', save_result.toString());

        try {
            const response = await fetch(`${this.baseURL}/batch-detect`, {
                method: 'POST',
                body: formData
            });
            
            return await response.json();
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
}

// 使用示例
const api = new ImageDetectionAPI();

// 检查服务状态
api.checkHealth().then(result => {
    console.log('服务状态:', result);
});

// 检测图像
const fileInput = document.getElementById('fileInput');
fileInput.addEventListener('change', async (event) => {
    const file = event.target.files[0];
    if (file) {
        const result = await api.detectImage(file, {
            confidence: 0.6,
            save_result: true
        });
        
        if (result.success) {
            console.log('检测结果:', result.detections);
            console.log('检测到对象数量:', result.summary.total_objects);
            
            // 显示标注图像
            if (result.annotated_image_base64) {
                const img = document.getElementById('resultImage');
                img.src = result.annotated_image_base64;
            }
        } else {
            console.error('检测失败:', result.error);
        }
    }
});
```

### HTML示例页面

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>图像检测系统</title>
    <style>
        .container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 20px;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }
        
        .upload-section {
            border: 2px dashed #ccc;
            border-radius: 10px;
            padding: 40px;
            text-align: center;
            margin-bottom: 30px;
            transition: border-color 0.3s;
        }
        
        .upload-section:hover {
            border-color: #007bff;
        }
        
        .file-input {
            margin: 20px 0;
        }
        
        .parameters {
            display: flex;
            gap: 20px;
            justify-content: center;
            margin: 20px 0;
            flex-wrap: wrap;
        }
        
        .parameter-group {
            display: flex;
            flex-direction: column;
            align-items: center;
        }
        
        .parameter-group label {
            margin-bottom: 5px;
            font-weight: bold;
        }
        
        .slider {
            width: 150px;
        }
        
        .detect-btn {
            background: #007bff;
            color: white;
            border: none;
            padding: 12px 30px;
            border-radius: 25px;
            cursor: pointer;
            font-size: 16px;
            transition: background 0.3s;
        }
        
        .detect-btn:hover {
            background: #0056b3;
        }
        
        .detect-btn:disabled {
            background: #ccc;
            cursor: not-allowed;
        }
        
        .results {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 30px;
            margin-top: 30px;
        }
        
        .original-image, .result-image {
            text-align: center;
        }
        
        .original-image img, .result-image img {
            max-width: 100%;
            max-height: 400px;
            border: 1px solid #ddd;
            border-radius: 10px;
            box-shadow: 0 4px 8px rgba(0,0,0,0.1);
        }
        
        .detection-info {
            grid-column: 1 / -1;
            background: #f8f9fa;
            padding: 20px;
            border-radius: 10px;
            margin-top: 20px;
        }
        
        .detection-stats {
            display: flex;
            gap: 30px;
            justify-content: center;
            margin-bottom: 20px;
        }
        
        .stat-item {
            text-align: center;
        }
        
        .stat-value {
            font-size: 24px;
            font-weight: bold;
            color: #007bff;
        }
        
        .stat-label {
            font-size: 14px;
            color: #666;
        }
        
        .detection-list {
            background: white;
            border-radius: 8px;
            padding: 15px;
            margin-top: 15px;
        }
        
        .detection-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 10px;
            border-bottom: 1px solid #eee;
        }
        
        .detection-item:last-child {
            border-bottom: none;
        }
        
        .class-name {
            font-weight: bold;
            color: #333;
        }
        
        .confidence {
            background: #28a745;
            color: white;
            padding: 4px 8px;
            border-radius: 12px;
            font-size: 12px;
        }
        
        .loading {
            display: inline-block;
            width: 20px;
            height: 20px;
            border: 3px solid #f3f3f3;
            border-top: 3px solid #3498db;
            border-radius: 50%;
            animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
        
        .error {
            background: #f8d7da;
            color: #721c24;
            padding: 15px;
            border-radius: 8px;
            margin: 15px 0;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🔍 图像检测系统</h1>
        
        <div class="upload-section">
            <h3>选择要检测的图像</h3>
            <input type="file" id="imageFile" accept="image/*" class="file-input">
            
            <div class="parameters">
                <div class="parameter-group">
                    <label>置信度阈值</label>
                    <input type="range" id="confidence" class="slider" min="0" max="1" step="0.1" value="0.5">
                    <span id="confidenceValue">0.5</span>
                </div>
                
                <div class="parameter-group">
                    <label>IOU阈值</label>
                    <input type="range" id="iouThreshold" class="slider" min="0" max="1" step="0.1" value="0.5">
                    <span id="iouValue">0.5</span>
                </div>
                
                <div class="parameter-group">
                    <label>
                        <input type="checkbox" id="saveResult" checked>
                        生成标注图像
                    </label>
                </div>
            </div>
            
            <button id="detectBtn" class="detect-btn">
                🚀 开始检测
            </button>
        </div>

        <div id="results" class="results" style="display: none;">
            <div class="original-image">
                <h3>原始图像</h3>
                <img id="originalImage" alt="原始图像">
            </div>
            
            <div class="result-image">
                <h3>检测结果</h3>
                <img id="resultImage" alt="检测结果">
            </div>
            
            <div class="detection-info">
                <div class="detection-stats">
                    <div class="stat-item">
                        <div class="stat-value" id="totalObjects">0</div>
                        <div class="stat-label">检测到的目标</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-value" id="processingTime">0</div>
                        <div class="stat-label">处理时间(秒)</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-value" id="avgConfidence">0</div>
                        <div class="stat-label">平均置信度</div>
                    </div>
                </div>
                
                <div id="detectionList" class="detection-list"></div>
            </div>
        </div>

        <div id="error" class="error" style="display: none;"></div>
    </div>

    <script>
        // API类实例
        const api = new ImageDetectionAPI();
        
        // DOM元素
        const imageFile = document.getElementById('imageFile');
        const confidence = document.getElementById('confidence');
        const iouThreshold = document.getElementById('iouThreshold');
        const saveResult = document.getElementById('saveResult');
        const detectBtn = document.getElementById('detectBtn');
        const results = document.getElementById('results');
        const error = document.getElementById('error');
        
        // 参数值显示
        const confidenceValue = document.getElementById('confidenceValue');
        const iouValue = document.getElementById('iouValue');
        
        // 结果元素
        const originalImage = document.getElementById('originalImage');
        const resultImage = document.getElementById('resultImage');
        const totalObjects = document.getElementById('totalObjects');
        const processingTime = document.getElementById('processingTime');
        const avgConfidence = document.getElementById('avgConfidence');
        const detectionList = document.getElementById('detectionList');
        
        // 事件监听
        confidence.addEventListener('input', () => {
            confidenceValue.textContent = confidence.value;
        });
        
        iouThreshold.addEventListener('input', () => {
            iouValue.textContent = iouThreshold.value;
        });
        
        imageFile.addEventListener('change', (event) => {
            const file = event.target.files[0];
            if (file) {
                // 显示原始图像
                const reader = new FileReader();
                reader.onload = (e) => {
                    originalImage.src = e.target.result;
                };
                reader.readAsDataURL(file);
            }
        });
        
        detectBtn.addEventListener('click', async () => {
            const file = imageFile.files[0];
            if (!file) {
                showError('请选择一个图像文件');
                return;
            }
            
            // 显示加载状态
            detectBtn.innerHTML = '<span class="loading"></span> 检测中...';
            detectBtn.disabled = true;
            hideError();
            results.style.display = 'none';
            
            try {
                const result = await api.detectImage(file, {
                    confidence: parseFloat(confidence.value),
                    iou_threshold: parseFloat(iouThreshold.value),
                    save_result: saveResult.checked
                });
                
                if (result.success) {
                    displayResults(result);
                } else {
                    showError('检测失败: ' + result.error);
                }
            } catch (err) {
                showError('网络错误: ' + err.message);
            } finally {
                detectBtn.innerHTML = '🚀 开始检测';
                detectBtn.disabled = false;
            }
        });
        
        function displayResults(result) {
            // 显示检测结果
            results.style.display = 'grid';
            
            // 显示标注图像
            if (result.annotated_image_base64) {
                resultImage.src = result.annotated_image_base64;
            } else {
                resultImage.src = originalImage.src;
            }
            
            // 显示统计信息
            totalObjects.textContent = result.summary.total_objects;
            processingTime.textContent = result.api_info.processing_time;
            avgConfidence.textContent = 
                result.summary.confidence_stats ? 
                (result.summary.confidence_stats.avg * 100).toFixed(1) + '%' : 
                '0%';
            
            // 显示检测详情
            detectionList.innerHTML = '';
            if (result.detections && result.detections.length > 0) {
                result.detections.forEach((detection, index) => {
                    const item = document.createElement('div');
                    item.className = 'detection-item';
                    item.innerHTML = `
                        <span class="class-name">${detection.class_name}</span>
                        <span class="confidence">${(detection.confidence * 100).toFixed(1)}%</span>
                    `;
                    detectionList.appendChild(item);
                });
            } else {
                detectionList.innerHTML = '<p style="text-align: center; color: #666;">未检测到目标</p>';
            }
        }
        
        function showError(message) {
            error.textContent = message;
            error.style.display = 'block';
        }
        
        function hideError() {
            error.style.display = 'none';
        }
        
        // 页面加载时检查服务状态
        window.addEventListener('load', async () => {
            try {
                const health = await api.checkHealth();
                if (!health.success) {
                    showError('图像检测服务不可用: ' + health.error);
                }
            } catch (err) {
                showError('无法连接到检测服务');
            }
        });
    </script>
</body>
</html>
```

### React组件示例

```jsx
import React, { useState, useCallback } from 'react';

const ImageDetection = () => {
    const [file, setFile] = useState(null);
    const [confidence, setConfidence] = useState(0.5);
    const [iouThreshold, setIouThreshold] = useState(0.5);
    const [saveResult, setSaveResult] = useState(true);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);

    const api = new ImageDetectionAPI();

    const handleFileSelect = useCallback((event) => {
        const selectedFile = event.target.files[0];
        setFile(selectedFile);
        setResult(null);
        setError(null);
    }, []);

    const handleDetect = useCallback(async () => {
        if (!file) {
            setError('请选择图像文件');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const detectionResult = await api.detectImage(file, {
                confidence,
                iou_threshold: iouThreshold,
                save_result: saveResult
            });

            if (detectionResult.success) {
                setResult(detectionResult);
            } else {
                setError('检测失败: ' + detectionResult.error);
            }
        } catch (err) {
            setError('网络错误: ' + err.message);
        } finally {
            setLoading(false);
        }
    }, [file, confidence, iouThreshold, saveResult]);

    return (
        <div className="image-detection">
            <h2>图像检测</h2>
            
            <div className="upload-section">
                <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleFileSelect}
                />
                
                <div className="parameters">
                    <label>
                        置信度: {confidence}
                        <input 
                            type="range" 
                            min="0" 
                            max="1" 
                            step="0.1" 
                            value={confidence}
                            onChange={(e) => setConfidence(parseFloat(e.target.value))}
                        />
                    </label>
                    
                    <label>
                        IOU阈值: {iouThreshold}
                        <input 
                            type="range" 
                            min="0" 
                            max="1" 
                            step="0.1" 
                            value={iouThreshold}
                            onChange={(e) => setIouThreshold(parseFloat(e.target.value))}
                        />
                    </label>
                    
                    <label>
                        <input 
                            type="checkbox" 
                            checked={saveResult}
                            onChange={(e) => setSaveResult(e.target.checked)}
                        />
                        生成标注图像
                    </label>
                </div>
                
                <button 
                    onClick={handleDetect} 
                    disabled={!file || loading}
                >
                    {loading ? '检测中...' : '开始检测'}
                </button>
            </div>

            {error && (
                <div className="error">
                    {error}
                </div>
            )}

            {result && (
                <div className="results">
                    <div className="stats">
                        <p>检测到目标: {result.summary.total_objects} 个</p>
                        <p>处理时间: {result.api_info.processing_time}s</p>
                    </div>
                    
                    {result.annotated_image_base64 && (
                        <div className="annotated-image">
                            <h3>检测结果</h3>
                            <img 
                                src={result.annotated_image_base64}
                                alt="检测结果"
                                style={{ maxWidth: '100%' }}
                            />
                        </div>
                    )}
                    
                    {result.detections.length > 0 && (
                        <div className="detections">
                            <h3>检测详情</h3>
                            {result.detections.map((detection, index) => (
                                <div key={index} className="detection-item">
                                    <span>{detection.class_name}</span>
                                    <span>{(detection.confidence * 100).toFixed(1)}%</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default ImageDetection;
```

---

## ❌ 错误处理

### HTTP状态码

| 状态码 | 说明 |
|--------|------|
| 200 | 请求成功 |
| 400 | 请求参数错误 |
| 404 | 接口不存在 |
| 413 | 文件过大 |
| 500 | 服务器内部错误 |
| 503 | 服务不可用 |

### 常见错误类型

#### 1. 服务不可用
```json
{
    "success": false,
    "error": "无法加载YOLO检测器模块",
    "service_status": "检测器不可用"
}
```

**解决方案**:
- 检查模型文件是否存在: `Yolo/best.pt`
- 确认依赖库已安装: `ultralytics`, `torch`
- 查看服务器日志获取详细错误信息

#### 2. 文件格式错误
```json
{
    "success": false,
    "error": "不支持的文件格式。支持的格式: jpg, jpeg, png, bmp, tiff, gif"
}
```

#### 3. 参数范围错误
```json
{
    "success": false,
    "error": "置信度阈值必须在0.0-1.0之间"
}
```

#### 4. 文件过大
```json
{
    "success": false,
    "error": "文件过大，最大支持100MB"
}
```

#### 5. 批量处理限制
```json
{
    "success": false,
    "error": "批量处理最多支持10个文件"
}
```

### 错误处理最佳实践

```javascript
async function safeDetectImage(file, options) {
    try {
        // 前端参数验证
        if (!file) {
            throw new Error('请选择图像文件');
        }
        
        if (file.size > 100 * 1024 * 1024) { // 100MB
            throw new Error('文件过大，最大支持100MB');
        }
        
        const allowedTypes = ['image/jpeg', 'image/png', 'image/bmp', 'image/tiff', 'image/gif'];
        if (!allowedTypes.includes(file.type)) {
            throw new Error('不支持的文件格式');
        }
        
        // 调用API
        const result = await api.detectImage(file, options);
        
        if (!result.success) {
            throw new Error(result.error);
        }
        
        return result;
        
    } catch (error) {
        console.error('图像检测错误:', error);
        
        // 根据错误类型进行不同处理
        if (error.message.includes('网络')) {
            // 网络错误，可以重试
            return { success: false, error: '网络连接失败，请重试', retryable: true };
        } else if (error.message.includes('格式')) {
            // 格式错误，不可重试
            return { success: false, error: error.message, retryable: false };
        } else {
            // 其他错误
            return { success: false, error: error.message, retryable: false };
        }
    }
}
```

---

## ⚡ 性能优化

### 1. 客户端优化

#### 图像预处理
```javascript
// 图像压缩
function compressImage(file, maxWidth = 1920, quality = 0.8) {
    return new Promise((resolve) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();
        
        img.onload = () => {
            // 计算新尺寸
            let { width, height } = img;
            if (width > maxWidth) {
                height = (height * maxWidth) / width;
                width = maxWidth;
            }
            
            canvas.width = width;
            canvas.height = height;
            
            // 绘制并压缩
            ctx.drawImage(img, 0, 0, width, height);
            canvas.toBlob(resolve, 'image/jpeg', quality);
        };
        
        img.src = URL.createObjectURL(file);
    });
}

// 使用示例
const originalFile = fileInput.files[0];
const compressedFile = await compressImage(originalFile);
const result = await api.detectImage(compressedFile);
```

#### 批量处理优化
```javascript
// 分批处理大量图像
async function batchDetectLarge(files, batchSize = 5) {
    const results = [];
    
    for (let i = 0; i < files.length; i += batchSize) {
        const batch = files.slice(i, i + batchSize);
        const batchResult = await api.batchDetect(batch);
        
        if (batchResult.success) {
            results.push(...batchResult.results);
        }
        
        // 进度回调
        console.log(`处理进度: ${Math.min(i + batchSize, files.length)}/${files.length}`);
    }
    
    return results;
}
```

### 2. 服务器端优化

#### 模型缓存
服务器会自动缓存已加载的模型，避免重复加载：

```python
# 模型单例模式
def get_detector():
    global _detector_instance
    if _detector_instance is None:
        _detector_instance = YOLODetector()
    return _detector_instance
```

#### GPU加速
系统会自动检测并使用GPU加速：

```python
# 自动设备选择
self.device = 'cuda' if torch.cuda.is_available() else 'cpu'
```

### 3. 性能监控

```javascript
// 检测性能监控
class PerformanceMonitor {
    constructor() {
        this.stats = {
            totalRequests: 0,
            successfulRequests: 0,
            totalProcessingTime: 0,
            averageProcessingTime: 0
        };
    }
    
    recordDetection(result) {
        this.stats.totalRequests++;
        
        if (result.success) {
            this.stats.successfulRequests++;
            this.stats.totalProcessingTime += result.api_info.processing_time;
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
const monitor = new PerformanceMonitor();

// 在每次检测后记录
const result = await api.detectImage(file);
monitor.recordDetection(result);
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
# 创建虚拟环境
python -m venv venv
source venv/bin/activate  # Linux/macOS
# venv\Scripts\activate   # Windows

# 安装依赖
pip install -r requirements.txt

# 核心依赖列表
pip install flask>=2.0.0
pip install torch>=1.9.0
pip install ultralytics>=8.0.0
pip install opencv-python>=4.5.0
pip install Pillow>=8.0.0
pip install numpy>=1.21.0
pip install flask-cors>=3.0.0
```

### 2. 模型部署

#### 模型文件准备
```bash
# 创建模型目录
mkdir -p Yolo

# 将训练好的YOLO模型文件放入目录
# Yolo/best.pt
```

#### 模型格式要求
- **文件格式**: `.pt` (PyTorch格式)
- **模型类型**: YOLOv5/YOLOv8兼容
- **输入格式**: RGB图像
- **类别文件**: 模型自包含类别信息

### 3. 服务启动

#### 开发环境
```bash
# 启动开发服务器
python app.py

# 默认配置
# 地址: http://127.0.0.1:5000
# 调试: True
```

#### 生产环境
```bash
# 使用Gunicorn
pip install gunicorn

# 启动生产服务器
gunicorn -w 4 -b 0.0.0.0:5000 --timeout 300 app:app

# 参数说明:
# -w 4: 4个工作进程
# -b 0.0.0.0:5000: 绑定所有网卡，端口5000
# --timeout 300: 请求超时300秒
```

#### Docker部署
```dockerfile
FROM python:3.9-slim

WORKDIR /app

# 安装系统依赖
RUN apt-get update && apt-get install -y \
    libgl1-mesa-glx \
    libglib2.0-0 \
    libsm6 \
    libxext6 \
    libxrender-dev \
    libgomp1 \
    && rm -rf /var/lib/apt/lists/*

# 复制并安装Python依赖
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 复制应用代码
COPY . .

# 暴露端口
EXPOSE 5000

# 启动命令
CMD ["gunicorn", "-w", "4", "-b", "0.0.0.0:5000", "--timeout", "300", "app:app"]
```

```bash
# 构建和运行Docker容器
docker build -t image-detection-api .
docker run -p 5000:5000 image-detection-api
```

### 4. 负载均衡

#### Nginx配置
```nginx
upstream image_detection {
    server 127.0.0.1:5001;
    server 127.0.0.1:5002;
    server 127.0.0.1:5003;
    server 127.0.0.1:5004;
}

server {
    listen 80;
    server_name your-domain.com;
    
    client_max_body_size 100M;
    
    location /api/image-detection/ {
        proxy_pass http://image_detection;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_timeout 300s;
    }
}
```

### 5. 监控和日志

#### 日志配置
```python
# logging.conf
import logging.config

LOGGING_CONFIG = {
    'version': 1,
    'disable_existing_loggers': False,
    'formatters': {
        'default': {
            'format': '%(asctime)s - %(name)s - %(levelname)s - %(message)s',
        },
    },
    'handlers': {
        'console': {
            'class': 'logging.StreamHandler',
            'formatter': 'default',
        },
        'file': {
            'class': 'logging.FileHandler',
            'filename': 'image_detection.log',
            'formatter': 'default',
        },
    },
    'root': {
        'level': 'INFO',
        'handlers': ['console', 'file'],
    },
}

logging.config.dictConfig(LOGGING_CONFIG)
```

#### 健康检查脚本
```bash
#!/bin/bash
# health_check.sh

API_URL="http://localhost:5000/api/image-detection/health"
RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" $API_URL)

if [ $RESPONSE -eq 200 ]; then
    echo "Service is healthy"
    exit 0
else
    echo "Service is unhealthy: HTTP $RESPONSE"
    exit 1
fi
```

---

## ❓ 常见问题

### Q1: 模型加载失败怎么办？

**症状**: 健康检查返回"无法加载YOLO检测器模块"

**解决步骤**:
1. 检查模型文件是否存在: `ls -la Yolo/best.pt`
2. 验证模型文件完整性: `file Yolo/best.pt`
3. 检查Python依赖: `pip list | grep ultralytics`
4. 查看详细错误日志

```bash
# 手动测试模型加载
python -c "
from ultralytics import YOLO
model = YOLO('Yolo/best.pt')
print('模型加载成功')
print('类别:', model.names)
"
```

### Q2: 检测速度很慢怎么优化？

**原因分析**:
- CPU运行模式，未使用GPU加速
- 图像尺寸过大
- 模型复杂度高

**优化方案**:
1. **启用GPU加速**:
```bash
# 检查CUDA可用性
python -c "import torch; print(torch.cuda.is_available())"

# 安装GPU版本PyTorch
pip install torch torchvision --index-url https://download.pytorch.org/whl/cu118
```

2. **图像预处理**:
```javascript
// 前端压缩图像
const compressedImage = await compressImage(originalFile, 1280, 0.8);
```

3. **服务器配置**:
```python
# 调整模型设置
model = YOLO('Yolo/best.pt')
model.conf = 0.6  # 提高置信度阈值
model.iou = 0.6   # 提高IOU阈值
```

### Q3: 检测结果不准确怎么办？

**可能原因**:
- 置信度阈值设置过低
- 图像质量问题
- 模型与检测目标不匹配

**解决方案**:
1. **调整参数**:
```javascript
// 提高置信度阈值
const result = await api.detectImage(file, {
    confidence: 0.7,  // 从0.5提高到0.7
    iou_threshold: 0.6
});
```

2. **图像质量优化**:
- 确保图像清晰度
- 检查光照条件
- 避免图像模糊

3. **模型重训练**:
- 收集更多训练数据
- 调整模型参数
- 增加数据增强

### Q4: 内存占用过高怎么处理？

**监控内存使用**:
```bash
# 查看进程内存使用
ps aux | grep python

# 实时监控
htop
```

**优化策略**:
1. **减少批量大小**:
```python
# 减少同时处理的图像数量
max_batch_size = 5  # 从10减少到5
```

2. **清理缓存**:
```python
# 在处理后清理GPU缓存
if torch.cuda.is_available():
    torch.cuda.empty_cache()
```

3. **进程重启**:
```bash
# 定期重启服务（可选）
# 在系统cron中设置定时重启
```

### Q5: 跨域问题怎么解决？

**症状**: 前端调用API时出现CORS错误

**解决方案**:
```python
# app.py中确保CORS配置
from flask_cors import CORS

app = Flask(__name__)
CORS(app, resources={
    r"/api/*": {
        "origins": ["http://localhost:3000", "https://your-domain.com"],
        "methods": ["GET", "POST"],
        "allow_headers": ["Content-Type"]
    }
})
```

**前端配置**:
```javascript
// 确保请求头正确
const response = await fetch('/api/image-detection/detect', {
    method: 'POST',
    body: formData,
    // 不要设置Content-Type，让浏览器自动处理
});
```

### Q6: 文件上传失败怎么处理？

**常见错误**:
1. **文件过大**: 调整服务器限制
```python
# app.py
app.config['MAX_CONTENT_LENGTH'] = 100 * 1024 * 1024  # 100MB
```

2. **格式不支持**: 检查文件类型
```javascript
const allowedTypes = ['image/jpeg', 'image/png', 'image/bmp', 'image/tiff'];
if (!allowedTypes.includes(file.type)) {
    throw new Error('不支持的文件格式');
}
```

3. **网络超时**: 调整超时设置
```javascript
const response = await fetch('/api/image-detection/detect', {
    method: 'POST',
    body: formData,
    timeout: 60000  // 60秒超时
});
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
tail -f image_detection.log

# 查看系统日志
journalctl -u your-service-name -f
```

### 性能监控
```bash
# 检查服务状态
curl -X GET http://127.0.0.1:5000/api/image-detection/health

# 监控系统资源
top -p $(pgrep -f "python.*app.py")
```

---

## 📄 更新日志

### v1.0 (2025-01-18)
- ✅ 初始版本发布
- ✅ 支持YOLO目标检测
- ✅ 单张和批量图像处理
- ✅ RESTful API设计
- ✅ 完整的错误处理
- ✅ 性能优化建议
- ✅ 部署指南

---

## 📜 许可证

本项目采用 MIT 许可证，详情请参见 LICENSE 文件。

---

*本文档会随着API更新而更新，请关注版本变更。* 