# 🔧 风机维修上报API使用指南

> **版本**: v1.0  
> **更新时间**: 2025年1月19日  
> **API基础路径**: `http://127.0.0.1:5000/api`

## 📋 功能概览

维修上报系统提供完整的风机维修问题上报、处理和统计功能，支持：

- ✅ **问题图片上传** - 支持JPG、PNG等格式，上传到专用云服务器
- ✅ **维修记录管理** - 创建、查询、更新、删除维修上报记录
- ✅ **多条件查询** - 按风机编号、状态、优先级、上报人筛选
- ✅ **分页查询** - 支持大数据量的分页浏览
- ✅ **统计分析** - 提供状态分布、优先级分布等统计信息

## 🗄️ 数据库表结构

### maintenance_reports 表

| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| `id` | INT | 上报记录ID | 主键，自增 |
| `turbine_id` | VARCHAR(20) | 风机编号 | NOT NULL |
| `image_url` | VARCHAR(500) | 问题图片URL | 可选 |
| `main_problem` | VARCHAR(100) | 主要问题 | NOT NULL |
| `problem_description` | TEXT | 问题详细描述 | 可选 |
| `reporter` | VARCHAR(50) | 上报人/报告人 | NOT NULL |
| `report_time` | DATETIME | 上报时间 | 默认当前时间 |
| `status` | ENUM | 处理状态 | 待处理/处理中/已完成/已关闭 |
| `priority` | ENUM | 优先级 | 低/中/高/紧急 |
| `created_at` | TIMESTAMP | 创建时间 | 自动生成 |
| `updated_at` | TIMESTAMP | 更新时间 | 自动更新 |

## 🔄 API接口清单

### 1. 📸 图片上传接口

**上传维修问题图片**

```http
POST /api/maintenance-reports/upload-image
Content-Type: multipart/form-data
```

**请求参数：**
```javascript
FormData {
    image: File  // 图片文件（必需）
}
```

**支持格式：** `jpg`, `jpeg`, `png`, `gif`, `bmp`, `webp`  
**文件大小限制：** 最大 10MB

**响应示例：**
```json
{
    "success": true,
    "message": "图片上传成功",
    "image_url": "http://117.72.82.85:8000/tp/abc123def.jpg",
    "file_info": {
        "original_name": "blade_damage.jpg",
        "stored_name": "abc123def456.jpg",
        "size": 245678,
        "extension": "jpg"
    }
}
```

### 2. ✨ 创建维修上报记录

```http
POST /api/maintenance-reports
Content-Type: application/json
```

**请求参数：**
```json
{
    "turbine_id": "F01",                    // 风机编号（必需）
    "image_url": "http://example.com/...", // 问题图片URL（可选）
    "main_problem": "叶片损伤",             // 主要问题（必需）
    "problem_description": "详细描述...",   // 问题描述（可选）
    "reporter": "张三",                     // 上报人（必需）
    "report_time": "2025-01-19 10:30:00",  // 上报时间（可选，默认当前时间）
    "status": "待处理",                     // 状态（可选，默认"待处理"）
    "priority": "高"                        // 优先级（可选，默认"中"）
}
```

**响应示例：**
```json
{
    "success": true,
    "message": "维修上报记录创建成功",
    "report": {
        "id": 1,
        "turbine_id": "F01",
        "image_url": "http://117.72.82.85:8000/tp/abc123def.jpg",
        "main_problem": "叶片损伤",
        "problem_description": "发现3号叶片边缘有明显裂纹...",
        "reporter": "张三",
        "report_time": "2025-01-19T10:30:00",
        "status": "待处理",
        "priority": "高",
        "created_at": "2025-01-19T10:30:00",
        "updated_at": "2025-01-19T10:30:00"
    }
}
```

### 3. 📋 获取维修记录列表

```http
GET /api/maintenance-reports
```

**查询参数（全部可选）：**
```
?turbine_id=F01          // 风机编号筛选
&status=待处理           // 状态筛选
&priority=高             // 优先级筛选
&reporter=张三           // 上报人筛选（模糊匹配）
&page=1                  // 页码（默认1）
&per_page=20            // 每页记录数（默认20）
```

**响应示例：**
```json
{
    "success": true,
    "reports": [
        {
            "id": 1,
            "turbine_id": "F01",
            "main_problem": "叶片损伤",
            "status": "待处理",
            "priority": "高",
            "reporter": "张三",
            "report_time": "2025-01-19T10:30:00"
        }
    ],
    "pagination": {
        "page": 1,
        "per_page": 20,
        "total": 15,
        "pages": 1,
        "has_next": false,
        "has_prev": false
    },
    "summary": {
        "total_count": 15,
        "pending_count": 8,
        "processing_count": 4,
        "completed_count": 3
    }
}
```

### 4. 🔍 获取单个维修记录详情

```http
GET /api/maintenance-reports/{report_id}
```

**路径参数：**
- `report_id`: 维修记录ID

**响应示例：**
```json
{
    "success": true,
    "report": {
        "id": 1,
        "turbine_id": "F01",
        "image_url": "http://117.72.82.85:8000/tp/abc123def.jpg",
        "main_problem": "叶片损伤",
        "problem_description": "发现3号叶片边缘有明显裂纹...",
        "reporter": "张三",
        "report_time": "2025-01-19T10:30:00",
        "status": "待处理",
        "priority": "高",
        "created_at": "2025-01-19T10:30:00",
        "updated_at": "2025-01-19T10:30:00"
    }
}
```

