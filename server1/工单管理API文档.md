# 工单管理API文档

## 概述
工单管理API提供了完整的工单生命周期管理功能，包括工单的创建、查询、更新、分配、进度跟踪和统计等功能。

## 基础信息
- **基础URL**: `http://localhost:5000/api`
- **数据格式**: JSON
- **字符编码**: UTF-8

## 工单数据结构

### 工单字段说明
| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | string | 自动生成 | 工单ID (如: WO001) |
| title | string | 是 | 工单标题 |
| description | string | 否 | 工单描述 |
| type | string | 是 | 工单类型 |
| priority | enum | 否 | 优先级: low, medium, high, urgent (默认: medium) |
| status | enum | 否 | 状态: pending, in-progress, completed, cancelled (默认: pending) |
| wind_turbine_id | string | 是 | 风机编号 |
| location | string | 否 | 位置 |
| reported_by | string | 是 | 报告人 |
| created_at | string | 自动生成 | 创建时间 |
| estimated_hours | decimal | 否 | 预计工时 |
| assigned_to | string | 否 | 派遣人员 |
| assigned_team | string | 否 | 派遣小组 |
| progress | integer | 否 | 进度百分比 (0-100，默认: 0) |
| updated_at | timestamp | 自动更新 | 更新时间 |

## API接口详情

### 1. 获取所有工单
```
GET /api/work-orders
```

**查询参数:**
- `page`: 页码 (默认: 1)
- `per_page`: 每页数量 (默认: 10)
- `status`: 按状态过滤
- `priority`: 按优先级过滤
- `wind_turbine_id`: 按风机编号过滤
- `assigned_to`: 按派遣人员过滤

**响应示例:**
```json
{
  "success": true,
  "work_orders": [
    {
      "id": "WO001",
      "title": "风机叶片检修",
      "description": "风机叶片出现裂纹，需要进行检修",
      "type": "维修",
      "priority": "high",
      "status": "pending",
      "wind_turbine_id": "WT001",
      "location": "风场A区",
      "reported_by": "张三",
      "created_at": "2025-07-07 11:32:07",
      "estimated_hours": 8.5,
      "assigned_to": null,
      "assigned_team": "维修小组1",
      "progress": 0,
      "updated_at": "2025-07-07T03:32:07"
    }
  ],
  "total": 5,
  "pages": 1,
  "current_page": 1,
  "per_page": 10
}
```

### 2. 获取单个工单
```
GET /api/work-orders/{work_order_id}
```

**路径参数:**
- `work_order_id`: 工单ID

**响应示例:**
```json
{
  "success": true,
  "work_order": {
    "id": "WO001",
    "title": "风机叶片检修",
    "description": "风机叶片出现裂纹，需要进行检修",
    "type": "维修",
    "priority": "high",
    "status": "pending",
    "wind_turbine_id": "WT001",
    "location": "风场A区",
    "reported_by": "张三",
    "created_at": "2025-07-07 11:32:07",
    "estimated_hours": 8.5,
    "assigned_to": null,
    "assigned_team": "维修小组1",
    "progress": 0,
    "updated_at": "2025-07-07T03:32:07"
  }
}
```

### 3. 创建工单
```
POST /api/work-orders
```

**请求体:**
```json
{
  "title": "风机叶片检修",
  "description": "风机叶片出现裂纹，需要进行检修",
  "type": "维修",
  "priority": "high",
  "wind_turbine_id": "WT001",
  "location": "风场A区",
  "reported_by": "张三",
  "estimated_hours": 8.5,
  "assigned_team": "维修小组1"
}
```

**响应示例:**
```json
{
  "success": true,
  "message": "工单创建成功",
  "work_order": {
    "id": "WO001",
    "title": "风机叶片检修",
    "description": "风机叶片出现裂纹，需要进行检修",
    "type": "维修",
    "priority": "high",
    "status": "pending",
    "wind_turbine_id": "WT001",
    "location": "风场A区",
    "reported_by": "张三",
    "created_at": "2025-07-07 11:32:07",
    "estimated_hours": 8.5,
    "assigned_to": null,
    "assigned_team": "维修小组1",
    "progress": 0,
    "updated_at": "2025-07-07T03:32:07"
  }
}
```

