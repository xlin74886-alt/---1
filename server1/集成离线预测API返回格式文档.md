# 🔮 集成离线预测API返回格式文档

## 📡 API端点

**统一接口**: `POST /api/offline-analysis/upload`

## 📝 请求参数

| 参数名 | 类型 | 必需 | 说明 | 示例值 |
|--------|------|------|------|--------|
| `file` | File | ✅ | CSV文件 | 11.csv |
| `model_id` | int | ❌ | 模型ID | 6 (默认) |
| `analysis_type` | string | ❌ | 分析类型 | "prediction" (默认) |
| `time_period` | string | ❌ | 时间过滤 | "24h", "8h", "custom", "" |
| `start_time` | string | ❌ | 自定义开始时间 | "2022-06-30T00:00:00" |
| `end_time` | string | ❌ | 自定义结束时间 | "2022-06-30T23:59:59" |

## 📊 返回数据结构

### 🎯 时间序列预测模式 (有DATATIME列)

```json
{
    "success": true,
    "analysis_type": "time_series_prediction",
    "time_period": "24h",
    "prediction_type": "time_series",
    "file_info": {
        "filename": "11.csv",
        "rows": 97,
        "columns": ["DATATIME", "WINDSPEED", "PREPOWER", "WINDDIRECTION", "TEMPERATURE", "HUMIDITY", "PRESSURE", "ROUND(A.WS,1)", "ROUND(A.POWER,0)", "YD15"],
        "has_time_data": true,
        "time_range": {
            "start_time": "2022-06-29T23:45:00",
            "end_time": "2022-06-30T23:45:00",
            "duration_hours": 24.0,
            "total_records": 97,
            "time_interval": "15分钟"
        }
    },
    "prediction_result": {
        "success": true,
        "time_series": {
            "data": [
                {
                    "time_point": "2022-06-29T23:45:00",
                    "predicted_power": 18110.10,
                    "input_features": {
                        "windspeed": 8.5,
                        "temperature": 15.0,
                        "humidity": 65.0,
                        "pressure": 1013.25,
                        "winddirection": 270.0
                    },
                    "model_info": {
                        "model_id": 6,
                        "model_type": "随机森林 (备用)",
                        "score": 0.973,
                        "dataset_name": "风机1"
                    },
                    // 如果有实际功率值
                    "actual_power": 17500.0,
                    "error": 610.10,
                    "relative_error": 3.49
                }
                // ... 更多数据点 (最多5000个)
            ],
            "summary": {
                "total_points": 97,
                "failed_points": 0,
                "success_rate": 100.0,
                "power_stats": {
                    "mean": 15735.50,
                    "std": 2850.62,
                    "min": 13112.45,
                    "max": 19259.10,
                    "total": 1526343.64
                },
                "time_span": {
                    "start": "2022-06-29T23:45:00",
                    "end": "2022-06-30T23:45:00",
                    "duration_hours": 24.0
                },
                // 如果有实际功率值，包含准确性指标
                "accuracy_metrics": {
                    "mae": 11188.82,
                    "rmse": 12567.34,
                    "mape": 38.20,
                    "r2_score": -0.6638
                }
            }
        },
        "failed_predictions": [
            // 失败的预测记录 (如果有)
        ],
        "model_info": {
            "model_id": 6,
            "model_type": "随机森林 (备用)",
            "score": 0.973,
            "dataset_name": "风机1"
        },
        "processing_info": {
            "total_processed": 97,
            "successful_predictions": 97,
            "failed_predictions": 0
        }
    },
    "analysis_report": {
        "prediction_overview": {
            "time_period": "24h",
            "total_data_points": 97,
            "prediction_success_rate": "100.0%",
            "time_range": "2022-06-29T23:45:00 ~ 2022-06-30T23:45:00",
            "duration": "24.0 小时"
        },
        "power_analysis": {
            "average_power": "15735.50 kW",
            "peak_power": "19259.10 kW",
            "minimum_power": "13112.45 kW",
            "total_energy": "1526343.64 kWh",
            "power_variation": "2850.62 kW"
        },
        "time_patterns": {
            "peak_time": "15:45",
            "peak_power": "19259.10 kW",
            "valley_time": "12:15", 
            "valley_power": "13112.45 kW",
            "power_range": "6146.65 kW",
            "trend": "功率呈上升趋势"
        },
        "recommendations": [
            "风机运行在高功率状态，建议监控设备状态",
            "24小时预测数据可用于日功率规划和调度"
        ]
    },
    "analysis_time": "2025-07-02T16:55:31.123456"
}
```

