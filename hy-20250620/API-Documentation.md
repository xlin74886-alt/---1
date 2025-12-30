# 风电场管理系统 API 接口文档

## 基础信息
- **基础URL**: `http://localhost:5000`
- **数据格式**: JSON
- **字符编码**: UTF-8

## 通用响应格式

### 成功响应
```json
{
  "success": true,
  "message": "操作成功",
  "data": {...},
  "count": 10,
  "timestamp": "2024-06-20T14:30:00Z"
}
```

### 错误响应
```json
{
  "success": false,
  "message": "错误描述",
  "error_code": "ERROR_CODE",
  "timestamp": "2024-06-20T14:30:00Z"
}
```

## 1. 风机基础信息 API (turbine_info表)

### 1.1 获取所有风机信息
```
GET /api/turbines
```

**响应示例:**
```json
{
  "success": true,
  "data": {
    "turbines": [
      {
        "turbine_id": "WT001",
        "model": "GE 2.5-120",
        "capacity": 2.5,
        "installation_date": "2023-01-15",
        "location": "风场A区",
        "manufacturer": "GE"
      }
    ]
  },
  "count": 20
}
```

### 1.2 获取单个风机信息
```
GET /api/turbines/{turbine_id}
```

### 1.3 创建风机信息
```
POST /api/turbines
Content-Type: application/json

{
  "turbine_id": "WT001",
  "model": "GE 2.5-120",
  "capacity": 2.5,
  "installation_date": "2023-01-15",
  "location": "风场A区",
  "manufacturer": "GE"
}
```

### 1.4 更新风机信息
```
PUT /api/turbines/{turbine_id}
Content-Type: application/json

{
  "location": "风场B区"
}
```

### 1.5 删除风机信息
```
DELETE /api/turbines/{turbine_id}
```

## 2. 发电量 API (power_generation表)

### 2.1 获取所有发电量记录
```
GET /api/power-generation
GET /api/power-generation?start_date=2024-06-01&end_date=2024-06-30
```

**响应示例:**
```json
{
  "success": true,
  "data": {
    "power_generation": [
      {
        "id": 1,
        "date": "2024-06-20",
        "daily_power": 125.5,
        "monthly_power": 3500.0,
        "total_power": 45000.0,
        "create_time": "2024-06-20T00:00:00Z"
      }
    ]
  },
  "count": 30
}
```

### 2.2 获取今日发电量
```
GET /api/power-generation?date=2024-06-20
```

### 2.3 获取最近N天发电量
```
GET /api/power-generation/recent?days=7
```

### 2.4 获取月发电量统计
```
GET /api/power-generation/monthly?year=2024
```

### 2.5 获取累计发电量
```
GET /api/power-generation/total
```

**响应示例:**
```json
{
  "success": true,
  "data": {
    "total_power": 450000.0,
    "unit": "kWh"
  }
}
```

### 2.6 创建发电量记录
```
POST /api/power-generation
Content-Type: application/json

{
  "date": "2024-06-20",
  "daily_power": 125.5,
  "monthly_power": 3500.0,
  "total_power": 45000.0
}
```

### 2.7 更新发电量记录
```
PUT /api/power-generation/{id}
Content-Type: application/json

{
  "daily_power": 130.0
}
```

### 2.8 删除发电量记录
```
DELETE /api/power-generation/{id}
```

## 3. 风机状态 API (wind_turbine_status表)

### 3.1 获取所有风机状态
```
GET /api/turbine-status
GET /api/turbine-status?turbine_id=WT001
GET /api/turbine-status?status=并网发电
```

**响应示例:**
```json
{
  "success": true,
  "data": {
    "turbine_status": [
      {
        "id": 1,
        "turbine_id": "WT001",
        "status": "并网发电",
        "speed": 15.5,
        "wind_speed": 8.2,
        "temperature": 45.3,
        "vibration": 2.1,
        "power_output": 2200.0,
        "last_updated": "2024-06-20T14:30:00Z"
      }
    ]
  },
  "count": 20
}
```

### 3.2 获取风机状态统计
```
GET /api/turbine-status/stats
```

**响应示例:**
```json
{
  "success": true,
  "data": {
    "status_stats": {
      "并网发电": 15,
      "待机状态": 3,
      "停机维护": 1,
      "故障": 1
    },
    "total_turbines": 20,
    "running_rate": 75.0
  }
}
```

