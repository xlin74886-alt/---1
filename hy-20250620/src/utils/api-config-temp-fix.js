// 临时API配置修复 - 硬编码方式
// 请根据您的实际后端端口修改这些URL

// 🔧 快速配置：请修改下面的端口号为您的实际后端端口
const BACKEND_PORTS = {
  // 主要后端服务端口（功率预测、离线分析等）
  MAIN_API_PORT: 8000,  // 👈 请修改为您的实际端口 (如 3000, 8000, 等)
  
  // 图像检测服务端口
  IMAGE_DETECTION_PORT: 5000,  // 👈 通常保持5000不变
  
  // 是否使用HTTPS
  USE_HTTPS: false
}

const protocol = BACKEND_PORTS.USE_HTTPS ? 'https' : 'http'
const mainApiUrl = `${protocol}://:${BACKEND_PORTS.MAIN_API_PORT}`
const imageDetectionUrl = `${protocol}://127.0.0.1:${BACKEND_PORTS.IMAGE_DETECTION_PORT}`

// 临时修复的API配置
export const TEMP_API_CONFIG = {
  development: {
    powerPrediction: {
      baseURL: mainApiUrl,  // 例如: http://127.0.0.1:8000
      endpoints: {
        health: '/api/power-prediction/health',
        predict: '/api/power-prediction/predict',
        models: '/api/power-prediction/models'
      }
    },
    
    offlineAnalysis: {
      baseURL: mainApiUrl,  // 例如: http://127.0.0.1:8000
      endpoints: {
        health: '/api/offline-analysis/health',
        analyze: '/api/offline-analysis/analyze'
      }
    },
    
    imageDetection: {
      baseURL: imageDetectionUrl,  // 例如: http://127.0.0.1:5000
      endpoints: {
        health: '/api/image-detection/health',
        detect: '/api/image-detection/detect',
        batchDetect: '/api/image-detection/batch-detect',
        modelInfo: '/api/image-detection/model-info',
        test: '/api/image-detection/test'
      }
    },
    
    faultAnalysis: {
      baseURL: mainApiUrl,
      endpoints: {
        health: '/api/fault-analysis/health',
        analyze: '/api/fault-analysis/analyze'
      }
    },
    
    lifespanAnalysis: {
      baseURL: mainApiUrl,
      endpoints: {
        health: '/api/lifespan-analysis/health',
        analyze: '/api/lifespan-analysis/analyze'
      }
    }
  }
}

// 快速测试函数
export const testAPIEndpoints = async () => {
  console.log('🧪 开始测试API端点...')
  
  const endpoints = [
    `${mainApiUrl}/api/power-prediction/health`,
    `${mainApiUrl}/api/offline-analysis/health`,
    `${imageDetectionUrl}/api/image-detection/health`
  ]
  
  const results = {}
  
  for (const endpoint of endpoints) {
    try {
      console.log(`📡 测试: ${endpoint}`)
      const response = await fetch(endpoint, { 
        method: 'GET',
        timeout: 5000 
      })
      
      if (response.ok) {
        const data = await response.json()
        results[endpoint] = { success: true, data }
        console.log(`✅ ${endpoint} - 成功`)
      } else {
        results[endpoint] = { success: false, error: `HTTP ${response.status}` }
        console.log(`❌ ${endpoint} - HTTP ${response.status}`)
      }
    } catch (error) {
      results[endpoint] = { success: false, error: error.message }
      console.log(`❌ ${endpoint} - ${error.message}`)
    }
  }
  
  console.log('🧪 测试结果:', results)
  return results
}

// 获取推荐的端口配置
export const getRecommendedPorts = () => {
  const commonPorts = [3000, 8000, 8080, 3001, 4000, 5001]
  
  console.log('💡 建议检查以下端口:')
  console.log('   功率预测/离线分析API可能在:', commonPorts.join(', '))
  console.log('   图像检测API通常在: 5000')
  console.log('')
  console.log('🔍 检查命令:')
  commonPorts.forEach(port => {
    console.log(`   curl http://127.0.0.1:${port}/api/power-prediction/health`)
  })
  
  return commonPorts
}

// 一键修复函数
export const quickFix = (mainPort = 8000) => {
  console.log(`🔧 应用快速修复: 主API端口 ${mainPort}`)
  
  BACKEND_PORTS.MAIN_API_PORT = mainPort
  
  // 重新计算URL
  const newMainApiUrl = `${protocol}://127.0.0.1:${mainPort}`
  
  // 更新配置
  TEMP_API_CONFIG.development.powerPrediction.baseURL = newMainApiUrl
  TEMP_API_CONFIG.development.offlineAnalysis.baseURL = newMainApiUrl
  TEMP_API_CONFIG.development.faultAnalysis.baseURL = newMainApiUrl
  TEMP_API_CONFIG.development.lifespanAnalysis.baseURL = newMainApiUrl
  
  console.log(`✅ 配置已更新为: ${newMainApiUrl}`)
  
  return TEMP_API_CONFIG
}

export default {
  TEMP_API_CONFIG,
  BACKEND_PORTS,
  testAPIEndpoints,
  getRecommendedPorts,
  quickFix
} 