### 🔧 传统批量预测模式 (无DATATIME列)

```json
{
    "success": true,
    "analysis_type": "prediction",
    "file_info": {
        "filename": "data.csv", 
        "rows": 3,
        "columns": ["WINDSPEED", "TEMPERATURE", "HUMIDITY", "PRESSURE", "WINDDIRECTION"],
        "has_time_data": false,
        "time_range": null
    },
    "prediction_result": {
        "success": true,
        "predictions": [
            {
                "row_index": 0,
                "time_point": "T1",
                "input_features": {
                    "windspeed": 8.5,
                    "temperature": 15.0,
                    "humidity": 65.0,
                    "pressure": 1013.25,
                    "winddirection": 270.0
                },
                "predicted_power": 13213.82,
                "model_info": {
                    "model_id": 6,
                    "model_type": "随机森林 (备用)",
                    "score": 0.973,
                    "dataset_name": "风机1"
                }
            }
            // ... 更多预测结果
        ],
        "failed_rows": [],
        "statistics": {
            "total_rows": 3,
            "successful_predictions": 3,
            "failed_predictions": 0,
            "success_rate": 100.0,
            "predicted_power_stats": {
                "mean": 13500.25,
                "std": 850.67,
                "min": 12800.45,
                "max": 14200.82,
                "total": 40500.75
            }
        },
        "time_series": {
            "data": [
                {
                    "time_point": "T1",
                    "predicted_power": 13213.82
                }
                // ... 更多数据点
            ],
            "summary": {
                "total_points": 3,
                "avg_predicted_power": 13500.25,
                "has_actual_data": false
            }
        },
        "processing_info": {
            "total_batches": 1,
            "batch_size": 1000,
            "predictions_count": 3,
            "failed_count": 0,
            "include_time": false
        }
    },
    "analysis_report": {
        "data_summary": {
            "total_rows": 3,
            "columns": ["WINDSPEED", "TEMPERATURE", "HUMIDITY", "PRESSURE"],
            "data_range": {
                "WINDSPEED": {"min": 7.8, "max": 9.2, "mean": 8.5, "std": 0.7},
                "TEMPERATURE": {"min": 14.2, "max": 16.5, "mean": 15.23, "std": 1.15},
                "HUMIDITY": {"min": 60.0, "max": 70.0, "mean": 65.0, "std": 5.0},
                "PRESSURE": {"min": 1010.5, "max": 1015.0, "mean": 1012.92, "std": 2.25}
            }
        },
        "analysis_summary": {
            "prediction_success_rate": "100.0%",
            "average_predicted_power": "13500.25 kW",
            "total_predicted_power": "40500.75 kW",
            "power_range": "12800.45 - 14200.82 kW"
        },
        "recommendations": [
            "模型预测精度很高，可用于生产环境"
        ]
    },
    "analysis_time": "2025-07-02T16:55:31.123456"
}
```

## 🎨 前端使用建议

### 📊 图表数据提取

#### 1. 时间序列功率图表

