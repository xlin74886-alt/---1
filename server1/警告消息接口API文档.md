# 🚨 警告消息接口API文档

> **版本**: v1.0  
> **更新时间**: 2025年1月19日  
> **API基础路径**: `http://127.0.0.1:5000/api`

## 📋 功能概览

风机警告消息系统提供全面的告警管理功能，支持：

- ✅ **告警管理** - 创建、查询、更新、解决告警信息
- ✅ **实时监控** - 实时风机监控系统产生的警告
- ✅ **多级告警** - 支持紧急、重要、一般、提示四个级别
- ✅ **多维过滤** - 按风机、类型、级别、状态等条件过滤
- ✅ **统计分析** - 告警数量统计和趋势分析
- ✅ **故障诊断** - 自动诊断系统问题并生成告警

## 🗄️ 数据库表结构

### alerts 表（告警信息）

| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| `id` | INT | 告警ID | 主键，自增 |
| `turbine_id` | VARCHAR(20) | 关联风机编号 | NOT NULL |
| `alert_type` | ENUM | 告警类型 | NOT NULL |
| `alert_level` | ENUM | 告警级别 | 默认'重要' |
| `alert_time` | DATETIME | 告警时间 | NOT NULL |
| `description` | TEXT | 告警描述 | 可选 |
| `is_resolved` | BOOLEAN | 是否已解决 | 默认FALSE |
| `resolution_time` | DATETIME | 解决时间 | 可选 |

### 告警类型枚举值
- `风机故障` - 风机整体故障
- `传感器异常` - 传感器数据异常
- `通信中断` - 通信连接问题
- `性能下降` - 发电性能下降
- `温度过高` - 温度超标
- `振动异常` - 振动值异常
- `功率异常` - 功率输出异常
- `设备故障` - 子设备故障
- `设备预警` - 子设备预警
- `系统温度过高` - 系统温度异常
- `超速运行` - 转速异常
- `转速异常` - 转速问题

### 告警级别枚举值
- `紧急` - 需要立即处理的严重问题
- `重要` - 需要尽快处理的重要问题
- `一般` - 需要关注的普通问题
- `提示` - 信息提示类问题

## 🔄 API接口详情

### 1. 📋 获取告警列表

**获取系统中的告警信息**

```http
GET /api/alerts
```

**查询参数：**

| 参数 | 类型 | 必需 | 说明 |
|------|------|------|------|
| `turbine_id` | string | ❌ | 风机编号过滤 |
| `alert_level` | string | ❌ | 告警级别过滤 |
| `is_resolved` | boolean | ❌ | 是否已解决过滤 |
| `page` | int | ❌ | 页码，默认1 |
| `per_page` | int | ❌ | 每页数量，默认20 |

**请求示例：**
```bash
GET /api/alerts?turbine_id=WT001&alert_level=紧急&is_resolved=false
```

**成功响应（200）：**
```json
{
    "alerts": [
        {
            "id": 1,
            "turbine_id": "WT001",
            "alert_type": "温度过高",
            "alert_level": "紧急",
            "alert_time": "2025-01-19T10:30:00",
            "description": "机舱温度达到95°C，超过安全阈值",
            "is_resolved": false,
            "resolution_time": null
        },
        {
            "id": 2,
            "turbine_id": "WT002",
            "alert_type": "振动异常",
            "alert_level": "重要",
            "alert_time": "2025-01-19T09:15:00",
            "description": "主轴承振动值异常，建议检查",
            "is_resolved": true,
            "resolution_time": "2025-01-19T11:20:00"
        }
    ],
    "count": 2
}
```

### 2. 📝 创建告警

**创建新的告警信息**

```http
POST /api/alerts
```

**请求体：**
```json
{
    "turbine_id": "WT001",
    "alert_type": "温度过高",
    "alert_level": "紧急",
    "alert_time": "2025-01-19 10:30:00",
    "description": "机舱温度超标，需要紧急处理",
    "is_resolved": false
}
```

**请求参数说明：**

