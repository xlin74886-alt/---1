# 风电场管理系统 API

这是一个基于 Flask 的风电场管理系统后端 API，提供风机信息管理、发电量统计、状态监控、告警管理和待办事项等功能。

## 功能特性

- 🌪️ **风机基础信息管理** - 风机型号、容量、位置等信息管理
- ⚡ **发电量统计** - 日、月、累计发电量记录和查询
- 📊 **风机状态监控** - 实时监控风机运行状态和参数
- 🚨 **告警管理** - 故障告警创建、查询和处理
- 📝 **待办事项** - 维护任务和工作安排管理
- 👥 **员工信息管理** - 员工基础信息的增删改查

## 技术栈

- **后端框架**: Flask
- **数据库**: MySQL (使用 SQLAlchemy ORM)
- **跨域支持**: Flask-CORS
- **数据库连接**: PyMySQL

## 数据库表结构

### 1. 风机基础信息表 (turbine_info)
```sql
CREATE TABLE turbine_info (
    turbine_id VARCHAR(20) PRIMARY KEY COMMENT '风机编号',
    model VARCHAR(50) COMMENT '型号',
    capacity DECIMAL(5,2) COMMENT '额定功率(MW)',
    installation_date DATE COMMENT '安装日期',
    location VARCHAR(100) COMMENT '地理位置',
    manufacturer VARCHAR(50) COMMENT '制造商'
);
```