```javascript
// 提取时间序列数据
const timeSeriesData = response.prediction_result.time_series.data.map(point => ({
    time: point.time_point,
    predicted: point.predicted_power,
    actual: point.actual_power || null  // 如果有实际值
}));

// 配置图表
const chartConfig = {
    xAxis: { 
        type: 'time',
        data: timeSeriesData.map(d => d.time)
    },
    yAxis: { 
        type: 'value',
        name: '功率 (kW)'
    },
    series: [
        {
            name: '预测功率',
            type: 'line',
            data: timeSeriesData.map(d => d.predicted)
        }
        // 如果有实际值，添加实际功率线
    ]
};
```

#### 2. 功率统计饼图/柱状图

```javascript
const powerStats = response.prediction_result.time_series.summary.power_stats;

const statsData = [
    { name: '平均功率', value: powerStats.mean },
    { name: '峰值功率', value: powerStats.max },
    { name: '最低功率', value: powerStats.min }
];
```

#### 3. 时间模式分析

```javascript
const patterns = response.analysis_report.time_patterns;

const patternData = {
    peakTime: patterns.peak_time,
    peakPower: patterns.peak_power,
    valleyTime: patterns.valley_time,
    valleyPower: patterns.valley_power,
    trend: patterns.trend
};
```

### 🏷️ 状态标识

```javascript
// 判断分析类型
const isTimeSeries = response.analysis_type === 'time_series_prediction';
const hasTimeData = response.file_info.has_time_data;

// 成功率颜色
const getSuccessRateColor = (rate) => {
    if (rate >= 95) return '#52c41a';      // 绿色 - 优秀
    if (rate >= 85) return '#faad14';      // 黄色 - 良好
    if (rate >= 70) return '#fa8c16';      // 橙色 - 一般
    return '#f5222d';                      // 红色 - 需要改进
};

// 时间段标签
const timePeriodLabels = {
    '24h': '24小时预测',
    '8h': '8小时预测', 
    'custom': '自定义时间段',
    'full': '全量数据',
    '': '自动优化'
};
```

### 📱 响应式显示

```javascript
// 关键指标卡片
const keyMetrics = {
    successRate: response.prediction_result.time_series.summary.success_rate,
    totalPoints: response.prediction_result.time_series.summary.total_points,
    avgPower: response.prediction_result.time_series.summary.power_stats.mean,
    duration: response.file_info.time_range?.duration_hours || 0
};

// 建议列表
const recommendations = response.analysis_report.recommendations;
```

## ⚠️ 错误处理

```javascript
// 检查响应状态
if (!response.success) {
    console.error('分析失败:', response.error);
    // 显示错误信息给用户
    return;
}

// 检查是否有预测数据
const hasData = response.prediction_result?.time_series?.data?.length > 0 ||
                response.prediction_result?.predictions?.length > 0;

if (!hasData) {
    console.warn('没有预测数据');
    // 显示提示信息
}
```

## 🔍 健康检查接口

**端点**: `GET /api/offline-analysis/health`

```json
{
    "service_status": "healthy",
    "supported_formats": ["csv"],
    "supported_analysis_types": ["prediction", "evaluation", "comparison"],
    "prediction_modes": {
        "time_series": "时间序列预测 (需要DATATIME列)",
        "batch": "批量预测 (传统模式)"
    },
    "time_filters": ["24h", "8h", "custom", "full"],
    "max_file_size": "16MB",
    "features": [
        "自动检测时间列",
        "智能时间过滤", 
        "时间序列分析",
        "功率预测",
        "准确性评估",
        "时间模式分析"
    ],
    "check_time": "2025-07-02T16:55:31.123456",
    "success": true
}
```

---

**🎯 核心优势**:
- ✅ **智能检测**: 自动识别时间列，选择最适合的预测模式
- ✅ **时间过滤**: 支持24h、8h、自定义时间段预测
- ✅ **自动优化**: 大文件自动使用最后24小时数据，避免超时
- ✅ **完整分析**: 包含功率统计、时间模式、准确性评估、智能建议
- ✅ **向下兼容**: 完美支持没有时间列的传统数据文件 