| 参数 | 类型 | 必需 | 说明 |
|------|------|------|------|
| `turbine_id` | string | ✅ | 风机编号 |
| `alert_type` | string | ✅ | 告警类型（枚举值） |
| `alert_time` | string | ✅ | 告警时间(YYYY-MM-DD HH:MM:SS) |
| `alert_level` | string | ❌ | 告警级别，默认'重要' |
| `description` | string | ❌ | 告警描述 |
| `is_resolved` | boolean | ❌ | 是否已解决，默认false |

**成功响应（201）：**
```json
{
    "message": "告警创建成功",
    "alert": {
        "id": 3,
        "turbine_id": "WT001",
        "alert_type": "温度过高",
        "alert_level": "紧急",
        "alert_time": "2025-01-19T10:30:00",
        "description": "机舱温度超标，需要紧急处理",
        "is_resolved": false,
        "resolution_time": null
    }
}
```

### 3. 🔄 更新告警状态

**更新告警的处理状态**

```http
PUT /api/alerts/{alert_id}
```

**路径参数：**
- `alert_id`: 告警ID

**请求体：**
```json
{
    "is_resolved": true,
    "description": "已完成维修，温度恢复正常"
}
```

**请求参数说明：**

| 参数 | 类型 | 必需 | 说明 |
|------|------|------|------|
| `is_resolved` | boolean | ❌ | 是否已解决 |
| `description` | string | ❌ | 更新描述信息 |

**成功响应（200）：**
```json
{
    "message": "告警更新成功",
    "alert": {
        "id": 3,
        "turbine_id": "WT001",
        "alert_type": "温度过高",
        "alert_level": "紧急",
        "alert_time": "2025-01-19T10:30:00",
        "description": "已完成维修，温度恢复正常",
        "is_resolved": true,
        "resolution_time": "2025-01-19T14:25:00"
    }
}
```

### 4. 🔴 获取实时监控警告

**从监控系统获取最近的警告记录**

```http
GET /api/wind-monitor/alerts/recent
```

**查询参数：**

| 参数 | 类型 | 必需 | 说明 |
|------|------|------|------|
| `turbine_id` | string | ❌ | 风机编号过滤 |
| `hours` | int | ❌ | 时间范围（小时），默认24 |
| `alert_level` | string | ❌ | 告警级别过滤 |

**请求示例：**
```bash
GET /api/wind-monitor/alerts/recent?turbine_id=WT001&hours=12&alert_level=紧急
```

**成功响应（200）：**
```json
{
    "success": true,
    "timestamp": "2025-01-19T15:30:00",
    "query_params": {
        "turbine_id": "WT001",
        "hours": 12,
        "alert_level": "紧急"
    },
    "alerts_count": 3,
    "alert_statistics": {
        "紧急": 1,
        "重要": 2
    },
    "alerts": [
        {
            "turbine_id": "WT001",
            "alert_type": "温度过高",
            "alert_level": "紧急",
            "description": "机舱温度达到92°C，超过警戒线",
            "suggestion": "立即检查冷却系统并降低负载",
            "threshold_value": 90.0,
            "current_value": 92.0,
            "timestamp": "2025-01-19T15:25:00",
            "source": "real_time_monitoring"
        }
    ]
}
```

### 5. 🔧 手动诊断风机

**对指定风机进行手动诊断并生成警告**

```http
POST /api/wind-monitor/diagnose/{turbine_id}
```

**路径参数：**
- `turbine_id`: 风机编号

**成功响应（200）：**
```json
{
    "success": true,
    "timestamp": "2025-01-19T15:30:00",
    "turbine_id": "WT001",
    "diagnosis_summary": "发现2个问题，建议尽快处理",
    "overall_status": "警告",
    "alerts_count": 2,
    "alert_levels": {
        "重要": 1,
        "一般": 1
    },
    "alerts": [
        {
            "alert_type": "温度过高",
            "alert_level": "重要",
            "description": "机舱温度偏高",
            "suggestion": "检查冷却系统运行状态",
            "threshold_value": 80.0,
            "current_value": 85.0,
            "timestamp": "2025-01-19T15:30:00"
        }
    ],
    "turbine_data": {
        "turbine_id": "WT001",
        "status": "并网发电",
        "temperature": 85.0,
        "vibration": 1.8,
        "power_output": 1500.0
    }
}
```

