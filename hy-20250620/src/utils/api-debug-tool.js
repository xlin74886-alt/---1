// 🔧 API调试工具 - 在浏览器控制台中使用

// 快速测试各个端口的API健康状况
const testAPIPorts = async () => {
  console.log('🔍 自动检测API端口...')
  
  const testPorts = [3000, 8000, 8080, 3001, 4000, 5001, 9000]
  const endpoints = [
    '/api/power-prediction/health',
    '/api/offline-analysis/health'
  ]
  
  const results = {}
  
  for (const port of testPorts) {
    console.log(`\n📡 测试端口 ${port}:`)
    
    for (const endpoint of endpoints) {
      const url = `http://127.0.0.1:${port}${endpoint}`
      
      try {
        const response = await fetch(url, { 
          method: 'GET',
          signal: AbortSignal.timeout(3000) // 3秒超时
        })
        
        if (response.ok) {
          const data = await response.json()
          results[`${port}${endpoint}`] = { success: true, data }
          console.log(`  ✅ ${endpoint} - 成功!`)
          console.log(`     响应:`, data)
        } else {
          console.log(`  ❌ ${endpoint} - HTTP ${response.status}`)
        }
      } catch (error) {
        console.log(`  ❌ ${endpoint} - ${error.message}`)
      }
    }
  }
  
  // 测试图像检测API
  console.log(`\n📡 测试图像检测API (端口5000):`)
  try {
    const response = await fetch('http://127.0.0.1:5000/api/image-detection/health', {
      method: 'GET',
      signal: AbortSignal.timeout(3000)
    })
    
    if (response.ok) {
      const data = await response.json()
      results['5000/api/image-detection/health'] = { success: true, data }
      console.log('  ✅ 图像检测API - 成功!')
      console.log('     响应:', data)
    } else {
      console.log(`  ❌ 图像检测API - HTTP ${response.status}`)
    }
  } catch (error) {
    console.log(`  ❌ 图像检测API - ${error.message}`)
  }
  
  return results
}

// 快速修复API配置
const quickFixAPI = (mainPort) => {
  console.log(`🔧 快速修复API配置，设置主端口为: ${mainPort}`)
  
  // 动态修改当前页面的API配置
  const script = `
    // 临时覆盖API配置
    window.__API_OVERRIDE__ = {
      MAIN_API_PORT: ${mainPort},
      IMAGE_DETECTION_PORT: 5000
    };
    
    // 如果页面有API配置，尝试更新它
    if (window.API_CONFIG) {
      window.API_CONFIG.development.powerPrediction.baseURL = 'http://127.0.0.1:${mainPort}';
      window.API_CONFIG.development.offlineAnalysis.baseURL = 'http://127.0.0.1:${mainPort}';
      console.log('✅ API配置已临时更新');
    }
  `
  
  // 执行脚本
  eval(script)
  
  console.log('⚠️  注意: 这是临时修复，请刷新页面应用永久配置')
  console.log(`📝 永久修复: 在 src/utils/api-config-temp-fix.js 中将 MAIN_API_PORT 改为 ${mainPort}`)
  
  return {
    mainPort,
    imagePort: 5000,
    mainApiUrl: `http://127.0.0.1:${mainPort}`,
    imageApiUrl: 'http://127.0.0.1:5000'
  }
}

// 显示当前API配置状态
const showAPIStatus = () => {
  console.log('📊 当前API配置状态:')
  
  // 检查环境变量
  const envVars = {
    NODE_ENV: 'development',
    VUE_APP_MAIN_API_URL: '',
    VUE_APP_IMAGE_DETECTION_URL: 'http://127.0.0.1:5000'
  }
  
  console.log('🔧 环境变量:', envVars)
  
  // 检查是否有覆盖配置
  if (window.__API_OVERRIDE__) {
    console.log('⚡ 临时覆盖配置:', window.__API_OVERRIDE__)
  }
  
  // 显示建议
  console.log('\n💡 使用建议:')
  console.log('1. 运行 testAPIPorts() 检测可用端口')
  console.log('2. 运行 quickFixAPI(端口号) 临时修复')
  console.log('3. 在代码中永久修改配置文件')
}

// 生成修复代码
const generateFixCode = (mainPort) => {
  const code = `
// 在 src/utils/api-config-temp-fix.js 中修改:
const BACKEND_PORTS = {
  MAIN_API_PORT: ${mainPort},  // 👈 改为您的实际端口
  IMAGE_DETECTION_PORT: 5000,
  USE_HTTPS: false
}

// 或者在 src/utils/api-config.js 中直接硬编码:
development: {
  powerPrediction: {
    baseURL: 'http://127.0.0.1:${mainPort}',  // 👈 改为您的实际端口
    // ...
  },
  offlineAnalysis: {
    baseURL: 'http://127.0.0.1:${mainPort}',  // 👈 改为您的实际端口
    // ...
  }
}
`
  
  console.log('📝 复制以下代码到您的配置文件:')
  console.log(code)
  
  return code
}

// 一键诊断和修复
const autoFixAPI = async () => {
  console.log('🚀 自动诊断并修复API配置...\n')
  
  // 1. 测试端口
  const results = await testAPIPorts()
  
  // 2. 分析结果
  const workingPorts = []
  Object.keys(results).forEach(key => {
    if (results[key].success) {
      const port = key.split('/')[0].replace(/\D/g, '')
      if (port && !workingPorts.includes(port)) {
        workingPorts.push(port)
      }
    }
  })
  
  console.log(`\n🎯 发现可用端口: ${workingPorts.join(', ')}`)
  
  // 3. 自动应用修复
  if (workingPorts.length > 0) {
    const recommendedPort = workingPorts[0]
    console.log(`\n🔧 自动应用修复，使用端口: ${recommendedPort}`)
    quickFixAPI(recommendedPort)
    generateFixCode(recommendedPort)
  } else {
    console.log('\n❌ 未发现可用的API端口')
    console.log('💡 请检查您的后端服务是否正在运行')
    console.log('🔍 常见端口: 3000, 8000, 8080')
  }
  
  return { workingPorts, results }
}

// 导出到全局，方便在控制台使用
if (typeof window !== 'undefined') {
  window.apiDebug = {
    test: testAPIPorts,
    fix: quickFixAPI,
    status: showAPIStatus,
    generateCode: generateFixCode,
    autoFix: autoFixAPI
  }
  
  console.log('🔧 API调试工具已加载!')
  console.log('📖 使用方法:')
  console.log('  apiDebug.test()     - 测试所有端口')
  console.log('  apiDebug.fix(8000)  - 快速修复(指定端口)')
  console.log('  apiDebug.autoFix()  - 自动诊断和修复')
  console.log('  apiDebug.status()   - 显示当前状态')
}

export {
  testAPIPorts,
  quickFixAPI,
  showAPIStatus,
  generateFixCode,
  autoFixAPI
}

export default {
  test: testAPIPorts,
  fix: quickFixAPI,
  status: showAPIStatus,
  generateCode: generateFixCode,
  autoFix: autoFixAPI
} 