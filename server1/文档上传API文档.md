# 文档上传API文档

## 概述
文档上传API提供了完整的文档管理功能，支持将文档上传到阿里云ECS服务器，并提供文档的查看、删除等操作。

## 基础信息
- **基础URL**: `http://localhost:5000/api`
- **数据格式**: JSON / FormData (文件上传)
- **字符编码**: UTF-8
- **服务器路径**: `/var/www/hy/wd`

## 服务器配置
- **ECS服务器**: 117.72.82.85
- **SSH端口**: 22
- **远程存储路径**: `/var/www/hy/wd`
- **访问URL前缀**: `http://117.72.82.85/hy/wd`

## 支持的文件类型
```
txt, pdf, png, jpg, jpeg, gif, doc, docx, 
xls, xlsx, ppt, pptx, zip, rar, 7z, md
```

## 文件限制
- **最大文件大小**: 50MB
- **文件名**: 自动生成UUID确保唯一性
- **存储格式**: `YYYYMMDD_UUID.扩展名`

## API接口详情

### 1. 获取上传配置信息
```
GET /api/documents/info
```

**响应示例:**
```json
{
  "success": true,
  "upload_config": {
    "max_file_size": 52428800,
    "max_file_size_mb": 50,
    "allowed_extensions": [
      "txt", "pdf", "png", "jpg", "jpeg", "gif", 
      "doc", "docx", "xls", "xlsx", "ppt", "pptx", 
      "zip", "rar", "7z", "md"
    ],
    "server_info": {
      "hostname": "117.72.82.85",
      "remote_path": "/var/www/hy/wd"
    }
  }
}
```

### 2. 上传文档
```
POST /api/documents/upload
```

**请求格式**: `multipart/form-data`

**请求参数:**
- `file`: 文件对象 (必填)
- `category`: 文档分类 (可选，默认: general)
- `description`: 文档描述 (可选)

**请求示例 (使用curl):**
```bash
curl -X POST http://localhost:5000/api/documents/upload \
  -F "file=@document.pdf" \
  -F "category=reports" \
  -F "description=月度报告"
```

**响应示例:**
```json
{
  "success": true,
  "message": "文档上传成功",
  "file_info": {
    "original_name": "document.pdf",
    "stored_name": "20250707_a1b2c3d4e5f6.pdf",
    "category": "reports",
    "description": "月度报告",
    "file_size": 1048576,
    "file_type": "pdf",
    "mime_type": "application/pdf",
    "upload_time": "2025-07-07 11:30:00",
    "file_url": "http://117.72.82.85/hy/wd/reports/20250707_a1b2c3d4e5f6.pdf",
    "remote_path": "/var/www/hy/wd/reports/20250707_a1b2c3d4e5f6.pdf"
  }
}
```

### 3. 列出文档
```
GET /api/documents/list
```

**查询参数:**
- `category`: 文档分类 (可选，默认: general)

**响应示例:**
```json
{
  "success": true,
  "files": [
    {
      "filename": "20250707_a1b2c3d4e5f6.pdf",
      "category": "reports",
      "file_url": "http://117.72.82.85/hy/wd/reports/20250707_a1b2c3d4e5f6.pdf",
      "remote_path": "/var/www/hy/wd/reports/20250707_a1b2c3d4e5f6.pdf"
    },
    {
      "filename": "20250707_b2c3d4e5f6a1.docx",
      "category": "reports",
      "file_url": "http://117.72.82.85/hy/wd/reports/20250707_b2c3d4e5f6a1.docx",
      "remote_path": "/var/www/hy/wd/reports/20250707_b2c3d4e5f6a1.docx"
    }
  ],
  "total": 2,
  "category": "reports"
}
```

### 4. 获取文档分类
```
GET /api/documents/categories
```

**响应示例:**
```json
{
  "success": true,
  "categories": [
    "general",
    "reports",
    "manuals",
    "contracts",
    "images"
  ]
}
```

