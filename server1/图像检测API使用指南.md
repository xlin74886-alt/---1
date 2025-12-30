# 🔍 图像检测API使用指南

> **版本**: v1.0  
> **更新时间**: 2025年7月1日  
> **基于**: YOLO模型的实时目标检测

## 📋 目录

- [系统概述](#系统概述)
- [API接口](#api接口)
- [使用示例](#使用示例)
- [返回格式](#返回格式)
- [错误处理](#错误处理)
- [性能优化](#性能优化)
- [前端集成](#前端集成)

## 📊 系统概述

### 🎯 功能特点

- ✅ **YOLO目标检测**: 基于最新YOLO模型，高精度实时检测
- ✅ **多格式支持**: 支持JPG、PNG、BMP、TIFF等主流图像格式
- ✅ **批量处理**: 支持单张和批量图像检测
- ✅ **结果可视化**: 自动生成带检测框的标注图像
- ✅ **参数可调**: 支持置信度和IOU阈值调节
- ✅ **跨域支持**: 完善的CORS配置，支持Web应用集成

### 🛠️ 技术架构

```
前端应用 → Flask API → YOLO检测器 → 检测结果
    ↓           ↓            ↓           ↓
  图像上传   参数验证    目标检测    结果处理
```

### 📁 模型信息

- **模型文件**: `Yolo/best.pt`
- **模型类型**: YOLOv8/YOLOv5 (自动识别)
- **运行设备**: 自动选择 (CUDA/CPU)
- **检测类别**: 根据训练数据集确定

## 🔗 API接口

### 基础地址
```
http://127.0.0.1:5000/api/image-detection
```

### 接口列表

| 接口 | 方法 | 功能 | 说明 |
|------|------|------|------|
| `/health` | GET | 健康检查 | 获取服务状态和模型信息 |
| `/model-info` | GET | 模型信息 | 获取详细模型参数 |
| `/detect` | POST | 单张检测 | 检测单张图像中的目标 |
| `/batch-detect` | POST | 批量检测 | 批量处理多张图像 |
| `/test` | GET | 测试端点 | 快速测试接口可用性 |

---

## 📝 详细接口说明

### 1. 健康检查接口

**接口**: `GET /api/image-detection/health`

**响应示例**:
```json
{
    "success": true,
    "service_status": "图像检测服务正常",
    "timestamp": "2025-07-01T12:00:00.000000",
    "model_info": {
        "model_path": "Yolo/best.pt",
        "device": "cuda",
        "model_type": "YOLO",
        "classes": ["person", "car", "truck", "..."],
        "class_count": 80
    },
    "supported_formats": ["jpg", "jpeg", "png", "bmp", "tiff"],
    "endpoints": {
        "detect": "/api/image-detection/detect",
        "batch_detect": "/api/image-detection/batch-detect",
        "model_info": "/api/image-detection/model-info"
    }
}
```

### 2. 单张图像检测接口

**接口**: `POST /api/image-detection/detect`

**请求参数**:
- `image` (文件): 要检测的图像文件 **(必需)**
- `confidence` (float): 置信度阈值 (0.0-1.0，默认0.5)
- `iou_threshold` (float): IOU阈值 (0.0-1.0，默认0.5)
- `save_result` (boolean): 是否生成标注图像 (默认true)

**请求示例**:
```python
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
```

**响应示例**:
```json
{
    "success": true,
    "timestamp": "2025-07-01T12:00:00.000000",
    "device": "cuda",
    "image_info": {
        "height": 640,
        "width": 480,
        "channels": 3
    },
    "detections": [
        {
            "class_id": 0,
            "class_name": "person",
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
            "person": 1
        }
    },
    "annotated_image_base64": "data:image/jpeg;base64,/9j/4AAQ...",
    "api_info": {
        "processing_time": 0.234,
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

### 3. 批量图像检测接口

**接口**: `POST /api/image-detection/batch-detect`

**请求参数**:
- `images` (文件列表): 要检测的图像文件列表 **(必需)**
- `confidence` (float): 置信度阈值 (0.0-1.0，默认0.5)
- `iou_threshold` (float): IOU阈值 (0.0-1.0，默认0.5)
- `save_result` (boolean): 是否生成标注图像 (默认false)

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
```

---

## 🎨 前端集成示例

### HTML表单上传

```html
<!DOCTYPE html>
<html>
<head>
    <title>图像检测</title>
</head>
<body>
    <form id="uploadForm" enctype="multipart/form-data">
        <div>
            <label>选择图像:</label>
            <input type="file" id="imageFile" accept="image/*" required>
        </div>
        
        <div>
            <label>置信度阈值:</label>
            <input type="range" id="confidence" min="0" max="1" step="0.1" value="0.5">
            <span id="confidenceValue">0.5</span>
        </div>
        
        <div>
            <label>
                <input type="checkbox" id="saveResult" checked>
                生成标注图像
            </label>
        </div>
        
        <button type="submit">检测图像</button>
    </form>

    <div id="results"></div>

    <script>
        document.getElementById('confidence').addEventListener('input', function() {
            document.getElementById('confidenceValue').textContent = this.value;
        });

        document.getElementById('uploadForm').addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const formData = new FormData();
            const fileInput = document.getElementById('imageFile');
            const confidence = document.getElementById('confidence').value;
            const saveResult = document.getElementById('saveResult').checked;
            
            if (!fileInput.files[0]) {
                alert('请选择图像文件');
                return;
            }
            
            formData.append('image', fileInput.files[0]);
            formData.append('confidence', confidence);
            formData.append('save_result', saveResult);
            
            try {
                const response = await fetch('http://127.0.0.1:5000/api/image-detection/detect', {
                    method: 'POST',
                    body: formData
                });
                
                const result = await response.json();
                displayResults(result);
                
            } catch (error) {
                console.error('检测失败:', error);
                alert('检测失败: ' + error.message);
            }
        });

        function displayResults(result) {
            const resultsDiv = document.getElementById('results');
            
            if (result.success) {
                let html = `
                    <h3>检测结果</h3>
                    <p>检测到 ${result.summary.total_objects} 个目标</p>
                    <p>处理时间: ${result.api_info.processing_time}s</p>
                `;
                
                if (result.detections.length > 0) {
                    html += '<h4>检测详情:</h4><ul>';
                    result.detections.forEach((det, i) => {
                        html += `<li>${det.class_name}: ${(det.confidence * 100).toFixed(1)}%</li>`;
                    });
                    html += '</ul>';
                }
                
                if (result.annotated_image_base64) {
                    html += `<h4>标注图像:</h4>
                             <img src="data:image/jpeg;base64,${result.annotated_image_base64}" 
                                  style="max-width: 600px; border: 1px solid #ccc;">`;
                }
                
                resultsDiv.innerHTML = html;
            } else {
                resultsDiv.innerHTML = `<p style="color: red;">检测失败: ${result.error}</p>`;
            }
        }
    </script>
</body>
</html>
```

### Vue.js组件示例

```vue
<template>
  <div class="image-detection">
    <div class="upload-section">
      <input 
        type="file" 
        @change="handleFileSelect" 
        accept="image/*"
        ref="fileInput"
      >
      
      <div class="parameters">
        <label>
          置信度: {{ confidence }}
          <input 
            type="range" 
            v-model="confidence" 
            min="0" 
            max="1" 
            step="0.1"
          >
        </label>
        
        <label>
          <input type="checkbox" v-model="saveResult">
          生成标注图像
        </label>
      </div>
      
      <button @click="detectImage" :disabled="!selectedFile || loading">
        {{ loading ? '检测中...' : '开始检测' }}
      </button>
    </div>

    <div v-if="result" class="results">
      <h3>检测结果</h3>
      <div class="stats">
        <p>检测到目标: {{ result.summary.total_objects }} 个</p>
        <p>处理时间: {{ result.api_info.processing_time }}s</p>
      </div>
      
      <div v-if="result.detections.length > 0" class="detections">
        <h4>检测详情:</h4>
        <div class="detection-list">
          <div 
            v-for="(detection, index) in result.detections" 
            :key="index"
            class="detection-item"
          >
            <span class="class-name">{{ detection.class_name }}</span>
            <span class="confidence">{{ (detection.confidence * 100).toFixed(1) }}%</span>
          </div>
        </div>
      </div>
      
      <div v-if="result.annotated_image_base64" class="annotated-image">
        <h4>标注图像:</h4>
        <img 
          :src="`data:image/jpeg;base64,${result.annotated_image_base64}`"
          class="result-image"
        >
      </div>
    </div>

    <div v-if="error" class="error">
      错误: {{ error }}
    </div>
  </div>
</template>

<script>
export default {
  name: 'ImageDetection',
  data() {
    return {
      selectedFile: null,
      confidence: 0.5,
      saveResult: true,
      loading: false,
      result: null,
      error: null
    }
  },
  methods: {
    handleFileSelect(event) {
      this.selectedFile = event.target.files[0];
      this.result = null;
      this.error = null;
    },
    
    async detectImage() {
      if (!this.selectedFile) return;
      
      this.loading = true;
      this.error = null;
      
      const formData = new FormData();
      formData.append('image', this.selectedFile);
      formData.append('confidence', this.confidence);
      formData.append('save_result', this.saveResult);
      
      try {
        const response = await fetch('http://127.0.0.1:5000/api/image-detection/detect', {
          method: 'POST',
          body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
          this.result = data;
        } else {
          this.error = data.error;
        }
        
      } catch (err) {
        this.error = '网络请求失败: ' + err.message;
      } finally {
        this.loading = false;
      }
    }
  }
}
</script>

<style scoped>
.image-detection {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.upload-section {
  border: 1px solid #ddd;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.parameters {
  margin: 15px 0;
}

.parameters label {
  display: block;
  margin: 10px 0;
}

.results {
  border: 1px solid #ddd;
  padding: 20px;
  border-radius: 8px;
}

.detection-item {
  display: flex;
  justify-content: space-between;
  padding: 5px 0;
  border-bottom: 1px solid #eee;
}

.result-image {
  max-width: 100%;
  border: 1px solid #ccc;
  border-radius: 4px;
}

.error {
  color: red;
  padding: 10px;
  background: #ffeaea;
  border: 1px solid #ff6b6b;
  border-radius: 4px;
}
</style>
```

---

## ⚠️ 错误处理

### 常见错误码

| 状态码 | 错误类型 | 原因 | 解决方案 |
|--------|----------|------|----------|
| 400 | 请求错误 | 参数无效或文件格式不支持 | 检查请求参数和文件格式 |
| 413 | 文件过大 | 上传文件超过100MB限制 | 压缩图像或分批上传 |
| 500 | 服务器错误 | 模型加载失败或检测异常 | 检查模型文件和依赖包 |

### 错误响应格式

```json
{
    "success": false,
    "error": "错误描述",
    "processing_time": 0.123
}
```

---

## ⚡ 性能优化建议

### 1. 图像优化
- **推荐尺寸**: 640x640像素以下
- **文件格式**: JPG格式（压缩率更好）
- **文件大小**: 建议小于5MB

### 2. 参数调优
- **置信度阈值**: 0.3-0.7 (过低会产生误检，过高会漏检)
- **IOU阈值**: 0.4-0.6 (用于去除重复检测框)

### 3. 批量处理
- **推荐批次**: 一次最多5-10张图像
- **并发控制**: 避免同时发起多个批量请求

---

## 🚀 快速开始

### 1. 安装依赖
```bash
pip install -r requirements.txt
```

### 2. 启动服务
```bash
python app.py
```

### 3. 测试接口
```bash
python test_image_detection.py
```

### 4. 前端集成
参考上述HTML或Vue.js示例代码

---

## 📞 技术支持

如有问题，请检查：

1. **模型文件**: 确保 `Yolo/best.pt` 存在且可访问
2. **依赖包**: 确保安装了所有必需的Python包
3. **端口占用**: 确保5000端口没有被其他程序占用
4. **防火墙**: 检查防火墙是否阻止了API访问

---

**📝 更新日志**
- v1.0 (2025-07-01): 初始版本，支持单张和批量检测 