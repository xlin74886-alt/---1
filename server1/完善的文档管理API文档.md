# 完善的文档管理API文档

## 概述
完善的文档管理API提供了全面的文档管理功能，包括文档上传到阿里云ECS服务器、数据库存储文档信息、文档查看、编辑、删除、统计等完整的文档生命周期管理。

## 数据库表结构
```sql
CREATE TABLE documents (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '文档ID',
    name VARCHAR(255) NOT NULL COMMENT '文档名称',
    file_name VARCHAR(255) NOT NULL COMMENT '原始文件名（含扩展名）',
    file_url VARCHAR(500) NOT NULL COMMENT '文件存储URL',
    file_size BIGINT NOT NULL DEFAULT 0 COMMENT '文件大小（字节）',
    file_extension VARCHAR(10) NOT NULL COMMENT '文件扩展名',
    mime_type VARCHAR(100) COMMENT '文件MIME类型',
    
    type ENUM('manual', 'technical', 'safety', 'specification', 'training', 'quality') NOT NULL COMMENT '文档类型',
    status ENUM('published', 'draft', 'reviewing', 'archived') NOT NULL DEFAULT 'draft' COMMENT '文档状态',
    description TEXT COMMENT '文档描述',
    
    uploader_id BIGINT NOT NULL COMMENT '上传人ID',
    uploader_name VARCHAR(100) NOT NULL COMMENT '上传人姓名',
    
    downloads INT NOT NULL DEFAULT 0 COMMENT '下载次数',
    views INT NOT NULL DEFAULT 0 COMMENT '查看次数',
    
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    deleted_at TIMESTAMP NULL COMMENT '删除时间（软删除）',
    
    INDEX idx_type (type),
    INDEX idx_status (status),
    INDEX idx_uploader_id (uploader_id),
    INDEX idx_created_at (created_at),
    INDEX idx_file_extension (file_extension)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='文档管理表';
```

## 基础信息
- **基础URL**: `http://localhost:5000/api`
- **数据格式**: JSON / FormData (文件上传)
- **字符编码**: UTF-8
- **ECS服务器路径**: `/var/www/hy/wd`

## 文档类型和状态

### 文档类型 (type)
- `manual`: 操作手册
- `technical`: 技术文档
- `safety`: 安全规程
- `specification`: 技术规范
- `training`: 培训资料
- `quality`: 质量文档

### 文档状态 (status)
- `published`: 已发布
- `draft`: 草稿
- `reviewing`: 审核中
- `archived`: 已归档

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

### 1. 获取文档配置信息
```
GET /api/documents/config
```

**响应示例:**
```json
{
  "success": true,
  "config": {
    "max_file_size": 52428800,
    "max_file_size_mb": 50,
    "allowed_extensions": [
      "txt", "pdf", "png", "jpg", "jpeg", "gif", 
      "doc", "docx", "xls", "xlsx", "ppt", "pptx", 
      "zip", "rar", "7z", "md"
    ],
    "document_types": {
      "manual": "操作手册",
      "technical": "技术文档",
      "safety": "安全规程",
      "specification": "技术规范",
      "training": "培训资料",
      "quality": "质量文档"
    },
    "document_status": {
      "published": "已发布",
      "draft": "草稿",
      "reviewing": "审核中",
      "archived": "已归档"
    },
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
- `name`: 文档名称 (必填)
- `type`: 文档类型 (必填，见文档类型列表)
- `status`: 文档状态 (可选，默认: draft)
- `description`: 文档描述 (可选)
- `uploader_id`: 上传人ID (必填)
- `uploader_name`: 上传人姓名 (必填)

**请求示例 (使用curl):**
```bash
curl -X POST http://localhost:5000/api/documents/upload \
  -F "file=@document.pdf" \
  -F "name=操作手册V1.0" \
  -F "type=manual" \
  -F "status=draft" \
  -F "description=设备操作手册第一版" \
  -F "uploader_id=1" \
  -F "uploader_name=张三"
