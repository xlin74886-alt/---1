# 🤖 AI智能巡检建议API使用指南

> **版本**: v1.0  
> **更新时间**: 2024年12月18日  
> **基于**: DeepSeek AI大模型 + 规则引擎双重保障

## 📋 系统概述

### 🎯 功能特点

- ✅ **AI智能分析**: 基于DeepSeek大模型，综合分析风机状态数据
- ✅ **实时数据支持**: 接收前端实时状态数据，确保分析的时效性
- ✅ **多维度评估**: 综合设备健康度、告警历史、巡检记录等多个维度
- ✅ **智能建议**: 提供下次巡检时间、紧急程度、重点关注设备
- ✅ **规则引擎备用**: AI服务不可用时自动切换到规则引擎
- ✅ **批量处理**: 支持多风机批量巡检建议生成

### 🔍 分析维度

| 维度 | 权重 | 说明 |
|------|------|------|
| **设备健康状态** | 高 | 正常/预警/故障设备数量统计 |
| **历史告警** | 高 | 近7天告警数量和严重程度 |
| **巡检历史** | 中 | 距离上次巡检的天数 |
| **故障率** | 中 | 风机历史故障率数据 |
| **运行参数** | 中 | 温度、振动、功率等关键参数 |
| **巡检难度** | 低 | 风机地理位置和环境因素 |

## 🚀 快速开始

### 基础地址
```
http://127.0.0.1:5000/api
```

### 健康检查
```bash
GET /ai-inspection-suggestion/health
```

**响应示例**:
```json
{
  "service_status": "healthy",
  "ai_available": true,
  "fallback_available": true,
  "supported_features": [
    "single_turbine_suggestion",
    "batch_suggestion", 
    "real_time_data_integration",
    "rule_based_fallback"
  ],
  "timestamp": "2024-12-18T10:30:00.123456"
}
```

## 📝 详细接口说明

### 1. 单风机AI巡检建议

**接口**: `POST /ai-inspection-suggestion/{turbine_id}`

**功能**: 为指定风机生成AI智能巡检建议

#### 请求参数

**路径参数**:
- `turbine_id` (string, 必需): 风机编号，如 "F01", "WT001" 等

**请求体参数** (可选):
```json
{
  "status_data": {
    "status": "并网发电",
    "power_output": 1450.0,
    "temperature": 45.0,
    "vibration": 0.7,
    "wind_speed": 8.2,
    "pitch_system_status": "正常",
    "yaw_system_status": "正常", 
    "main_bearing_status": "预警",
    "gearbox_status": "正常",
    "generator_status": "故障",
    "converter_status": "正常",
    "fan1_status": "正常",
    "fan2_status": "正常",
    "fan3_status": "预警"
  }
}
```

#### 响应格式

**成功响应**:
```json
{
  "success": true,
  "turbine_id": "F01",
  "suggestion_type": "ai_generated",
  "ai_suggestion": {
    "suggested_days": 7,
    "urgency_level": "高",
    "focus_devices": ["主轴承", "发电机"],
    "reason": "主轴承温度预警且发电机故障，建议7天内重点巡检",
    "suggested_date": "2024-12-25",
    "suggested_datetime": "2024-12-25T10:30:00"
  },
  "data_summary": {
    "health_percentage": 77.8,
    "problem_devices_count": 2,
    "recent_alerts_count": 3,
    "days_since_last_inspection": 15
  },
  "turbine_data": {
    "turbine_id": "F01",
    "basic_info": {
      "model": "GE 2.5-120",
      "location": "风场A区",
      "capacity": 2.5
    },
    "current_status": {
      "status": "并网发电",
      "power_output": 1450.0,
      "temperature": 45.0,
      "vibration": 0.7,
      "wind_speed": 8.2
    },
    "device_health": {
      "total_devices": 9,
      "normal_count": 7,
      "warning_count": 1,
      "fault_count": 1,
      "health_percentage": 77.8
    },
    "problem_devices": [
      {"device": "主轴承", "status": "预警"},
      {"device": "发电机", "status": "故障"}
    ],
    "recent_alerts": {
      "count": 3,
      "alerts": [
        {
          "type": "设备故障",
          "level": "重要",
          "time": "2024-12-17T14:30:00",
          "description": "发电机温度过高"
        }
      ]
    },
    "inspection_history": {
      "days_since_last": 15,
      "recent_inspections": [
        {
          "time": "2024-12-03T09:00:00",
          "inspector": "张三",
          "status": "正常",
          "remarks": "无异常"
        }
      ]
    },
    "ai_data": {
      "failure_rate": 12.5,
      "inspection_difficulty": "中"
    }
  },
  "analysis_time": "2024-12-18T10:30:00.123456",
  "token_usage": {
    "prompt_tokens": 850,
    "completion_tokens": 120,
    "total_tokens": 970
  },
  "message": "AI巡检建议生成成功"
}
```