### 6. 📊 获取故障预警设备

**获取当前有故障或预警的设备列表**

```http
GET /api/fault-warning-devices
```

**成功响应（200）：**
```json
{
    "fault_warning_devices": [
        {
            "turbine_id": "WT001",
            "last_updated": "2025-01-19T15:20:00",
            "devices_with_issues": [
                {
                    "device_name": "齿轮箱",
                    "status": "预警"
                },
                {
                    "device_name": "发电机",
                    "status": "故障"
                }
            ]
        }
    ],
    "count": 1
}
```

### 7. 🎯 按级别获取告警统计

**获取不同级别的告警统计信息**

```http
GET /api/alerts/statistics
```

**查询参数：**

| 参数 | 类型 | 必需 | 说明 |
|------|------|------|------|
| `days` | int | ❌ | 统计天数，默认7 |
| `turbine_id` | string | ❌ | 特定风机过滤 |

**成功响应（200）：**
```json
{
    "success": true,
    "timestamp": "2025-01-19T15:30:00",
    "statistics_period": "7天",
    "total_alerts": 15,
    "resolved_alerts": 8,
    "unresolved_alerts": 7,
    "resolution_rate": 53.3,
    "alert_level_distribution": {
        "紧急": 2,
        "重要": 5,
        "一般": 6,
        "提示": 2
    },
    "alert_type_distribution": {
        "温度过高": 4,
        "振动异常": 3,
        "功率异常": 2,
        "设备故障": 3,
        "其他": 3
    },
    "turbine_alert_ranking": [
        {
            "turbine_id": "WT001",
            "alert_count": 5
        },
        {
            "turbine_id": "WT003",
            "alert_count": 3
        }
    ]
}
```

## 🔧 使用示例

### Python示例