```

**响应示例:**
```json
{
  "success": true,
  "message": "文档上传成功",
  "document": {
    "id": 1,
    "name": "操作手册V1.0",
    "file_name": "document.pdf",
    "file_url": "http://117.72.82.85/hy/wd/manual/20250707_a1b2c3d4e5f6.pdf",
    "file_size": 1048576,
    "file_extension": "pdf",
    "mime_type": "application/pdf",
    "type": "manual",
    "status": "draft",
    "description": "设备操作手册第一版",
    "uploader_id": 1,
    "uploader_name": "张三",
    "downloads": 0,
    "views": 0,
    "created_at": "2025-07-07T11:30:00",
    "updated_at": "2025-07-07T11:30:00",
    "deleted_at": null
  }
}
```

### 3. 获取文档列表
```
GET /api/documents
```

**查询参数:**
- `page`: 页码 (可选，默认: 1)
- `per_page`: 每页数量 (可选，默认: 10)
- `type`: 文档类型过滤 (可选)
- `status`: 文档状态过滤 (可选)
- `uploader_id`: 上传人ID过滤 (可选)
- `keyword`: 关键词搜索 (可选，搜索文档名称、描述、文件名)
- `include_deleted`: 是否包含已删除文档 (可选，默认: false)

**响应示例:**
```json
{
  "success": true,
  "documents": [
    {
      "id": 1,
      "name": "操作手册V1.0",
      "file_name": "document.pdf",
      "file_url": "http://117.72.82.85/hy/wd/manual/20250707_a1b2c3d4e5f6.pdf",
      "file_size": 1048576,
      "file_extension": "pdf",
      "mime_type": "application/pdf",
      "type": "manual",
      "status": "published",
      "description": "设备操作手册第一版",
      "uploader_id": 1,
      "uploader_name": "张三",
      "downloads": 5,
      "views": 15,
      "created_at": "2025-07-07T11:30:00",
      "updated_at": "2025-07-07T12:00:00",
      "deleted_at": null
    }
  ],
  "total": 1,
  "pages": 1,
  "current_page": 1,
  "per_page": 10
}
```

### 4. 获取单个文档详情
```
GET /api/documents/{document_id}
```

**响应示例:**
```json
{
  "success": true,
  "document": {
    "id": 1,
    "name": "操作手册V1.0",
    "file_name": "document.pdf",
    "file_url": "http://117.72.82.85/hy/wd/manual/20250707_a1b2c3d4e5f6.pdf",
    "file_size": 1048576,
    "file_extension": "pdf",
    "mime_type": "application/pdf",
    "type": "manual",
    "status": "published",
    "description": "设备操作手册第一版",
    "uploader_id": 1,
    "uploader_name": "张三",
    "downloads": 5,
    "views": 16,
    "created_at": "2025-07-07T11:30:00",
    "updated_at": "2025-07-07T12:00:00",
    "deleted_at": null
  }
}
```

### 5. 更新文档信息
```
PUT /api/documents/{document_id}
```

**请求体:**
```json
{
  "name": "操作手册V2.0",
  "type": "manual",
  "status": "published",
  "description": "设备操作手册第二版，更新了安全操作流程"
}
```

**响应示例:**
```json
{
  "success": true,
  "message": "文档更新成功",
  "document": {
    "id": 1,
    "name": "操作手册V2.0",
    "type": "manual",
    "status": "published",
    "description": "设备操作手册第二版，更新了安全操作流程",
    "updated_at": "2025-07-07T13:00:00"
  }
}
```

### 6. 软删除文档
```
DELETE /api/documents/{document_id}
```

**响应示例:**
```json
{
  "success": true,
  "message": "文档删除成功"
}
```

### 7. 恢复已删除的文档
```
PUT /api/documents/{document_id}/restore
```

**响应示例:**
```json
{
  "success": true,
  "message": "文档恢复成功",
  "document": {
    "id": 1,
    "name": "操作手册V2.0",
    "deleted_at": null
  }
}
```

### 8. 记录文档下载
```
GET /api/documents/{document_id}/download
```

**响应示例:**
```json
{
  "success": true,
  "message": "下载记录成功",
  "download_url": "http://117.72.82.85/hy/wd/manual/20250707_a1b2c3d4e5f6.pdf",
  "document": {
    "id": 1,
    "downloads": 6,
    "views": 16
  }
}
```

### 9. 获取文档类型列表
```
GET /api/documents/types
```

**响应示例:**
```json
{
  "success": true,
  "types": [
    {"key": "manual", "label": "操作手册"},
    {"key": "technical", "label": "技术文档"},
    {"key": "safety", "label": "安全规程"},
    {"key": "specification", "label": "技术规范"},
    {"key": "training", "label": "培训资料"},
    {"key": "quality", "label": "质量文档"}
  ]
}
```

### 10. 获取文档状态列表
```
GET /api/documents/status
```

**响应示例:**
```json
{
  "success": true,
  "status": [
    {"key": "published", "label": "已发布"},
    {"key": "draft", "label": "草稿"},
    {"key": "reviewing", "label": "审核中"},
    {"key": "archived", "label": "已归档"}
  ]
}
```

### 11. 获取文档统计信息
```
GET /api/documents/statistics
```

**响应示例:**
```json
{
  "success": true,
  "statistics": {
    "total": {
      "documents": 25,
      "downloads": 150,
      "views": 500
    },
    "by_type": {
      "manual": 8,
      "technical": 7,
      "safety": 5,
      "specification": 3,
      "training": 2,
      "quality": 0
    },
    "by_status": {
      "published": 20,
      "draft": 3,
      "reviewing": 2,
      "archived": 0
    }
  }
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
  - 必需参数缺失
  - 无效的文档类型或状态
- `404`: 资源不存在
  - 文档不存在
- `500`: 服务器错误
  - 无法连接到ECS服务器
  - 数据库操作失败
  - 文件上传失败

## 前端调用示例

### 使用 JavaScript (原生)

```javascript
class DocumentAPI {
    constructor(baseURL = 'http://localhost:5000/api') {
        this.baseURL = baseURL;
    }

    // 上传文档
    async uploadDocument(file, documentInfo) {
        const formData = new FormData();
        formData.append('file', file);
        
        // 添加文档信息
        Object.keys(documentInfo).forEach(key => {
            formData.append(key, documentInfo[key]);
        });
        
        try {
            const response = await fetch(`${this.baseURL}/documents/upload`, {
                method: 'POST',
                body: formData
            });
            
            const result = await response.json();
            
            if (result.success) {
                console.log('上传成功:', result.document);
                return result.document;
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
    async getDocuments(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        const url = `${this.baseURL}/documents${queryString ? '?' + queryString : ''}`;
        
        try {
            const response = await fetch(url);
            const result = await response.json();
            
            if (result.success) {
                return result;
            } else {
                console.error('获取文档列表失败:', result.message);
                return null;
            }
        } catch (error) {
            console.error('获取文档列表错误:', error);
            return null;
        }
    }

    // 获取单个文档
    async getDocument(documentId) {
        try {
            const response = await fetch(`${this.baseURL}/documents/${documentId}`);
            const result = await response.json();
            
            if (result.success) {
                return result.document;
            } else {
                console.error('获取文档失败:', result.message);
                return null;
            }
        } catch (error) {
            console.error('获取文档错误:', error);
            return null;
        }
    }

    // 更新文档
    async updateDocument(documentId, updateData) {
        try {
            const response = await fetch(`${this.baseURL}/documents/${documentId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(updateData)
            });
            
            const result = await response.json();
            
            if (result.success) {
                return result.document;
            } else {
                console.error('更新文档失败:', result.message);
                return null;
            }
        } catch (error) {
            console.error('更新文档错误:', error);
            return null;
        }
    }

    // 删除文档
    async deleteDocument(documentId) {
        try {
            const response = await fetch(`${this.baseURL}/documents/${documentId}`, {
                method: 'DELETE'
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

    // 记录下载
    async downloadDocument(documentId) {
        try {
            const response = await fetch(`${this.baseURL}/documents/${documentId}/download`);
            const result = await response.json();
            
            if (result.success) {
                // 打开下载链接
                window.open(result.download_url, '_blank');
                return result.document;
            } else {
                console.error('下载失败:', result.message);
                return null;
            }
        } catch (error) {
            console.error('下载错误:', error);
            return null;
        }
    }

    // 获取统计信息
    async getStatistics() {
        try {
            const response = await fetch(`${this.baseURL}/documents/statistics`);
            const result = await response.json();
            
            if (result.success) {
                return result.statistics;
            } else {
                console.error('获取统计信息失败:', result.message);
                return null;
            }
        } catch (error) {
            console.error('获取统计信息错误:', error);
            return null;
        }
    }
}

// 使用示例
const documentAPI = new DocumentAPI();

// 上传文档
document.getElementById('fileInput').addEventListener('change', async (event) => {
    const file = event.target.files[0];
    if (file) {
        const documentInfo = {
            name: '测试文档',
            type: 'manual',
            status: 'draft',
            description: '这是一个测试文档',
            uploader_id: 1,
            uploader_name: '张三'
        };
        
        const document = await documentAPI.uploadDocument(file, documentInfo);
        if (document) {
            alert(`文档上传成功！ID: ${document.id}`);
        }
    }
});

// 获取文档列表
async function loadDocuments() {
    const result = await documentAPI.getDocuments({
        page: 1,
        per_page: 10,
        type: 'manual'
    });
    
    if (result) {
        console.log('文档列表:', result.documents);
        console.log('总数:', result.total);
    }
}
```

### 使用 uni-app

```javascript
// 在uni-app页面中使用
export default {
    data() {
        return {
            baseURL: 'http://10.18.148.2:5000/api',
            documents: [],
            loading: false
        }
    },
    
    methods: {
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
                    url: `${this.baseURL}/documents/upload`,
                    filePath: file.path,
                    name: 'file',
                    formData: {
                        name: '移动端上传文档',
                        type: 'manual',
                        status: 'draft',
                        description: '通过移动端上传的文档',
                        uploader_id: 1,
                        uploader_name: '移动用户'
                    }
                });
                
                const result = JSON.parse(uploadResult.data);
                
                if (result.success) {
                    uni.showToast({
                        title: '上传成功',
                        icon: 'success'
                    });
                    
                    // 刷新文档列表
                    this.loadDocuments();
                    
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
        async loadDocuments() {
            this.loading = true;
            
            try {
                const response = await uni.request({
                    url: `${this.baseURL}/documents`,
                    method: 'GET',
                    data: {
                        page: 1,
                        per_page: 20,
                        type: 'manual'
                    }
                });
                
                if (response.data.success) {
                    this.documents = response.data.documents;
                } else {
                    uni.showToast({
                        title: '加载失败',
                        icon: 'error'
                    });
                }
            } catch (error) {
                console.error('加载文档列表失败:', error);
                uni.showToast({
                    title: '加载失败',
                    icon: 'error'
                });
            } finally {
                this.loading = false;
            }
        },

        // 下载文档
        async downloadDocument(documentId) {
            try {
                const response = await uni.request({
                    url: `${this.baseURL}/documents/${documentId}/download`,
                    method: 'GET'
                });
                
                if (response.data.success) {
                    // 在uni-app中打开下载链接
                    uni.downloadFile({
                        url: response.data.download_url,
                        success: (res) => {
                            if (res.statusCode === 200) {
                                uni.openDocument({
                                    filePath: res.tempFilePath,
                                    success: () => {
                                        console.log('打开文档成功');
                                    }
                                });
                            }
                        }
                    });
                }
            } catch (error) {
                console.error('下载失败:', error);
                uni.showToast({
                    title: '下载失败',
                    icon: 'error'
                });
            }
        },

        // 删除文档
        async deleteDocument(documentId) {
            uni.showModal({
                title: '确认删除',
                content: '确定要删除这个文档吗？',
                success: async (res) => {
                    if (res.confirm) {
                        try {
                            const response = await uni.request({
                                url: `${this.baseURL}/documents/${documentId}`,
                                method: 'DELETE'
                            });
                            
                            if (response.data.success) {
                                uni.showToast({
                                    title: '删除成功',
                                    icon: 'success'
                                });
                                
                                // 刷新列表
                                this.loadDocuments();
                            } else {
                                uni.showToast({
                                    title: '删除失败',
                                    icon: 'error'
                                });
                            }
                        } catch (error) {
                            console.error('删除失败:', error);
                            uni.showToast({
                                title: '删除失败',
                                icon: 'error'
                            });
                        }
                    }
                }
            });
        }
    },
    
    onLoad() {
        // 页面加载时获取文档列表
        this.loadDocuments();
    }
}
```

## 安全注意事项

1. **文件类型验证**: 严格验证上传文件类型，防止恶意文件上传
2. **文件大小限制**: 限制文件大小，防止服务器存储耗尽
3. **文件名安全**: 使用UUID生成唯一文件名，避免路径遍历攻击
4. **权限控制**: 验证用户上传权限，记录上传人信息
5. **软删除**: 使用软删除机制，保证数据可恢复性
6. **输入验证**: 严格验证所有输入参数
7. **SQL注入防护**: 使用ORM参数化查询
8. **服务器连接**: 使用SSH加密连接ECS服务器

## 部署注意事项

1. **数据库创建**: 确保创建documents表
   ```sql
   -- 执行上面的CREATE TABLE语句
   ```

2. **依赖安装**: 确保安装所有必需依赖
   ```bash
   pip install paramiko==3.3.1
   ```

3. **服务器配置**: 
   - ECS服务器SSH配置正确
   - 目标目录权限设置
   - Web服务器配置文件访问

4. **网络配置**: 
   - Flask服务器与ECS服务器网络连通
   - 防火墙端口开放

5. **目录权限**: 
   ```bash
   chmod 755 /var/www/hy/wd
   chown -R www-data:www-data /var/www/hy/wd
   ```

## 测试验证

运行完整的API测试：

```bash
python test_document_api.py
```

测试覆盖功能：
- 文档配置获取
- 文档类型和状态获取
- 文档上传（文件+数据库）
- 文档列表查询（分页、过滤、搜索）
- 单个文档详情获取
- 文档信息更新
- 下载记录统计
- 文档统计信息
- 软删除和恢复
- 错误处理和验证

## 特性优势

1. **完整的文档生命周期管理**: 从上传到删除的全流程管理
2. **数据库+文件服务器双重存储**: 元数据存储在数据库，文件存储在ECS
3. **软删除机制**: 数据安全，支持恢复
4. **统计功能**: 下载次数、查看次数等使用统计
5. **灵活的查询**: 支持分页、过滤、搜索
6. **类型化管理**: 按文档类型和状态分类管理
7. **权限记录**: 记录上传人信息
8. **安全验证**: 文件类型、大小等多重验证 