#### 建议级别说明

| 紧急程度 | 建议天数 | 适用场景 |
|----------|----------|----------|
| **紧急** | 1-7天 | 故障设备多、严重告警、长期未巡检 |
| **高** | 7-14天 | 预警设备、中等告警、超期巡检 |
| **中** | 14-30天 | 设备良好、少量预警、正常周期 |
| **低** | 30-60天 | 设备优良、无告警、新巡检过 |

### 2. 批量巡检建议

**接口**: `POST /ai-inspection-suggestion/batch`

**功能**: 批量获取多个风机的巡检建议（使用规则引擎，性能优化）

#### 请求参数

```json
{
  "turbine_ids": ["F01", "F02", "F03", "WT001"]
}
```

#### 响应格式

```json
{
  "success": true,
  "results": [
    {
      "turbine_id": "F01",
      "success": true,
      "suggestion": {
        "suggested_days": 14,
        "urgency_level": "高",
        "focus_devices": ["齿轮箱"],
        "reason": "设备存在预警，建议加强巡检",
        "suggested_date": "2025-01-01"
      },
      "summary": {
        "health_percentage": 88.9,
        "problem_devices_count": 1,
        "recent_alerts_count": 1
      }
    },
    {
      "turbine_id": "F02",
      "success": false,
      "error": "无法获取风机数据"
    }
  ],
  "total_count": 4,
  "success_count": 3,
  "analysis_time": "2024-12-18T10:30:00.123456"
}
```

## 💻 前端集成示例

### Vue.js 集成

```javascript
// 单风机巡检建议
async function getInspectionSuggestion(turbineId, realTimeData = null) {
  try {
    const requestBody = realTimeData ? { status_data: realTimeData } : {};
    
    const response = await fetch(`/api/ai-inspection-suggestion/${turbineId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    
    const result = await response.json();
    
    if (result.success) {
      // 处理成功响应
      const suggestion = result.ai_suggestion;
      console.log(`建议 ${suggestion.suggested_days} 天后巡检`);
      console.log(`紧急程度: ${suggestion.urgency_level}`);
      console.log(`重点关注: ${suggestion.focus_devices.join(', ')}`);
      console.log(`建议理由: ${suggestion.reason}`);
      
      return result;
    } else {
      throw new Error(result.error || '获取建议失败');
    }
    
  } catch (error) {
    console.error('获取巡检建议失败:', error);
    throw error;
  }
}

// 批量巡检建议
async function getBatchInspectionSuggestions(turbineIds) {
  try {
    const response = await fetch('/api/ai-inspection-suggestion/batch', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ turbine_ids: turbineIds })
    });
    
    const result = await response.json();
    
    if (result.success) {
      // 处理批量结果
      result.results.forEach(item => {
        if (item.success) {
          console.log(`${item.turbine_id}: ${item.suggestion.suggested_days}天后巡检`);
        } else {
          console.error(`${item.turbine_id}: ${item.error}`);
        }
      });
      
      return result;
    } else {
      throw new Error(result.error || '批量获取建议失败');
    }
    
  } catch (error) {
    console.error('批量获取巡检建议失败:', error);
    throw error;
  }
}

// 使用示例
export default {
  data() {
    return {
      inspectionSuggestion: null,
      loading: false
    }
  },
  
  methods: {
    async loadInspectionSuggestion(turbineId) {
      this.loading = true;
      
      try {
        // 收集当前风机的实时状态数据
        const realTimeData = this.collectCurrentTurbineStatus();
        
        // 获取AI巡检建议
        const result = await getInspectionSuggestion(turbineId, realTimeData);
        
        this.inspectionSuggestion = result.ai_suggestion;
        
        // 显示建议
        this.$message({
          type: this.getMessageType(result.ai_suggestion.urgency_level),
          message: `建议 ${result.ai_suggestion.suggested_days} 天后巡检，${result.ai_suggestion.reason}`,
          duration: 5000
        });
        
      } catch (error) {
        this.$message.error('获取巡检建议失败: ' + error.message);
      } finally {
        this.loading = false;
      }
    },
    
    getMessageType(urgencyLevel) {
      const typeMap = {
        '紧急': 'error',
        '高': 'warning', 
        '中': 'info',
        '低': 'success'
      };
      return typeMap[urgencyLevel] || 'info';
    },
    
    collectCurrentTurbineStatus() {
      // 从当前界面收集实时状态数据
      return {
        status: this.turbineStatus.status,
        power_output: this.turbineStatus.power_output,
        temperature: this.turbineStatus.temperature,
        vibration: this.turbineStatus.vibration,
        wind_speed: this.turbineStatus.wind_speed,
        pitch_system_status: this.turbineStatus.pitch_system_status,
        yaw_system_status: this.turbineStatus.yaw_system_status,
        main_bearing_status: this.turbineStatus.main_bearing_status,
        gearbox_status: this.turbineStatus.gearbox_status,
        generator_status: this.turbineStatus.generator_status,
        converter_status: this.turbineStatus.converter_status,
        fan1_status: this.turbineStatus.fan1_status,
        fan2_status: this.turbineStatus.fan2_status,
        fan3_status: this.turbineStatus.fan3_status
      };
    }
  }
}
```

### React 集成

```jsx
import React, { useState, useCallback } from 'react';