```python
import requests
import json
from datetime import datetime

class AlertAPI:
    def __init__(self, base_url="http://127.0.0.1:5000/api"):
        self.base_url = base_url

    def get_alerts(self, turbine_id=None, alert_level=None, is_resolved=None):
        """获取告警列表"""
        url = f"{self.base_url}/alerts"
        params = {}
        
        if turbine_id:
            params['turbine_id'] = turbine_id
        if alert_level:
            params['alert_level'] = alert_level
        if is_resolved is not None:
            params['is_resolved'] = str(is_resolved).lower()
        
        try:
            response = requests.get(url, params=params)
            if response.status_code == 200:
                result = response.json()
                print(f"✅ 获取告警成功，共 {result['count']} 条")
                return result
            else:
                print(f"❌ 获取告警失败: {response.status_code}")
                return None
        except Exception as e:
            print(f"❌ 请求异常: {e}")
            return None

    def create_alert(self, turbine_id, alert_type, alert_level="重要", description=""):
        """创建新告警"""
        url = f"{self.base_url}/alerts"
        
        alert_data = {
            "turbine_id": turbine_id,
            "alert_type": alert_type,
            "alert_level": alert_level,
            "alert_time": datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
            "description": description
        }
        
        try:
            response = requests.post(url, json=alert_data)
            if response.status_code == 201:
                result = response.json()
                print(f"✅ 创建告警成功: {result['alert']['id']}")
                return result
            else:
                print(f"❌ 创建告警失败: {response.status_code}")
                return None
        except Exception as e:
            print(f"❌ 请求异常: {e}")
            return None

    def resolve_alert(self, alert_id, description=""):
        """解决告警"""
        url = f"{self.base_url}/alerts/{alert_id}"
        
        update_data = {
            "is_resolved": True,
            "description": description
        }
        
        try:
            response = requests.put(url, json=update_data)
            if response.status_code == 200:
                result = response.json()
                print(f"✅ 告警已解决: {alert_id}")
                return result
            else:
                print(f"❌ 解决告警失败: {response.status_code}")
                return None
        except Exception as e:
            print(f"❌ 请求异常: {e}")
            return None

    def get_recent_monitoring_alerts(self, turbine_id=None, hours=24):
        """获取实时监控警告"""
        url = f"{self.base_url}/wind-monitor/alerts/recent"
        params = {"hours": hours}
        
        if turbine_id:
            params['turbine_id'] = turbine_id
        
        try:
            response = requests.get(url, params=params)
            if response.status_code == 200:
                result = response.json()
                print(f"✅ 获取监控警告成功，共 {result['alerts_count']} 条")
                return result
            else:
                print(f"❌ 获取监控警告失败: {response.status_code}")
                return None
        except Exception as e:
            print(f"❌ 请求异常: {e}")
            return None

    def diagnose_turbine(self, turbine_id):
        """手动诊断风机"""
        url = f"{self.base_url}/wind-monitor/diagnose/{turbine_id}"
        
        try:
            response = requests.post(url)
            if response.status_code == 200:
                result = response.json()
                print(f"✅ 诊断完成: {result['diagnosis_summary']}")
                return result
            else:
                print(f"❌ 诊断失败: {response.status_code}")
                return None
        except Exception as e:
            print(f"❌ 请求异常: {e}")
            return None

# 使用示例
if __name__ == "__main__":
    api = AlertAPI()
    
    # 获取所有未解决的紧急告警
    urgent_alerts = api.get_alerts(alert_level="紧急", is_resolved=False)
    
    # 创建新告警
    new_alert = api.create_alert(
        turbine_id="WT001",
        alert_type="温度过高",
        alert_level="重要",
        description="机舱温度异常升高"
    )
    
    # 获取最近12小时的监控警告
    monitoring_alerts = api.get_recent_monitoring_alerts(hours=12)
    
    # 手动诊断风机
    diagnosis = api.diagnose_turbine("WT001")
    
    # 解决告警
    if new_alert:
        resolved = api.resolve_alert(new_alert['alert']['id'], "已完成检修")
```

### JavaScript/前端示例