### 4. 更新工单
```
PUT /api/work-orders/{work_order_id}
```

**路径参数:**
- `work_order_id`: 工单ID

**请求体 (部分更新):**
```json
{
  "priority": "urgent",
  "status": "in-progress",
  "assigned_to": "李四",
  "progress": 30
}
```

**响应示例:**
```json
{
  "success": true,
  "message": "工单更新成功",
  "work_order": {
    "id": "WO001",
    "title": "风机叶片检修",
    "description": "风机叶片出现裂纹，需要进行检修",
    "type": "维修",
    "priority": "urgent",
    "status": "in-progress",
    "wind_turbine_id": "WT001",
    "location": "风场A区",
    "reported_by": "张三",
    "created_at": "2025-07-07 11:32:07",
    "estimated_hours": 8.5,
    "assigned_to": "李四",
    "assigned_team": "维修小组1",
    "progress": 30,
    "updated_at": "2025-07-07T03:32:14"
  }
}
```

### 5. 删除工单
```
DELETE /api/work-orders/{work_order_id}
```

**路径参数:**
- `work_order_id`: 工单ID

**响应示例:**
```json
{
  "success": true,
  "message": "工单删除成功"
}
```

### 6. 分配工单
```
PUT /api/work-orders/{work_order_id}/assign
```

**路径参数:**
- `work_order_id`: 工单ID

**请求体:**
```json
{
  "assigned_to": "王五",
  "assigned_team": "维修小组2"
}
```

**响应示例:**
```json
{
  "success": true,
  "message": "工单分配成功",
  "work_order": {
    "id": "WO001",
    "title": "风机叶片检修",
    "description": "风机叶片出现裂纹，需要进行检修",
    "type": "维修",
    "priority": "urgent",
    "status": "in-progress",
    "wind_turbine_id": "WT001",
    "location": "风场A区",
    "reported_by": "张三",
    "created_at": "2025-07-07 11:32:07",
    "estimated_hours": 8.5,
    "assigned_to": "王五",
    "assigned_team": "维修小组2",
    "progress": 30,
    "updated_at": "2025-07-07T03:32:16"
  }
}
```

### 7. 更新工单进度
```
PUT /api/work-orders/{work_order_id}/progress
```

**路径参数:**
- `work_order_id`: 工单ID

**请求体:**
```json
{
  "progress": 75
}
```

**响应示例:**
```json
{
  "success": true,
  "message": "工单进度更新成功",
  "work_order": {
    "id": "WO001",
    "title": "风机叶片检修",
    "description": "风机叶片出现裂纹，需要进行检修",
    "type": "维修",
    "priority": "urgent",
    "status": "in-progress",
    "wind_turbine_id": "WT001",
    "location": "风场A区",
    "reported_by": "张三",
    "created_at": "2025-07-07 11:32:07",
    "estimated_hours": 8.5,
    "assigned_to": "王五",
    "assigned_team": "维修小组2",
    "progress": 75,
    "updated_at": "2025-07-07T03:32:20"
  }
}
```

### 8. 获取工单统计信息
```
GET /api/work-orders/statistics
```

**响应示例:**
```json
{
  "success": true,
  "statistics": {
    "status": {
      "pending": 3,
      "in-progress": 2,
      "completed": 1,
      "cancelled": 0
    },
    "priority": {
      "low": 1,
      "medium": 2,
      "high": 2,
      "urgent": 1
    },
    "type": {
      "维修": 2,
      "维护": 1,
      "故障处理": 1,
      "升级": 1,
      "定期巡检": 1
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

### 常见错误码
- `400`: 请求参数错误
- `404`: 工单不存在
- `500`: 服务器内部错误

## 前端调用示例

### 使用 uni-app 调用示例

```javascript
// 获取工单列表
async getWorkOrders() {
  try {
    const response = await uni.request({
      url: 'http://10.18.148.2:5000/api/work-orders',
      method: 'GET',
      data: {
        page: 1,
        per_page: 10,
        status: 'pending'
      }
    });
    
    if (response.data.success) {
      this.workOrders = response.data.work_orders;
      this.total = response.data.total;
    }
  } catch (error) {
    console.error('获取工单列表失败:', error);
  }
}