### 5. 🔄 更新维修记录

```http
PUT /api/maintenance-reports/{report_id}
Content-Type: application/json
```

**请求参数（全部可选）：**
```json
{
    "status": "处理中",
    "priority": "紧急",
    "problem_description": "更新的问题描述...",
    "image_url": "http://example.com/new_image.jpg"
}
```

**响应示例：**
```json
{
    "success": true,
    "message": "维修上报记录更新成功",
    "report": {
        // 更新后的完整记录
    }
}
```

### 6. 🗑️ 删除维修记录

```http
DELETE /api/maintenance-reports/{report_id}
```

**响应示例：**
```json
{
    "success": true,
    "message": "维修上报记录删除成功"
}
```

### 7. 📊 获取统计信息

```http
GET /api/maintenance-reports/statistics
```

**响应示例：**
```json
{
    "success": true,
    "statistics": {
        "total_reports": 25,
        "status_distribution": {
            "待处理": 8,
            "处理中": 4,
            "已完成": 12,
            "已关闭": 1
        },
        "priority_distribution": {
            "低": 3,
            "中": 12,
            "高": 8,
            "紧急": 2
        },
        "turbine_distribution": {
            "F01": 5,
            "F02": 3,
            "F03": 7,
            "F04": 10
        },
        "reporter_distribution": {
            "张三": 8,
            "李四": 6,
            "王五": 5,
            "赵六": 6
        }
    }
}
```

## 🔧 使用示例

### Python示例

```python
import requests

# 基础URL
base_url = "http://127.0.0.1:5000/api"

# 1. 上传图片
with open('damage_photo.jpg', 'rb') as img_file:
    files = {'image': ('damage.jpg', img_file, 'image/jpeg')}
    response = requests.post(f"{base_url}/maintenance-reports/upload-image", files=files)
    image_result = response.json()
    image_url = image_result['image_url']

# 2. 创建维修上报记录
report_data = {
    "turbine_id": "F01",
    "image_url": image_url,
    "main_problem": "叶片损伤",
    "problem_description": "发现3号叶片边缘有明显裂纹，长度约30cm",
    "reporter": "张三",
    "priority": "高"
}

response = requests.post(f"{base_url}/maintenance-reports", json=report_data)
result = response.json()
report_id = result['report']['id']

# 3. 查询维修记录
response = requests.get(f"{base_url}/maintenance-reports", params={
    'turbine_id': 'F01',
    'status': '待处理'
})
reports = response.json()

# 4. 更新记录状态
update_data = {"status": "处理中", "priority": "紧急"}
response = requests.put(f"{base_url}/maintenance-reports/{report_id}", json=update_data)

# 5. 获取统计信息
response = requests.get(f"{base_url}/maintenance-reports/statistics")
statistics = response.json()
```

### JavaScript/前端示例

```javascript
// 1. 上传图片
const uploadImage = async (imageFile) => {
    const formData = new FormData();
    formData.append('image', imageFile);
    
    const response = await fetch('/api/maintenance-reports/upload-image', {
        method: 'POST',
        body: formData
    });
    
    return await response.json();
};

// 2. 创建维修记录
const createReport = async (reportData) => {
    const response = await fetch('/api/maintenance-reports', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(reportData)
    });
    
    return await response.json();
};

// 3. 获取记录列表
const getReports = async (filters = {}) => {
    const params = new URLSearchParams(filters);
    const response = await fetch(`/api/maintenance-reports?${params}`);
    return await response.json();
};

// 使用示例
document.getElementById('imageInput').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (file) {
        const result = await uploadImage(file);
        if (result.success) {
            console.log('图片上传成功:', result.image_url);
        }
    }
});
```

## 🚨 错误码说明

| 状态码 | 错误类型 | 说明 |
|--------|----------|------|
| 400 | Bad Request | 请求参数错误或缺少必需字段 |
| 404 | Not Found | 维修记录不存在 |
| 413 | Payload Too Large | 上传文件超过大小限制 |
| 415 | Unsupported Media Type | 不支持的图片格式 |
| 500 | Internal Server Error | 服务器内部错误 |

## 🔒 云服务器配置

### 图片存储路径
- **服务器地址**: `117.72.82.85:8000`
- **存储路径**: `/var/www/hy/tp/`
- **访问URL**: `http://117.72.82.85:8000/tp/filename`

### 文件权限
- **所有者**: `apache:apache`
- **权限**: `644`

## 📋 注意事项

1. **图片大小**: 建议上传图片大小不超过5MB，系统限制为10MB
2. **文件命名**: 系统自动使用UUID生成唯一文件名，避免冲突
3. **数据验证**: 风机编号、主要问题、上报人为必需字段
4. **时间格式**: 使用ISO 8601格式 (`YYYY-MM-DD HH:MM:SS`)
5. **枚举值**: 状态和优先级字段必须使用预定义的枚举值

## 🧪 测试API

运行测试脚本验证所有功能：

```bash
python test_maintenance_api.py
```

测试脚本将验证：
- ✅ 图片上传功能
- ✅ 维修记录CRUD操作
- ✅ 查询和筛选功能
- ✅ 分页和统计功能

---

**API版本**: v1.0  
**技术支持**: 联系开发团队  
**文档更新**: 2025年1月19日 