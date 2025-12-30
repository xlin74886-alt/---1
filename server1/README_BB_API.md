# BB 报表模块 API 文档（精简版）

## 1. 概述

本模块用于管理报表（BB），所有接口字段严格对应数据库表结构：
- id
- title
- url
- file_type
- description
- created_at

---

## 2. 接口说明

### 2.1 上传并创建报表

- **接口**：`POST /api/bb/upload`
- **说明**：上传报表文件并创建记录。
- **请求类型**：`multipart/form-data`
- **表单字段**：
  - `file` (file, 必需)：报表文件。
  - `title` (string, 必需)：报表标题。
  - `file_type` (string, 可选)：报告类别（如“功率分析”）。
  - `description` (string, 可选)：报表描述。
- **成功响应**：
```json
{
  "success": true,
  "message": "报表上传并创建成功",
  "data": {
    "id": 1,
    "title": "2024年第一季度功率分析报告",
    "url": "http://117.72.82.85:8000/wd/bb/20240725_103000_Q1_report.pdf",
    "file_type": "功率分析",
    "description": "详细分析报告。",
    "created_at": "2024-07-25T10:30:00.123456"
  }
}
```
- **失败响应**：
```json
{
  "success": false,
  "message": "标题不能为空"
}
```

---

### 2.2 查询所有报表

- **接口**：`GET /api/bb`
- **说明**：获取所有报表，按创建时间倒序。
- **成功响应**：
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "2024年第一季度功率分析报告",
      "url": "http://117.72.82.85:8000/wd/bb/20240725_103000_Q1_report.pdf",
      "file_type": "功率分析",
      "description": "详细分析报告。",
      "created_at": "2024-07-25T10:30:00.123456"
    },
    {
      "id": 2,
      "title": "2024年第二季度故障预测",
      "url": "http://117.72.82.85:8000/wd/bb/20240725_104000_Q2_report.pdf",
      "file_type": "故障预测",
      "description": "预测报告。",
      "created_at": "2024-07-25T10:40:00.123456"
    }
  ]
}
```

---

### 2.3 查询单个报表

- **接口**：`GET /api/bb/<id>`
- **说明**：根据ID获取单个报表。
- **成功响应**：
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "2024年第一季度功率分析报告",
    "url": "http://117.72.82.85:8000/wd/bb/20240725_103000_Q1_report.pdf",
    "file_type": "功率分析",
    "description": "详细分析报告。",
    "created_at": "2024-07-25T10:30:00.123456"
  }
}
```
- **失败响应**：
```json
{
  "success": false,
  "message": "报表不存在"
}
```

---

### 2.4 更新报表

- **接口**：`PUT /api/bb/<id>`
- **说明**：更新指定ID的报表。
- **请求体**：JSON，字段可选（title, url, file_type, description）。
- **示例**：
```json
{
  "title": "2024年第一季度功率分析报告（修订版）",
  "description": "修订后的详细分析报告。"
}
```
- **成功响应**：
```json
{
  "success": true,
  "message": "报表更新成功",
  "data": {
    "id": 1,
    "title": "2024年第一季度功率分析报告（修订版）",
    "url": "http://117.72.82.85:8000/wd/bb/20240725_103000_Q1_report.pdf",
    "file_type": "功率分析",
    "description": "修订后的详细分析报告。",
    "created_at": "2024-07-25T10:30:00.123456"
  }
}
```
- **失败响应**：
```json
{
  "success": false,
  "message": "报表不存在"
}
```

---

### 2.5 删除报表

- **接口**：`DELETE /api/bb/<id>`
- **说明**：删除指定ID的报表（物理删除，同时删除云端文件）。
- **成功响应**：
```json
{
  "success": true,
  "message": "报表已删除"
}
```
- **失败响应**：
```json
{
  "success": false,
  "message": "报表不存在"
}
``` 