// 创建工单
async createWorkOrder() {
  try {
    const response = await uni.request({
      url: 'http://10.18.148.2:5000/api/work-orders',
      method: 'POST',
      data: {
        title: '风机叶片检修',
        description: '风机叶片出现裂纹，需要进行检修',
        type: '维修',
        priority: 'high',
        wind_turbine_id: 'WT001',
        location: '风场A区',
        reported_by: '张三',
        estimated_hours: 8.5,
        assigned_team: '维修小组1'
      }
    });
    
    if (response.data.success) {
      uni.showToast({
        title: '工单创建成功',
        icon: 'success'
      });
      this.getWorkOrders(); // 刷新列表
    }
  } catch (error) {
    console.error('创建工单失败:', error);
    uni.showToast({
      title: '创建工单失败',
      icon: 'error'
    });
  }
}

// 更新工单进度
async updateProgress(workOrderId, progress) {
  try {
    const response = await uni.request({
      url: `http://10.18.148.2:5000/api/work-orders/${workOrderId}/progress`,
      method: 'PUT',
      data: {
        progress: progress
      }
    });
    
    if (response.data.success) {
      uni.showToast({
        title: '进度更新成功',
        icon: 'success'
      });
      this.getWorkOrders(); // 刷新列表
    }
  } catch (error) {
    console.error('更新进度失败:', error);
    uni.showToast({
      title: '更新进度失败',
      icon: 'error'
    });
  }
}

// 分配工单
async assignWorkOrder(workOrderId, assignedTo, assignedTeam) {
  try {
    const response = await uni.request({
      url: `http://10.18.148.2:5000/api/work-orders/${workOrderId}/assign`,
      method: 'PUT',
      data: {
        assigned_to: assignedTo,
        assigned_team: assignedTeam
      }
    });
    
    if (response.data.success) {
      uni.showToast({
        title: '工单分配成功',
        icon: 'success'
      });
      this.getWorkOrders(); // 刷新列表
    }
  } catch (error) {
    console.error('分配工单失败:', error);
    uni.showToast({
      title: '分配工单失败',
      icon: 'error'
    });
  }
}
```

## 业务逻辑说明

### 工单状态自动更新
1. 当工单被分配给人员时，如果当前状态是 `pending`，会自动更新为 `in-progress`
2. 当工单进度更新时：
   - 进度为 0：状态设为 `pending`
   - 进度为 100：状态设为 `completed`
   - 进度为 1-99：状态设为 `in-progress`

### 工单ID自动生成
- 工单ID格式：WO + 三位数字 (如: WO001, WO002, WO003)
- 系统会自动查找当前最大的工单ID，并生成下一个可用ID

### 分页和过滤
- 支持按状态、优先级、风机编号、派遣人员等字段过滤
- 支持分页查询，默认每页10条记录
- 结果按更新时间倒序排列

## 注意事项

1. **网络配置**: 确保前端能够访问后端服务器地址
2. **数据验证**: 创建工单时必须提供 `title`、`type`、`wind_turbine_id`、`reported_by` 字段
3. **进度范围**: 进度值必须在 0-100 之间
4. **枚举值**: 优先级和状态字段只能使用预定义的枚举值
5. **错误处理**: 建议在前端实现完善的错误处理机制

## 测试验证

项目包含完整的测试文件 `test_work_order_api.py`，可以运行以下命令进行测试：

```bash
python test_work_order_api.py
```

测试覆盖了所有API接口的功能，包括：
- 工单的增删改查
- 工单分配和进度更新
- 统计信息查询
- 过滤和分页功能 