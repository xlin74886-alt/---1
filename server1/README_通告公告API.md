# 通告公告API接口文档

## 1. 接口说明

- 所有接口前缀：`/api/notifications`
- 统一返回JSON，风格与报警接口一致
- 支持分页、条件筛选、增删改查

---

## 2. 通告数据结构

| 字段名   | 类型    | 说明         |
|----------|---------|--------------|
| id       | int     | 主键ID       |
| title    | string  | 公告标题     |
| content  | string  | 公告内容     |
| date     | string  | 发布时间（YYYY-MM-DD HH:MM:SS）|
| author   | string  | 发布人       |
| type     | string  | 类型（如重要、普通等）|

---

## 3. 接口列表

### 3.1 获取公告列表（分页/筛选）
- **GET** `/api/notifications`
- **参数（Query）**：
  - `page`（int，默认1）：页码
  - `per_page`（int，默认10）：每页数量
  - `type`（string，可选）：类型筛选
  - `author`（string，可选）：发布人筛选
- **返回：**
```json
{
  "notifications": [
    {
      "id": 1,
      "title": "系统维护通知",
      "content": "本周六凌晨系统维护...",
      "date": "2024-06-01 09:00:00",
      "author": "管理员",
      "type": "重要"
    }
  ],
  "count": 1,
  "page": 1,
  "per_page": 10,
  "pages": 1
}
```
- **错误返回：**
```json
{"error": "获取公告列表失败: ..."}
```

---

### 3.2 新增公告
- **POST** `/api/notifications`
- **请求体（JSON）：**
```json
{
  "title": "新公告标题",
  "content": "公告内容正文",
  "author": "张三",
  "type": "普通",
  "date": "2024-06-01 12:00:00"  // 可选，不传则为当前时间
}
```
- **成功返回：**
```json
{
  "message": "公告发布成功",
  "notification": {
    "id": 2,
    "title": "新公告标题",
    "content": "公告内容正文",
    "date": "2024-06-01 12:00:00",
    "author": "张三",
    "type": "普通"
  }
}
```
- **错误返回：**
```json
{"error": "缺少必需字段: title"}
```

---

### 3.3 修改公告
- **PUT** `/api/notifications/<notification_id>`
- **请求体（JSON）：**
```json
{
  "title": "修改后的标题",
  "content": "修改后的内容",
  "author": "李四",
  "type": "重要",
  "date": "2024-06-02 10:00:00"
}
```
- **成功返回：**
```json
{
  "message": "公告更新成功",
  "notification": {
    "id": 2,
    "title": "修改后的标题",
    "content": "修改后的内容",
    "date": "2024-06-02 10:00:00",
    "author": "李四",
    "type": "重要"
  }
}
```
- **错误返回：**
```json
{"error": "公告不存在"}
```

---

### 3.4 删除公告
- **DELETE** `/api/notifications/<notification_id>`
- **成功返回：**
```json
{"message": "公告删除成功"}
```
- **错误返回：**
```json
{"error": "公告不存在"}
```

---

## 4. 其它说明

- 所有时间字段格式为 `YYYY-MM-DD HH:MM:SS`
- 所有接口均有异常处理，错误时返回 `error` 字段
- 分页参数不传时默认第一页，每页10条
- 新增/修改时如未传 `date`，自动用当前时间
- 返回结构与报警接口完全一致，便于前后端统一处理

---

如需更多筛选、批量操作、富文本等扩展，请联系开发者。 