/**
 * AI诊断数据快照测试脚本
 * 
 * 使用方法：
 * 1. 在浏览器控制台直接粘贴运行
 * 2. 或者在HTML页面中引入此文件
 * 
 * 功能：模拟点击AI分析按钮时收集当前数据快照并发送给后端
 */

// 模拟当前风机的实时数据（这些数据应该来自你的Vue组件）
const getCurrentFanData = () => {
  // 这里模拟从Vue组件获取当前选中风机的数据
  // 在实际应用中，这些数据应该来自你的fanData.value[fanIndex]
  return {
    fanId: 'F01',
    timestamp: new Date().toISOString(),
    
    // 基本运行参数
    status: '并网发电',
    power_output: 1450.0,
    wind_speed: 8.2,
    vibration: 0.7,
    temperature: 45.0,
    speed: 20.0,
    
    // 6个设备状态
    pitch_system_status: '正常',
    yaw_system_status: '正常', 
    main_bearing_status: '预警',
    gearbox_status: '正常',
    generator_status: '故障',
    converter_status: '正常',
    
    // 6个设备温度
    pitch_system_temp: 42.0,
    yaw_system_temp: 39.0,
    main_bearing_temp: 55.0,
    gearbox_temp: 48.0,
    generator_temp: 47.0,
    converter_temp: 43.0,
    
    // 3个风扇状态（基于设备状态推导）
    fan1_status: '正常',
    fan2_status: '正常',
    fan3_status: '预警'
  }
}

// AI诊断请求函数
const sendAIDiagnosisRequest = async (turbineId, snapshotData) => {
  const url = `/api/ai-diagnosis/${turbineId}`
  
  console.log('🚀 [AI诊断测试] 准备发送请求')
  console.log('📍 请求URL:', url)
  console.log('📊 数据快照:', snapshotData)
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        status_data: snapshotData
      }),
      // 设置2分钟超时
      signal: AbortSignal.timeout(120000)
    })
    
    console.log('📡 [AI诊断测试] 响应状态:', response.status)
    console.log('📡 [AI诊断测试] 响应头:', Object.fromEntries(response.headers.entries()))
    
    if (!response.ok) {
      throw new Error(`HTTP错误: ${response.status} ${response.statusText}`)
    }
    
    const result = await response.json()
    console.log('✅ [AI诊断测试] 响应数据:', result)
    
    return {
      success: true,
      data: result
    }
    
  } catch (error) {
    console.error('❌ [AI诊断测试] 请求失败:', error)
    
    if (error.name === 'AbortError') {
      console.error('⏰ [AI诊断测试] 请求超时（2分钟）')
    }
    
    return {
      success: false,
      error: error.message
    }
  }
}

// 模拟点击AI分析按钮的完整流程
const simulateAIAnalysisClick = async () => {
  console.log('🎯 [AI诊断测试] 模拟点击AI分析按钮')
  
  // 步骤1: 收集当前时刻的数据快照
  console.log('📸 [AI诊断测试] 收集数据快照...')
  const currentData = getCurrentFanData()
  
  // 步骤2: 验证数据完整性
  console.log('🔍 [AI诊断测试] 验证数据完整性...')
  const requiredFields = [
    'status', 'power_output', 'wind_speed', 'vibration',
    'pitch_system_status', 'yaw_system_status', 'main_bearing_status',
    'gearbox_status', 'generator_status', 'converter_status'
  ]
  
  const missingFields = requiredFields.filter(field => !currentData.hasOwnProperty(field))
  if (missingFields.length > 0) {
    console.warn('⚠️ [AI诊断测试] 缺少必需字段:', missingFields)
  }
  
  // 步骤3: 发送请求
  console.log('📤 [AI诊断测试] 发送AI诊断请求...')
  const result = await sendAIDiagnosisRequest(currentData.fanId, currentData)
  
  // 步骤4: 处理响应
  if (result.success) {
    console.log('🎉 [AI诊断测试] AI分析成功!')
    console.log('📋 [AI诊断测试] 分析结果:', result.data)
    
    // 检查响应数据结构
    if (result.data.ai_diagnosis) {
      console.log('✅ [AI诊断测试] 找到AI诊断数据:', result.data.ai_diagnosis)
    } else {
      console.warn('⚠️ [AI诊断测试] 响应中未找到ai_diagnosis字段')
    }
    
    if (result.data.recommendations) {
      console.log('✅ [AI诊断测试] 找到AI建议数据:', result.data.recommendations)
    } else {
      console.warn('⚠️ [AI诊断测试] 响应中未找到recommendations字段')
    }
    
    return result.data
    
  } else {
    console.error('💥 [AI诊断测试] AI分析失败:', result.error)
    return null
  }
}

