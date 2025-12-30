# 🔍 风机巡检接口API文档

> **版本**: v1.0  
> **更新时间**: 2025年1月19日  
> **API基础路径**: `http://127.0.0.1:5000/api`

## 📋 功能概览

风机巡检管理系统提供全面的巡检任务管理和历史记录功能，支持：

- ✅ **按巡检人员查询** - 根据巡检人员查询历史记录和待办任务
- ✅ **巡检历史管理** - 完整的巡检记录CRUD操作
- ✅ **任务工作台** - 巡检人员个人工作台仪表板
- ✅ **统计分析** - 巡检完成率、工作量统计
- ✅ **过期任务提醒** - 自动识别过期和紧急任务
- ✅ **多维度过滤** - 支持按时间、状态、设备等条件过滤

## 🗄️ 数据库表结构

### inspection_history 表（巡检历史）

| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| `id` | INT | 记录ID | 主键，自增 |
| `device_id` | VARCHAR(10) | 设备/风机编号 | NOT NULL |
| `inspector` | VARCHAR(50) | 巡检人员 | NOT NULL |
| `inspection_time` | DATETIME | 巡检时间 | NOT NULL |
| `status` | VARCHAR(20) | 巡检状态 | NOT NULL |
| `remarks` | TEXT | 备注 | 可选 |
| `created_at` | TIMESTAMP | 创建时间 | 默认当前时间 |
| `updated_at` | TIMESTAMP | 更新时间 | 自动更新 |

### todo_list 表（待办任务）

| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| `id` | INT | 任务ID | 主键，自增 |
| `turbine_id` | VARCHAR(10) | 风机编号 | 可选 |
| `task_type` | ENUM | 任务类型 | '设备巡检','定期维护'等 |
| `task_content` | TEXT | 任务内容 | NOT NULL |
| `assignee` | VARCHAR(50) | 负责人（巡检人员） | NOT NULL |
| `due_date` | DATE | 截止日期 | 可选 |
| `status` | VARCHAR(20) | 任务状态 | 默认'待处理' |

## 🔄 API接口详情

### 1. 👤 按巡检人员查询巡检历史

**获取指定巡检人员的历史巡检记录**

```http
GET /api/inspection-history/inspector/{inspector_name}
```

**路径参数：**
- `inspector_name`: 巡检人员姓名

**查询参数：**

| 参数 | 类型 | 必需 | 说明 |
|------|------|------|------|
| `page` | int | ❌ | 页码，默认1 |
| `per_page` | int | ❌ | 每页数量，默认20 |
| `status` | string | ❌ | 巡检状态过滤 |
| `start_date` | string | ❌ | 开始日期(YYYY-MM-DD) |
| `end_date` | string | ❌ | 结束日期(YYYY-MM-DD) |

**请求示例：**
```bash
GET /api/inspection-history/inspector/张三?page=1&per_page=10&status=已完成&start_date=2025-01-01&end_date=2025-01-31
```

**成功响应（200）：**
```json
{
    "success": true,
    "inspector": "张三",
    "records": [
        {
            "id": 1,
            "device_id": "WT001",
            "inspector": "张三",
            "inspection_time": "2025-01-18T10:30:00",
            "status": "已完成",
            "remarks": "设备运行正常，无异常发现",
            "created_at": "2025-01-18T10:35:00",
            "updated_at": "2025-01-18T10:35:00"
        }
    ],
    "statistics": {
        "total_count": 15,
        "completed_count": 12,
        "pending_count": 3,
        "completion_rate": 80.0
    },
    "pagination": {
        "page": 1,
        "per_page": 10,
        "total": 15,
        "pages": 2,
        "has_next": true,
        "has_prev": false
    }
}
```

### 2. 📋 按巡检人员查询待办任务

**获取指定巡检人员的待办巡检任务**

```http
GET /api/inspection-tasks/inspector/{inspector_name}
```

**路径参数：**
- `inspector_name`: 巡检人员姓名

**查询参数：**

| 参数 | 类型 | 必需 | 说明 |
|------|------|------|------|
| `page` | int | ❌ | 页码，默认1 |
| `per_page` | int | ❌ | 每页数量，默认20 |
| `status` | string | ❌ | 任务状态，默认'待处理'，'all'查询全部 |
| `device_id` | string | ❌ | 设备编号过滤 |

**请求示例：**
```bash
GET /api/inspection-tasks/inspector/张三?status=待处理&page=1&per_page=20
```

