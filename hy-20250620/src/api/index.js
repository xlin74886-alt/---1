import axios from 'axios'

// 创建axios实例
const api = axios.create({
  baseURL: '', // 使用相对路径，通过vite代理转发到后端
  timeout: 150000, // 请求超时时间 - 延长到150秒以支持AI分析
  headers: {
    'Content-Type': 'application/json',
  }
})

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    console.log('API请求:', config.method.toUpperCase(), config.url)
    return config
  },
  (error) => {
    console.error('请求错误:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器
api.interceptors.response.use(
  (response) => {
    console.log('API响应:', response.config.url, response.status)
    return response.data
  },
  (error) => {
    console.error('响应错误:', error)
    if (error.response) {
      // 服务器响应了错误状态码
      const message = error.response.data?.message || `请求失败: ${error.response.status}`
      return Promise.reject(new Error(message))
    } else if (error.request) {
      // 请求发出但没有收到响应
      return Promise.reject(new Error('网络连接错误，请检查后端服务是否正常运行'))
    } else {
      // 其他错误
      return Promise.reject(new Error(error.message))
    }
  }
)

export default api 