```javascript
class AlertAPI {
    constructor(baseUrl = '/api') {
        this.baseUrl = baseUrl;
    }

    // 获取告警列表
    async getAlerts(options = {}) {
        const {
            turbineId = null,
            alertLevel = null,
            isResolved = null,
            page = 1,
            perPage = 20
        } = options;

        const params = new URLSearchParams({
            page: page.toString(),
            per_page: perPage.toString()
        });

        if (turbineId) params.append('turbine_id', turbineId);
        if (alertLevel) params.append('alert_level', alertLevel);
        if (isResolved !== null) params.append('is_resolved', isResolved.toString());

        try {
            const response = await fetch(`${this.baseUrl}/alerts?${params}`);
            
            if (response.ok) {
                const result = await response.json();
                console.log(`✅ 获取告警成功，共 ${result.count} 条`);
                return result;
            } else {
                console.error('❌ 获取告警失败:', response.status);
                return null;
            }
        } catch (error) {
            console.error('❌ 网络请求失败:', error);
            return null;
        }
    }

    // 创建告警
    async createAlert(turbineId, alertType, alertLevel = '重要', description = '') {
        const alertData = {
            turbine_id: turbineId,
            alert_type: alertType,
            alert_level: alertLevel,
            alert_time: new Date().toISOString().slice(0, 19).replace('T', ' '),
            description: description
        };

        try {
            const response = await fetch(`${this.baseUrl}/alerts`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(alertData)
            });

            if (response.ok) {
                const result = await response.json();
                console.log(`✅ 创建告警成功: ${result.alert.id}`);
                return result;
            } else {
                console.error('❌ 创建告警失败:', response.status);
                return null;
            }
        } catch (error) {
            console.error('❌ 网络请求失败:', error);
            return null;
        }
    }

    // 解决告警
    async resolveAlert(alertId, description = '') {
        const updateData = {
            is_resolved: true,
            description: description
        };

        try {
            const response = await fetch(`${this.baseUrl}/alerts/${alertId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(updateData)
            });

            if (response.ok) {
                const result = await response.json();
                console.log(`✅ 告警已解决: ${alertId}`);
                return result;
            } else {
                console.error('❌ 解决告警失败:', response.status);
                return null;
            }
        } catch (error) {
            console.error('❌ 网络请求失败:', error);
            return null;
        }
    }

    // 获取实时监控警告
    async getRecentMonitoringAlerts(turbineId = null, hours = 24) {
        const params = new URLSearchParams({ hours: hours.toString() });
        if (turbineId) params.append('turbine_id', turbineId);

        try {
            const response = await fetch(`${this.baseUrl}/wind-monitor/alerts/recent?${params}`);
            
            if (response.ok) {
                const result = await response.json();
                console.log(`✅ 获取监控警告成功，共 ${result.alerts_count} 条`);
                return result;
            } else {
                console.error('❌ 获取监控警告失败:', response.status);
                return null;
            }
        } catch (error) {
            console.error('❌ 网络请求失败:', error);
            return null;
        }
    }

    // 手动诊断风机
    async diagnoseTurbine(turbineId) {
        try {
            const response = await fetch(`${this.baseUrl}/wind-monitor/diagnose/${turbineId}`, {
                method: 'POST'
            });

            if (response.ok) {
                const result = await response.json();
                console.log(`✅ 诊断完成: ${result.diagnosis_summary}`);
                return result;
            } else {
                console.error('❌ 诊断失败:', response.status);
                return null;
            }
        } catch (error) {
            console.error('❌ 网络请求失败:', error);
            return null;
        }
    }

    // 获取故障预警设备
    async getFaultWarningDevices() {
        try {
            const response = await fetch(`${this.baseUrl}/fault-warning-devices`);
            
            if (response.ok) {
                const result = await response.json();
                console.log(`✅ 获取故障设备成功，共 ${result.count} 台`);
                return result;
            } else {
                console.error('❌ 获取故障设备失败:', response.status);
                return null;
            }
        } catch (error) {
            console.error('❌ 网络请求失败:', error);
            return null;
        }
    }
}

// 使用示例
const alertAPI = new AlertAPI();

// 页面加载时初始化告警列表
document.addEventListener('DOMContentLoaded', async function() {
    // 获取未解决的告警
    const unresolvedAlerts = await alertAPI.getAlerts({
        isResolved: false
    });
    
    if (unresolvedAlerts) {
        displayAlerts(unresolvedAlerts.alerts);
        updateAlertStats(unresolvedAlerts);
    }

    // 获取故障设备
    const faultDevices = await alertAPI.getFaultWarningDevices();
    if (faultDevices) {
        displayFaultDevices(faultDevices.fault_warning_devices);
    }

    // 获取最近的监控警告
    const recentAlerts = await alertAPI.getRecentMonitoringAlerts(null, 6);
    if (recentAlerts) {
        displayMonitoringAlerts(recentAlerts.alerts);
    }
});

// 显示告警列表
function displayAlerts(alerts) {
    const alertList = document.getElementById('alertList');
    alertList.innerHTML = '';

    alerts.forEach(alert => {
        const alertItem = document.createElement('div');
        alertItem.className = `alert-item alert-${alert.alert_level}`;
        alertItem.innerHTML = `
            <div class="alert-header">
                <h4>${alert.alert_type}</h4>
                <span class="alert-level">${alert.alert_level}</span>
                <span class="alert-time">${new Date(alert.alert_time).toLocaleString()}</span>
            </div>
            <div class="alert-content">
                <p><strong>风机:</strong> ${alert.turbine_id}</p>
                <p><strong>描述:</strong> ${alert.description || '无'}</p>
                ${!alert.is_resolved ? `
                    <button onclick="resolveAlert(${alert.id})" class="resolve-btn">
                        标记为已解决
                    </button>
                ` : `
                    <span class="resolved-badge">已解决</span>
                `}
            </div>
        `;
        alertList.appendChild(alertItem);
    });
}