const InspectionSuggestion = ({ turbineId }) => {
  const [suggestion, setSuggestion] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getInspectionSuggestion = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/ai-inspection-suggestion/${turbineId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          status_data: {
            // 这里添加实时状态数据
          }
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const result = await response.json();

      if (result.success) {
        setSuggestion(result.ai_suggestion);
      } else {
        throw new Error(result.error || '获取建议失败');
      }

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [turbineId]);

  const getUrgencyColor = (level) => {
    const colors = {
      '紧急': '#ff4d4f',
      '高': '#fa8c16',
      '中': '#1890ff',
      '低': '#52c41a'
    };
    return colors[level] || '#1890ff';
  };

  return (
    <div className="inspection-suggestion">
      <button onClick={getInspectionSuggestion} disabled={loading}>
        {loading ? '分析中...' : '获取巡检建议'}
      </button>

      {error && (
        <div className="error">错误: {error}</div>
      )}

      {suggestion && (
        <div className="suggestion-result">
          <h3>AI巡检建议</h3>
          <div className="suggestion-item">
            <span>建议巡检时间:</span>
            <strong>{suggestion.suggested_date}</strong>
            <span>({suggestion.suggested_days}天后)</span>
          </div>
          <div className="suggestion-item">
            <span>紧急程度:</span>
            <span style={{ color: getUrgencyColor(suggestion.urgency_level) }}>
              {suggestion.urgency_level}
            </span>
          </div>
          <div className="suggestion-item">
            <span>重点关注:</span>
            <span>{suggestion.focus_devices.join(', ')}</span>
          </div>
          <div className="suggestion-item">
            <span>建议理由:</span>
            <span>{suggestion.reason}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default InspectionSuggestion;
```

## 🔧 错误处理

### 常见错误码

| 状态码 | 错误类型 | 说明 | 解决方案 |
|--------|----------|------|----------|
| 400 | 参数错误 | 请求参数格式错误 | 检查请求参数格式 |
| 404 | 风机不存在 | 无法找到指定风机数据 | 确认风机ID正确 |
| 500 | 服务器错误 | AI服务或数据库异常 | 联系技术支持 |
| 503 | 服务不可用 | AI服务暂时不可用 | 会自动使用规则引擎 |

### 错误响应格式

```json
{
  "error": "无法获取风机 F01 的数据",
  "code": 404,
  "timestamp": "2024-12-18T10:30:00.123456"
}
```

## 📊 性能指标

### 响应时间

| 操作类型 | 平均响应时间 | 最大响应时间 |
|----------|--------------|--------------|
| 单风机AI建议 | 2-5秒 | 10秒 |
| 单风机规则建议 | 100-300毫秒 | 1秒 |
| 批量建议 | 1-3秒 | 5秒 |
| 健康检查 | 50-100毫秒 | 200毫秒 |

### 最佳实践

1. **实时数据优先**: 传递前端实时状态数据以获得最准确的建议
2. **批量处理**: 对多风机使用批量接口提高性能
3. **缓存策略**: 相同风机的建议可以缓存1小时
4. **错误重试**: AI服务异常时会自动降级到规则引擎
5. **定期检查**: 建议每天检查一次重点风机的巡检建议

## 🛠️ 运维监控

### 服务监控

```bash
# 检查服务状态
curl -X GET http://127.0.0.1:5000/api/ai-inspection-suggestion/health

# 测试单风机建议
curl -X POST http://127.0.0.1:5000/api/ai-inspection-suggestion/F01 \
  -H "Content-Type: application/json" \
  -d '{}'
```

### 日志监控

关键日志路径和内容：
- AI服务调用成功/失败
- 规则引擎降级使用
- 数据收集异常
- 建议生成耗时

---

## 📝 更新日志

- **v1.0.0** (2024-12-18): 初始版本
  - AI智能分析
  - 规则引擎备用
  - 实时数据支持
  - 批量处理
  - 完整的错误处理

如有问题或建议，请联系开发团队。 