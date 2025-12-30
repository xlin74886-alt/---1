# 📑 Alerts 告警接口 README

> 本文档总结了告警（Alerts）数据库表结构、REST API 端点、前端调用示例以及常见 FAQ，供前后端及测试同事快速参考使用。

---

## 1. 数据库表结构

| 字段              | 类型                                        | 描述                       |
|-------------------|---------------------------------------------|----------------------------|
| `id`              | Integer (PK, auto)                          | 告警 ID                    |
| `turbine_id`      | String(20), not null                        | 风机编号                   |
| `alert_type`      | Enum('风机故障','传感器异常','通信中断','性能下降','温度过高','振动异常','功率异常','设备故障','设备预警','系统温度过高','超速运行','转速异常') | 告警类型                   |
| `alert_level`     | Enum('紧急','重要','一般','提示') (默认: 重要) | 告警级别                   |
| `alert_time`      | DateTime, not null                          | 发生时间                   |
| `description`     | Text                                        | 详细描述                   |
| `is_resolved`     | Boolean (默认: False)                       | 是否已解决                 |
| `resolution_time` | DateTime                                    | 解决时间                   |

```python
class Alerts(db.Model):
    __tablename__ = 'alerts'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    turbine_id = db.Column(db.String(20), nullable=False)
    alert_type = db.Column(db.Enum(
        '风机故障','传感器异常','通信中断','性能下降','温度过高',
        '振动异常','功率异常','设备故障','设备预警','系统温度过高',
        '超速运行','转速异常'
    ), nullable=False)
    alert_level = db.Column(db.Enum('紧急','重要','一般','提示'), default='重要')
    alert_time = db.Column(db.DateTime, nullable=False)
    description = db.Column(db.Text)
    is_resolved = db.Column(db.Boolean, default=False)
    resolution_time = db.Column(db.DateTime)
```

---

## 2. REST API 列表 (`routes/alert_routes.py`)

| 功能          | 方法 & 路径                   | 说明                   |
|---------------|------------------------------|------------------------|
| 创建告警      | `POST   /api/alerts`         | 新增一条告警           |
| 获取告警列表  | `GET    /api/alerts`         | 支持条件过滤           |
| 更新告警      | `PUT    /api/alerts/{id}`    | 仅支持修改 `is_resolved`、`description` |

### 2.1 创建告警
```bash
POST /api/alerts
Content-Type: application/json
{
  "turbine_id": "F01",
  "alert_type": "温度过高",
  "alert_level": "紧急",
  "alert_time": "2025-07-12 10:30:00",
  "description": "主轴承温度 95℃，超过阈值"
}
```

### 2.2 获取告警列表
```bash
GET /api/alerts?turbine_id=F01&is_resolved=false&alert_level=紧急
```
返回示例：
```json
{
  "alerts": [ { "id":27, "alert_type":"温度过高", ... } ],
  "count": 1
}
```

| 可用查询参数     | 类型    | 说明                       |
|------------------|---------|----------------------------|
| `turbine_id`     | string  | 按风机编号过滤             |
| `alert_level`    | string  | 按级别过滤 (紧急/重要/...)  |
| `is_resolved`    | boolean | `true/false` 字符串         |

### 2.3 更新/关闭告警
```bash
PUT /api/alerts/27
Content-Type: application/json
{
  "is_resolved": true,
  "description": "已巡检，温度恢复正常"
}
```

---

## 3. 前端调用示例

### fetch
```js
fetch('/api/alerts?turbine_id=F01&is_resolved=false')
  .then(res => res.json())
  .then(data => {
    const alerts = data.alerts;    // 告警数组
    const total  = data.count;     // 总数
  });
```

### axios
```js
axios.get('/api/alerts', { params: { turbine_id:'F01', is_resolved:false } })
     .then(res => {
        const { alerts, count } = res.data;
     });
```

### 更新告警状态
```js
axios.put('/api/alerts/27', { is_resolved:true })
```

---

## 4. 示例返回字段说明

| 字段路径                          | 类型    | 说明               |
|-----------------------------------|---------|--------------------|
| `alerts[i].id`                    | int     | 告警 ID            |
| `alerts[i].alert_type`            | string  | 告警类型           |
| `alerts[i].alert_level`           | string  | 告警级别           |
| `alerts[i].alert_time`            | string  | ISO 时间           |
| `alerts[i].description`           | string  | 描述               |
| `alerts[i].is_resolved`           | bool    | 是否解决           |
| `alerts[i].resolution_time`       | string  | 解决时间 / null    |
| `count`                           | int     | 当前返回数量       |

---

## 5. 与 AI 诊断接口的关系
- AI 诊断返回字段 `recent_alerts` 即 **过去 7 天内 Alerts 表中最新 5 条记录**。前端可直接渲染。
- 在诊断面板中可提供“关闭告警”按钮 → `PUT /api/alerts/{id}`。

---

## 6. FAQ

| 问题                                              | 解决方案                                                         |
|---------------------------------------------------|------------------------------------------------------------------|
| POST 返回 400 `缺少必需字段`                      | 确认 `turbine_id`,`alert_type`,`alert_time` 必填                 |
| GET 无数据                                        | 检查过滤条件 & 确认数据库确实有记录                             |
| 时间格式错误                                      | `alert_time` 必须 `YYYY-MM-DD HH:mm:ss` 字符串                 |
| 更新后 `resolution_time` 仍为空                   | 只有第一次把 `is_resolved` 改为 `true` 时才会自动写解决时间     |

---

## 7. 联系方式

如需批量导入历史告警、增加新告警类型或其他功能，请联系后端维护人。 