// 解决告警
async function resolveAlert(alertId) {
    const description = prompt('请输入解决方案描述:');
    if (description !== null) {
        const result = await alertAPI.resolveAlert(alertId, description);
        if (result) {
            // 刷新告警列表
            location.reload();
        }
    }
}

// 手动诊断
async function performDiagnosis(turbineId) {
    const result = await alertAPI.diagnoseTurbine(turbineId);
    if (result) {
        alert(`诊断完成: ${result.diagnosis_summary}\n发现问题: ${result.alerts_count} 个`);
        // 刷新告警列表
        location.reload();
    }
}

// 更新统计信息
function updateAlertStats(alertData) {
    const urgentCount = alertData.alerts.filter(a => a.alert_level === '紧急').length;
    const importantCount = alertData.alerts.filter(a => a.alert_level === '重要').length;
    
    document.getElementById('urgentCount').textContent = urgentCount;
    document.getElementById('importantCount').textContent = importantCount;
    document.getElementById('totalCount').textContent = alertData.count;
}
```

## 🚨 错误码说明

| 状态码 | 错误类型 | 说明 | 解决方案 |
|--------|----------|------|----------|
| 200 | Success | 请求成功 | - |
| 201 | Created | 创建成功 | - |
| 400 | Bad Request | 请求参数错误 | 检查必需字段和数据格式 |
| 404 | Not Found | 资源不存在 | 检查告警ID或风机编号 |
| 500 | Internal Server Error | 服务器内部错误 | 联系系统管理员 |

## 📊 告警级别说明

### 告警级别优先级（从高到低）
1. **🔴 紧急** - 需要立即处理，可能影响安全
2. **🟠 重要** - 需要尽快处理，影响正常运行
3. **🟡 一般** - 需要关注，可能发展为重要问题
4. **🔵 提示** - 信息提示，定期检查即可

### 常见告警类型和处理建议
- **温度过高**: 检查冷却系统、降低负载
- **振动异常**: 检查轴承、联轴器、叶片平衡
- **功率异常**: 检查风速、电网、控制系统
- **设备故障**: 停机检修相关设备
- **通信中断**: 检查网络连接、通信模块

## 🔒 注意事项

1. **时间格式**: 创建告警时使用 `YYYY-MM-DD HH:MM:SS` 格式
2. **枚举验证**: 告警类型和级别必须使用系统定义的枚举值
3. **并发处理**: 同一告警可能被多个用户同时处理，注意状态同步
4. **数据完整性**: 删除告警会影响历史统计，建议使用软删除
5. **监控集成**: 实时监控系统会自动生成告警，避免重复创建

## 🧪 测试接口

### 快速测试命令

```bash
# 获取所有告警
curl -X GET "http://127.0.0.1:5000/api/alerts"

# 获取指定风机的紧急告警
curl -X GET "http://127.0.0.1:5000/api/alerts?turbine_id=WT001&alert_level=紧急"

# 创建新告警
curl -X POST "http://127.0.0.1:5000/api/alerts" \
  -H "Content-Type: application/json" \
  -d '{
    "turbine_id": "WT001",
    "alert_type": "温度过高",
    "alert_level": "重要",
    "alert_time": "2025-01-19 15:30:00",
    "description": "机舱温度异常"
  }'

# 解决告警
curl -X PUT "http://127.0.0.1:5000/api/alerts/1" \
  -H "Content-Type: application/json" \
  -d '{
    "is_resolved": true,
    "description": "已完成检修"
  }'

# 获取实时监控警告
curl -X GET "http://127.0.0.1:5000/api/wind-monitor/alerts/recent?hours=12"

# 手动诊断风机
curl -X POST "http://127.0.0.1:5000/api/wind-monitor/diagnose/WT001"

# 获取故障设备
curl -X GET "http://127.0.0.1:5000/api/fault-warning-devices"
```

---

**API版本**: v1.0  
**技术支持**: 联系开发团队  
**文档更新**: 2025年1月19日 