### 3.3 创建风机状态记录
```
POST /api/turbine-status
Content-Type: application/json

{
  "turbine_id": "WT001",
  "status": "并网发电",
  "speed": 15.5,
  "wind_speed": 8.2,
  "temperature": 45.3,
  "vibration": 2.1,
  "power_output": 2200.0
}
```

### 3.4 更新风机状态
```
PUT /api/turbine-status/{id}
Content-Type: application/json

{
  "status": "停机维护",
  "power_output": 0.0
}
```

### 3.5 批量更新风机状态
```
PUT /api/turbine-status/batch
Content-Type: application/json

{
  "updates": [
    {
      "turbine_id": "WT001",
      "status": "并网发电"
    },
    {
      "turbine_id": "WT002", 
      "status": "停机维护"
    }
  ]
}
```

### 3.6 风机控制操作
```
POST /api/turbine-status/control
Content-Type: application/json

{
  "turbine_id": "WT001",
  "action": "start", // start, stop, reset
  "reason": "手动控制"
}
```

### 3.7 批量风机控制
```
POST /api/turbine-status/batch-control
Content-Type: application/json

{
  "turbine_ids": ["WT001", "WT002", "WT003"],
  "action": "stop",
  "reason": "维护计划"
}
```

### 3.8 删除风机状态记录
```
DELETE /api/turbine-status/{id}
```

## 4. 告警 API (alerts表)

### 4.1 获取所有告警
```
GET /api/alerts
GET /api/alerts?turbine_id=WT001
GET /api/alerts?alert_type=风机故障
GET /api/alerts?alert_level=紧急
GET /api/alerts?is_resolved=0
GET /api/alerts?start_time=2024-06-01T00:00:00Z&end_time=2024-06-30T23:59:59Z
```

**响应示例:**
```json
{
  "success": true,
  "data": {
    "alerts": [
      {
        "id": 1,
        "turbine_id": "WT001",
        "alert_type": "温度过高",
        "alert_level": "重要",
        "alert_time": "2024-06-20T14:30:00Z",
        "description": "风机温度超过正常范围，需要检查冷却系统",
        "is_resolved": 0,
        "resolution_time": null
      }
    ]
  },
  "count": 5
}
```

### 4.2 获取未解决告警
```
GET /api/alerts?is_resolved=0
```

### 4.3 获取已解决告警
```
GET /api/alerts?is_resolved=1
```

### 4.4 获取告警统计
```
GET /api/alerts/stats
```

**响应示例:**
```json
{
  "success": true,
  "data": {
    "stats": {
      "total": 50,
      "unresolved": 8,
      "resolved": 42,
      "by_level": {
        "紧急": 2,
        "重要": 15,
        "一般": 25,
        "提示": 8
      },
      "by_type": {
        "风机故障": 10,
        "传感器异常": 15,
        "通信中断": 8,
        "性能下降": 12,
        "温度过高": 5
      }
    }
  }
}
```

### 4.5 创建告警
```
POST /api/alerts
Content-Type: application/json

{
  "turbine_id": "WT001",
  "alert_type": "温度过高",
  "alert_level": "重要",
  "alert_time": "2024-06-20T14:30:00Z",
  "description": "风机温度超过正常范围，需要检查冷却系统",
  "is_resolved": 0
}
```

### 4.6 更新告警
```
PUT /api/alerts/{id}
Content-Type: application/json

{
  "description": "已联系维护人员"
}
```

### 4.7 解决告警
```
PUT /api/alerts/{id}/resolve
Content-Type: application/json

{
  "resolution_notes": "冷却系统已维修"
}
```

### 4.8 批量解决告警
```
PUT /api/alerts/batch-resolve
Content-Type: application/json

{
  "alert_ids": [1, 2, 3],
  "resolution_notes": "批量处理完成"
}
```

### 4.9 删除告警
```
DELETE /api/alerts/{id}
```

## 5. 待办事项 API (to_do_list表)

### 5.1 获取所有待办事项
```
GET /api/todos
GET /api/todos?turbine_id=WT001
GET /api/todos?task_type=定期维护
GET /api/todos?status=待处理
GET /api/todos?assignee=张工程师
GET /api/todos?due_date=2024-06-25
```

**响应示例:**
```json
{
  "success": true,
  "data": {
    "todos": [
      {
        "id": 1,
        "turbine_id": "WT001",
        "task_type": "定期维护",
        "task_content": "检查风机叶片和齿轮箱润滑情况",
        "assignee": "张工程师",
        "due_date": "2024-06-25",
        "status": "待处理",
        "create_time": "2024-06-20T10:00:00Z",
        "update_time": "2024-06-20T10:00:00Z"
      }
    ]
  },
  "count": 12
}
```