### 5. 删除文档
```
DELETE /api/documents/delete
```

**请求体:**
```json
{
  "remote_path": "/var/www/hy/wd/reports/20250707_a1b2c3d4e5f6.pdf"
}
```

**响应示例:**
```json
{
  "success": true,
  "message": "文档删除成功"
}
```

## 错误处理

### 错误响应格式
```json
{
  "success": false,
  "message": "错误描述"
}
```

### 常见错误
- `400`: 请求参数错误
  - 没有选择文件
  - 文件类型不支持
  - 文件大小超过限制
- `500`: 服务器错误
  - 无法连接到ECS服务器
  - 上传失败
  - 删除失败

## 前端调用示例

### 使用 JavaScript (原生)

```javascript
// 文件上传
async function uploadDocument(file, category = 'general', description = '') {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', category);
    formData.append('description', description);
    
    try {
        const response = await fetch('http://localhost:5000/api/documents/upload', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (result.success) {
            console.log('上传成功:', result.file_info);
            return result.file_info;
        } else {
            console.error('上传失败:', result.message);
            return null;
        }
    } catch (error) {
        console.error('上传错误:', error);
        return null;
    }
}

// 获取文档列表
async function getDocuments(category = 'general') {
    try {
        const response = await fetch(`http://localhost:5000/api/documents/list?category=${category}`);
        const result = await response.json();
        
        if (result.success) {
            return result.files;
        } else {
            console.error('获取文档列表失败:', result.message);
            return [];
        }
    } catch (error) {
        console.error('获取文档列表错误:', error);
        return [];
    }
}

// 删除文档
async function deleteDocument(remotePath) {
    try {
        const response = await fetch('http://localhost:5000/api/documents/delete', {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                remote_path: remotePath
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            console.log('删除成功');
            return true;
        } else {
            console.error('删除失败:', result.message);
            return false;
        }
    } catch (error) {
        console.error('删除错误:', error);
        return false;
    }
}

// 使用示例
document.getElementById('fileInput').addEventListener('change', async (event) => {
    const file = event.target.files[0];
    if (file) {
        const fileInfo = await uploadDocument(file, 'reports', '测试文档上传');
        if (fileInfo) {
            alert(`文档上传成功！访问地址: ${fileInfo.file_url}`);
        }
    }
});
```

### 使用 uni-app

```javascript
// 选择并上传文件
chooseAndUploadFile() {
    uni.chooseFile({
        count: 1,
        type: 'file',
        success: (res) => {
            const file = res.tempFiles[0];
            this.uploadDocument(file);
        },
        fail: (error) => {
            console.error('选择文件失败:', error);
        }
    });
},

// 上传文档
async uploadDocument(file) {
    uni.showLoading({
        title: '上传中...'
    });
    
    try {
        const uploadResult = await uni.uploadFile({
            url: 'http://10.18.148.2:5000/api/documents/upload',
            filePath: file.path,
            name: 'file',
            formData: {
                category: 'mobile_uploads',
                description: '移动端上传的文档'
            }
        });
        
        const result = JSON.parse(uploadResult.data);
        
        if (result.success) {
            uni.showToast({
                title: '上传成功',
                icon: 'success'
            });
            
            // 保存文件信息
            this.uploadedFiles.push(result.file_info);
            
        } else {
            uni.showToast({
                title: result.message,
                icon: 'error'
            });
        }
    } catch (error) {
        console.error('上传失败:', error);
        uni.showToast({
            title: '上传失败',
            icon: 'error'
        });
    } finally {
        uni.hideLoading();
    }
},

// 获取文档列表
async getDocumentList() {
    try {
        const response = await uni.request({
            url: 'http://10.18.148.2:5000/api/documents/list',
            method: 'GET',
            data: {
                category: 'mobile_uploads'
            }
        });
        
        if (response.data.success) {
            this.documentList = response.data.files;
        }
    } catch (error) {
        console.error('获取文档列表失败:', error);
    }
}
```

### HTML 文件上传表单示例

```html
<!DOCTYPE html>
<html>
<head>
    <title>文档上传测试</title>
    <meta charset="UTF-8">
</head>
<body>
    <h1>文档上传测试</h1>
    
    <form id="uploadForm" enctype="multipart/form-data">
        <div>
            <label for="file">选择文件:</label>
            <input type="file" id="file" name="file" required>
        </div>
        
        <div>
            <label for="category">分类:</label>
            <select id="category" name="category">
                <option value="general">通用</option>
                <option value="reports">报告</option>
                <option value="manuals">手册</option>
                <option value="contracts">合同</option>
            </select>
        </div>
        
        <div>
            <label for="description">描述:</label>
            <textarea id="description" name="description" rows="3"></textarea>
        </div>
        
        <button type="submit">上传文档</button>
    </form>
    
    <div id="result"></div>
    
    <script>
        document.getElementById('uploadForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const formData = new FormData(e.target);
            const resultDiv = document.getElementById('result');
            
            try {
                resultDiv.innerHTML = '上传中...';
                
                const response = await fetch('http://localhost:5000/api/documents/upload', {
                    method: 'POST',
                    body: formData
                });
                
                const result = await response.json();
                
                if (result.success) {
                    resultDiv.innerHTML = `
                        <h3>上传成功！</h3>
                        <p><strong>文件名:</strong> ${result.file_info.original_name}</p>
                        <p><strong>大小:</strong> ${(result.file_info.file_size / 1024).toFixed(2)} KB</p>
                        <p><strong>访问地址:</strong> <a href="${result.file_info.file_url}" target="_blank">${result.file_info.file_url}</a></p>
                    `;
                } else {
                    resultDiv.innerHTML = `<p style="color: red;">上传失败: ${result.message}</p>`;
                }
            } catch (error) {
                resultDiv.innerHTML = `<p style="color: red;">上传错误: ${error.message}</p>`;
            }
        });
    </script>