**成功响应（200）：**
```json
{
    "success": true,
    "inspector": "张三",
    "tasks": [
        {
            "id": 1,
            "turbine_id": "WT001",
            "task_type": "设备巡检",
            "task_content": "检查风机主轴承温度和振动情况",
            "assignee": "张三",
            "due_date": "2025-01-20",
            "status": "待处理",
            "create_time": "2025-01-18T09:00:00"
        }
    ],
    "statistics": {
        "total_tasks": 8,
        "pending_tasks": 5,
        "completed_tasks": 3,
        "overdue_tasks": 1,
        "completion_rate": 37.5
    },
    "pagination": {
        "page": 1,
        "per_page": 20,
        "total": 5,
        "pages": 1,
        "has_next": false,
        "has_prev": false
    }
}
```

### 3. 📊 巡检人员工作台仪表板

**获取巡检人员的个人工作台数据**

```http
GET /api/inspection-dashboard/inspector/{inspector_name}
```

**路径参数：**
- `inspector_name`: 巡检人员姓名

**成功响应（200）：**
```json
{
    "success": true,
    "inspector": "张三",
    "dashboard": {
        "today_tasks": [
            {
                "id": 1,
                "turbine_id": "WT001",
                "task_content": "检查齿轮箱润滑情况",
                "due_date": "2025-01-19",
                "status": "待处理"
            }
        ],
        "week_tasks": [
            {
                "id": 2,
                "turbine_id": "WT002",
                "task_content": "检查发电机温度",
                "due_date": "2025-01-22",
                "status": "待处理"
            }
        ],
        "overdue_tasks": [
            {
                "id": 3,
                "turbine_id": "WT003",
                "task_content": "紧急检修主轴承",
                "due_date": "2025-01-15",
                "status": "待处理"
            }
        ],
        "recent_inspections": [
            {
                "id": 10,
                "device_id": "WT005",
                "inspection_time": "2025-01-18T14:30:00",
                "status": "已完成"
            }
        ],
        "statistics": {
            "today_task_count": 1,
            "week_task_count": 3,
            "overdue_count": 1,
            "total_completed": 25,
            "total_pending": 5
        }
    }
}
```

### 4. 👥 获取所有巡检人员列表

**获取系统中所有巡检人员及其工作统计**

```http
GET /api/inspectors
```

**成功响应（200）：**
```json
{
    "success": true,
    "inspectors": [
        {
            "name": "张三",
            "completed_inspections": 25,
            "pending_tasks": 5,
            "total_workload": 30
        },
        {
            "name": "李四",
            "completed_inspections": 18,
            "pending_tasks": 3,
            "total_workload": 21
        }
    ],
    "total_count": 2
}
```

### 5. 📝 巡检历史基础CRUD接口

#### 5.1 获取巡检历史列表

```http
GET /api/inspection-history
```

**查询参数：**
- `page`: 页码
- `per_page`: 每页数量  
- `device_id`: 设备ID过滤

#### 5.2 创建巡检记录

```http
POST /api/inspection-history
```

**请求体：**
```json
{
    "device_id": "WT001",
    "inspector": "张三",
    "inspection_time": "2025-01-19T10:30:00",
    "status": "已完成",
    "remarks": "设备状态良好"
}
```

#### 5.3 更新巡检记录

```http
PUT /api/inspection-history/{record_id}
```

#### 5.4 删除巡检记录

```http
DELETE /api/inspection-history/{record_id}
```

#### 5.5 按设备查询巡检历史

```http
GET /api/inspection-history/device/{device_id}
```

## 🔧 使用示例

### Python示例

