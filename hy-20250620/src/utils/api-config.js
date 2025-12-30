// 安全获取环境变量的工具函数
const getEnvVar = (key, defaultValue = '') => {
  try {
    // 检查是否在浏览器环境且有process对象
    if (typeof process !== 'undefined' && process.env) {
      return process.env[key] || defaultValue
    }
    
    // 检查是否在Vite环境
    if (typeof import.meta !== 'undefined' && import.meta.env) {
      return import.meta.env[key] || defaultValue
    }
    
    // 检查是否在window对象上有环境变量（某些构建工具会注入）
    if (typeof window !== 'undefined' && window.__ENV__) {
      return window.__ENV__[key] || defaultValue
    }
    
    return defaultValue
  } catch (error) {
    console.warn(`无法获取环境变量 ${key}:`, error)
    return defaultValue
  }
}

// 统一API配置
const API_CONFIG = {
  // 开发环境配置
  development: {
    // 功率预测API (假设运行在主服务器)
    powerPrediction: {
      baseURL: getEnvVar('VUE_APP_MAIN_API_URL', ''),  // 使用安全的环境变量获取
      endpoints: {
        health: '/api/power-prediction/health',
        predict: '/api/power-prediction/predict',
        models: '/api/power-prediction/models'
      }
    },
    
    // 离线分析API (假设运行在主服务器)
    offlineAnalysis: {
      baseURL: getEnvVar('VUE_APP_MAIN_API_URL', ''),  // 使用安全的环境变量获取
      endpoints: {
        health: '/api/offline-analysis/health',
        analyze: '/api/offline-analysis/analyze'
      }
    },
    
    // 图像检测API (运行在独立的Flask服务器)
    imageDetection: {
      baseURL: getEnvVar('VUE_APP_IMAGE_DETECTION_URL', 'http://36.212.12.112:5000'),
      endpoints: {
        health: '/api/image-detection/health',
        detect: '/api/image-detection/detect',
        batchDetect: '/api/image-detection/batch-detect',
        modelInfo: '/api/image-detection/model-info',
        test: '/api/image-detection/test'
      }
    },
    
    // 故障诊断API (运行在独立的Flask服务器)
    faultDiagnosis: {
      baseURL: getEnvVar('VUE_APP_FAULT_DIAGNOSIS_URL', 'http://36.212.12.112:5000'),
      endpoints: {
        health: '/api/fault-diagnosis/health',
        modelInfo: '/api/fault-diagnosis/model-info',
        predict: '/api/fault-diagnosis/predict',
        predictBatch: '/api/fault-diagnosis/predict-batch',
        analyzeTrend: '/api/fault-diagnosis/analyze-trend',
        test: '/api/fault-diagnosis/test'
      }
    },
    
    // 寿命预测API (运行在独立的Flask服务器)
    lifespanPrediction: {
      baseURL: getEnvVar('VUE_APP_LIFESPAN_PREDICTION_URL', 'http://36.212.12.112:5000'),
      endpoints: {
        health: '/api/lifespan-prediction/health',
        modelInfo: '/api/lifespan-prediction/model-info',
        predict: '/api/lifespan-prediction/predict',
        predictBatch: '/api/lifespan-prediction/predict-batch',
        analyzeTrend: '/api/lifespan-prediction/analyze-health-trend',
        test: '/api/lifespan-prediction/test'
      }
    },
    
    // 故障分析API (如果存在)
    faultAnalysis: {
      baseURL: getEnvVar('VUE_APP_FAULT_ANALYSIS_URL', ''),  // 使用安全的环境变量获取
      endpoints: {
        health: '/api/fault-analysis/health',
        analyze: '/api/fault-analysis/analyze'
      }
    },
    
    // 寿命分析API (如果存在)
    lifespanAnalysis: {
      baseURL: getEnvVar('VUE_APP_LIFESPAN_ANALYSIS_URL', ''),  // 使用安全的环境变量获取
      endpoints: {
        health: '/api/lifespan-analysis/health',
        analyze: '/api/lifespan-analysis/analyze'
      }
    }
  },
  
  // 生产环境配置
  production: {
    powerPrediction: {
      baseURL: getEnvVar('VUE_APP_MAIN_API_URL', ''),
      endpoints: {
        health: '/api/power-prediction/health',
        predict: '/api/power-prediction/predict',
        models: '/api/power-prediction/models'
      }
    },
    
    offlineAnalysis: {
      baseURL: getEnvVar('VUE_APP_MAIN_API_URL', ''),
      endpoints: {
        health: '/api/offline-analysis/health',
        analyze: '/api/offline-analysis/analyze'
      }
    },
    
    imageDetection: {
      baseURL: getEnvVar('VUE_APP_IMAGE_DETECTION_URL', 'http://your-production-server:5000'),
      endpoints: {
        health: '/api/image-detection/health',
        detect: '/api/image-detection/detect',
        batchDetect: '/api/image-detection/batch-detect',
        modelInfo: '/api/image-detection/model-info',
        test: '/api/image-detection/test'
      }
    },
    
    // 故障诊断API (生产环境)
    faultDiagnosis: {
      baseURL: getEnvVar('VUE_APP_FAULT_DIAGNOSIS_URL', 'http://your-production-server:5000'),
      endpoints: {
        health: '/api/fault-diagnosis/health',
        modelInfo: '/api/fault-diagnosis/model-info',
        predict: '/api/fault-diagnosis/predict',
        predictBatch: '/api/fault-diagnosis/predict-batch',
        analyzeTrend: '/api/fault-diagnosis/analyze-trend',
        test: '/api/fault-diagnosis/test'
      }
    },
    
    // 寿命预测API (生产环境)
    lifespanPrediction: {
      baseURL: getEnvVar('VUE_APP_LIFESPAN_PREDICTION_URL', 'http://your-production-server:5000'),
      endpoints: {
        health: '/api/lifespan-prediction/health',
        modelInfo: '/api/lifespan-prediction/model-info',
        predict: '/api/lifespan-prediction/predict',
        predictBatch: '/api/lifespan-prediction/predict-batch',
        analyzeTrend: '/api/lifespan-prediction/analyze-health-trend',
        test: '/api/lifespan-prediction/test'
      }
    },
    
    faultAnalysis: {
      baseURL: getEnvVar('VUE_APP_FAULT_ANALYSIS_URL', ''),
      endpoints: {
        health: '/api/fault-analysis/health',
        analyze: '/api/fault-analysis/analyze'
      }
    },
    
    lifespanAnalysis: {
      baseURL: getEnvVar('VUE_APP_LIFESPAN_ANALYSIS_URL', ''),
      endpoints: {
        health: '/api/lifespan-analysis/health',
        analyze: '/api/lifespan-analysis/analyze'
      }
    }
  }
}