</body>
</html>
```

## 安全注意事项

1. **文件类型验证**: 只允许预定义的安全文件类型
2. **文件大小限制**: 限制最大上传文件大小为50MB
3. **文件名安全**: 使用UUID生成唯一文件名，避免路径遍历攻击
4. **服务器连接**: 使用SSH连接，确保传输安全
5. **临时文件清理**: 上传完成后自动清理本地临时文件

## 部署注意事项

1. **依赖安装**: 确保安装了`paramiko`库
   ```bash
   pip install paramiko==3.3.1
   ```

2. **服务器配置**: 确保ECS服务器SSH配置正确
   - SSH端口开放
   - 用户权限正确
   - 目标目录可写

3. **网络配置**: 确保Flask服务器可以访问ECS服务器
   - 防火墙配置
   - 网络连通性

4. **目录权限**: 确保远程目录有正确的读写权限
   ```bash
   chmod 755 /var/www/hy/wd
   chown -R www-data:www-data /var/www/hy/wd
   ```

## 测试验证

运行测试文件验证API功能：

```bash
python test_document_upload.py
```

测试覆盖功能：
- 文档上传
- 文件类型验证
- 文件大小检查
- 文档列表获取
- 文档删除
- 错误处理

## 故障排除

### 常见问题

1. **连接ECS服务器失败**
   - 检查服务器地址和端口
   - 验证SSH凭据
   - 确认网络连通性

2. **上传失败**
   - 检查远程目录权限
   - 验证磁盘空间
   - 确认文件类型支持

3. **文件访问404**
   - 检查Web服务器配置
   - 验证文件路径映射
   - 确认文件存在

### 日志查看

查看Flask应用日志获取详细错误信息：
```bash
# 在Flask应用中添加日志
import logging
logging.basicConfig(level=logging.DEBUG)
``` 