### 5.2 获取待处理任务
```
GET /api/todos?status=待处理
```

### 5.3 获取处理中任务
```
GET /api/todos?status=处理中
```

### 5.4 获取已完成任务
```
GET /api/todos?status=已完成
```

### 5.5 获取已逾期任务
```
GET /api/todos?status=已逾期
```

### 5.6 获取即将到期任务
```
GET /api/todos/upcoming?days=7
```

### 5.7 获取待办事项统计
```
GET /api/todos/stats
```

**响应示例:**
```json
{
  "success": true,
  "data": {
    "stats": {
      "total": 50,
      "pending": 15,
      "in_progress": 8,
      "completed": 25,
      "overdue": 2,
      "by_type": {
        "设备巡检": 12,
        "定期维护": 18,
        "故障修复": 8,
        "数据报表": 7,
        "备件更换": 5
      }
    }
  }
}
```

### 5.8 创建待办事项
```
POST /api/todos
Content-Type: application/json

{
  "turbine_id": "WT001",
  "task_type": "定期维护",
  "task_content": "检查风机叶片和齿轮箱润滑情况",
  "assignee": "张工程师",
  "due_date": "2024-06-25",
  "status": "待处理"
}
```

### 5.9 更新待办事项
```
PUT /api/todos/{id}
Content-Type: application/json

{
  "status": "处理中",
  "assignee": "李工程师"
}
```

### 5.10 完成待办事项
```
PUT /api/todos/{id}/complete
Content-Type: application/json

{
  "completion_notes": "维护工作已完成"
}
```

### 5.11 批量更新状态
```
PUT /api/todos/batch-status
Content-Type: application/json

{
  "todo_ids": [1, 2, 3],
  "status": "已完成"
}
```

### 5.12 删除待办事项
```
DELETE /api/todos/{id}
```

## 6. 综合数据 API

### 6.1 获取仪表盘数据
```
GET /api/dashboard/summary
```

**响应示例:**
```json
{
  "success": true,
  "data": {
    "today_power": 12500.5,
    "current_power": 18500.0,
    "total_turbines": 20,
    "running_turbines": 15,
    "fault_turbines": 1,
    "maintenance_turbines": 2,
    "unresolved_alerts": 8,
    "pending_todos": 15,
    "efficiency_rate": 92.5
  }
}
```

### 6.2 获取实时数据
```
GET /api/dashboard/realtime
```

### 6.3 获取设备健康状态
```
GET /api/dashboard/health
```

### 6.4 获取运行统计
```
GET /api/dashboard/operation-stats
```

### 6.5 健康检查
```
GET /api/health
```

**响应示例:**
```json
{
  "success": true,
  "message": "服务运行正常",
  "timestamp": "2024-06-20T14:30:00Z",
  "version": "1.0.0"
}
```

## 枚举值定义

### 风机状态 (status)
- `并网发电` - 正常发电状态
- `待机状态` - 待机中
- `停机维护` - 维护中
- `故障` - 故障状态

### 告警类型 (alert_type)
- `风机故障` - 风机设备故障
- `传感器异常` - 传感器数据异常
- `通信中断` - 通信连接中断
- `性能下降` - 设备性能下降
- `温度过高` - 温度超过阈值

### 告警级别 (alert_level)
- `紧急` - 需要立即处理
- `重要` - 需要尽快处理
- `一般` - 正常处理
- `提示` - 信息提示

### 任务类型 (task_type)
- `设备巡检` - 定期设备检查
- `定期维护` - 计划性维护
- `故障修复` - 故障处理
- `数据报表` - 数据统计报告
- `备件更换` - 零部件更换

### 任务状态 (status)
- `待处理` - 等待处理
- `处理中` - 正在处理
- `已完成` - 已经完成
- `已逾期` - 超过截止日期

## 错误代码

- `400` - 请求参数错误
- `401` - 未授权访问
- `403` - 权限不足
- `404` - 资源不存在
- `409` - 数据冲突
- `500` - 服务器内部错误

## 分页参数

对于支持分页的接口，可以使用以下参数：
- `page` - 页码，从1开始
- `size` - 每页数量，默认20
- `sort` - 排序字段
- `order` - 排序方向，asc/desc

示例：
```
GET /api/turbines?page=1&size=10&sort=installation_date&order=desc
``` 