// 测试用的模拟后端响应
const mockBackendResponse = () => {
  console.log('🔧 [AI诊断测试] 使用模拟后端响应进行测试')
  
  return {
    turbine_id: "F01",
    analysis_time: new Date().toISOString(),
    ai_diagnosis: [
      {
        title: "主轴承温度偏高",
        desc: "检测到主轴承温度为55.0℃，高于正常值（<50℃），建议进行检查。",
        severity: "warning",
        confidence: 0.85,
        device_name: "主轴承"
      },
      {
        title: "发电机故障检测",
        desc: "发电机状态显示为故障，需要立即处理。",
        severity: "error", 
        confidence: 0.95,
        device_name: "发电机"
      }
    ],
    recommendations: [
      {
        title: "主轴承检修",
        desc: "建议对主轴承进行润滑保养，检查轴承磨损情况。",
        priority: "high",
        estimated_time: "2小时",
        device_name: "主轴承"
      },
      {
        title: "发电机维修",
        desc: "立即安排专业技术人员对发电机进行检修。",
        priority: "urgent",
        estimated_time: "4小时",
        device_name: "发电机"
      }
    ],
    health_percentage: 75,
    problem_count: 2,
    alert_count: 1,
    current_status: "预警"
  }
}

// 主测试函数
const runAIDiagnosisTest = async (useMockData = false) => {
  console.log('🧪 [AI诊断测试] 开始测试...')
  console.log('🔧 [AI诊断测试] 使用模拟数据:', useMockData)
  
  if (useMockData) {
    // 使用模拟数据测试
    const mockData = mockBackendResponse()
    console.log('✅ [AI诊断测试] 模拟数据测试完成')
    console.log('📊 [AI诊断测试] 模拟响应:', mockData)
    return mockData
  } else {
    // 真实网络请求测试
    return await simulateAIAnalysisClick()
  }
}

// 导出函数供外部使用
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    getCurrentFanData,
    sendAIDiagnosisRequest,
    simulateAIAnalysisClick,
    runAIDiagnosisTest
  }
}

// 如果在浏览器环境中，添加到全局对象
if (typeof window !== 'undefined') {
  window.AITestUtils = {
    getCurrentFanData,
    sendAIDiagnosisRequest,
    simulateAIAnalysisClick,
    runAIDiagnosisTest
  }
  
  console.log('🚀 [AI诊断测试] 测试工具已加载到 window.AITestUtils')
  console.log('📖 [AI诊断测试] 使用方法:')
  console.log('   - 测试真实请求: window.AITestUtils.runAIDiagnosisTest(false)')
  console.log('   - 测试模拟数据: window.AITestUtils.runAIDiagnosisTest(true)')
}

// 自动运行测试（如果直接在控制台运行）
console.log('🎯 [AI诊断测试] 自动运行测试...')
console.log('⚠️  [AI诊断测试] 如果后端未准备好，将显示网络错误，这是正常的')
console.log('🔧 [AI诊断测试] 可以手动运行: window.AITestUtils.runAIDiagnosisTest(true) 来测试模拟数据')

// 延迟3秒后自动运行测试
setTimeout(() => {
  runAIDiagnosisTest(false).then(result => {
    if (result) {
      console.log('🎉 [AI诊断测试] 自动测试完成，结果:', result)
    } else {
      console.log('🔧 [AI诊断测试] 自动测试失败，可能需要后端支持')
      console.log('💡 [AI诊断测试] 尝试运行模拟数据测试: window.AITestUtils.runAIDiagnosisTest(true)')
    }
  })
}, 3000) 