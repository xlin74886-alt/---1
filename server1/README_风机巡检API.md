# 风机巡检管理 API 文档

本模块提供风电场巡检相关的接口，包括巡检历史的增删改查、分页查询、按风机编号查询，以及巡检任务自动生成等功能。所有接口均采用统一 JSON 返回结构，便于前后端联调。

---

## 统一返回结构

```json
{
  "success": true,
  "message": "操作成功",
  "data": { ... }
}
```
或
```json
{
  "success": false,
  "error": "错误信息"
}
```

---

## 1. 巡检历史相关接口

### 1.1 获取巡检历史（分页/筛选）

- **接口**：`GET /api/inspection/history`
- **参数**（Query）：
  - `page`：页码（默认1）
  - `page_size`：每页数量（默认10）
  - `turbine_id`：风机编号（可选，筛选）
  - `start_time`、`end_time`：时间范围（可选，格式：`YYYY-MM-DD`）

- **返回示例**：
```json
{
  "success": true,
  "data": {
    "total": 25,
    "page": 1,
    "page_size": 10,
    "records": [
      {
        "id": 1,
        "turbine_id": "WT001",
        "inspector": "张三",
        "result": "正常",
        "remarks": "无异常",
        "inspection_time": "2024-06-01 10:00:00"
      }
      // ...
    ]
  }
}
```

---

### 1.2 新增巡检记录

- **接口**：`POST /api/inspection/history`
- **参数**（JSON）：
  - `turbine_id`：风机编号（必填）
  - `inspector`：巡检人（必填）
  - `result`：巡检结果（必填）
  - `remarks`：备注（可选）
  - `inspection_time`：巡检时间（可选，默认当前时间）

- **返回示例**：
```json
{
  "success": true,
  "message": "新增成功",
  "data": {
    "id": 26
  }
}
```

---

### 1.3 修改巡检记录

- **接口**：`PUT /api/inspection/history/{id}`
- **参数**（JSON）：
  - 可修改字段同上

- **返回示例**：
```json
{
  "success": true,
  "message": "修改成功"
}
```

---

### 1.4 删除巡检记录

- **接口**：`DELETE /api/inspection/history/{id}`

- **返回示例**：
```json
{
  "success": true,
  "message": "删除成功"
}
```

---

### 1.5 获取单条巡检记录

- **接口**：`GET /api/inspection/history/{id}`

- **返回示例**：
```json
{
  "success": true,
  "data": {
    "id": 1,
    "turbine_id": "WT001",
    "inspector": "张三",
    "result": "正常",
    "remarks": "无异常",
    "inspection_time": "2024-06-01 10:00:00"
  }
}
```

---

### 1.6 按风机编号查询巡检历史

- **接口**：`GET /api/inspection/history/by_turbine/{turbine_id}`
- **参数**（Query）：同分页接口

- **返回示例**：同1.1

---

## 2. 巡检任务优化/自动生成

### 2.1 自动生成巡检任务

- **接口**：`POST /api/inspection/optimize`
- **参数**（JSON）：
  - `date`：巡检日期（必填，格式：`YYYY-MM-DD`）
  - `turbine_ids`：风机编号列表（可选，默认全部风机）

- **返回示例**：
```json
{
  "success": true,
  "message": "巡检任务已生成",
  "data": {
    "tasks": [
      {
        "turbine_id": "WT001",
        "suggested_time": "2024-06-02 09:00:00"
      }
      // ...
    ]
  }
}
```

---

## 3. 错误处理

- 所有接口均有参数校验，错误时返回：
```json
{
  "success": false,
  "error": "参数错误/未找到记录/服务器异常等"
}
```

---

## 4. 注意事项

- 时间字段统一格式为 `YYYY-MM-DD HH:mm:ss`。
- 分页参数如未传递，默认 `page=1, page_size=10`。
- 建议所有接口均携带身份认证信息（如有）。
- 返回结构与报警/公告接口完全一致，便于前端统一处理。
- 详细字段、业务逻辑可根据实际 models.py 和 routes/*.py 代码微调。

---

## 5. 示例调用（Python requests）

```python
import requests

# 新增巡检记录
resp = requests.post(
    "http://localhost:8000/api/inspection/history",
    json={
        "turbine_id": "WT001",
        "inspector": "张三",
        "result": "正常",
        "remarks": "一切正常"
    }
)
print(resp.json())
```

---

如需更多示例或有特殊需求，请联系后端开发同学。 