### 2. 发电量表 (power_generation)
```sql
CREATE TABLE power_generation (
    id INT PRIMARY KEY AUTO_INCREMENT,
    date DATE NOT NULL UNIQUE,
    daily_power DECIMAL(10,2) COMMENT '日发电量(兆瓦时)',
    monthly_power DECIMAL(10,2) COMMENT '月发电量(兆瓦时)',
    total_power DECIMAL(10,2) COMMENT '累计发电量(兆瓦时)',
    create_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 3. 风机状态表 (wind_turbine_status)
```sql
CREATE TABLE wind_turbine_status (
    id INT PRIMARY KEY AUTO_INCREMENT,
    turbine_id VARCHAR(20) NOT NULL COMMENT '风机编号',
    status ENUM('并网发电', '待机状态', '停机维护', '故障') DEFAULT '并网发电',
    speed DECIMAL(5,2) COMMENT '转速(rpm)',
    wind_speed DECIMAL(5,2) COMMENT '风速(m/s)',
    temperature DECIMAL(5,2) COMMENT '温度(°C)',
    vibration DECIMAL(5,2) COMMENT '振动值(mm/s)',
    power_output DECIMAL(10,2) COMMENT '当前功率(kW)',
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### 4. 告警表 (alerts)
```sql
CREATE TABLE alerts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    turbine_id VARCHAR(20) NOT NULL COMMENT '关联风机编号',
    alert_type ENUM('风机故障', '传感器异常', '通信中断', '性能下降', '温度过高') NOT NULL,
    alert_level ENUM('紧急', '重要', '一般', '提示') DEFAULT '重要',
    alert_time DATETIME NOT NULL,
    description TEXT COMMENT '告警描述',
    is_resolved TINYINT(1) DEFAULT 0 COMMENT '是否已解决',
    resolution_time DATETIME COMMENT '解决时间'
);
```

### 5. 待办事项表 (to_do_list)
```sql
CREATE TABLE to_do_list (
    id INT PRIMARY KEY AUTO_INCREMENT,
    turbine_id VARCHAR(20) COMMENT '关联风机编号',
    task_type ENUM('设备巡检', '定期维护', '故障修复', '数据报表', '备件更换') NOT NULL,
    task_content TEXT NOT NULL COMMENT '任务内容',
    assignee VARCHAR(50) COMMENT '负责人',
    due_date DATE COMMENT '截止日期',
    status ENUM('待处理', '处理中', '已完成', '已逾期') DEFAULT '待处理',
    create_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    update_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### 6. 员工表 (employees)
```sql
CREATE TABLE employees (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(100) NOT NULL,
    position VARCHAR(100) NOT NULL,
    salary DECIMAL(10,2) NOT NULL,
    status BOOLEAN NOT NULL DEFAULT TRUE,
    address TEXT
);
```

## API 接口文档

### 健康检查

#### GET /api/health
检查服务运行状态

**响应示例:**
```json
{
    "status": "healthy",
    "message": "服务运行正常"
}
```

---

## 风机基础信息 API

### 创建风机信息
#### POST /api/turbines

**请求体:**
```json
{
    "turbine_id": "WT001",
    "model": "GE 2.5-120",
    "capacity": 2.5,
    "installation_date": "2023-01-15",
    "location": "风场A区",
    "manufacturer": "GE"
}
```

**响应示例:**
```json
{
    "message": "风机信息创建成功",
    "turbine": {
        "turbine_id": "WT001",
        "model": "GE 2.5-120",
        "capacity": 2.5,
        "installation_date": "2023-01-15",
        "location": "风场A区",
        "manufacturer": "GE"
    }
}
```

### 获取所有风机信息
#### GET /api/turbines

**响应示例:**
```json
{
    "turbines": [
        {
            "turbine_id": "WT001",
            "model": "GE 2.5-120",
            "capacity": 2.5,
            "installation_date": "2023-01-15",
            "location": "风场A区",
            "manufacturer": "GE"
        }
    ],
    "count": 1
}
```

### 获取单个风机信息
#### GET /api/turbines/{turbine_id}

### 更新风机信息
#### PUT /api/turbines/{turbine_id}

### 删除风机信息
#### DELETE /api/turbines/{turbine_id}

---

## 发电量 API

### 创建发电量记录
#### POST /api/power-generation

**请求体:**
```json
{
    "date": "2024-06-20",
    "daily_power": 125.5,
    "monthly_power": 3500.0,
    "total_power": 45000.0
}
```

### 获取发电量记录
#### GET /api/power-generation

**查询参数:**
- `start_date`: 开始日期 (YYYY-MM-DD)
- `end_date`: 结束日期 (YYYY-MM-DD)

**响应示例:**
```json
{
    "power_generation": [
        {
            "id": 1,
            "date": "2024-06-20",
            "daily_power": 125.5,
            "monthly_power": 3500.0,
            "total_power": 45000.0,
            "create_time": "2024-06-20T10:30:00"
        }
    ],
    "count": 1
}
```

### 更新发电量记录
#### PUT /api/power-generation/{record_id}

---

## 风机状态 API

### 创建风机状态记录
#### POST /api/turbine-status

**请求体:**
```json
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

### 获取风机状态记录
#### GET /api/turbine-status

**查询参数:**
- `turbine_id`: 风机编号
- `status`: 状态筛选

**响应示例:**
```json
{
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
            "last_updated": "2024-06-20T14:30:00"
        }
    ],
    "count": 1
}
```

### 更新风机状态
#### PUT /api/turbine-status/{status_id}

---

## 告警 API

### 创建告警
#### POST /api/alerts

**请求体:**
```json
{
    "turbine_id": "WT001",
    "alert_type": "温度过高",
    "alert_level": "重要",
    "alert_time": "2024-06-20 14:30:00",
    "description": "风机温度超过正常范围，需要检查冷却系统",
    "is_resolved": false
}
```

### 获取告警列表
#### GET /api/alerts

**查询参数:**
- `turbine_id`: 风机编号
- `alert_level`: 告警级别
- `is_resolved`: 是否已解决 (true/false)

**响应示例:**
```json
{
    "alerts": [
        {
            "id": 1,
            "turbine_id": "WT001",
            "alert_type": "温度过高",
            "alert_level": "重要",
            "alert_time": "2024-06-20T14:30:00",
            "description": "风机温度超过正常范围，需要检查冷却系统",
            "is_resolved": false,
            "resolution_time": null
        }
    ],
    "count": 1
}
```

### 更新告警状态
#### PUT /api/alerts/{alert_id}

---

## 待办事项 API

### 创建待办事项
#### POST /api/todos

**请求体:**
```json
{
    "turbine_id": "WT001",
    "task_type": "定期维护",
    "task_content": "检查风机叶片和齿轮箱润滑情况",
    "assignee": "张工程师",
    "due_date": "2024-06-25",
    "status": "待处理"
}
```

### 获取待办事项列表
#### GET /api/todos

**查询参数:**
- `turbine_id`: 风机编号
- `status`: 任务状态
- `assignee`: 负责人

**响应示例:**
```json
{
    "todos": [
        {
            "id": 1,
            "turbine_id": "WT001",
            "task_type": "定期维护",
            "task_content": "检查风机叶片和齿轮箱润滑情况",
            "assignee": "张工程师",
            "due_date": "2024-06-25",
            "status": "待处理",
            "create_time": "2024-06-20T10:00:00",
            "update_time": "2024-06-20T10:00:00"
        }
    ],
    "count": 1
}
```

### 更新待办事项
#### PUT /api/todos/{todo_id}

### 删除待办事项
#### DELETE /api/todos/{todo_id}

---

## 员工信息 API

### 创建员工
#### POST /api/employees

**请求体:**
```json
{
    "name": "张三",
    "phone": "13800138000",
    "email": "zhangsan@example.com",
    "position": "风机维护工程师",
    "salary": 8000.00,
    "status": true,
    "address": "北京市朝阳区"
}
```

### 获取所有员工
#### GET /api/employees

### 获取单个员工
#### GET /api/employees/{employee_id}

### 更新员工信息
#### PUT /api/employees/{employee_id}

### 删除员工
#### DELETE /api/employees/{employee_id}

---

## 安装和运行

### 1. 安装依赖
```bash
pip install -r requirements.txt
```

### 2. 配置数据库
修改 `app.py` 中的数据库连接字符串：
```python
app.config['SQLALCHEMY_DATABASE_URI'] = 'mysql+pymysql://username:password@host:port/database'
```

### 3. 运行应用
```bash
python app.py
```

服务将在 `http://localhost:5000` 启动

### 4. 测试 API
运行测试脚本：
```bash
# 测试员工管理API
python test_api.py

# 测试风电场管理API
python test_wind_farm_api.py
```

## 错误处理

所有 API 接口都包含统一的错误处理机制：

**成功响应:** HTTP 200/201
**客户端错误:** HTTP 400 (参数错误)
**资源不存在:** HTTP 404
**服务器错误:** HTTP 500

**错误响应格式:**
```json
{
    "error": "错误描述信息"
}
```

## 开发建议

1. **数据验证**: 所有输入数据都进行了基础验证
2. **事务处理**: 数据库操作使用事务确保数据一致性
3. **错误日志**: 建议在生产环境中添加详细的错误日志
4. **安全性**: 建议添加身份验证和授权机制
5. **性能优化**: 对于大量数据查询，建议添加分页功能
6. **监控**: 建议添加API性能监控和告警机制

## 许可证

MIT License