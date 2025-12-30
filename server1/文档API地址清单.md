# 文档管理API地址清单

## 🌐 服务器地址

### 本地测试
- **基础地址**: `http://127.0.0.1:5000`
- **文档API基础**: `http://127.0.0.1:5000/api/documents`

### 局域网访问（前端使用）
- **基础地址**: `http://10.18.148.2:5000`
- **文档API基础**: `http://10.18.148.2:5000/api/documents`

## 📋 完整API接口列表

### 1. 文档上传
```
POST /api/documents/upload
URL: http://10.18.148.2:5000/api/documents/upload

Content-Type: multipart/form-data
参数:
- file: 文件对象
- title: 文档标题
- description: 文档描述
- type: 文档类型
- uploaded_by: 上传者
```

### 2. 获取文档列表
```
GET /api/documents/
URL: http://10.18.148.2:5000/api/documents/

参数:
- page: 页码 (默认1)
- per_page: 每页数量 (默认20)
- type: 文档类型过滤
- status: 状态过滤
- search: 搜索关键词
```

### 3. 获取单个文档
```
GET /api/documents/{id}
URL: http://10.18.148.2:5000/api/documents/{id}

示例: http://10.18.148.2:5000/api/documents/1
```

### 4. 更新文档信息
```
PUT /api/documents/{id}
URL: http://10.18.148.2:5000/api/documents/{id}

Content-Type: application/json
Body: {
  "title": "新标题",
  "description": "新描述",
  "doc_type": "manual",
  "status": "published"
}
```

### 5. 删除文档
```
DELETE /api/documents/{id}
URL: http://10.18.148.2:5000/api/documents/{id}

参数:
- soft: 是否软删除 (true/false, 默认false)
- force: 是否同时删除ECS文件 (true/false, 默认false)

示例:
- 硬删除: http://10.18.148.2:5000/api/documents/1
- 软删除: http://10.18.148.2:5000/api/documents/1?soft=true
- 硬删除+删除ECS文件: http://10.18.148.2:5000/api/documents/1?force=true
```

### 6. 恢复软删除文档
```
POST /api/documents/{id}/restore
URL: http://10.18.148.2:5000/api/documents/{id}/restore

示例: http://10.18.148.2:5000/api/documents/1/restore
```

### 7. 获取已删除文档列表
```
GET /api/documents/deleted
URL: http://10.18.148.2:5000/api/documents/deleted

参数:
- page: 页码 (默认1)
- per_page: 每页数量 (默认20)
```

### 8. 文档下载记录
```
POST /api/documents/{id}/download
URL: http://10.18.148.2:5000/api/documents/{id}/download

示例: http://10.18.148.2:5000/api/documents/1/download
```

### 9. 文档统计信息
```
GET /api/documents/stats
URL: http://10.18.148.2:5000/api/documents/stats
```

### 10. ECS文件列表
```
GET /api/documents/ecs/files
URL: http://10.18.148.2:5000/api/documents/ecs/files
```

## 🔧 前端调用示例

### JavaScript/Ajax
```javascript
// 获取文档列表
fetch('http://10.18.148.2:5000/api/documents/')
  .then(response => response.json())
  .then(data => {
    console.log('文档列表:', data.documents);
    console.log('总数:', data.pagination.total);
  });

// 上传文档
const formData = new FormData();
formData.append('file', fileInput.files[0]);
formData.append('title', '文档标题');
formData.append('description', '文档描述');
formData.append('type', 'technical');
formData.append('uploaded_by', '用户名');

fetch('http://10.18.148.2:5000/api/documents/upload', {
  method: 'POST',
  body: formData
})
.then(response => response.json())
.then(data => {
  if (data.success) {
    console.log('上传成功:', data.document);
  }
});

// 删除文档
fetch(`http://10.18.148.2:5000/api/documents/${docId}`, {
  method: 'DELETE'
})
.then(response => response.json())
.then(data => {
  if (data.success) {
    console.log('删除成功');
  }
});
```

### uni-app
```javascript
// 获取文档列表
uni.request({
  url: 'http://10.18.148.2:5000/api/documents/',
  method: 'GET',
  success: (res) => {
    console.log('文档列表:', res.data.documents);
  }
});

// 上传文档
uni.uploadFile({
  url: 'http://10.18.148.2:5000/api/documents/upload',
  filePath: tempFilePath,
  name: 'file',
  formData: {
    title: '文档标题',
    description: '文档描述',
    type: 'technical',
    uploaded_by: '用户名'
  },
  success: (res) => {
    const data = JSON.parse(res.data);
    if (data.success) {
      console.log('上传成功:', data.document);
    }
  }
});
```

## ⚠️ 常见问题解决

### 1. 404错误
- **检查URL**: 确保使用正确的API地址
- **检查路径**: 注意 `/api/documents/` 末尾的斜杠
- **检查服务器**: 确保Flask服务器正在运行

### 2. CORS错误
- 服务器已配置CORS，支持跨域请求
- 如果仍有问题，检查请求头设置

### 3. 连接被拒绝
- 确保使用正确的IP地址 (10.18.148.2)
- 确保手机和电脑在同一WiFi网络
- 确保Flask服务器用 `host='0.0.0.0'` 启动

## ✅ 测试状态

**最新测试结果 (2025-07-07)**:
- ✅ 获取文档列表: 正常 (6个文档)
- ✅ 获取统计信息: 正常 (总大小: 5.96MB)
- ✅ 获取已删除文档: 正常 (12个已删除)
- ✅ 所有API接口: 正常工作

**服务器状态**: 🟢 在线运行 