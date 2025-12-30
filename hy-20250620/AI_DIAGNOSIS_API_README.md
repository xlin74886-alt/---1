# 前端 AI 诊断接口数据结构与调用逻辑说明

## 1. 接口调用方式

- **请求方法**：POST
- **请求路径**：`/api/ai-diagnosis/{turbineId}`  
  例如：`/api/ai-diagnosis/F01`
- **请求头**：`Content-Type: application/json`
- **请求体**（body）结构如下：

```json
{
  "status_data": {
    "status": "并网发电",
    "power_output": 1450.0,
    "wind_speed": 8.2,
    "vibration": 0.7,
    "temperature": 45.0,
    "speed": 20.0,
    "pitch_system_status": "正常",
    "yaw_system_status": "正常",
    "main_bearing_status": "预警",
    "gearbox_status": "正常",
    "generator_status": "故障",
    "converter_status": "正常",
    "pitch_system_temp": 42.0,
    "yaw_system_temp": 39.0,
    "main_bearing_temp": 55.0,
    "gearbox_temp": 48.0,
    "generator_temp": 47.0,
    "converter_temp": 0,
    "fan1_status": "正常",
    "fan2_status": "正常",
    "fan3_status": "预警"
  }
}
```

- **风机编号**（如F01）通过URL传递。

---

## 2. 前端核心数据收集逻辑（伪代码/TS/JS）

```js
const statusData = {
  status: currentFanData.status || '待机状态',
  power_output: parseFloat(currentFanData.power) || 0.0,
  wind_speed: parseFloat(currentFanData.windSpeed) || 0.0,
  vibration: parseFloat(currentFanData.vibration) || 0.0,
  temperature: parseFloat(currentFanData.temp) || 25.0,
  speed: parseFloat(currentFanData.rpm / 60) || 0.0, // 转/秒

  // 6个设备状态
  pitch_system_status: currentFanData.devices?.[0]?.status || '正常',
  yaw_system_status: currentFanData.devices?.[1]?.status || '正常',
  main_bearing_status: currentFanData.devices?.[2]?.status || '正常',
  gearbox_status: currentFanData.devices?.[3]?.status || '正常',
  generator_status: currentFanData.devices?.[4]?.status || '正常',
  converter_status: currentFanData.devices?.[5]?.status || '正常',

  // 6个设备温度
  pitch_system_temp: currentFanData.devices?.[0]?.temp || null,
  yaw_system_temp: currentFanData.devices?.[1]?.temp || null,
  main_bearing_temp: currentFanData.devices?.[2]?.temp || null,
  gearbox_temp: currentFanData.devices?.[3]?.temp || null,
  generator_temp: currentFanData.devices?.[4]?.temp || null,
  converter_temp: currentFanData.devices?.[5]?.temp || null,

  // 3个风扇状态（推导自设备状态）
  fan1_status: currentFanData.devices?.[0]?.status === '故障' ? '故障' : '正常',
  fan2_status: currentFanData.devices?.[1]?.status === '故障' ? '故障' : '正常',
  fan3_status: currentFanData.devices?.[2]?.status === '故障' ? '预警' : '正常'
};
```

---

## 3. 前端请求代码片段

**fetch 版本：**
```js
fetch('/api/ai-diagnosis/F01', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ status_data: statusData })
})
.then(res => res.json())
.then(data => console.log('AI诊断结果:', data))
.catch(err => console.error('AI诊断请求失败:', err));
```

**axios 版本：**
```js
axios.post('/api/ai-diagnosis/F01', { status_data: statusData })
  .then(res => console.log('AI诊断结果:', res.data))
  .catch(err => console.error('AI诊断请求失败:', err));
```

---

## 4. 字段说明

| 字段名                | 类型    | 说明           | 示例值      |
|----------------------|--------|----------------|------------|
| status               | string | 风机总体状态   | 并网发电    |
| power_output         | number | 功率(kW)       | 1450.0     |
| wind_speed           | number | 风速(m/s)      | 8.2        |
| vibration            | number | 振动(mm/s)     | 0.7        |
| temperature          | number | 总体温度(℃)    | 45.0       |
| speed                | number | 转速(转/秒)    | 20.0       |
| pitch_system_status  | string | 变桨系统状态   | 正常/故障   |
| yaw_system_status    | string | 偏航系统状态   | 正常/故障   |
| main_bearing_status  | string | 主轴承状态     | 正常/预警   |
| gearbox_status       | string | 齿轮箱状态     | 正常/故障   |
| generator_status     | string | 发电机状态     | 正常/故障   |
| converter_status     | string | 变流器状态     | 正常/故障   |
| pitch_system_temp    | number | 变桨系统温度   | 42.0       |
| yaw_system_temp      | number | 偏航系统温度   | 39.0       |
| main_bearing_temp    | number | 主轴承温度     | 55.0       |
| gearbox_temp         | number | 齿轮箱温度     | 48.0       |
| generator_temp       | number | 发电机温度     | 47.0       |
| converter_temp       | number | 变流器温度     | 0          |
| fan1_status          | string | 风扇1状态      | 正常/故障   |
| fan2_status          | string | 风扇2状态      | 正常/故障   |
| fan3_status          | string | 风扇3状态      | 正常/预警   |

---

## 5. 前端期望的后端返回格式（示例）

```json
{
  "success": true,
  "data": {
    "ai_diagnosis": {
      "diagnosis": [
        { "title": "主轴承温度偏高", "desc": "检测到主轴承温度高于正常值。", "severity": "warning" }
      ],
      "suggestions": [
        { "title": "定期润滑", "desc": "建议对主轴承进行定期润滑保养。" }
      ]
    },
    "data_summary": {
      "health_percentage": 85,
      "problem_count": 1,
      "alert_count": 1,
      "current_status": "预警"
    }
  },
  "timestamp": "2024-06-20T12:00:00Z"
}
```

---

## 6. 注意事项

- 前端请求超时时间已设置为2分钟（120秒）。
- 如果后端处理慢，前端会有友好超时提示。
- 字段类型和名称请严格对齐，否则前端会报"缺少必需字段"或400错误。

---

## 7. 🔥 前端适配说明（v2.1 更新）

### 前端已适配后端实际返回格式

**前端原期望格式：**
```json
{
  "success": true,
  "data": {
    "ai_diagnosis": { ... },
    "data_summary": { ... }
  }
}
```

**后端实际返回格式：**
```json
{
  "turbine_id": "F01",
  "analysis_time": "...",
  "ai_diagnosis": { ... },
  "data_summary": { ... },
  "detailed_data": { ... },
  "token_usage": { ... }
}
```

### 前端兼容处理

前端现已兼容两种格式，使用以下逻辑：

```js
// 兼容扁平和包裹结构
const aiDiagnosis = response.ai_diagnosis || response.data?.ai_diagnosis || {};
const dataSummary = response.data_summary || response.data?.data_summary || {};
const detailedData = response.detailed_data || response.data?.detailed_data || {};
```

### 对接建议

1. **后端无需调整返回格式** - 前端已兼容扁平结构
2. **字段名保持一致** - 确保 `ai_diagnosis`、`data_summary` 等字段名正确
3. **HTTP状态码** - 成功返回200，失败返回对应错误码（400/404/500等）
4. **Content-Type** - 确保返回 `application/json`

---

如需后端mock测试数据、接口文档模板或联调脚本，也可以让前端同事提供！

---

**如有疑问，欢迎随时联系前端同事或AI助手！** 