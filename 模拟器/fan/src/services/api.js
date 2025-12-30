import axios from 'axios'
import { io } from 'socket.io-client'

const API_BASE_URL = 'http://36.212.12.112:5050'

// 创建 axios 实例
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// 创建 Socket.IO 连接
const socket = io(API_BASE_URL, {
  autoConnect: false
})

// API 服务
export const apiService = {
  // 获取所有风机数据
  async getTurbines() {
    try {
      const response = await api.get('/api/turbines')
      return response.data
    } catch (error) {
      console.error('获取风机数据失败:', error)
      throw error
    }
  },

  // 获取单个风机数据
  async getTurbine(turbineId) {
    try {
      const response = await api.get(`/api/turbines/${turbineId}`)
      return response.data
    } catch (error) {
      console.error(`获取风机 ${turbineId} 数据失败:`, error)
      throw error
    }
  },

  // 控制风机
  async controlTurbine(turbineId, controlData) {
    try {
      const response = await api.post(`/api/turbines/${turbineId}/control`, controlData)
      return response.data
    } catch (error) {
      console.error(`控制风机 ${turbineId} 失败:`, error)
      throw error
    }
  },

  // 启动模拟
  async startSimulation() {
    try {
      const response = await api.post('/api/simulation/start')
      return response.data
    } catch (error) {
      console.error('启动模拟失败:', error)
      throw error
    }
  },

  // 停止模拟
  async stopSimulation() {
    try {
      const response = await api.post('/api/simulation/stop')
      return response.data
    } catch (error) {
      console.error('停止模拟失败:', error)
      throw error
    }
  },

  // 获取模拟状态
  async getSimulationStatus() {
    try {
      const response = await api.get('/api/simulation/status')
      return response.data
    } catch (error) {
      console.error('获取模拟状态失败:', error)
      throw error
    }
  },

  // 设置推送间隔
  async setSimulationInterval(interval) {
    try {
      const response = await api.post('/api/simulation/interval', { interval: interval })
      return response.data
    } catch (error) {
      console.error('设置推送间隔失败:', error)
      throw error
    }
  },

  // 快速模拟一天数据并写入数据库
  async generateDayData(date, interval = 10) {
    try {
      const response = await api.post('/api/simulation/generate_day', { date, interval })
      return response.data
    } catch (error) {
      console.error('快速模拟一天数据失败:', error)
      throw error
    }
  },

  // 分批插入一天数据
  async generateDayDataStream(date, interval = 10, insertGap = 2) {
    try {
      const response = await api.post('/api/simulation/generate_day_stream', { date, interval, insert_gap: insertGap })
      return response.data
    } catch (error) {
      console.error('分批插入一天数据失败:', error)
      throw error
    }
  },

  // 设置模拟模式（如炎热高温/正常）
  async setMode(mode) {
    try {
      const response = await api.post('/api/set_mode', { mode })
      return response.data
    } catch (error) {
      console.error('切换模式失败:', error)
      throw error
    }
  },

  async setTurbineTemperature(turbineId, tempData = {}) {
    try {
      const response = await api.post(`/api/turbines/${turbineId}/temperature`, tempData)
      return response.data
    } catch (error) {
      console.error(`设置风机 ${turbineId} 温度失败:`, error)
      throw error
    }
  }
}

// WebSocket 服务
export const socketService = {
  socket,

  // 连接 WebSocket
  connect() {
    if (!socket.connected) {
      socket.connect()
    }
  },

  // 断开 WebSocket
  disconnect() {
    if (socket.connected) {
      socket.disconnect()
    }
  },

  // 监听事件
  on(event, callback) {
    socket.on(event, callback)
  },

  // 取消监听事件
  off(event, callback) {
    socket.off(event, callback)
  },

  // 发送事件
  emit(event, data) {
    socket.emit(event, data)
  }
}

export default api 