```python
import requests
import json

class InspectionAPI:
    def __init__(self, base_url="http://127.0.0.1:5000/api"):
        self.base_url = base_url

    def get_inspector_tasks(self, inspector_name, status="待处理", page=1, per_page=20):
        """获取巡检人员的待办任务"""
        url = f"{self.base_url}/inspection-tasks/inspector/{inspector_name}"
        params = {
            "status": status,
            "page": page,
            "per_page": per_page
        }
        
        try:
            response = requests.get(url, params=params)
            if response.status_code == 200:
                result = response.json()
                print(f"✅ 获取 {inspector_name} 的任务成功")
                print(f"📊 待处理任务: {result['statistics']['pending_tasks']} 个")
                print(f"⏰ 过期任务: {result['statistics']['overdue_tasks']} 个")
                return result
            else:
                print(f"❌ 请求失败: {response.status_code}")
                return None
        except Exception as e:
            print(f"❌ 请求异常: {e}")
            return None

    def get_inspector_history(self, inspector_name, start_date=None, end_date=None):
        """获取巡检人员的历史记录"""
        url = f"{self.base_url}/inspection-history/inspector/{inspector_name}"
        params = {}
        
        if start_date:
            params['start_date'] = start_date
        if end_date:
            params['end_date'] = end_date
        
        try:
            response = requests.get(url, params=params)
            if response.status_code == 200:
                result = response.json()
                print(f"✅ 获取 {inspector_name} 的历史记录成功")
                print(f"📈 完成率: {result['statistics']['completion_rate']}%")
                return result
            else:
                print(f"❌ 请求失败: {response.status_code}")
                return None
        except Exception as e:
            print(f"❌ 请求异常: {e}")
            return None

    def get_inspector_dashboard(self, inspector_name):
        """获取巡检人员工作台"""
        url = f"{self.base_url}/inspection-dashboard/inspector/{inspector_name}"
        
        try:
            response = requests.get(url)
            if response.status_code == 200:
                result = response.json()
                dashboard = result['dashboard']
                
                print(f"🎯 {inspector_name} 的工作台")
                print(f"📅 今日任务: {dashboard['statistics']['today_task_count']} 个")
                print(f"📊 本周任务: {dashboard['statistics']['week_task_count']} 个")
                print(f"⚠️ 过期任务: {dashboard['statistics']['overdue_count']} 个")
                print(f"✅ 总完成: {dashboard['statistics']['total_completed']} 个")
                
                return result
            else:
                print(f"❌ 请求失败: {response.status_code}")
                return None
        except Exception as e:
            print(f"❌ 请求异常: {e}")
            return None

# 使用示例
if __name__ == "__main__":
    api = InspectionAPI()
    
    # 查询张三的待办任务
    tasks = api.get_inspector_tasks("张三", status="待处理")
    
    # 查询张三本月的巡检历史
    history = api.get_inspector_history("张三", 
                                       start_date="2025-01-01", 
                                       end_date="2025-01-31")
    
    # 获取张三的工作台数据
    dashboard = api.get_inspector_dashboard("张三")
```

### JavaScript/前端示例

```javascript
class InspectionAPI {
    constructor(baseUrl = '/api') {
        this.baseUrl = baseUrl;
    }

    // 获取巡检人员待办任务
    async getInspectorTasks(inspectorName, options = {}) {
        const {
            status = '待处理',
            page = 1,
            perPage = 20,
            deviceId = null
        } = options;

        const params = new URLSearchParams({
            status,
            page: page.toString(),
            per_page: perPage.toString()
        });

        if (deviceId) {
            params.append('device_id', deviceId);
        }

        try {
            const response = await fetch(
                `${this.baseUrl}/inspection-tasks/inspector/${encodeURIComponent(inspectorName)}?${params}`
            );
            
            if (response.ok) {
                const result = await response.json();
                console.log(`✅ 获取 ${inspectorName} 的任务成功`);
                return result;
            } else {
                console.error('❌ 获取任务失败:', response.status);
                return null;
            }
        } catch (error) {
            console.error('❌ 网络请求失败:', error);
            return null;
        }
    }

    // 获取巡检人员历史记录
    async getInspectorHistory(inspectorName, options = {}) {
        const {
            page = 1,
            perPage = 20,
            status = null,
            startDate = null,
            endDate = null
        } = options;

        const params = new URLSearchParams({
            page: page.toString(),
            per_page: perPage.toString()
        });

        if (status) params.append('status', status);
        if (startDate) params.append('start_date', startDate);
        if (endDate) params.append('end_date', endDate);

        try {
            const response = await fetch(
                `${this.baseUrl}/inspection-history/inspector/${encodeURIComponent(inspectorName)}?${params}`
            );
            
            if (response.ok) {
                const result = await response.json();
                console.log(`✅ 获取 ${inspectorName} 的历史记录成功`);
                return result;
            } else {
                console.error('❌ 获取历史记录失败:', response.status);
                return null;
            }
        } catch (error) {
            console.error('❌ 网络请求失败:', error);
            return null;
        }
    }

    // 获取巡检人员工作台
    async getInspectorDashboard(inspectorName) {
        try {
            const response = await fetch(
                `${this.baseUrl}/inspection-dashboard/inspector/${encodeURIComponent(inspectorName)}`
            );
            
            if (response.ok) {
                const result = await response.json();
                console.log(`✅ 获取 ${inspectorName} 的工作台数据成功`);
                return result;
            } else {
                console.error('❌ 获取工作台数据失败:', response.status);
                return null;
            }
        } catch (error) {
            console.error('❌ 网络请求失败:', error);
            return null;
        }
    }

    // 获取所有巡检人员列表
    async getAllInspectors() {
        try {
            const response = await fetch(`${this.baseUrl}/inspectors`);
            
            if (response.ok) {
                const result = await response.json();
                console.log('✅ 获取巡检人员列表成功');
                return result;
            } else {
                console.error('❌ 获取巡检人员列表失败:', response.status);
                return null;
            }
        } catch (error) {
            console.error('❌ 网络请求失败:', error);
            return null;
        }
    }
}

// 使用示例
const inspectionAPI = new InspectionAPI();

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', async function() {
    // 获取所有巡检人员
    const inspectors = await inspectionAPI.getAllInspectors();
    if (inspectors) {
        populateInspectorSelect(inspectors.inspectors);
    }
});

// 当选择巡检人员时
async function onInspectorSelect(inspectorName) {
    // 获取工作台数据
    const dashboard = await inspectionAPI.getInspectorDashboard(inspectorName);
    if (dashboard) {
        updateDashboard(dashboard.dashboard);
    }

    // 获取待办任务
    const tasks = await inspectionAPI.getInspectorTasks(inspectorName);
    if (tasks) {
        updateTaskList(tasks.tasks);
    }

    // 获取历史记录
    const history = await inspectionAPI.getInspectorHistory(inspectorName, {
        page: 1,
        perPage: 10
    });
    if (history) {
        updateHistoryList(history.records);
    }
}

// 填充巡检人员下拉选择框
function populateInspectorSelect(inspectors) {
    const select = document.getElementById('inspectorSelect');
    select.innerHTML = '<option value="">请选择巡检人员</option>';
    
    inspectors.forEach(inspector => {
        const option = document.createElement('option');
        option.value = inspector.name;
        option.textContent = `${inspector.name} (完成:${inspector.completed_inspections}, 待办:${inspector.pending_tasks})`;
        select.appendChild(option);
    });
}

// 更新工作台显示
function updateDashboard(dashboard) {
    document.getElementById('todayTasks').textContent = dashboard.statistics.today_task_count;
    document.getElementById('weekTasks').textContent = dashboard.statistics.week_task_count;
    document.getElementById('overdueTasks').textContent = dashboard.statistics.overdue_count;
    document.getElementById('totalCompleted').textContent = dashboard.statistics.total_completed;
}

// 更新任务列表
function updateTaskList(tasks) {
    const taskList = document.getElementById('taskList');
    taskList.innerHTML = '';
    
    tasks.forEach(task => {
        const taskItem = document.createElement('div');
        taskItem.className = 'task-item';
        taskItem.innerHTML = `
            <h4>${task.task_content}</h4>
            <p>设备: ${task.turbine_id}</p>
            <p>截止日期: ${task.due_date}</p>
            <span class="status ${task.status}">${task.status}</span>
        `;
        taskList.appendChild(taskItem);
    });
}

// 更新历史列表
function updateHistoryList(records) {
    const historyList = document.getElementById('historyList');
    historyList.innerHTML = '';
    
    records.forEach(record => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        historyItem.innerHTML = `
            <h4>设备: ${record.device_id}</h4>
            <p>巡检时间: ${new Date(record.inspection_time).toLocaleString()}</p>
            <p>状态: ${record.status}</p>
            <p>备注: ${record.remarks || '无'}</p>
        `;
        historyList.appendChild(historyItem);
    });
}
```

