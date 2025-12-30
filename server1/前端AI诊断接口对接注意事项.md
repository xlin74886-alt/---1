# 前端AI诊断接口对接注意事项

## 1. 接口调用方式

- **请求方法**：POST
- **请求路径**：`/api/ai-diagnosis/{turbineId}`  例如：`/api/ai-diagnosis/F01`
- **请求头**：`Content-Type: application/json`
- **请求体**：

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

---

## 2. 前端数据收集逻辑建议

```js
const statusData = {
  status: currentFanData.status || '待机状态',
  power_output: parseFloat(currentFanData.power) || 0.0,
  wind_speed: parseFloat(currentFanData.windSpeed) || 0.0,
  vibration: parseFloat(currentFanData.vibration) || 0.0,
  temperature: parseFloat(currentFanData.temp) || 25.0,
  speed: parseFloat(currentFanData.rpm / 60) || 0.0, // 转/秒
  pitch_system_status: currentFanData.devices?.[0]?.status || '正常',
  yaw_system_status: currentFanData.devices?.[1]?.status || '正常',
  main_bearing_status: currentFanData.devices?.[2]?.status || '正常',
  gearbox_status: currentFanData.devices?.[3]?.status || '正常',
  generator_status: currentFanData.devices?.[4]?.status || '正常',
  converter_status: currentFanData.devices?.[5]?.status || '正常',
  pitch_system_temp: currentFanData.devices?.[0]?.temp || null,
  yaw_system_temp: currentFanData.devices?.[1]?.temp || null,
  main_bearing_temp: currentFanData.devices?.[2]?.temp || null,
  gearbox_temp: currentFanData.devices?.[3]?.temp || null,
  generator_temp: currentFanData.devices?.[4]?.temp || null,
  converter_temp: currentFanData.devices?.[5]?.temp || null,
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
.then(data => {
  // 直接用 data.ai_diagnosis、data.data_summary
  console.log('AI诊断结果:', data.ai_diagnosis);
  console.log('数据摘要:', data.data_summary);
})
.catch(err => console.error('AI诊断请求失败:', err));
```

**axios 版本：**
```js
axios.post('/api/ai-diagnosis/F01', { status_data: statusData })
  .then(res => {
    // 直接用 res.data.ai_diagnosis、res.data.data_summary
    console.log('AI诊断结果:', res.data.ai_diagnosis);
    console.log('数据摘要:', res.data.data_summary);
  })
  .catch(err => console.error('AI诊断请求失败:', err));
```

---

## 4. 后端实际返回格式

```json
{
  "turbine_id": "F01",
  "analysis_time": "...",
  "data_summary": { ... },
  "ai_diagnosis": { ... },
  "detailed_data": { ... },
  "token_usage": { ... }
}
```

- 没有 `success` 字段
- 没有 `data` 字段
- 直接返回 `ai_diagnosis`、`data_summary` 等

---

## 5. 常见对接问题

1. **前端写了 `res.data.ai_diagnosis`，但后端返回的是 `res.ai_diagnosis`，导致 undefined 或报错。**
2. **前端判断 `res.success`，但后端没有 success 字段，导致判断失败。**
3. **前端期望 `data` 包裹所有内容，后端是扁平结构。**
4. **字段名拼写不一致（如 `power_output` vs `powerOutput`），会导致400。**
5. **风机编号不存在会返回404。**

---

## 6. 推荐修复方式

### 方案A：前端适配后端返回格式（推荐）

前端处理时这样写：

```js
.then(data => {
  // 直接用 data.ai_diagnosis、data.data_summary
  const aiDiagnosis = data.ai_diagnosis;
  const dataSummary = data.data_summary;
  // ...
})
```

**不要写 `res.data.ai_diagnosis`，而是直接 `res.ai_diagnosis`。**

### 方案B：如需兼容 success/data 结构

前端可加判断：

```js
const aiDiagnosis = data.ai_diagnosis || data.data?.ai_diagnosis;
const dataSummary = data.data_summary || data.data?.data_summary;
```

---

## 7. 其他注意事项

- 字段类型、名称要完全一致，否则后端会返回400。
- 风机编号必须真实存在于数据库，否则会返回404。
- 接口超时、AI服务不可用时，前端要有友好提示。
- 建议前端打印完整的 `console.log(data)`，确认结构。

---

## 8. 结论

- 请求方式、数据结构没问题。
- 最大的问题是**前后端返回结构不一致**，请根据实际返回结构取值。
- 推荐前端直接用 `data.ai_diagnosis`，或者后端包一层 `success/data`（如需可沟通）。

如需后端返回结构调整、mock数据、或前端兼容性代码示例，请随时联系！ 