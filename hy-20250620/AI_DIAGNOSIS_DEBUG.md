# AI诊断调试指南

## 🐛 问题排查步骤

### 1. 检查AI分析是否成功触发

在浏览器控制台运行以下代码：

```javascript
// 检查AI分析状态
console.log('AI分析触发状态:', window.vue?.$refs?.aiAnalysisTriggered?.value)
console.log('AI分析加载状态:', window.vue?.$refs?.aiAnalysisLoading?.value)

// 手动检查数据
const fanIndex = 1 // F01对应索引1
console.log('AI诊断数据:', window.vue?.aiDiagnosisData?.value?.[fanIndex])
console.log('AI建议数据:', window.vue?.aiAdviceData?.value?.[fanIndex])
```

### 2. 模拟AI诊断数据

如果后端还没准备好，可以用以下代码模拟数据：

```javascript
// 模拟AI诊断成功响应
const mockAIResponse = {
  success: true,
  diagnosis: [
    {
      title: "主轴承温度偏高",
      desc: "检测到主轴承温度高于正常值，建议进行检查。",
      time: "AI分析",
      severity: "warning",
      deviceName: "主轴承",
      confidence: 0.85
    },
    {
      title: "齿轮箱振动异常", 
      desc: "齿轮箱振动值超出正常范围，可能存在机械问题。",
      time: "AI分析",
      severity: "error",
      deviceName: "齿轮箱",
      confidence: 0.92
    }
  ],
  recommendations: [
    {
      title: "定期润滑保养",
      desc: "建议对主轴承进行定期润滑保养，延长使用寿命。",
      time: "AI建议",
      priority: "high",
      deviceName: "主轴承",
      estimatedTime: "2小时"
    },
    {
      title: "齿轮箱检修",
      desc: "建议安排专业技术人员对齿轮箱进行全面检修。",
      time: "AI建议", 
      priority: "urgent",
      deviceName: "齿轮箱",
      estimatedTime: "4小时"
    }
  ],
  healthPercentage: 75,
  problemCount: 2,
  alertCount: 1,
  currentStatus: "预警"
}

// 手动触发成功处理
if (window.vue && window.vue.handleDiagnosisSuccess) {
  window.vue.handleDiagnosisSuccess(mockAIResponse)
  console.log('✅ 模拟AI诊断数据已注入')
} else {
  console.error('❌ 无法找到处理函数')
}
```

### 3. 检查DOM元素

```javascript
// 检查关键DOM元素是否存在
console.log('AI诊断列表元素:', document.getElementById('warningListWarningWorkbench'))
console.log('AI建议列表元素:', document.getElementById('warningListTodoWorkbench'))

// 检查元素内容
const diagList = document.getElementById('warningListWarningWorkbench')
if (diagList) {
  console.log('AI诊断列表内容:', diagList.innerHTML)
} else {
  console.error('❌ AI诊断列表元素不存在')
}
```

### 4. 强制刷新AI显示

```javascript
// 强制更新AI诊断显示
const fanIndex = 1 // F01
if (window.vue && window.vue.updateAIDiagnosis) {
  // 先设置AI分析已触发
  if (window.vue.aiAnalysisTriggered) {
    window.vue.aiAnalysisTriggered.value = true
  }
  
  // 然后更新显示
  window.vue.updateAIDiagnosis(fanIndex)
  console.log('✅ 强制刷新AI显示完成')
}
```

### 5. 检查网络请求

在浏览器开发者工具的Network标签页中：

1. 确认是否有发送到 `/api/ai-diagnosis/F01` 的POST请求
2. 检查请求体是否包含 `status_data` 对象
3. 检查响应状态码和响应数据格式
4. 如果是404，说明后端接口不存在
5. 如果是500，说明后端处理出错

### 6. 常见问题解决

**问题1: 显示 undefined**
- 原因：后端返回的数据结构与前端期望不匹配
- 解决：检查后端返回的字段名是否为 `diagnosis` 和 `recommendations`

**问题2: 不断刷新**
- 原因：数据更新触发了循环监听
- 解决：已在代码中添加防护，确保不会无限循环

**问题3: AI分析按钮点击无反应**
- 原因：可能是网络请求失败或超时
- 解决：检查网络连接和后端服务状态

## 🔧 临时解决方案

如果后端暂时不可用，可以使用模拟数据：

```javascript
// 在浏览器控制台运行这段代码来模拟AI分析
(function() {
  const vue = window.vue
  if (!vue) {
    console.error('Vue实例未找到')
    return
  }
  
  // 设置AI分析已触发
  vue.aiAnalysisTriggered.value = true
  
  // 模拟数据
  const fanIndex = parseInt(vue.selectedMonitorFan.value.replace('F', ''))
  
  vue.aiDiagnosisData.value[fanIndex] = [
    {
      title: "设备状态分析",
      desc: "检测到齿轮箱温度偏高，建议关注。",
      time: "AI分析",
      severity: "warning"
    }
  ]
  
  vue.aiAdviceData.value[fanIndex] = [
    {
      title: "维护建议",
      desc: "建议对齿轮箱进行定期保养。", 
      time: "AI建议",
      priority: "normal"
    }
  ]
  
  // 更新显示
  vue.updateAIDiagnosis(fanIndex)
  
  console.log('✅ 模拟AI分析完成')
})()
```

## 📞 联系支持

如果问题仍然存在，请提供：
1. 浏览器控制台的完整错误信息
2. Network标签页的请求/响应详情
3. 当前选中的风机编号
4. 是否能看到"开始实时AI分析"按钮

---

**调试愉快！** 🚀 