## 🚨 错误码说明

| 状态码 | 错误类型 | 说明 | 解决方案 |
|--------|----------|------|----------|
| 200 | Success | 请求成功 | - |
| 400 | Bad Request | 请求参数错误 | 检查参数格式和必需字段 |
| 404 | Not Found | 资源不存在 | 检查巡检人员姓名或记录ID |
| 500 | Internal Server Error | 服务器内部错误 | 联系系统管理员 |

## 📊 状态说明

### 巡检状态
- `待处理` - 任务已分配，等待执行
- `进行中` - 正在执行巡检
- `已完成` - 巡检完成
- `已取消` - 任务取消

### 任务状态  
- `待处理` - 等待执行
- `进行中` - 正在执行
- `已完成` - 任务完成
- `已延期` - 任务延期

## 🔒 注意事项

1. **中文编码**: 巡检人员姓名包含中文时，URL需要进行编码
2. **日期格式**: 日期参数统一使用 `YYYY-MM-DD` 格式
3. **分页处理**: 大量数据建议使用分页查询
4. **权限控制**: 建议添加巡检人员访问权限验证
5. **数据验证**: 创建和更新记录时需要验证必需字段

## 🧪 测试接口

### 测试巡检人员任务查询

```bash
# 查询张三的待办任务
curl -X GET "http://127.0.0.1:5000/api/inspection-tasks/inspector/张三?status=待处理"

# 查询张三的巡检历史
curl -X GET "http://127.0.0.1:5000/api/inspection-history/inspector/张三?start_date=2025-01-01&end_date=2025-01-31"

# 获取张三的工作台
curl -X GET "http://127.0.0.1:5000/api/inspection-dashboard/inspector/张三"

# 获取所有巡检人员
curl -X GET "http://127.0.0.1:5000/api/inspectors"
```

---

**API版本**: v1.0  
**技术支持**: 联系开发团队  
**文档更新**: 2025年1月19日 