// 获取当前环境
const getCurrentEnvironment = () => {
  return getEnvVar('NODE_ENV', 'development')
}

// 获取API配置
const getAPIConfig = (serviceName) => {
  const env = getCurrentEnvironment()
  const config = API_CONFIG[env]
  
  if (!config || !config[serviceName]) {
    console.warn(`API配置未找到: ${serviceName} in ${env}`)
    return null
  }
  
  return config[serviceName]
}

// 构建完整的API URL
const buildAPIURL = (serviceName, endpoint) => {
  const config = getAPIConfig(serviceName)
  
  if (!config) {
    throw new Error(`服务配置未找到: ${serviceName}`)
  }
  
  const endpointPath = config.endpoints[endpoint]
  if (!endpointPath) {
    throw new Error(`端点未找到: ${endpoint} in ${serviceName}`)
  }
  
  return `${config.baseURL}${endpointPath}`
}

// API客户端基类
class APIClient {
  constructor(serviceName) {
    this.serviceName = serviceName
    this.config = getAPIConfig(serviceName)
    
    if (!this.config) {
      throw new Error(`无法初始化API客户端: ${serviceName}`)
    }
    
    // 是否启用调试
    this.debug = getEnvVar('VUE_APP_API_DEBUG', 'true') === 'true'  // 默认开启调试
    
    // 请求超时时间
    this.timeout = parseInt(getEnvVar('VUE_APP_API_TIMEOUT', '30000')) || 30000
  }
  
  // 构建URL
  buildURL(endpoint) {
    return buildAPIURL(this.serviceName, endpoint)
  }
  
  // 通用请求方法
  async request(endpoint, options = {}) {
    const url = this.buildURL(endpoint)
    
    const defaultOptions = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    }
    
    // 如果有FormData，删除Content-Type让浏览器自动设置
    if (options.body instanceof FormData) {
      delete defaultOptions.headers['Content-Type']
    }
    
    const finalOptions = {
      ...defaultOptions,
      ...options
    }
    
    // 添加超时控制
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('请求超时')), this.timeout)
    })
    
    try {
      if (this.debug) {
        console.log(`🌐 API请求: ${finalOptions.method || 'GET'} ${url}`)
        console.log('🔧 请求选项:', finalOptions)
      }
      
      const fetchPromise = fetch(url, finalOptions)
      const response = await Promise.race([fetchPromise, timeoutPromise])
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }
      
      const result = await response.json()
      
      if (this.debug) {
        console.log(`✅ API响应: ${url}`, result)
      }
      
      return result
    } catch (error) {
      if (this.debug) {
        console.error(`❌ API请求失败: ${url}`, error)
      }
      throw error
    }
  }
  
  // 健康检查
  async checkHealth() {
    try {
      return await this.request('health', { method: 'GET' })
    } catch (error) {
      return { success: false, error: error.message }
    }
  }
}

// 调试函数：打印当前API配置
const debugAPIConfig = () => {
  const env = getCurrentEnvironment()
  console.log('🔧 当前环境:', env)
  console.log('🔧 API配置:', API_CONFIG[env])
  console.log('🔧 环境变量:')
  console.log('  VUE_APP_MAIN_API_URL:', getEnvVar('VUE_APP_MAIN_API_URL'))
  console.log('  VUE_APP_IMAGE_DETECTION_URL:', getEnvVar('VUE_APP_IMAGE_DETECTION_URL'))
  console.log('  VUE_APP_API_DEBUG:', getEnvVar('VUE_APP_API_DEBUG'))
  console.log('  VUE_APP_API_TIMEOUT:', getEnvVar('VUE_APP_API_TIMEOUT'))
}

// 如果启用调试，自动打印配置
if (getEnvVar('VUE_APP_API_DEBUG', 'false') === 'true') {
  debugAPIConfig()
}

// 导出配置和工具
export {
  API_CONFIG,
  getCurrentEnvironment,
  getAPIConfig,
  buildAPIURL,
  APIClient,
  debugAPIConfig,
  getEnvVar
}

export default {
  API_CONFIG,
  getCurrentEnvironment,
  getAPIConfig,
  buildAPIURL,
  APIClient,
  debugAPIConfig,
  getEnvVar
} 