<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import aiIcon from '@/assets/imgs/ait.png'
// 导入socket.io-client用于WebSocket连接
import { io } from 'socket.io-client'
// 导入后端API服务
import { 
  windTurbineStatusAPI, 
  turbineInfoAPI,
  aiDiagnosisAPI
} from '@/api/windFarm.js'


const fans = ref([
  'F01', 'F02', 'F03', 'F04', 'F05', 
  'F06', 'F07', 'F08', 'F09', 'F10',
  'F11', 'F12', 'F13', 'F14', 'F15',
  'F16', 'F17', 'F18', 'F19', 'F20'
])

// WebSocket连接
let socket = null

// 模式状态管理
const isMonitorMode = ref(false)

// 当前监控的风机
const selectedMonitorFan = ref('F01')

// AI分析触发状态管理
const aiAnalysisTriggered = ref(false)
const aiAnalysisLoading = ref(false)

// 冻结 AI 诊断面板，诊断完成后设 true，重新分析时设 false
const aiDiagnosisFrozen = ref(false)

// 设备温度详情弹窗状态管理
const deviceTempModalVisible = ref(false)
const selectedDeviceForModal = ref(null)
const selectedDeviceIndex = ref(0)
const selectedDeviceName = ref('')

// 远程控制参数
const remoteControlParams = ref({
  bladeAngle: 0,        // 风机桨叶角度 (-90° ~ 90°)
  pitchAngle: 15,       // 变桨角度 (0° ~ 90°)
  windDirection: 270,   // 风向角度 (0° ~ 360°)
  statorCurrent: 800    // 发电机定子电流 (50 ~ 1500 A)
})

// 加载状态
const loading = ref({
  turbineStatus: false,
  turbineInfo: false
})

// 风机状态映射 - 从WebSocket获取实时数据
const fanStatusMap = ref({})

// 风机信息映射 - 从数据库获取真实型号信息
const fanInfoMap = ref({})

// 数据变化检测 - 存储上次的数据用于对比
const lastFanStatusData = ref({})
const lastFanMonitorData = ref({})
const lastDeviceData = ref({})
const lastBladeData = ref({})

// 数据对比函数
const hasDataChanged = (newData, oldData, dataType = '') => {
  try {
    const newDataStr = JSON.stringify(newData)
    const oldDataStr = JSON.stringify(oldData)
    const changed = newDataStr !== oldDataStr
    
    if (changed) {
      console.log(`📊 ${dataType} 数据发生变化，需要更新UI`)
    } else {
      console.log(`📊 ${dataType} 数据未变化，跳过UI更新`)
    }
    
    return changed
  } catch (error) {
    console.warn(`❌ ${dataType} 数据对比出错，强制更新:`, error)
    return true // 出错时强制更新
  }
}

// 初始化默认风机状态映射
const initializeFanStatusMap = () => {
  const statusMap = {}
  fans.value.forEach(fanId => {
    statusMap[fanId] = {
      status: '连接中',
      class: 'loading',
      dbStatus: '连接中',
      isLoading: true
    }
  })
  console.log('初始化风机状态映射:', statusMap)
  return statusMap
}

// 初始化默认风机信息映射
const initializeFanInfoMap = () => {
  const infoMap = {}
  fans.value.forEach(fanId => {
    infoMap[fanId] = {
      model: '加载中...',
      capacity: 0,
      manufacturer: '加载中...',
      installDate: '加载中...',
      location: '加载中...'
    }
  })
  return infoMap
}

// 初始化数据
fanStatusMap.value = initializeFanStatusMap()
fanInfoMap.value = initializeFanInfoMap()

// ========== WebSocket 初始化和数据处理 ==========

// 初始化WebSocket连接
const initializeWebSocket = () => {
  try {
    console.log('🔌 风机详情页正在连接WebSocket服务器...')
    socket = io('ws://36.212.12.112:5050')
    
    // 监听连接成功
    socket.on('connect', () => {
      console.log('✅ 风机详情页WebSocket连接成功')
    })
    
    // 监听风机数据推送
    socket.on('turbine_update', (data) => {
      console.log('📡 风机详情页收到实时数据:', data)
      if (data && data.turbines) {
        updateFanDataFromWebSocket(data.turbines)
      }
    })
    
    // 监听连接断开
    socket.on('disconnect', () => {
      console.log('⚠️ 风机详情页WebSocket连接断开')
    })
    
    // 监听重连成功
    socket.on('reconnect', () => {
      console.log('🔄 风机详情页WebSocket重连成功')
    })
    
    // 监听连接错误
    socket.on('connect_error', (error) => {
      console.error('❌ 风机详情页WebSocket连接错误:', error)
    })
    
  } catch (error) {
    console.error('❌ 风机详情页WebSocket初始化失败:', error)
  }
}

// 处理WebSocket推送的风机数据
const updateFanDataFromWebSocket = (turbines) => {
  console.log('🔄 风机详情页更新数据，收到', turbines.length, '台风机数据')
  
  const newFanStatusMap = {}
  
  // 确保fanData已初始化
  if (!fanData.value || fanData.value.length <= 20) {
    console.log('🔄 首次初始化fanData数组')
    initializeFanData()
  }
  
  // 初始化所有风机状态
  for (let i = 1; i <= 20; i++) {
    const fanId = `F${i.toString().padStart(2, '0')}`
    newFanStatusMap[fanId] = {
      status: '离线',
      class: 'stopped',
      dbStatus: '离线',
      isLoading: false,
      powerOutput: 0,
      efficiency: 0
    }
  }
  
  // 处理推送的风机数据
  turbines.forEach(turbine => {
    // 适配不同的ID字段名
    const fanId = turbine.id || turbine.turbine_id || turbine.fanId
    if (!fanId) return
    
    // 确保风机ID格式正确（F01-F20）
    let normalizedFanId = fanId
    if (typeof fanId === 'number') {
      normalizedFanId = `F${fanId.toString().padStart(2, '0')}`
    } else if (typeof fanId === 'string' && !fanId.startsWith('F')) {
      const num = parseInt(fanId)
      if (!isNaN(num)) {
        normalizedFanId = `F${num.toString().padStart(2, '0')}`
      }
    }
    
    // 状态映射
    let displayStatus = '待机'
    let cssClass = 'stopped'
    const rawStatus = turbine.status || turbine.state || '待机'
    
    switch(rawStatus) {
      case '运行中':
      case '并网发电':
      case 'running':
      case 'online':
        displayStatus = '运行中'
        cssClass = 'running'
        break
      case '故障':
      case '故障停机':
      case 'fault':
      case 'error':
        displayStatus = '故障'
        cssClass = 'fault'
        break
      case '停机':
      case '已停机':
      case '停机维护':
      case 'stopped':
      case 'maintenance':
        displayStatus = '已停机'
        cssClass = 'stopped'
        break
      default:
        displayStatus = '待机'
        cssClass = 'stopped'
    }
    
    // 更新状态映射
    newFanStatusMap[normalizedFanId] = {
      status: displayStatus,
      class: cssClass,
      dbStatus: rawStatus,
      powerOutput: parseFloat(turbine.power || turbine.power_output || 0),
      efficiency: Math.round(parseFloat(turbine.efficiency || 0)),
      healthPercentage: parseFloat(turbine.efficiency || 0),
      statusLevel: 'normal',
      isLoading: false
    }
    
    // 更新fanData中的设备状态和温度数据
    const fanIndex = parseInt(normalizedFanId.replace('F', ''))
    if (fanData.value[fanIndex]) {
      // 更新基本信息
      fanData.value[fanIndex].id = normalizedFanId
      fanData.value[fanIndex].status = displayStatus
      fanData.value[fanIndex].statusClass = 'status-' + cssClass
      
      // 更新真实监控数据
      fanData.value[fanIndex].power = parseFloat(turbine.power || turbine.power_output || 0)
      fanData.value[fanIndex].windSpeed = Number(turbine.wind_speed || turbine.windSpeed || 0).toFixed(1)
      fanData.value[fanIndex].rpm = Math.round(Number(turbine.speed || turbine.rpm || 0) * 60) || 1200
      fanData.value[fanIndex].temp = Number(turbine.temperature || turbine.temp || 45).toFixed(1)
      fanData.value[fanIndex].current = Math.round(fanData.value[fanIndex].power / 400) || 15
      
      console.log(`🔧 更新风机 ${normalizedFanId} 监控数据:`)
      console.log(`   - 功率: ${fanData.value[fanIndex].power} kW`)
      console.log(`   - 风速: ${fanData.value[fanIndex].windSpeed} m/s`)
      console.log(`   - 转速: ${fanData.value[fanIndex].rpm} rpm`)
      console.log(`   - 温度: ${fanData.value[fanIndex].temp} ℃`)
      console.log(`   - 电流: ${fanData.value[fanIndex].current} A`)
      
      // 更新六个子设备的数据
      const devices = fanData.value[fanIndex].devices
      
      // 设备名称映射到WebSocket数据字段
      const deviceFieldMapping = {
        '变桨系统': {
          tempField: 'pitch_system_temp',
          statusField: 'pitch_system_status'
        },
        '偏航系统': {
          tempField: 'yaw_system_temp', 
          statusField: 'yaw_system_status'
        },
        '主轴承': {
          tempField: 'main_bearing_temp',
          statusField: 'main_bearing_status'
        },
        '齿轮箱': {
          tempField: 'gearbox_temp',
          statusField: 'gearbox_status'
        },
        '发电机': {
          tempField: 'generator_temp',
          statusField: 'generator_status'
        },
        '变流器': {
          tempField: 'converter_temp',
          statusField: 'converter_status'
        }
      }
      
      devices.forEach((device, deviceIndex) => {
        const mapping = deviceFieldMapping[device.label]
        if (mapping) {
          // 从WebSocket数据获取温度和状态
          const temp = turbine[mapping.tempField]
          const status = turbine[mapping.statusField]
          
          console.log(`🔍 设备 ${device.label}:`)
          console.log(`   - 查找温度字段: ${mapping.tempField} = ${temp}`)
          console.log(`   - 查找状态字段: ${mapping.statusField} = ${status}`)
          
          // 处理温度数据
          if (temp !== undefined && temp !== null && !isNaN(Number(temp)) && Number(temp) > 0) {
            device.temp = Number(Number(temp).toFixed(1))
            console.log(`   - 设置温度: ${device.temp}`)
          } else {
            device.temp = null
            console.log(`   - 温度数据无效，设置为null`)
          }
          
          // 处理状态数据
          if (status && status.trim() !== '') {
            device.status = status.trim()
            
            // 更新状态样式类
            switch(status.trim()) {
              case '预警':
                device.statusClass = 'warning'
                break
              case '故障':
                device.statusClass = 'fault'
                break
              case '停机':
                device.statusClass = 'stopped'
                break
              default:
                device.statusClass = 'running'
                device.status = '正常'
            }
            console.log(`   - 设置状态: ${device.status} (${device.statusClass})`)
          } else {
            // 如果没有状态数据，根据温度推断状态
            if (device.temp === null) {
              device.status = '故障'
              device.statusClass = 'fault'
            } else if (device.temp > 60) {
              device.status = '预警'
              device.statusClass = 'warning'
            } else {
              device.status = '正常'
              device.statusClass = 'running'
            }
            console.log(`   - 状态数据无效，推断状态: ${device.status} (${device.statusClass})`)
          }
        }
      })
      
      console.log(`✅ 更新风机 ${normalizedFanId} 设备数据完成:`, fanData.value[fanIndex].devices)
    }
  })
  
  // 数据变化检测
  const statusDataChanged = hasDataChanged(newFanStatusMap, lastFanStatusData.value, '风机状态')
  const fanDataChanged = hasDataChanged(fanData.value, lastFanMonitorData.value, '风机监控')
  
  if (statusDataChanged || fanDataChanged) {
    // 更新状态映射
    fanStatusMap.value = { ...newFanStatusMap }
    console.log('🎯 风机状态数据更新完成:', fanStatusMap.value)
    
    // 保存当前数据用于下次对比
    lastFanStatusData.value = JSON.parse(JSON.stringify(newFanStatusMap))
    lastFanMonitorData.value = JSON.parse(JSON.stringify(fanData.value))
    
    // 通知主页更新状态分布图表
    updateStatusDistributionChart()
    
    // 更新当前选中风机的UI显示
    nextTick(() => {
      const fanIndex = parseInt(selectedMonitorFan.value.replace('F', ''))
      const currentFanData = fanData.value[fanIndex]
      
      if (currentFanData) {
        updateCurrentFanBlades()
        updateFanMonitorBigPanel(fanIndex)
        updateSelectedFanInfo(fanIndex)
        updateAIDiagnosis(fanIndex)
        updateDeviceTempChart(fanIndex, 0)
        updateWorkbenchMiniCharts(fanIndex)
        updateDeviceStatusOverviewSmart(currentFanData)
        updateTopMonitorCards(currentFanData)
      }
    })
    
    console.log('✅ WebSocket数据更新完成，UI已刷新')
  } else {
    console.log('✅ WebSocket数据无变化，跳过UI更新')
  }
}

// 获取风机状态数据 - 现在作为WebSocket的备用方案
const fetchTurbineStatus = async () => {
  console.log('⚠️ fetchTurbineStatus被调用，但现在使用WebSocket实时数据')
  // 如果WebSocket未连接，可以作为备用方案
  if (!socket || !socket.connected) {
    console.log('🔄 WebSocket未连接，使用API备用方案')
    loading.value.turbineStatus = true
    try {
      console.log('🔍 开始获取风机状态数据...')
      
      // 使用原有的API获取风机状态
      const statusResponse = await windTurbineStatusAPI.getAll()
      console.log('📡 风机状态API响应:', statusResponse)
      
      // 修复数据解析：数据在 turbine_status 字段中
      const statusList = statusResponse.turbine_status || statusResponse.data || statusResponse || []
      console.log(`📊 解析到 ${statusList.length} 条风机状态记录:`, statusList)
      
      if (statusList.length > 0) {
        // 模拟WebSocket数据格式
        const turbines = statusList.map(item => ({
          id: item.turbine_id || item.id,
          status: item.status,
          power: item.power_output,
          speed: item.speed,
          vibration: item.vibration,
          temperature: item.temperature,
          efficiency: item.efficiency,
          wind_speed: item.wind_speed,
          // 子设备数据
          pitch_system_temp: item.pitch_system_temp,
          pitch_system_status: item.pitch_system_status,
          yaw_system_temp: item.yaw_system_temp,
          yaw_system_status: item.yaw_system_status,
          main_bearing_temp: item.main_bearing_temp,
          main_bearing_status: item.main_bearing_status,
          gearbox_temp: item.gearbox_temp,
          gearbox_status: item.gearbox_status,
          generator_temp: item.generator_temp,
          generator_status: item.generator_status,
          converter_temp: item.converter_temp,
          converter_status: item.converter_status
        }))
        
        // 使用相同的数据处理逻辑
        updateFanDataFromWebSocket(turbines)
      }
      
    } catch (error) {
      console.error('❌ 获取风机状态异常:', error)
    } finally {
      loading.value.turbineStatus = false
    }
  }
}

// 获取风机信息数据
const fetchTurbineInfo = async () => {
  loading.value.turbineInfo = true
  try {
    console.log('🔍 开始获取风机信息数据...')
    
    // 使用原有的API获取风机信息
    const infoResponse = await turbineInfoAPI.getAll()
    console.log('📡 风机信息API响应:', infoResponse)
    
    const turbinesList = infoResponse.data || infoResponse || []
    console.log(`📊 解析到 ${turbinesList.length} 条风机信息记录:`, turbinesList)
    
    const newFanInfoMap = {}
    
    if (turbinesList.length > 0) {
      // 处理真实风机信息数据
      turbinesList.forEach(turbine => {
        const fanId = turbine.id || turbine.fanId || turbine.turbineId
        if (!fanId) return
        
        newFanInfoMap[fanId] = {
          model: turbine.model || turbine.type || 'WT-3.0MW-140',
          capacity: turbine.capacity ? turbine.capacity * 1000 : (turbine.power || 3000), // 转换为kW
          manufacturer: turbine.manufacturer || turbine.brand || '华风科技',
          installDate: turbine.installDate || turbine.installationDate || '2023-01-01',
          location: turbine.location || '海上风电场',
          rotorDiameter: turbine.rotorDiameter || turbine.diameter || 140,
          hubHeight: turbine.hubHeight || turbine.height || 120,
          bladeCount: turbine.bladeCount || 3
        }
      })
      console.log('✅ 处理真实风机信息数据完成')
    } else {
      console.warn('⚠️ 未获取到风机信息数据，使用模拟数据')
    }
    
    // 确保所有F01-F20都有数据（如果数据库中没有，使用默认值）
    const models = ['WT-3.0MW-140', 'Vestas V150-4.2MW', 'GE 2.5-132', '明阳SE172-6.45MW']
    const manufacturers = ['华风科技', 'Vestas', 'GE', '明阳智能']
    
    for (let i = 1; i <= 20; i++) {
      const fanId = `F${i.toString().padStart(2, '0')}`
      if (!newFanInfoMap[fanId]) {
        const modelIndex = Math.floor(Math.random() * models.length)
        newFanInfoMap[fanId] = {
          model: models[modelIndex],
          capacity: 3000 + Math.floor(Math.random() * 1000), // 3000-4000kW
          manufacturer: manufacturers[modelIndex],
          installDate: '2023-01-01',
          location: '海上风电场',
          rotorDiameter: 140 + Math.floor(Math.random() * 20), // 140-160m
          hubHeight: 120 + Math.floor(Math.random() * 20), // 120-140m
          bladeCount: 3
        }
      }
    }
    
    // 更新信息映射
    fanInfoMap.value = { ...newFanInfoMap }
    console.log('🎯 风机信息数据更新完成:', fanInfoMap.value)
    
  } catch (error) {
    console.error('❌ 获取风机信息异常:', error)
    console.error('❌ 错误详情:', error.message)
    console.error('❌ 错误堆栈:', error.stack)
    
    // 使用模拟风机信息
    console.log('🎭 API失败，使用模拟风机信息')
    const mockFanInfoMap = {}
    const models = ['WT-3.0MW-140', 'Vestas V150-4.2MW', 'GE 2.5-132', '明阳SE172-6.45MW']
    const manufacturers = ['华风科技', 'Vestas', 'GE', '明阳智能']
    
    for (let i = 1; i <= 20; i++) {
      const fanId = `F${i.toString().padStart(2, '0')}`
      const modelIndex = Math.floor(Math.random() * models.length)
      mockFanInfoMap[fanId] = {
        model: models[modelIndex],
        capacity: 3000 + Math.floor(Math.random() * 1000),
        manufacturer: manufacturers[modelIndex],
        installDate: '2023-01-01',
        location: '海上风电场',
        rotorDiameter: 140 + Math.floor(Math.random() * 20),
        hubHeight: 120 + Math.floor(Math.random() * 20),
        bladeCount: 3
      }
    }
    fanInfoMap.value = mockFanInfoMap
    console.log('🎭 模拟风机信息设置完成:', fanInfoMap.value)
    
  } finally {
    loading.value.turbineInfo = false
  }
}

// 获取设备状态和温度数据
const fetchDeviceStatusAndTemp = async () => {
  try {
    console.log('🔍 开始获取设备状态和温度数据...')
    
    // 注意：设备状态和温度数据已在fetchTurbineStatus中从数据库获取
    // 这里只处理温度趋势数据，避免覆盖真实的设备状态数据
    console.log('✅ 设备状态数据已在fetchTurbineStatus中从数据库获取，跳过重复初始化')
    
    // 获取设备温度趋势数据
    await fetchDeviceTemperatureTrends()
    
    console.log('✅ 设备温度趋势数据更新完成')
    
  } catch (error) {
    console.error('❌ 获取设备状态和温度数据异常:', error)
    console.log('🎭 使用现有数据')
  }
}

// 获取设备温度趋势数据
const fetchDeviceTemperatureTrends = async () => {
  try {
    console.log('🔍 开始获取设备温度趋势数据...')
    
    // 暂时使用模拟温度数据
    console.log('🎭 保持使用模拟温度数据')
    
    // 重新初始化设备温度数据，基于最新的设备状态数据
    console.log('🔄 基于最新设备状态重新初始化设备温度趋势数据...')
    initializeDeviceTempData()
    
    console.log('✅ 设备温度趋势数据更新完成')
    
  } catch (error) {
    console.error('❌ 获取设备温度趋势数据异常:', error)
    console.log('🎭 保持使用模拟温度数据')
    
    // 即使出错，也要确保设备温度数据已初始化
    if (!deviceTempData.value || deviceTempData.value.length <= 20) {
      initializeDeviceTempData()
    }
  }
}

// 当前风机信息 - 使用真实数据库数据
const selectedFanInfo = computed(() => {
  const fanInfo = fanInfoMap.value[selectedMonitorFan.value]
  if (!fanInfo || fanInfo.model === '加载中...') {
    return '正在加载风机信息...'
  }
  
  return `${fanInfo.model} | 额定功率：${(fanInfo.capacity/1000).toFixed(1)}MW | 叶轮直径：${fanInfo.rotorDiameter}m | 塔筒高度：${fanInfo.hubHeight}m | 制造商：${fanInfo.manufacturer}`
})

// 获取当前选中风机的详细状态信息
const selectedFanStatus = computed(() => {
  return fanStatusMap.value[selectedMonitorFan.value] || {
    status: '加载中',
    class: 'loading',
    dbStatus: '加载中',
    isLoading: true
  }
})

// 风机信息面板点击事件处理
const handleFanInfoPanelClick = () => {
  console.log('点击风机信息面板，当前选中风机:', selectedMonitorFan.value)
  console.log('风机状态:', fanStatusMap.value[selectedMonitorFan.value])
  console.log('风机信息:', fanInfoMap.value[selectedMonitorFan.value])
  
  const fanInfo = fanInfoMap.value[selectedMonitorFan.value]
  const fanStatus = fanStatusMap.value[selectedMonitorFan.value]
  
  if (fanInfo && fanStatus) {
    const detailInfo = `
风机编号：${selectedMonitorFan.value}
风机型号：${fanInfo.model}
额定功率：${(fanInfo.capacity/1000).toFixed(1)}MW
叶轮直径：${fanInfo.rotorDiameter}m
塔筒高度：${fanInfo.hubHeight}m
制造商：${fanInfo.manufacturer}
安装日期：${fanInfo.installDate}
当前状态：${fanStatus.status}
数据库状态：${fanStatus.dbStatus}
功率输出：${fanStatus.powerOutput || 0}kW
运行效率：${fanStatus.efficiency || 0}%
    `
    alert(detailInfo.trim())
  } else {
    alert(`风机 ${selectedMonitorFan.value} 数据正在加载中...`)
  }
}

// 只保留监控功能，远程控制已删除

// 风机状态映射已在上面通过API获取真实数据进行初始化

// 风机选择功能
const selectFan = (fanId) => {
  console.log('选择风机:', fanId)
  selectedMonitorFan.value = fanId
  
  // 广播风机选择事件，供 ThreeJsScene 监听
  document.dispatchEvent(new CustomEvent('fanSelected', { detail: { fanId } }))
  
  // 选择风机后立即刷新数据
  refreshSelectedFanData(fanId)
}

// 刷新选中风机的数据
const refreshSelectedFanData = async (fanId) => {
  console.log(`🔄 刷新风机 ${fanId} 的数据...`)
  
  try {
    // 重新获取风机状态数据
    await fetchTurbineStatus()
    
    // 重新获取风机信息数据  
    await fetchTurbineInfo()
    
    // 重新获取设备状态和温度数据
    await fetchDeviceStatusAndTemp()
    
    // 重新获取叶片数据
    await fetchBladeData()
    
    console.log(`✅ 风机 ${fanId} 数据刷新完成`)
    
    // 通知主页更新状态分布图表
    updateStatusDistributionChart()
    
    // 检查数据是否有变化，只有变化时才更新UI
    const fanIndex = parseInt(fanId.replace('F', ''))
    const currentFanData = fanData.value[fanIndex]
    const lastFanData = lastFanMonitorData.value[fanIndex]
    
    if (!currentFanData) {
      console.log(`⚠️ 风机 ${fanId} 数据不存在，跳过UI更新`)
      return
    }
    
    const dataChanged = hasMonitorDataChanged(currentFanData, lastFanData, fanId)
    
    if (dataChanged || !lastFanData) {
      // 数据有变化或首次加载，更新UI
    nextTick(() => {
        console.log(`🔄 手动刷新检测到变化，更新风机 ${fanId} UI显示...`)
      updateCurrentFanBlades()
      updateFanMonitorBigPanel(fanIndex)
      updateSelectedFanInfo(fanIndex)
      updateAIDiagnosis(fanIndex)
      updateDeviceTempChart(fanIndex, 0)
      updateWorkbenchMiniCharts(fanIndex)
        
        // 立即更新设备状态概览显示
        updateDeviceStatusOverviewSmart(currentFanData)
        
        // 更新监控卡片显示（使用真实数据）
        updateTopMonitorCards(currentFanData)
        
        // 更新保存的数据用于下次对比
        lastFanMonitorData.value[fanIndex] = JSON.parse(JSON.stringify(currentFanData))
      })
    } else {
      console.log(`🔄 手动刷新检测：风机 ${fanId} 数据无变化，跳过UI更新`)
    }
    
  } catch (error) {
    console.error(`❌ 刷新风机 ${fanId} 数据失败:`, error)
  }
}

// 点击外部关闭下拉列表
const handleClickOutside = (event) => {
  const dropdown = document.querySelector('.custom-fan-selector')
  if (dropdown && !dropdown.contains(event.target)) {
    console.log('点击外部，关闭下拉列表')
    showFanDropdown.value = false
  }
}

// 远程控制方法
const updateBladeAngle = () => {
  console.log('更新桨叶角度:', remoteControlParams.value.bladeAngle)
}

const updatePitchAngle = () => {
  console.log('更新变桨角度:', remoteControlParams.value.pitchAngle)
}



const updateWindDirection = () => {
  console.log('更新风向角度:', remoteControlParams.value.windDirection)
}

const updateStatorCurrent = () => {
  console.log('更新定子电流:', remoteControlParams.value.statorCurrent)
}

// 删除旧的统一控制方法，现在使用单独的控制方法

// 单独的应用和恢复方法
const applyBladeAngle = () => {
  console.log('应用桨叶角度:', remoteControlParams.value.bladeAngle)
  alert(`桨叶角度设置已应用: ${remoteControlParams.value.bladeAngle}°`)
}

const resetBladeAngle = () => {
  remoteControlParams.value.bladeAngle = 0
  console.log('桨叶角度已恢复默认值: 0°')
}

const applyPitchAngle = () => {
  console.log('应用变桨角度:', remoteControlParams.value.pitchAngle)
  alert(`变桨角度设置已应用: ${remoteControlParams.value.pitchAngle}°`)
}

const resetPitchAngle = () => {
  remoteControlParams.value.pitchAngle = 15
  console.log('变桨角度已恢复默认值: 15°')
}

const applyWindDirection = () => {
  console.log('应用风向角度:', remoteControlParams.value.windDirection)
  alert(`风向角度设置已应用: ${remoteControlParams.value.windDirection}°`)
}

const resetWindDirection = () => {
  remoteControlParams.value.windDirection = 270
  console.log('风向角度已恢复默认值: 270°')
}

const applyStatorCurrent = () => {
  console.log('应用定子电流:', remoteControlParams.value.statorCurrent)
  alert(`定子电流设置已应用: ${remoteControlParams.value.statorCurrent}A`)
}

const resetStatorCurrent = () => {
  remoteControlParams.value.statorCurrent = 800
  console.log('定子电流已恢复默认值: 800A')
}

// 叶片数据管理 - 从数据库API获取真实数据
const bladeData = ref({})

// 获取叶片数据
const fetchBladeData = async () => {
  try {
    console.log('🔍 开始获取叶片数据...')
    
    // 使用风机状态API获取包含叶片信息的数据
    const statusResponse = await windTurbineStatusAPI.getAll()
    console.log('📡 叶片数据API响应:', statusResponse)
    
    // 修复数据解析：数据在 turbine_status 字段中
    const statusList = statusResponse.turbine_status || statusResponse.data || statusResponse || []
    const newBladeData = {}
    
    // 为每台风机处理叶片数据
    for (let i = 1; i <= 20; i++) {
      const fanId = `F${i.toString().padStart(2, '0')}`
      const turbineData = statusList.find(t => 
        t.turbine_id === fanId || 
        t.id === fanId || 
        t.fanId === fanId ||
        t.turbine_id === i ||
        t.id === i
      )
      
      if (turbineData) {
        // 有真实数据 - 使用API返回的数据
        const temperature = Number(turbineData.temperature) || 0
        const vibration = Number(turbineData.vibration) || 0
        const speed = Number(turbineData.speed) || 0
        
        // 根据数据判断叶片状态
        let bladeAStatus = '正常'
        let bladeBStatus = '正常' 
        let bladeCStatus = '正常'
        
        // 基于温度判断状态
        if (temperature > 60) {
          bladeAStatus = '故障'
        } else if (temperature > 50) {
          bladeAStatus = '预警'
        }
        
        // 基于振动判断状态
        if (vibration > 2.0) {
          bladeBStatus = '故障'
        } else if (vibration > 1.5) {
          bladeBStatus = '预警'
        }
        
        // 基于转速判断状态  
        if (speed < 10) {
          bladeCStatus = '故障'
        } else if (speed < 20) {
          bladeCStatus = '预警'
        }
        
        newBladeData[i] = [
          { 
            id: `${fanId}-叶片A`, 
            status: bladeAStatus,
            temp: temperature > 0 ? Math.max(30, temperature + Math.random() * 10 - 5) : null, // 基于真实温度加一些变化，无数据时为null
            vib: vibration > 0 ? Math.max(0.5, vibration + Math.random() * 0.5 - 0.25) : null // 基于真实振动加一些变化，无数据时为null
          },
          { 
            id: `${fanId}-叶片B`, 
            status: bladeBStatus,
            temp: temperature > 0 ? Math.max(30, temperature + Math.random() * 8 - 4) : null,
            vib: vibration > 0 ? Math.max(0.5, vibration + Math.random() * 0.4 - 0.2) : null
          },
          { 
            id: `${fanId}-叶片C`, 
            status: bladeCStatus,
            temp: temperature > 0 ? Math.max(30, temperature + Math.random() * 6 - 3) : null,
            vib: vibration > 0 ? Math.max(0.5, vibration + Math.random() * 0.3 - 0.15) : null
          }
        ]
    } else {
        // 没有数据时设置为null，显示时会显示"--"
        newBladeData[i] = [
          { id: `${fanId}-叶片A`, status: '故障', temp: null, vib: null },
          { id: `${fanId}-叶片B`, status: '故障', temp: null, vib: null },
          { id: `${fanId}-叶片C`, status: '故障', temp: null, vib: null }
        ]
      }
    }
    
    // 数据变化检测 - 只有在叶片数据发生变化时才更新
    const bladeDataChanged = hasDataChanged(newBladeData, lastBladeData.value, '叶片')
    
    if (bladeDataChanged) {
      bladeData.value = newBladeData
      console.log('✅ 叶片数据更新完成:', bladeData.value)
      
      // 保存当前数据用于下次对比
      lastBladeData.value = JSON.parse(JSON.stringify(newBladeData))
    } else {
      console.log('✅ 叶片数据无变化，跳过更新')
    }
    
  } catch (error) {
    console.error('❌ 获取叶片数据异常:', error)
    
    // 错误时使用模拟数据
    console.log('🎭 API失败，使用模拟叶片数据')
    const mockBladeData = {}
    for (let i = 1; i <= 20; i++) {
      const fanId = `F${i.toString().padStart(2, '0')}`
      mockBladeData[i] = [
        { id: `${fanId}-叶片A`, status: '正常', temp: 42, vib: 0.8 },
        { id: `${fanId}-叶片B`, status: Math.random() > 0.9 ? '预警' : '正常', temp: 40, vib: 0.9 },
        { id: `${fanId}-叶片C`, status: Math.random() > 0.95 ? '故障' : '正常', temp: 41, vib: 0.7 }
      ]
    }
    bladeData.value = mockBladeData
    console.log('🎭 模拟叶片数据设置完成')
  }
}

// 获取叶片额外信息 - 现在使用真实数据
const getBladeExtra = (idx) => {
  const blades = bladeData.value[idx]
  if (!blades) {
    // 如果没有数据，返回"--"显示
    return [
      { temp: '--', vib: '--' },
      { temp: '--', vib: '--' },
      { temp: '--', vib: '--' }
    ]
  }
  
  return blades.map(blade => {
    // 处理温度数据 - 如果没有有效数据则显示"--"
    let tempDisplay = '--'
    if (blade.temp !== null && blade.temp !== undefined && !isNaN(Number(blade.temp)) && Number(blade.temp) > 0) {
      tempDisplay = Number(blade.temp).toFixed(1)
    }
    
    // 处理振动数据 - 如果没有有效数据则显示"--"
    let vibDisplay = '--'
    if (blade.vib !== null && blade.vib !== undefined && !isNaN(Number(blade.vib)) && Number(blade.vib) >= 0) {
      vibDisplay = Number(blade.vib).toFixed(2)
    }
    
    return {
      temp: tempDisplay,
      vib: vibDisplay
    }
  })
}

// 更新叶片监控显示
const updateBladeMonitor = (idx) => {
  nextTick(() => {
    const blades = bladeData.value[idx]
    if (!blades) {
      console.log(`叶片数据未找到，风机索引: ${idx}`)
      return
    }
    
    const extra = getBladeExtra(idx)
    let total = blades.length, normal=0, warning=0, fault=0
    let html = ''
    
    blades.forEach((b, i) => {
      let cls = 'running', txt = b.status, icon = '🪁'
      if(b.status==='预警') { cls='warning'; warning++; icon='⚠️' }
      else if(b.status==='故障') { cls='fault'; fault++; icon='❌' }
      else { normal++ }
      
      let tempClass = '', vibClass = ''
      const tempValue = extra[i].temp === '--' ? 0 : Number(extra[i].temp)
      const vibValue = extra[i].vib === '--' ? 0 : Number(extra[i].vib)
      
      // 只有在有有效数据时才进行温度和振动的判断
      if (extra[i].temp !== '--') {
        if(tempValue>=55) tempClass = 'high'
        else if(tempValue>=49) tempClass = 'warn'
      }
      
      if (extra[i].vib !== '--') {
        if(vibValue>=2.1) vibClass = 'high'
        else if(vibValue>=1.6) vibClass = 'warn'
      }
      
      const tempDisplay = extra[i].temp
      const vibDisplay = extra[i].vib
      let detail = `叶片编号：${b.id}\\n状态：${txt}\\n温度：${tempDisplay === '--' ? '--' : tempDisplay + '℃'}\\n振动：${vibDisplay === '--' ? '--' : vibDisplay + ' mm/s'}`
      html += `<div class="blade-card ${cls}">
        <div class="blade-id"><span class="blade-icon">${icon}</span>${b.id}</div>
        <div class="blade-status">${txt}</div>
        <div class="blade-temp ${tempClass}">温度：${tempDisplay === '--' ? '--' : tempDisplay + '℃'}</div>
        <div class="blade-vib ${vibClass}">振动：${vibDisplay === '--' ? '--' : vibDisplay + ' mm/s'}</div>
        <div class="blade-detail-pop">${detail}</div>
      </div>`
    })
    
    const bladeCardsEl = document.getElementById('bladeCards')
    const bladeTotalEl = document.getElementById('bladeTotal')
    const bladeNormalEl = document.getElementById('bladeNormal')
    const bladeWarningEl = document.getElementById('bladeWarning')
    const bladeFaultEl = document.getElementById('bladeFault')
    
    if (bladeCardsEl) bladeCardsEl.innerHTML = html
    if (bladeTotalEl) bladeTotalEl.textContent = total
    if (bladeNormalEl) bladeNormalEl.textContent = normal
    if (bladeWarningEl) bladeWarningEl.textContent = warning
    if (bladeFaultEl) bladeFaultEl.textContent = fault
    
    console.log(`✅ 叶片监控更新完成 - 风机${idx}: 正常${normal}, 预警${warning}, 故障${fault}`)
    
    // 同时更新右侧监控台模式的叶片监控（如果有其他ID的话）
    // 这里保持与左侧相同的数据
  })
}

// 监听选中风机变化，更新叶片监控
const updateCurrentFanBlades = () => {
  const fanIndex = parseInt(selectedMonitorFan.value.substring(1))
  if (fanIndex >= 1 && fanIndex <= 20) {
    updateBladeMonitor(fanIndex)
  }
}

// 监听风机选择变化，统一更新所有相关显示
watch(selectedMonitorFan, (newFan, oldFan) => {
  console.log(`🎯 [调试] 风机切换监听器触发: ${oldFan} → ${newFan}`)
  
  const fanIndex = parseInt(newFan.replace('F', ''))
  const currentFanData = fanData.value[fanIndex]
  
  if (!currentFanData) {
    console.log(`⚠️ 风机 ${newFan} 数据不存在，跳过更新`)
    return
  }
  
  // 风机切换时，重置AI分析状态 - 防止无限刷新
  console.log('🔄 风机切换，重置AI分析状态')
  aiAnalysisTriggered.value = false
  aiAnalysisLoading.value = false
  
  // 清空AI数据，避免显示旧数据
  const newFanIndex = parseInt(newFan.replace('F', ''))
  if (!aiDiagnosisData.value[newFanIndex]) {
    aiDiagnosisData.value[newFanIndex] = []
  }
  if (!aiAdviceData.value[newFanIndex]) {
    aiAdviceData.value[newFanIndex] = []
  }
  
  // 风机切换时，强制更新UI（因为切换到了不同的风机）
  console.log(`🔄 风机切换：从 ${oldFan} 切换到 ${newFan}，更新UI显示...`)
  
  // 使用 nextTick 确保DOM更新完成后再执行
  nextTick(() => {
    updateCurrentFanBlades()
    updateFanMonitorBigPanel(fanIndex)
    updateSelectedFanInfo(fanIndex)
    // 不自动触发AI诊断更新，避免无限刷新
    // updateAIDiagnosis(fanIndex)
    updateDeviceTempChart(fanIndex, 0)
    // 更新工作台6个小图表
    updateWorkbenchMiniCharts(fanIndex)
    
    // 立即更新设备状态概览和监控卡片
    updateDeviceStatusOverviewSmart(currentFanData)
    updateTopMonitorCards(currentFanData)
    
    console.log(`✅ 风机切换UI更新完成：${newFan}`)
  })
}, { flush: 'post' }) // 使用 post flush 确保在DOM更新后执行

// 远程控制模块已删除

// 模态框相关功能
function setupModalHandlers() {
  const modal = document.querySelector('.history-modal')
  const modalClose = document.querySelector('.modal-close')
  
  if (modalClose && modal) {
    modalClose.addEventListener('click', function() {
      modal.classList.remove('active')
    })
    
    // 点击遮罩关闭
    modal.addEventListener('click', function(e) {
      if(e.target === modal) modal.classList.remove('active')
    })
  }
}

// 简单SVG折线图
function drawLineChart(svg, data, unit) {
  svg.innerHTML = ''
  const w = 400, h = 180, pad = 32
  const max = Math.max(...data)
  const min = Math.min(...data)
  const N = data.length
  // 画坐标轴
  svg.innerHTML += `<line x1="${pad}" y1="${h-pad}" x2="${w-pad}" y2="${h-pad}" stroke="#b0b8c8" stroke-width="1.5" />`
  svg.innerHTML += `<line x1="${pad}" y1="${pad}" x2="${pad}" y2="${h-pad}" stroke="#b0b8c8" stroke-width="1.5" />`
  // 画折线
  let points = data.map((v,i) => {
    let x = pad + i*(w-2*pad)/(N-1)
    let y = h-pad - (v-min)/(max-min+0.01)*(h-2*pad)
    return `${x},${y}`
  }).join(' ')
  svg.innerHTML += `<polyline points="${points}" fill="none" stroke="#4e8cff" stroke-width="2.5" />`
  // 画点
  data.forEach((v,i) => {
    let x = pad + i*(w-2*pad)/(N-1)
    let y = h-pad - (v-min)/(max-min+0.01)*(h-2*pad)
    svg.innerHTML += `<circle cx="${x}" cy="${y}" r="3" fill="#4e8cff" />`
  })
  // Y轴刻度
  for(let i=0;i<=4;i++){
    let val = (max-(max-min)*i/4).toFixed(1)
    let y = pad + i*(h-2*pad)/4
    svg.innerHTML += `<text x="${pad-8}" y="${y+4}" font-size="12" fill="#8a98b3" text-anchor="end">${val}${unit}</text>`
  }
  // X轴刻度
  for(let i=0;i<N;i+=4){
    let x = pad + i*(w-2*pad)/(N-1)
    svg.innerHTML += `<text x="${x}" y="${h-pad+16}" font-size="12" fill="#8a98b3" text-anchor="middle">${i}时</text>`
  }
}

// 顶部菜单切换
function setupMenuHandlers() {
  const menuItems = document.querySelectorAll('.main-menu .menu-item')
  const monitorContent = document.querySelector('.monitor-content')
  const workbenchContent = document.querySelector('.workbench-content')
  
  menuItems.forEach((item, idx) => {
    item.addEventListener('click', function(e) {
      e.preventDefault()
      menuItems.forEach(i => i.classList.remove('active'))
      item.classList.add('active')
      if(idx === 0) { // 监控台
        console.log('切换到监控台')
      } else { // 工作台
        console.log('切换到工作台')
      }
    })
  })
}



// 风机详细数据
const fanData = ref([
  null, // 0号不用
  {
    id: 'F001',
    status: '运行中',
    statusClass: 'status-running',
    location: '东经120.12° 北纬35.23°',
    rpm: 1200,
    temp: 45,
    current: 15,
    power: 800,
    windSpeed: 8.5,
    alarm: '无',
    devices: [
      { label: '变桨系统', status: '正常', statusClass: 'running', temp: 42.0 },
      { label: '偏航系统', status: '正常', statusClass: 'running', temp: 39.0 },
      { label: '主轴承', status: '正常', statusClass: 'running', temp: 45.0 },
      { label: '齿轮箱', status: '预警', statusClass: 'warning', temp: 58.0 },
      { label: '发电机', status: '正常', statusClass: 'running', temp: 47.0 },
      { label: '变流器', status: '故障', statusClass: 'fault', temp: null }
    ]
  }
])

// 初始化风机数据
function initializeFanData() {
  for(let i=2;i<=20;i++){
    fanData.value[i] = JSON.parse(JSON.stringify(fanData.value[1]))
    fanData.value[i].id = 'F' + (i<10?'00'+i:i<100?'0'+i:i)
    fanData.value[i].location = `东经${(120+Math.random()).toFixed(2)}° 北纬${(35+Math.random()).toFixed(2)}°`
    fanData.value[i].rpm = 1100 + Math.floor(Math.random()*200)
    fanData.value[i].temp = 40 + Math.floor(Math.random()*10)
    fanData.value[i].current = 10 + Math.floor(Math.random()*10)
    fanData.value[i].power = 700 + Math.floor(Math.random()*200)
    fanData.value[i].windSpeed = (7 + Math.random()*3).toFixed(1)
    fanData.value[i].alarm = Math.random()>0.9 ? '高温报警' : '无'
    fanData.value[i].devices.forEach(dev=>{
      const r = Math.random()
      if(r<0.7) { dev.status='正常'; dev.statusClass='running' }
      else if(r<0.9) { dev.status='预警'; dev.statusClass='warning' }
      else { dev.status='故障'; dev.statusClass='fault' }
      dev.temp = dev.status==='故障'? null : Number((38 + Math.random() * 20).toFixed(1))
    })
  }
}

// AI诊断数据
const aiDiagnosisData = ref([])
const aiAdviceData = ref([])

// 初始化AI数据
function initializeAIData() {
  aiDiagnosisData.value = Array.from({length: 21}, (_, i) => {
    if (i === 0) return null
    const fanId = 'F' + (i < 10 ? '00' + i : i < 100 ? '0' + i : i)
    return [
      { type: 'diagnosis', title: '主轴承温度偏高', desc: `检测到${fanId}主轴承温度高于正常值。`, time: 'AI分析' },
      { type: 'diagnosis', title: '叶片振动异常', desc: `AI检测到${fanId}叶片C振动值异常，可能存在结构松动。`, time: 'AI分析' },
      { type: 'diagnosis', title: '齿轮箱噪声升高', desc: `齿轮箱噪声水平高于历史均值，建议安排维护。`, time: 'AI分析' }
    ]
  })
  
  aiAdviceData.value = Array.from({length: 21}, (_, i) => {
    if (i === 0) return null
    const fanId = 'F' + (i < 10 ? '00' + i : i < 100 ? '0' + i : i)
    return [
      { type: 'advice', title: '定期润滑', desc: `建议对${fanId}主轴承进行定期润滑保养。`, time: 'AI建议' },
      { type: 'advice', title: '叶片巡检', desc: `建议对${fanId}叶片进行人工巡检，排查潜在隐患。`, time: 'AI建议' },
      { type: 'advice', title: '齿轮箱维护', desc: `建议对齿轮箱进行全面维护，预防故障发生。`, time: 'AI建议' }
    ]
  })
}

// 更新AI诊断显示
function updateAIDiagnosis(idx, force = false) {
  if (aiDiagnosisFrozen.value && !force) {
    console.log('⏸ 面板冻结，跳过updateAIDiagnosis')
    return
  }
  console.log('🎯 [调试] updateAIDiagnosis调用，idx:', idx)
  console.log('🎯 [调试] aiAnalysisTriggered.value:', aiAnalysisTriggered.value)
  
  // 检查AI分析是否已触发，如果未触发则跳过更新
  if (!aiAnalysisTriggered.value) {
    console.log('⚠️ AI分析未触发，跳过更新AI诊断内容')
    return
  }
  
  console.log('🎯 [调试] aiDiagnosisData.value[idx]:', aiDiagnosisData.value[idx])
  console.log('🎯 [调试] aiAdviceData.value[idx]:', aiAdviceData.value[idx])
  
  // AI诊断
  const diags = aiDiagnosisData.value[idx] || []
  console.log('🎯 [调试] 处理诊断数据，数量:', diags.length)
  
  let html1 = ''
  let listHtml1 = ''
  
  if (diags.length > 0) {
    diags.forEach((d, index) => {
      console.log(`🎯 [调试] 渲染诊断项 ${index}:`, d)
      
      const title = d.title || '未知诊断'
      const desc = d.desc || '暂无描述'
      const time = d.time || 'AI分析'
      
      // 原有的div格式（用于监控台模式）
      html1 += `<div class="warning-item warning-warning"><span class="warning-icon icon-warning"></span><div class="warning-info"><div class="warning-title">${title}</div><div class="warning-desc">${desc}</div></div><div class="warning-time">${time}</div></div>`
      // 新的列表格式（用于工作台模式）
      listHtml1 += `
        <li class="ai-list-item ai-warning-item">
          <span class="ai-item-icon">⚠️</span>
          <div class="ai-item-info">
            <div class="ai-item-title">${title}</div>
            <div class="ai-item-desc">${desc}</div>
          </div>
          <div class="ai-item-time">${time}</div>
        </li>
      `
    })
  }
  
  // 更新监控台模式的列表
  const warningList = document.getElementById('warningListWarning')
  if (warningList) {
    warningList.innerHTML = html1
    console.log('🎯 [调试] 已更新监控台AI诊断列表')
  }
  
  // 更新工作台模式的列表
  const warningListWorkbench = document.getElementById('warningListWarningWorkbench')
  console.log('🎯 [调试] 工作台AI诊断列表元素:', !!warningListWorkbench)
  
  if (warningListWorkbench) {
    if (diags.length === 0) {
      warningListWorkbench.innerHTML = `
        <div class="ai-list-empty">
          <div class="ai-list-empty-icon">🔍</div>
          <div class="ai-list-empty-text">暂无AI诊断信息</div>
          <div class="ai-list-empty-desc">系统正在分析设备状态...</div>
        </div>
      `
      console.log('🎯 [调试] 设置空状态显示')
    } else {
      warningListWorkbench.innerHTML = listHtml1
      console.log('🎯 [调试] 设置AI诊断列表HTML，项目数:', diags.length)
    }
  }
  
  // AI建议
  const advs = aiAdviceData.value[idx] || []
  console.log('🎯 [调试] 处理建议数据，数量:', advs.length)
  
  let html2 = ''
  let listHtml2 = ''
  
  if (advs.length > 0) {
    advs.forEach((a, index) => {
      console.log(`🎯 [调试] 渲染建议项 ${index}:`, a)
      
      const title = a.title || '未知建议'
      const desc = a.desc || '暂无描述'
      const time = a.time || 'AI建议'
      
      // 原有的div格式（用于监控台模式）
      html2 += `<div class="warning-item warning-todo"><span class="warning-icon icon-todo"></span><div class="warning-info"><div class="warning-title">${title}</div><div class="warning-desc">${desc}</div></div><div class="warning-time">${time}</div></div>`
      // 新的列表格式（用于工作台模式）
      listHtml2 += `
        <li class="ai-list-item ai-advice-item">
          <span class="ai-item-icon">✓</span>
          <div class="ai-item-info">
            <div class="ai-item-title">${title}</div>
            <div class="ai-item-desc">${desc}</div>
          </div>
          <div class="ai-item-time">${time}</div>
        </li>
      `
    })
  }
  
  // 更新监控台模式的列表
  const todoList = document.getElementById('warningListTodo')
  if (todoList) {
    todoList.innerHTML = html2
    console.log('🎯 [调试] 已更新监控台AI建议列表')
  }
  
  // 更新工作台模式的列表
  const todoListWorkbench = document.getElementById('warningListTodoWorkbench')
  console.log('🎯 [调试] 工作台AI建议列表元素:', !!todoListWorkbench)
  
  if (todoListWorkbench) {
    if (advs.length === 0) {
      todoListWorkbench.innerHTML = `
        <div class="ai-list-empty">
          <div class="ai-list-empty-icon">💡</div>
          <div class="ai-list-empty-text">暂无AI建议</div>
          <div class="ai-list-empty-desc">当前设备运行良好</div>
        </div>
      `
      console.log('🎯 [调试] 设置建议空状态显示')
    } else {
      todoListWorkbench.innerHTML = listHtml2
      console.log('🎯 [调试] 设置AI建议列表HTML，项目数:', advs.length)
    }
  }
  
  console.log('✅ [调试] updateAIDiagnosis 完成')
}

// 更新风机监控大面板
function updateFanMonitorBigPanel(idx) {
  const data = fanData.value[idx]
  if (!data) return
  
  // 更新左侧基本信息
  updateLeftBasicInfo(data)
  
  // 更新设备状态概览
  updateDeviceStatusOverviewSmart(data, true)
  
  // 更新风机型号信息
  updateFanModelInfo(idx)
  
  // 更新顶部监控卡片（工作台模式）
  updateTopMonitorCards(data)
  
  // 同步更新设备温度趋势模块的当前温度显示
  updateCurrentTempValues(idx)
  
  // 更新监控台模式的面板
  const elements = {
    monitorFanId2: data.id,
    monitorStatus2: data.status,
    monitorLocation2: data.location,
    monitorRpm2: data.rpm + ' <span class="param-unit">rpm</span>',
    monitorTemp2: data.temp + ' <span class="param-unit">℃</span>',
    monitorCurrent2: data.current + ' <span class="param-unit">A</span>',
    monitorPower2: data.power + ' <span class="param-unit">kW</span>',
    monitorWindSpeed2: data.windSpeed + ' <span class="param-unit">m/s</span>'
  }
  
  Object.entries(elements).forEach(([id, content]) => {
    const element = document.getElementById(id)
    if (element) {
      if (id === 'monitorStatus2') {
        element.textContent = content
        element.className = data.statusClass
      } else if (id === 'monitorFanId2' || id === 'monitorLocation2') {
        element.textContent = content
      } else {
        element.innerHTML = content
      }
    }
  })
  
  console.log(`🔄 风机监控面板和设备温度趋势已同步更新 - 风机F${idx.toString().padStart(2, '0')}`)
}

// 更新左侧基本信息
function updateLeftBasicInfo(data) {
  // 更新基本信息
  const locationLeft = document.getElementById('monitorLocationLeft')
  if (locationLeft) locationLeft.textContent = data.location
}

// 更新设备状态概览
function updateDeviceStatusOverview(data) {
  const deviceMappings = [
    { id: 'deviceStatusPitchLeft', name: '变桨系统' },
    { id: 'deviceStatusYawLeft', name: '偏航系统' },
    { id: 'deviceStatusMainBearingLeft', name: '主轴承' },
    { id: 'deviceStatusGearboxLeft', name: '齿轮箱' },
    { id: 'deviceStatusGeneratorLeft', name: '发电机' },
    { id: 'deviceStatusConverterLeft', name: '变流器' }
  ]
  
  let normalCount = 0, warningCount = 0, faultCount = 0
  
  data.devices.forEach((device, index) => {
    if (index < deviceMappings.length) {
      const mapping = deviceMappings[index]
      const element = document.getElementById(mapping.id)
      
      if (element) {
        // 更新状态样式
        element.className = 'device-status-item'
        if (device.status === '预警') {
          element.classList.add('warning')
          warningCount++
        } else if (device.status === '故障') {
          element.classList.add('fault')
          faultCount++
        } else {
          normalCount++
        }
        
        // 更新状态文本和温度
        const statusText = element.querySelector('.device-status-tag')
        const tempText = element.querySelector('.device-temp')
        
        if (statusText) {
          statusText.textContent = device.status
          statusText.className = 'device-status-tag ' + device.statusClass
        }
        if (tempText) {
          tempText.textContent = device.temp !== null ? (Number(device.temp).toFixed(1) + '℃') : '--'
        }
      }
    }
  })
  
  // 更新统计数据
  const normalCountEl = document.getElementById('normalDeviceCountLeft')
  const warningCountEl = document.getElementById('warningDeviceCountLeft')
  const faultCountEl = document.getElementById('faultDeviceCountLeft')
  
  if (normalCountEl) normalCountEl.textContent = normalCount
  if (warningCountEl) warningCountEl.textContent = warningCount
  if (faultCountEl) faultCountEl.textContent = faultCount
}

// 更新风机型号信息
function updateFanModelInfo(idx) {
  const modelInfo = fanModelInfo.value[idx]
  if (!modelInfo) return
  
  const modelNameEl = document.getElementById('fanModelNameLeftIntegrated')
  if (modelNameEl) {
    modelNameEl.textContent = modelInfo.model
  }
  
  const modelSpecsEl = document.querySelector('.model-specs-integrated')
  if (modelSpecsEl) {
    modelSpecsEl.textContent = `额定功率：${modelInfo.power} | 叶轮直径：${modelInfo.diameter}`
  }
}

// 更新监控卡片（左侧面板统一使用）
function updateTopMonitorCards(data) {
  // 只更新左侧面板的监控卡片数值
  const powerValueMonitor = document.getElementById('monitorPowerMonitor')
  const windValueMonitor = document.getElementById('monitorWindSpeedMonitor')
  const rpmValueMonitor = document.getElementById('monitorRpmMonitor')
  const tempValueMonitor = document.getElementById('monitorTempMonitor')
  
  if (powerValueMonitor) powerValueMonitor.textContent = data.power || 0
  if (windValueMonitor) windValueMonitor.textContent = data.windSpeed || '0.0'
  if (rpmValueMonitor) rpmValueMonitor.textContent = data.rpm || 0
  if (tempValueMonitor) tempValueMonitor.textContent = data.temp || '0.0'
  
  console.log(`📊 更新监控卡片显示:`)
  console.log(`   - 功率: ${data.power || 0} kW`)
  console.log(`   - 风速: ${data.windSpeed || '0.0'} m/s`)
  console.log(`   - 转速: ${data.rpm || 0} rpm`)
  console.log(`   - 温度: ${data.temp || '0.0'} ℃`)
}

// 风机型号信息数据
const fanModelInfo = ref([
  null,
  // F001~F012: WT-3.0MW-140
  ...Array(12).fill({
    model: 'WT-3.0MW-140',
    power: '3.0 MW',
    diameter: '140 m',
    hub: '90 m',
    maker: '金风科技'
  }),
  // F013~F014: Vestas V150-4.2MW
  { model: 'Vestas V150-4.2MW', power: '4.2 MW', diameter: '150 m', hub: '105 m', maker: 'Vestas' },
  { model: 'Vestas V150-4.2MW', power: '4.2 MW', diameter: '150 m', hub: '105 m', maker: 'Vestas' },
  // F015~F016: GE 2.5-132
  { model: 'GE 2.5-132', power: '2.5 MW', diameter: '132 m', hub: '85 m', maker: 'GE' },
  { model: 'GE 2.5-132', power: '2.5 MW', diameter: '132 m', hub: '85 m', maker: 'GE' },
  // F017~F018: 明阳SE172-6.45MW
  { model: '明阳SE172-6.45MW', power: '6.45 MW', diameter: '172 m', hub: '110 m', maker: '明阳智能' },
  { model: '明阳SE172-6.45MW', power: '6.45 MW', diameter: '172 m', hub: '110 m', maker: '明阳智能' },
  // F019: WT-3.0MW-140
  { model: 'WT-3.0MW-140', power: '3.0 MW', diameter: '140 m', hub: '90 m', maker: '金风科技' },
  // F020: Vestas V150-4.2MW
  { model: 'Vestas V150-4.2MW', power: '4.2 MW', diameter: '150 m', hub: '105 m', maker: 'Vestas' }
])

// 统计各型号数量
const modelCountMap = ref({})

// 初始化型号统计
function initializeModelCount() {
  const countMap = {}
  fanModelInfo.value.forEach(info => {
    if (info) countMap[info.model] = (countMap[info.model] || 0) + 1
  })
  modelCountMap.value = countMap
}

// 更新选中风机信息
function updateSelectedFanInfo(idx) {
  const info = fanModelInfo.value[idx]
  const panel = document.querySelector('.selected-fan-info-panel')
  const selectedFanInfoEl = document.getElementById('selectedFanInfo')
  
  if (!info || !selectedFanInfoEl) {
    if (selectedFanInfoEl) selectedFanInfoEl.innerHTML = ''
    if (panel) panel.classList.remove('fault', 'warning')
    return
  }
  
  // 判断当前风机状态
  const status = fanData.value[idx]?.devices?.some(dev => dev.status === '故障')
    ? 'fault'
    : (fanData.value[idx]?.devices?.some(dev => dev.status === '预警') ? 'warning' : '')

  if (panel) {
    panel.classList.remove('fault', 'warning')
    if (status) panel.classList.add(status)
  }

  selectedFanInfoEl.innerHTML = `
    <div class="fan-model-main">
      <span class="icon-turbine"></span>
      ${info.model}
      <span class="fan-model-badge">${info.power}</span>
    </div>
    <div class="fan-model-tags">
      <span class="fan-model-tag">叶轮直径：${info.diameter}</span>
      <span class="fan-model-tag">轮毂高度：${info.hub}</span>
    </div>
    <div class="fan-model-maker">
      <span class="icon-factory"></span>
      制造商：${info.maker}
    </div>
    <div style="margin-top:8px;color:#8a98b3;font-size:13px;">
      ${info.model} 型号风机共 <b>${modelCountMap.value[info.model]}</b> 台
    </div>
  `
}

// 移除旧的监控风机选择器事件设置（已统一到Vue的响应式系统中）

// 通知中心tab切换
function initWarningTabs() {
  const tabs = document.querySelectorAll('.warning-tab')
  console.log('找到的warning-tab数量:', tabs.length)
  
  tabs.forEach(function(tab) {
    tab.addEventListener('click', function() {
      console.log('点击tab:', tab.dataset.type)
      // 找到同一个panel内的其他tabs
      const parentPanel = tab.closest('.ai-analysis-panel')
      if (!parentPanel) {
        console.log('未找到ai-analysis-panel')
        return
      }
      
      const siblingTabs = parentPanel.querySelectorAll('.warning-tab')
      const warningList = parentPanel.querySelector('.ai-list-warning')
      const todoList = parentPanel.querySelector('.ai-list-todo')
      
      console.log('找到的元素:', { siblingTabs: siblingTabs.length, warningList: !!warningList, todoList: !!todoList })
      
      siblingTabs.forEach(function(t) { t.classList.remove('active') })
      tab.classList.add('active')
      if(tab.dataset.type === 'warning') {
        if (warningList) warningList.style.display = ''
        if (todoList) todoList.style.display = 'none'
      } else {
        if (warningList) warningList.style.display = 'none'
        if (todoList) todoList.style.display = ''
      }
    })
  })
}

// 设备温度24小时折线图数据
const deviceNames = ['变桨系统','偏航系统','主轴承','齿轮箱','发电机','变流器']
const deviceTempData = ref([])

// 初始化设备温度数据
function initializeDeviceTempData() {
  deviceTempData.value = Array.from({length: 21}, (_, fanId) => {
    if (fanId === 0) return null
    
    return Array.from({length: 6}, (_, deviceId) => {
      // 基础温度设置 - 修复变流器硬编码故障问题
      const baseTemps = [42, 39, 45, 58, 47, 35] // 变桨、偏航、主轴承、齿轮箱、发电机、变流器
      const baseTemp = baseTemps[deviceId]
      
      // 移除变流器硬编码故障逻辑，改为根据实际设备状态决定
      // 获取当前风机的实际设备状态
      const currentFanData = fanData.value[fanId]
      const device = currentFanData?.devices?.[deviceId]
      
      // 如果设备状态为故障且温度为null，则返回null数组
      if (device && device.status === '故障' && device.temp === null) {
        return Array.from({length: 24}, () => null)
      }
      
      // 如果有真实温度数据，使用真实数据作为基础温度
      let actualBaseTemp = baseTemp
      if (device && device.temp !== null && device.temp !== undefined && !isNaN(Number(device.temp))) {
        actualBaseTemp = Number(device.temp)
      }
      
      return Array.from({length: 24}, (_, hour) => {
        let variation = 0
        
        // 根据设备类型添加不同的温度变化模式
        switch(deviceId) {
          case 0: // 变桨系统 - 相对稳定
            variation = Math.sin(hour * Math.PI / 12) * 2 + (Math.random() - 0.5) * 3
            break
          case 1: // 偏航系统 - 白天稍高
            variation = Math.sin((hour - 6) * Math.PI / 12) * 3 + (Math.random() - 0.5) * 2
            break
          case 2: // 主轴承 - 有负载波动
            variation = Math.sin(hour * Math.PI / 8) * 4 + (Math.random() - 0.5) * 3
            break
          case 3: // 齿轮箱 - 预警状态，温度较高且有波动
            variation = Math.sin(hour * Math.PI / 6) * 6 + (Math.random() - 0.5) * 5
            if (hour > 10 && hour < 16) variation += 3 // 白天更热
            break
          case 4: // 发电机 - 跟随负载变化
            variation = Math.sin((hour - 4) * Math.PI / 10) * 5 + (Math.random() - 0.5) * 4
            break
          case 5: // 变流器 - 根据负载和环境温度变化
            variation = Math.sin((hour - 2) * Math.PI / 12) * 4 + (Math.random() - 0.5) * 3
            if (hour > 8 && hour < 18) variation += 2 // 工作时间稍高
            break
        }
        
        return Math.max(15, Math.min(85, Math.round(actualBaseTemp + variation)))
      })
    })
  })
}

// 绘制设备温度折线图
function drawDeviceTempChart(svg, data) {
  if (!svg || !data) return
  
  svg.innerHTML = ''
  const w = 600, h = 220, pad = 40
  const max = Math.max(...data)
  const min = Math.min(...data)
  const N = data.length
  
  // 坐标轴
  svg.innerHTML += `<line x1="${pad}" y1="${h-pad}" x2="${w-pad}" y2="${h-pad}" stroke="#b0b8c8" stroke-width="1.5" />`
  svg.innerHTML += `<line x1="${pad}" y1="${pad}" x2="${pad}" y2="${h-pad}" stroke="#b0b8c8" stroke-width="1.5" />`
  
  // 折线
  let points = data.map((v,i) => {
    let x = pad + i*(w-2*pad)/(N-1)
    let y = h-pad - (v-min)/(max-min+0.01)*(h-2*pad)
    return `${x},${y}`
  }).join(' ')
  svg.innerHTML += `<polyline points="${points}" fill="none" stroke="#4e8cff" stroke-width="2.5" />`
  
  // 点
  data.forEach((v,i) => {
    let x = pad + i*(w-2*pad)/(N-1)
    let y = h-pad - (v-min)/(max-min+0.01)*(h-2*pad)
    svg.innerHTML += `<circle cx="${x}" cy="${y}" r="3" fill="#4e8cff" />`
  })
  
  // Y轴刻度
  for(let i=0;i<=4;i++){
    let val = (max-(max-min)*i/4).toFixed(1)
    let y = pad + i*(h-2*pad)/4
    svg.innerHTML += `<text x="${pad-10}" y="${y+4}" font-size="13" fill="#8a98b3" text-anchor="end">${val}℃</text>`
  }
  
  // X轴刻度
  for(let i=0;i<N;i+=4){
    let x = pad + i*(w-2*pad)/(N-1)
    svg.innerHTML += `<text x="${x}" y="${h-pad+20}" font-size="13" fill="#8a98b3" text-anchor="middle">${i}时</text>`
  }
}

// 绘制迷你设备温度图表
function drawMiniDeviceTempChart(svg, data, deviceIndex) {
  if (!svg || !data) return
  
  // 处理设备故障情况（所有数据为null）
  if (data.every(val => val === null)) {
    svg.innerHTML = ''
    const rect = svg.getBoundingClientRect()
    const w = rect.width || 250
    const h = rect.height || 120
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`)
    
    // 显示故障信息
    svg.innerHTML = `
      <rect x="0" y="0" width="${w}" height="${h}" fill="rgba(239, 68, 68, 0.1)" rx="6" />
      <text x="${w/2}" y="${h/2 - 10}" font-size="14" fill="#ef4444" text-anchor="middle" font-weight="bold">设备故障</text>
      <text x="${w/2}" y="${h/2 + 10}" font-size="12" fill="#991b1b" text-anchor="middle">无数据</text>
    `
    return
  }
  
  const rect = svg.getBoundingClientRect()
  const w = rect.width || 250
  const h = rect.height || 120
  const pad = 12
  
  svg.innerHTML = ''
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`)
  
  const max = Math.max(...data)
  const min = Math.min(...data)
  const N = data.length
  
  // 动态颜色设置 - 根据实际设备状态决定颜色
  let color = '#10b981' // 默认正常 - 绿色
  let bgColor = 'rgba(16, 185, 129, 0.1)'
  
  // 获取当前风机的设备状态
  const fanIndex = parseInt(selectedMonitorFan.value.replace('F', ''))
  const currentFanData = fanData.value[fanIndex]
  const deviceData = currentFanData?.devices?.[deviceIndex]
  
  if (deviceData) {
    // 根据实际设备状态设置颜色
    switch(deviceData.status) {
      case '预警':
        color = '#f59e0b' // 预警 - 黄色
        bgColor = 'rgba(245, 158, 11, 0.1)'
        break
      case '故障':
        color = '#ef4444' // 故障 - 红色
        bgColor = 'rgba(239, 68, 68, 0.1)'
        break
      default:
        color = '#10b981' // 正常 - 绿色
        bgColor = 'rgba(16, 185, 129, 0.1)'
    }
  } else {
    // 如果没有设备数据，根据设备类型使用默认配色
    if (deviceIndex === 3) {
      // 齿轮箱通常温度较高，可能处于预警状态
      color = '#f59e0b' // 预警 - 黄色
      bgColor = 'rgba(245, 158, 11, 0.1)'
    }
  }
  
  // 网格线
  for (let i = 1; i < 4; i++) {
    const y = pad + i * (h - 2 * pad) / 4
    svg.innerHTML += `<line x1="${pad}" y1="${y}" x2="${w-pad}" y2="${y}" stroke="rgba(255,255,255,0.3)" stroke-width="0.5" />`
  }
  
  // 时间轴线
  for (let i = 0; i < N; i += 4) {
    const x = pad + i * (w - 2 * pad) / (N - 1)
    svg.innerHTML += `<line x1="${x}" y1="${pad}" x2="${x}" y2="${h-pad}" stroke="rgba(255,255,255,0.2)" stroke-width="0.5" />`
  }
  
  // 折线和填充区域
  let points = data.map((v,i) => {
    let x = pad + i*(w-2*pad)/(N-1)
    let y = h-pad - (v-min)/(max-min+0.01)*(h-2*pad)
    return `${x},${y}`
  }).join(' ')
  
  // 填充区域
  let fillPoints = `${pad},${h-pad} ${points} ${pad + (N-1)*(w-2*pad)/(N-1)},${h-pad}`
  svg.innerHTML += `<polygon points="${fillPoints}" fill="${bgColor}" />`
  
  // 折线
  svg.innerHTML += `<polyline points="${points}" fill="none" stroke="${color}" stroke-width="2" />`
  
  // 数据点
  data.forEach((v,i) => {
    if (i % 2 === 0) { // 每隔一个点显示
      let x = pad + i*(w-2*pad)/(N-1)
      let y = h-pad - (v-min)/(max-min+0.01)*(h-2*pad)
      svg.innerHTML += `<circle cx="${x}" cy="${y}" r="2.5" fill="${color}" stroke="white" stroke-width="1" />`
    }
  })
  
  // 最后一个点高亮
  if (data.length > 0) {
    let lastIndex = data.length - 1
    let x = pad + lastIndex*(w-2*pad)/(N-1)
    let y = h-pad - (data[lastIndex]-min)/(max-min+0.01)*(h-2*pad)
    svg.innerHTML += `<circle cx="${x}" cy="${y}" r="4" fill="${color}" stroke="white" stroke-width="2" opacity="0.9" />`
  }
  
  // Y轴标签
  const yLabels = [max.toFixed(0), ((max + min) / 2).toFixed(0), min.toFixed(0)]
  yLabels.forEach((label, i) => {
    const y = pad + i * (h - 2 * pad) / 2
    svg.innerHTML += `<text x="${pad - 4}" y="${y + 3}" font-size="11" fill="rgba(0,0,0,0.7)" text-anchor="end">${label}°</text>`
  })
  
  // 显示当前值和趋势
  if (data.length >= 2) {
    const current = data[data.length - 1]
    const previous = data[data.length - 2]
    const trend = current > previous ? '↗' : (current < previous ? '↘' : '→')
    const trendColor = current > previous ? '#ef4444' : (current < previous ? '#10b981' : '#6b7280')
    
    svg.innerHTML += `<text x="${w-pad}" y="16" font-size="12" fill="${trendColor}" text-anchor="end" font-weight="bold">${trend}</text>`
  }
  
  // 时间标签
  const timeLabels = ['00:00', '06:00', '12:00', '18:00', '24:00']
  timeLabels.forEach((label, i) => {
    const x = pad + i * (w - 2 * pad) / 4
    svg.innerHTML += `<text x="${x}" y="${h - 2}" font-size="11" fill="rgba(0,0,0,0.6)" text-anchor="middle">${label}</text>`
  })
}

// 更新设备温度图表
function updateDeviceTempChart(fanIdx, deviceIdx) {
  // 更新监控台模式的图表
  const svg = document.getElementById('deviceTempChart')
  if (svg && deviceTempData.value[fanIdx] && deviceTempData.value[fanIdx][deviceIdx]) {
    drawDeviceTempChart(svg, deviceTempData.value[fanIdx][deviceIdx])
  }
  // 更新工作台模式的6个小图表
  updateWorkbenchMiniCharts(fanIdx)
}

// 更新工作台迷你图表
function updateWorkbenchMiniCharts(fanIdx) {
  for (let i = 0; i < 6; i++) {
    const svg = document.getElementById(`deviceChart${i}`)
    if (svg && deviceTempData.value[fanIdx] && deviceTempData.value[fanIdx][i]) {
      drawMiniDeviceTempChart(svg, deviceTempData.value[fanIdx][i], i)
    }
  }
  
  // 更新当前温度数值显示
  updateCurrentTempValues(fanIdx)
}

// 更新当前温度数值显示
function updateCurrentTempValues(fanIdx) {
  const deviceNames = ['变桨系统', '偏航系统', '主轴承', '齿轮箱', '发电机', '变流器']
  
  // 获取当前风机的设备数据（与设备状态概览一致）
  const currentFanData = fanData.value[fanIdx]
  
  for (let i = 0; i < 6; i++) {
    const card = document.querySelector(`[data-device="${i}"]`)
    const currentEl = card?.querySelector('.device-temp-current')
    
    if (currentEl && currentFanData && currentFanData.devices && currentFanData.devices[i]) {
      // 从设备状态概览的数据源获取真实温度数据
      const deviceData = currentFanData.devices[i]
      
      // 使用与设备状态概览相同的温度显示逻辑
      if (deviceData.temp !== null && deviceData.temp !== undefined && !isNaN(Number(deviceData.temp)) && Number(deviceData.temp) > 0) {
        currentEl.textContent = `${Number(deviceData.temp).toFixed(1)}℃`
        } else {
        currentEl.textContent = '--'
      }
      
      // 同时更新设备温度卡片的状态样式，与设备状态概览保持一致
      if (card) {
        // 清除所有状态类
        card.classList.remove('warning', 'fault')
        
        // 根据设备状态添加对应的样式类
        if (deviceData.status === '预警') {
          card.classList.add('warning')
        } else if (deviceData.status === '故障') {
          card.classList.add('fault')
        }
      }
      
      console.log(`📊 更新设备温度趋势 ${deviceNames[i]}:`)
      console.log(`   - 温度: ${currentEl.textContent}`)
      console.log(`   - 状态: ${deviceData.status} (${deviceData.statusClass})`)
      
    } else if (currentEl) {
      // 如果没有设备数据，显示"--"
      currentEl.textContent = '--'
      
      // 移除状态样式
      if (card) {
        card.classList.remove('warning', 'fault')
    }
  }
  }
  
  console.log(`✅ 设备温度趋势当前温度已与设备状态概览同步 - 风机F${fanIdx.toString().padStart(2, '0')}`)
}

// 设备温度监控台tab切换（仅用于监控台模式）
function initDeviceTempTabs() {
  const tabs = document.querySelectorAll('.device-temp-tab')
  let currentDevice = 0
  let currentFan = 1
  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', function() {
      // 找到同一个panel内的其他tabs
      const parentPanel = tab.closest('.device-temp-chart-panel')
      const siblingTabs = parentPanel.querySelectorAll('.device-temp-tab')
      
      siblingTabs.forEach(t => t.classList.remove('active'))
      tab.classList.add('active')
      currentDevice = idx
      updateDeviceTempChart(currentFan, currentDevice)
    })
  })
  // 风机切换时联动
  const monitorFanSelect = document.getElementById('monitorFanSelect')
  if (monitorFanSelect) {
    monitorFanSelect.addEventListener('change', function() {
      currentFan = parseInt(this.value)
      updateDeviceTempChart(currentFan, currentDevice)
    })
  }
  // 工作台模式的风机切换联动（用于更新6个小图表）
  const workbenchFanSelect = document.getElementById('workbenchFanSelect')
  if (workbenchFanSelect) {
    workbenchFanSelect.addEventListener('change', function() {
      currentFan = parseInt(this.value.replace('F', ''))
      updateWorkbenchMiniCharts(currentFan)
    })
  }
  // 左侧风机选择器的联动
  const leftFanSelect = document.getElementById('leftFanSelect')
  if (leftFanSelect) {
    leftFanSelect.addEventListener('change', function() {
      currentFan = parseInt(this.value.replace('F', ''))
      updateWorkbenchMiniCharts(currentFan)
    })
  }
  // 初始化
  updateDeviceTempChart(currentFan, currentDevice)
  updateWorkbenchMiniCharts(currentFan)
}

// 风力发电机型号分布饼图渲染
function drawTurbinePieChart() {
  const data = [12, 8, 6, 4]
  const colors = ['#4e8cff', '#34c7be', '#f7b500', '#ff7d4e']
  const labels = ['WT-3.0MW-140', 'Vestas V150-4.2MW', 'GE 2.5-132', '明阳SE172-6.45MW']
  const total = data.reduce((a, b) => a + b, 0)
  const cx = 110, cy = 110, r = 90
  let startAngle = 0
  let svg = ''
  data.forEach((val, i) => {
    const angle = (val / total) * Math.PI * 2
    const endAngle = startAngle + angle
    const x1 = cx + r * Math.cos(startAngle - Math.PI/2)
    const y1 = cy + r * Math.sin(startAngle - Math.PI/2)
    const x2 = cx + r * Math.cos(endAngle - Math.PI/2)
    const y2 = cy + r * Math.sin(endAngle - Math.PI/2)
    const largeArc = angle > Math.PI ? 1 : 0
    const d = `M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${largeArc},1 ${x2},${y2} Z`
    svg += `<path d="${d}" fill="${colors[i]}" stroke="#fff" stroke-width="2" />`
    startAngle = endAngle
  })
  const pieChart = document.getElementById('turbinePieChart')
  if (pieChart) {
    pieChart.innerHTML = svg
  }
}

// 工作台模式饼图渲染
function drawWorkbenchTurbinePieChart() {
  const data = [12, 2, 2, 4] // 修改数据以匹配图例
  const colors = ['#4e8cff', '#34c7be', '#f7b500', '#ff7d4e']
  const labels = ['WT-3.0MW-140', 'Vestas V150-4.2MW', 'GE 2.5-132', '明阳SE172-6.45MW']
  const total = data.reduce((a, b) => a + b, 0)
  const cx = 110, cy = 110, r = 80 // 稍微小一点以适应30%宽度
  let startAngle = 0
  let svg = ''
  data.forEach((val, i) => {
    const angle = (val / total) * Math.PI * 2
    const endAngle = startAngle + angle
    const x1 = cx + r * Math.cos(startAngle - Math.PI/2)
    const y1 = cy + r * Math.sin(startAngle - Math.PI/2)
    const x2 = cx + r * Math.cos(endAngle - Math.PI/2)
    const y2 = cy + r * Math.sin(endAngle - Math.PI/2)
    const largeArc = angle > Math.PI ? 1 : 0
    const d = `M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${largeArc},1 ${x2},${y2} Z`
    svg += `<path d="${d}" fill="${colors[i]}" stroke="#fff" stroke-width="2" />`
    startAngle = endAngle
  })
  const pieChart = document.getElementById('turbinePieChartWorkbench')
  if (pieChart) {
    pieChart.innerHTML = svg
  }
}

// 获取当前风机详细信息
function getCurrentFanDetailHtml() {
  return `
    <div style="font-size:16px; color:#2563eb; font-weight:bold; margin-bottom:8px;">F001 - WT-3.0MW-140</div>
    <div>额定功率：3.0MW</div>
    <div>叶轮直径：140m</div>
    <div>轮毂高度：90m</div>
    <div>制造商：金风科技</div>
    <div>投运时间：2022-03-15</div>
    <div>地理位置：东经120.12° 北纬35.23°</div>
    <div>运行状态：<span style="color:#1abc9c;">运行中</span></div>
    <div style="margin-top:10px; color:#6b7a99;">更多参数、维护记录等可在后台查看。</div>
  `
}

// 设置风机详细信息弹窗
function setupFanInfoModal() {
  const selectedFanInfoPanel = document.getElementById('selectedFanInfoPanel')
  const fanInfoModal = document.getElementById('fanInfoModal')
  const fanInfoModalClose = document.getElementById('fanInfoModalClose')
  const fanInfoModalContent = document.getElementById('fanInfoModalContent')
  
  if (selectedFanInfoPanel && fanInfoModal && fanInfoModalClose && fanInfoModalContent) {
    // 弹窗打开
    selectedFanInfoPanel.onclick = function() {
      fanInfoModalContent.innerHTML = getCurrentFanDetailHtml()
      fanInfoModal.classList.add('active')
    }
    
    // 关闭按钮事件
    fanInfoModalClose.onclick = function() {
      fanInfoModal.classList.remove('active')
    }
    
    // 点击遮罩关闭
    fanInfoModal.onclick = function(e) {
      if (e.target === this) {
        this.classList.remove('active')
      }
    }
  }
}

// 监听风机选择变化
watch(selectedMonitorFan, () => {
  updateCurrentFanBlades()
  const fanIndex = parseInt(selectedMonitorFan.value.replace('F', ''))
  updateFanMonitorBigPanel(fanIndex)
  updateSelectedFanInfo(fanIndex)
  updateAIDiagnosis(fanIndex)
  updateDeviceTempChart(fanIndex, 0)
  // 更新工作台6个小图表
  updateWorkbenchMiniCharts(fanIndex)
})

// 模式切换相关方法
const checkMonitorMode = () => {
  // 检查是否为监控台模式（根据App.vue中的monitor-mode类来判断）
  const appContainer = document.querySelector('.min-h-screen')
  const hasMonitorMode = appContainer && appContainer.classList.contains('monitor-mode')
  isMonitorMode.value = hasMonitorMode
  console.log('检查模式状态:', hasMonitorMode ? '监控台模式' : '工作台模式')
}

const setupModeListener = () => {
  // 监听模式变化事件
  document.addEventListener('modeChanged', (event) => {
    const newMode = event.detail.mode === 'monitor'
    isMonitorMode.value = newMode
    console.log('模式变化事件:', newMode ? '监控台模式' : '工作台模式')
  })
  
  // 监听DOM变化（备用方案）
  const observer = new MutationObserver(() => {
    checkMonitorMode()
  })
  
  const appContainer = document.querySelector('.min-h-screen')
  if (appContainer) {
    observer.observe(appContainer, {
      attributes: true,
      attributeFilter: ['class']
    })
  }
}

const initializeInitialState = () => {
  // 确保初始状态与App.vue一致 - 默认为工作台模式
  isMonitorMode.value = false
  console.log('初始化状态: 工作台模式')
}

// 获取状态图标 - 与Shouye.vue颜色标准一致
const getStatusIcon = (statusClass) => {
  switch (statusClass) {
    case 'running':
      return '●' // 运行中 - 使用实心圆点
    case 'stopped':
      return '●' // 已停机 - 使用实心圆点
    case 'fault':
      return '●' // 故障 - 使用实心圆点
    case 'loading':
      return '●' // 加载中 - 使用实心圆点
    case 'error':
      return '●' // 错误 - 使用实心圆点
    default:
      return '●'
  }
}

// 定时刷新数据
let refreshTimer = null

// 数据保护定时器
let dataProtectionTimer = null

// 开始定时刷新
const startDataRefresh = async () => {
  // 立即获取一次数据
  await fetchTurbineStatus()
  await fetchTurbineInfo()
  await fetchDeviceStatusAndTemp()
  await fetchBladeData()
  
  // 数据获取完成后，立即更新当前风机的设备状态概览
  nextTick(() => {
    const fanIndex = parseInt(selectedMonitorFan.value.replace('F', ''))
    if (fanData.value[fanIndex]) {
      console.log(`🔄 初始数据加载完成，更新风机 ${selectedMonitorFan.value} 设备状态概览...`)
      updateDeviceStatusOverviewSmart(fanData.value[fanIndex], true) // 初始加载时强制更新
      
      // 同时更新监控卡片数据
      console.log(`🔄 初始数据加载完成，更新风机 ${selectedMonitorFan.value} 监控卡片数据...`)
      updateTopMonitorCards(fanData.value[fanIndex])
      
      // 初始化时保存当前数据状态，用于后续变化检测
      console.log('💾 保存初始数据状态用于变化检测...')
      lastFanStatusData.value = JSON.parse(JSON.stringify(fanStatusMap.value))
      lastFanMonitorData.value = JSON.parse(JSON.stringify(fanData.value))
      lastBladeData.value = JSON.parse(JSON.stringify(bladeData.value))
      
      // 保存各风机的设备状态数据
      for (let i = 1; i <= 20; i++) {
        if (fanData.value[i] && fanData.value[i].devices) {
          lastDeviceData.value[i] = JSON.parse(JSON.stringify(fanData.value[i].devices))
        }
      }
    }
  })
  
  // 设置定时刷新 - 每30秒刷新风机状态和设备数据，每5分钟刷新风机信息
  refreshTimer = setInterval(async () => {
    console.log('🔄 开始定时数据刷新检查...')
    
    await fetchTurbineStatus()
    await fetchDeviceStatusAndTemp() // 同时刷新设备状态
    await fetchBladeData() // 同时刷新叶片数据
    
    // 检查当前选中风机的数据是否有变化，只有变化时才更新UI
    const currentFanIndex = parseInt(selectedMonitorFan.value.replace('F', ''))
    const currentFanData = fanData.value[currentFanIndex]
    const lastFanData = lastFanMonitorData.value[currentFanIndex]
    
    if (currentFanData && hasMonitorDataChanged(currentFanData, lastFanData, selectedMonitorFan.value)) {
      // 数据有变化，更新UI
      nextTick(() => {
        console.log(`🔄 定时刷新检测到变化，更新风机 ${selectedMonitorFan.value} UI显示...`)
        updateDeviceStatusOverviewSmart(currentFanData)
        updateTopMonitorCards(currentFanData)
        updateCurrentFanBlades()
        updateWorkbenchMiniCharts(currentFanIndex)
        
        // 更新保存的数据
        lastFanMonitorData.value[currentFanIndex] = JSON.parse(JSON.stringify(currentFanData))
      })
    } else {
      console.log(`🔄 定时刷新检测：风机 ${selectedMonitorFan.value} 数据无变化，跳过UI更新`)
    }
  }, 30000) // 30秒刷新状态和设备数据
  
  // 启动数据保护机制
  dataProtectionTimer = startDataProtection()
  console.log('🛡️ 已启动数据保护机制，每5秒检查数据完整性')
}

// 停止定时刷新
const stopDataRefresh = () => {
  if (refreshTimer) {
    clearInterval(refreshTimer)
    refreshTimer = null
  }
  
  // 停止数据保护
  if (dataProtectionTimer) {
    clearInterval(dataProtectionTimer)
    dataProtectionTimer = null
    console.log('✅ 已停止数据保护机制')
  }
}

// 更新状态分布图表（通知主页）
const updateStatusDistributionChart = () => {
  try {
    console.log('🔄 开始更新状态分布图表...')
    console.log('🔍 当前风机状态映射:', fanStatusMap.value)
    
    // 计算当前风机状态统计
    const statusCounts = {
      '并网发电': 0,
      '待机状态': 0,
      '故障': 0,
      '故障停机': 0,
      '已停机': 0,
      '停机维护': 0,
      '计划维护': 0,
      '离线状态': 0
    }
    
    // 统计各种状态的风机数量
    Object.values(fanStatusMap.value).forEach(fanStatus => {
      if (fanStatus && fanStatus.dbStatus && !fanStatus.isLoading) {
        const dbStatus = fanStatus.dbStatus
        
        if (statusCounts.hasOwnProperty(dbStatus)) {
          statusCounts[dbStatus]++
        } else {
          console.warn('未知的风机状态:', dbStatus)
          statusCounts['离线状态']++
        }
      } else if (!fanStatus.isLoading) {
        statusCounts['离线状态']++
      }
    })
    
    console.log('📊 计算出的风机状态统计:', statusCounts)
    console.log('📊 是否有非零状态:', Object.values(statusCounts).some(count => count > 0))
    
    // 检查主页组件是否存在
    console.log('🔍 检查window.shouyeComponent:', !!window.shouyeComponent)
    console.log('🔍 检查updateFanStatusChart方法:', !!(window.shouyeComponent && window.shouyeComponent.updateFanStatusChart))
    
    // 通过事件通知主页更新图表
    const event = new CustomEvent('fanStatusUpdated', {
      detail: {
        statusCounts,
        fanStatusMap: fanStatusMap.value,
        source: 'fan-page',
        timestamp: new Date().toISOString()
      }
    })
    
    console.log('📡 发送fanStatusUpdated事件:', event.detail)
    
    // 触发全局事件
    window.dispatchEvent(event)
    console.log('✅ 全局事件已触发')
    
    // 如果Shouye组件存在且有更新方法，直接调用
    if (window.shouyeComponent && typeof window.shouyeComponent.updateFanStatusChart === 'function') {
      console.log('🔧 直接调用Shouye组件的updateFanStatusChart方法')
      window.shouyeComponent.updateFanStatusChart(statusCounts)
      console.log('✅ 直接调用主页图表更新方法完成')
    } else {
      console.warn('⚠️ Shouye组件或updateFanStatusChart方法不可用')
    }
    
    console.log('📡 状态分布图表更新流程完成')
    
  } catch (error) {
    console.error('❌ 更新状态分布图表失败:', error)
    console.error('❌ 错误堆栈:', error.stack)
  }
}

// 组件挂载后的初始化
onMounted(() => {
  console.log('风机监控页面已挂载')
  console.log('风机列表:', fans.value)
  console.log('当前选中风机:', selectedMonitorFan.value)
  
  // 初始化WebSocket连接
  initializeWebSocket()
  
  // 设置初始状态
  initializeInitialState()
  
  // 初始化数据
  initializeFanData()
  initializeAIData()
  initializeModelCount()
  initializeDeviceTempData()
  
  console.log('AI数据初始化完成:', aiDiagnosisData.value[1], aiAdviceData.value[1])
  console.log('风机状态映射初始化:', fanStatusMap.value)
  
  // 确保所有20个风机都有状态数据
  fans.value.forEach(fanId => {
    if (!fanStatusMap.value[fanId]) {
      fanStatusMap.value[fanId] = {
        status: '连接中',
        class: 'loading',
        dbStatus: '连接中',
        powerOutput: 0,
        efficiency: 0,
        isLoading: true
      }
    }
  })
  
  console.log('风机状态映射完善后:', fanStatusMap.value)
  
  // 初始化叶片监控 - 修复索引传递
  const initialFanIndex = parseInt(selectedMonitorFan.value.replace('F', ''))
  updateBladeMonitor(initialFanIndex)
  
  // 检查初始状态
  checkMonitorMode()
  
  // 监听模式变化
  setupModeListener()
  
  // 添加全局点击事件监听器
  document.addEventListener('click', handleClickOutside)
  
  // 测试风机选择器功能
  console.log('测试风机选择器DOM元素:')
  console.log('custom-fan-selector:', document.querySelector('.custom-fan-selector'))
  console.log('selected-fan-display:', document.querySelector('.selected-fan-display'))
  console.log('fan-dropdown-list:', document.querySelector('.fan-dropdown-list'))
  
  // 初始化风机状态UI
  nextTick(() => {
    
    // 初始化各种事件处理器
    setupModalHandlers()
    setupMenuHandlers()
    
    // 延迟初始化确保DOM完全渲染
    setTimeout(() => {
      initWarningTabs()
      initDeviceTempTabs()
      
      // 测试选择器事件绑定
      const selector = document.querySelector('.custom-fan-selector')
      const display = document.querySelector('.selected-fan-display')
      if (selector && display) {
        console.log('风机选择器DOM元素找到，事件应该已绑定')
        console.log('当前显示状态:', showFanDropdown.value)
      } else {
        console.error('风机选择器DOM元素未找到')
      }
    }, 100)
    
    setupFanInfoModal()
    
    // 初始化监控面板和AI诊断
    updateFanMonitorBigPanel(1)
    updateSelectedFanInfo(1)
    
    // 延迟执行AI诊断更新，确保DOM完全准备好
    setTimeout(() => {
      // 移除自动AI诊断更新，改为用户主动触发
      // updateAIDiagnosis(1)
      console.log('✅ AI分析模块已准备就绪，等待用户触发')
    }, 200)
    
    updateDeviceTempChart(1, 0)
    // 初始化工作台6个小图表
    updateWorkbenchMiniCharts(1)
    drawTurbinePieChart()
    drawWorkbenchTurbinePieChart()
    
    // 开始数据刷新 - 现在主要依赖WebSocket，减少定时刷新频率
    startDataRefresh()
  })
})

// 组件卸载时清理
onUnmounted(() => {
  console.log('风机监控页面即将卸载')
  
  // 清理WebSocket连接
  if (socket) {
    console.log('🔌 断开风机详情页WebSocket连接')
    socket.disconnect()
    socket = null
  }
  
  // 移除事件监听
  document.removeEventListener('click', handleClickOutside)
  
  // 停止数据刷新
  stopDataRefresh()
})

// 监听选中风机变化，实时更新数据
watch(selectedMonitorFan, (newFanId) => {
  console.log('选中风机变更为:', newFanId)
  // 可以在这里添加特定风机的详细数据获取逻辑
})

// 测试风机选择功能
const testFanSelection = () => {
  console.log('=== 风机选择功能测试 ===')
  console.log('1. 风机列表:', fans.value)
  console.log('2. 当前选中风机:', selectedMonitorFan.value)
  console.log('3. 风机状态映射:', fanStatusMap.value)
  console.log('4. 测试信息:')
  console.log('   - 总风机数量:', fans.value.length)
  console.log('   - 状态映射数量:', Object.keys(fanStatusMap.value).length)
  console.log('   - 选择器DOM:', document.querySelector('.simple-fan-selector'))
  
  // 测试切换到不同风机
  const testFans = ['F01', 'F05', 'F10', 'F15', 'F20']
  testFans.forEach((fanId, index) => {
    setTimeout(() => {
      if (fans.value.includes(fanId)) {
        console.log(`测试切换到风机: ${fanId}`)
        selectedMonitorFan.value = fanId
        selectFan(fanId)
      }
    }, index * 1000)
  })
  
  alert(`测试开始！请查看控制台输出，系统将自动测试切换风机 ${testFans.join(', ')}`)
}

// 获取特定风机的完整信息
const fetchTurbineCompleteInfo = async (turbineId) => {
  try {
    console.log(`🔍 开始获取风机 ${turbineId} 的完整信息...`)
    
    const turbineCompleteData = await deviceStatusAPI.getTurbineCompleteInfo(turbineId)
    console.log(`📡 风机 ${turbineId} 完整信息API响应:`, turbineCompleteData)
    
    if (turbineCompleteData) {
      // 更新基本信息
      if (turbineCompleteData.basic_info) {
        const basicInfo = turbineCompleteData.basic_info
        const fanId = basicInfo.turbine_id
        
        if (fanInfoMap.value[fanId]) {
          fanInfoMap.value[fanId] = {
            ...fanInfoMap.value[fanId],
            model: basicInfo.model || fanInfoMap.value[fanId].model,
            capacity: basicInfo.capacity ? basicInfo.capacity * 1000 : fanInfoMap.value[fanId].capacity,
            manufacturer: basicInfo.manufacturer || fanInfoMap.value[fanId].manufacturer,
            installDate: basicInfo.installation_date || fanInfoMap.value[fanId].installDate,
            location: basicInfo.location || fanInfoMap.value[fanId].location
          }
        }
      }
      
      // 更新当前状态
      if (turbineCompleteData.current_status) {
        const currentStatus = turbineCompleteData.current_status
        const fanId = turbineId
        
        if (fanStatusMap.value[fanId]) {
          const dbStatus = currentStatus.status || fanStatusMap.value[fanId].dbStatus
          const powerOutput = Number(currentStatus.power_output) || fanStatusMap.value[fanId].powerOutput
          
          let displayStatus = fanStatusMap.value[fanId].status
          let cssClass = fanStatusMap.value[fanId].class
          
          switch(dbStatus) {
            case '并网发电':
              displayStatus = '运行中'
              cssClass = 'running'
              break
            case '故障':
            case '故障停机':
              displayStatus = '故障'
              cssClass = 'fault'
              break
            case '已停机':
            case '停机维护':
              displayStatus = '已停机'
              cssClass = 'stopped'
              break
            case '待机状态':
            default:
              displayStatus = '待机'
              cssClass = 'stopped'
              break
          }
          
          fanStatusMap.value[fanId] = {
            ...fanStatusMap.value[fanId],
            status: displayStatus,
            class: cssClass,
            dbStatus: dbStatus,
            powerOutput: powerOutput,
            efficiency: Math.round(turbineCompleteData.device_health_summary?.health_percentage || fanStatusMap.value[fanId].efficiency),
            healthPercentage: turbineCompleteData.device_health_summary?.health_percentage || fanStatusMap.value[fanId].healthPercentage
          }
        }
      }
      
      // 更新设备详情
      if (turbineCompleteData.device_details) {
        const fanIndex = parseInt(turbineId.replace('F', ''))
        
        if (fanIndex >= 1 && fanIndex <= 20) {
          const deviceMapping = {
            'pitch_system': { label: '变桨系统', index: 0 },
            'yaw_system': { label: '偏航系统', index: 1 },
            'main_bearing': { label: '主轴承', index: 2 },
            'gearbox': { label: '齿轮箱', index: 3 },
            'generator': { label: '发电机', index: 4 },
            'converter': { label: '变流器', index: 5 }
          }
          
          // 确保fanData存在
          if (!fanData.value[fanIndex]) {
            fanData.value[fanIndex] = {
              id: turbineId,
              status: '运行中',
              statusClass: 'status-running',
              location: `东经${(120+Math.random()).toFixed(2)}° 北纬${(35+Math.random()).toFixed(2)}°`,
              rpm: 1200,
              temp: 45,
              current: 15,
              power: 800,
              windSpeed: 8.5,
              alarm: '无',
              devices: []
            }
          }
          
          // 初始化devices数组
          if (!fanData.value[fanIndex].devices || fanData.value[fanIndex].devices.length === 0) {
            fanData.value[fanIndex].devices = [
              { label: '变桨系统', status: '正常', statusClass: 'running', temp: 42 },
              { label: '偏航系统', status: '正常', statusClass: 'running', temp: 39 },
              { label: '主轴承', status: '正常', statusClass: 'running', temp: 45 },
              { label: '齿轮箱', status: '预警', statusClass: 'warning', temp: 58 },
              { label: '发电机', status: '正常', statusClass: 'running', temp: 47 },
              { label: '变流器', status: '故障', statusClass: 'fault', temp: null }
            ]
          }
          
          // 更新设备状态
          Object.entries(deviceMapping).forEach(([apiKey, deviceInfo]) => {
            const deviceData = turbineCompleteData.device_details[apiKey]
            if (deviceData && fanData.value[fanIndex].devices[deviceInfo.index]) {
              const status = deviceData.status || '正常'
              let statusClass = 'running'
              
              switch(status) {
                case '预警':
                  statusClass = 'warning'
                  break
                case '故障':
                  statusClass = 'fault'
                  break
                case '停机':
                  statusClass = 'stopped'
                  break
                default:
                  statusClass = 'running'
              }
              
              fanData.value[fanIndex].devices[deviceInfo.index] = {
                label: deviceInfo.label,
                status: status,
                statusClass: statusClass,
                temp: deviceData.temperature || null
              }
            }
          })
        }
      }
      
      console.log(`✅ 风机 ${turbineId} 完整信息更新完成`)
      
      // 更新UI显示
      nextTick(() => {
        const fanIndex = parseInt(turbineId.replace('F', ''))
        updateFanMonitorBigPanel(fanIndex)
        updateSelectedFanInfo(fanIndex)
      })
    }
    
  } catch (error) {
    console.error(`❌ 获取风机 ${turbineId} 完整信息异常:`, error)
    console.log('🎭 保持使用现有数据')
  }
}

// 专门检测风机关键监控数据变化的函数
const hasMonitorDataChanged = (newFanData, oldFanData, fanId) => {
  if (!newFanData || !oldFanData) return true
  
  // 检查关键监控参数
  const keyFields = ['power', 'windSpeed', 'rpm', 'temp', 'status']
  const deviceChanges = []
  
  for (const field of keyFields) {
    if (newFanData[field] !== oldFanData[field]) {
      console.log(`📊 ${fanId} ${field} 发生变化: ${oldFanData[field]} → ${newFanData[field]}`)
      return true
    }
  }
  
  // 检查设备状态变化
  if (newFanData.devices && oldFanData.devices) {
    for (let i = 0; i < newFanData.devices.length; i++) {
      const newDevice = newFanData.devices[i]
      const oldDevice = oldFanData.devices[i]
      
      if (!oldDevice) continue
      
      if (newDevice.status !== oldDevice.status || 
          newDevice.temp !== oldDevice.temp) {
        console.log(`📊 ${fanId} 设备 ${newDevice.label} 发生变化:`)
        console.log(`   状态: ${oldDevice.status} → ${newDevice.status}`)
        console.log(`   温度: ${oldDevice.temp} → ${newDevice.temp}`)
        return true
      }
    }
  }
  
  return false
}

// 调试函数：显示数据变化检测状态
const debugDataChangeDetection = () => {
  console.log('=== 数据变化检测状态 ===')
  console.log('1. 上次保存的风机状态数据键数量:', Object.keys(lastFanStatusData.value).length)
  console.log('2. 上次保存的监控数据数量:', Object.keys(lastFanMonitorData.value).length)
  console.log('3. 上次保存的叶片数据数量:', Object.keys(lastBladeData.value).length)
  console.log('4. 当前选中风机:', selectedMonitorFan.value)
  
  const currentFanIndex = parseInt(selectedMonitorFan.value.replace('F', ''))
  const currentFanData = fanData.value[currentFanIndex]
  const lastFanData = lastFanMonitorData.value[currentFanIndex]
  
  console.log('5. 当前风机数据存在:', !!currentFanData)
  console.log('6. 上次风机数据存在:', !!lastFanData)
  
  if (currentFanData && lastFanData) {
    const hasChanges = hasMonitorDataChanged(currentFanData, lastFanData, selectedMonitorFan.value)
    console.log('7. 数据是否发生变化:', hasChanges)
    
    // 显示关键数据对比
    console.log('8. 关键数据对比:')
    const keyFields = ['power', 'windSpeed', 'rpm', 'temp', 'status']
    keyFields.forEach(field => {
      console.log(`   ${field}: ${lastFanData[field]} → ${currentFanData[field]}`)
    })
    
    // 显示设备状态对比
    console.log('9. 设备状态对比:')
    const lastDevices = lastDeviceData.value[currentFanIndex]
    if (currentFanData.devices && lastDevices) {
      const deviceHasChanges = hasDeviceStatusChanged(currentFanData.devices, lastDevices, selectedMonitorFan.value)
      console.log(`   设备状态是否发生变化: ${deviceHasChanges}`)
      
      currentFanData.devices.forEach((device, index) => {
        const lastDevice = lastDevices[index]
        if (lastDevice) {
          console.log(`   ${device.label}: 状态 ${lastDevice.status} → ${device.status}, 温度 ${lastDevice.temp} → ${device.temp}`)
        }
      })
    } else {
      console.log('   无设备状态历史数据进行对比')
    }
  }
  
  console.log('=== 数据变化检测状态结束 ===')
  
  alert('数据变化检测状态已输出到控制台，请查看 F12 开发者工具的 Console 选项卡')
}

// 专门检测设备状态概览数据变化的函数
const hasDeviceStatusChanged = (newDevices, oldDevices, fanId) => {
  if (!newDevices || !oldDevices) return true
  
  if (newDevices.length !== oldDevices.length) {
    console.log(`📊 ${fanId} 设备数量发生变化: ${oldDevices.length} → ${newDevices.length}`)
    return true
  }
  
  for (let i = 0; i < newDevices.length; i++) {
    const newDevice = newDevices[i]
    const oldDevice = oldDevices[i]
    
    if (!oldDevice) continue
    
    // 检查设备状态变化
    if (newDevice.status !== oldDevice.status) {
      console.log(`📊 ${fanId} 设备 ${newDevice.label} 状态变化: ${oldDevice.status} → ${newDevice.status}`)
      return true
    }
    
    // 检查设备温度变化
    if (newDevice.temp !== oldDevice.temp) {
      console.log(`📊 ${fanId} 设备 ${newDevice.label} 温度变化: ${oldDevice.temp} → ${newDevice.temp}`)
      return true
    }
    
    // 检查设备状态样式变化
    if (newDevice.statusClass !== oldDevice.statusClass) {
      console.log(`📊 ${fanId} 设备 ${newDevice.label} 状态样式变化: ${oldDevice.statusClass} → ${newDevice.statusClass}`)
      return true
    }
  }
  
  return false
}

// 智能更新设备状态概览（带变化检测）
const updateDeviceStatusOverviewSmart = (data, forceUpdate = false) => {
  if (!data || !data.devices) {
    console.log('⚠️ 设备数据不存在，跳过更新')
    return
  }
  
  const fanIndex = parseInt(data.id.replace('F', ''))
  const lastDevices = lastDeviceData.value[fanIndex]
  
  // 检查设备状态是否发生变化
  if (!forceUpdate && lastDevices && !hasDeviceStatusChanged(data.devices, lastDevices, data.id)) {
    console.log(`📊 ${data.id} 设备状态概览无变化，跳过UI更新`)
    return
  }
  
  console.log(`📊 ${data.id} 设备状态概览发生变化，更新UI`)
  
  // 调用原始的更新函数
  updateDeviceStatusOverview(data)
  
  // 同时更新设备温度趋势模块的当前温度显示，保持数据一致
  updateCurrentTempValues(fanIndex)
  
  // 保存当前设备状态用于下次对比
  lastDeviceData.value[fanIndex] = JSON.parse(JSON.stringify(data.devices))
  
  console.log(`💾 已保存 ${data.id} 设备状态数据用于下次对比`)
  console.log(`🔄 已同步更新设备温度趋势模块的当前温度显示`)
}



// 数据保护和恢复机制
const protectDeviceData = () => {
  // 检查是否有设备数据被意外重置为模拟数据
  for (let i = 1; i <= 20; i++) {
    if (fanData.value[i] && fanData.value[i].devices) {
      const currentDevices = fanData.value[i].devices
      const lastDevices = lastDeviceData.value[i]
      
      if (lastDevices && lastDevices.length > 0) {
        // 检查是否所有设备都被重置为默认的模拟数据模式
        const allDevicesReset = currentDevices.every(device => {
          // 检查是否是典型的模拟数据特征（随机温度范围）
          return device.temp && device.temp >= 38 && device.temp <= 58 && 
                 ['正常', '预警', '故障'].includes(device.status)
        })
        
        if (allDevicesReset && lastDevices.some(device => device.temp === null || device.temp < 38 || device.temp > 58)) {
          console.warn(`⚠️ 检测到风机 F${i.toString().padStart(2, '0')} 设备数据可能被模拟数据覆盖，尝试恢复...`)
          
          // 恢复真实的设备数据
          fanData.value[i].devices = JSON.parse(JSON.stringify(lastDevices))
          
          console.log(`🔄 已恢复风机 F${i.toString().padStart(2, '0')} 的真实设备数据`)
        }
      }
    }
  }
}

// 定期检查数据完整性
const startDataProtection = () => {
  return setInterval(() => {
    protectDeviceData()
  }, 5000) // 每5秒检查一次
}

// AI分析触发相关函数 - 重写版本
const aiDiagnosis = ref({
  loading: false,
  result: null,
  error: null
})

/**
 * 获取AI诊断和建议 - 核心方法
 * @param {string} turbineId - 风机编号
 * @returns {Promise} 诊断结果
 */
const fetchAIDiagnosis = async (turbineId) => {
  aiDiagnosis.value.loading = true
  aiDiagnosis.value.error = null
  
  try {
    console.log(`🤖 开始获取风机 ${turbineId} 的AI诊断...`)
    
    const response = await aiDiagnosisAPI.getByTurbineId(turbineId)
    
    // 🔥 适配后端实际返回格式：直接从 response 取值，兼容包裹和扁平结构
    aiDiagnosis.value.result = response
    
    // 提取核心数据 - 兼容扁平和包裹结构
    const aiDiagnosisResult = response.ai_diagnosis || response.data?.ai_diagnosis || {}
    const diagnosis = aiDiagnosisResult.diagnosis || response.diagnosis || []
    const recommendations = aiDiagnosisResult.suggestions || response.recommendations || response.data?.recommendations || []
    const dataSummary = response.data_summary || response.data?.dataSummary || response.dataSummary || {}
    const tokenUsage = response.token_usage || response.data?.tokenUsage || response.tokenUsage
    
    console.log('🧠 AI诊断:', diagnosis)
    console.log('💡 建议:', recommendations)
    console.log('📊 数据摘要:', dataSummary)
    console.log('🪙 Token使用:', tokenUsage)
    
    return {
      success: true,
      diagnosis,
      suggestions: recommendations, // 保持兼容性
      recommendations,
      healthPercentage: dataSummary?.health_percentage,
      problemCount: dataSummary?.problem_count,
      alertCount: dataSummary?.alert_count,
      currentStatus: dataSummary?.current_status,
      timestamp: response.timestamp || response.data?.timestamp || response.analysis_time,
      tokenUsage
    }
    
  } catch (error) {
    console.error('❌ AI诊断失败:', error)
    
    let errorMessage = '获取AI诊断失败'
    
    if (error.response) {
      const status = error.response.status
      switch (status) {
        case 404:
          errorMessage = `风机 ${turbineId} 不存在或无数据`
          break
        case 503:
          errorMessage = 'AI诊断服务暂时不可用'
          break
        case 500:
          errorMessage = 'AI诊断服务内部错误'
          break
        case 400:
          errorMessage = '请求参数错误，请检查风机编号格式'
          break
        default:
          errorMessage = error.response.data?.error || `请求失败 (${status})`
      }
    } else if (error.request) {
      errorMessage = '网络连接失败，请检查服务器状态'
    } else {
      errorMessage = error.message
    }
    
    aiDiagnosis.value.error = errorMessage
    
    return {
      success: false,
      error: errorMessage
    }
    
  } finally {
    aiDiagnosis.value.loading = false
  }
}

/**
 * 快速获取AI诊断 - 简化版本
 * @param {string} turbineId - 风机编号
 */
const getAIDiagnosis = async (turbineId) => {
  const result = await fetchAIDiagnosis(turbineId)
  
  if (result.success) {
    // 诊断成功，处理结果
    handleDiagnosisSuccess(result)
  } else {
    // 诊断失败，处理错误
    handleDiagnosisError(result.error)
  }
  
  return result
}

/**
 * 处理诊断成功
 */
const handleDiagnosisSuccess = (result) => {
  console.log('🎯 [调试] handleDiagnosisSuccess 收到的 result:', result)
  
  // 🔥 修复：先解构，然后重新赋值给let变量
  let { diagnosis, recommendations, healthPercentage, problemCount, alertCount, currentStatus } = result
  
  console.log('🎯 [调试] 解构后的数据:')
  console.log('  - diagnosis:', diagnosis)
  console.log('  - recommendations:', recommendations)
  console.log('  - healthPercentage:', healthPercentage)
  
  // 数据验证 - 现在可以正确修改变量
  if (!diagnosis || !Array.isArray(diagnosis)) {
    console.warn('⚠️ diagnosis 数据无效，使用默认数据')
    diagnosis = []
  }
  if (!recommendations || !Array.isArray(recommendations)) {
    console.warn('⚠️ recommendations 数据无效，使用默认数据')
    recommendations = []
  }
  
  console.log(`✅ AI诊断完成! 健康度: ${healthPercentage}%`)
  console.log(`📋 问题设备: ${problemCount}个, 近期告警: ${alertCount}条, 当前状态: ${currentStatus}`)
  
  // 更新前端数据结构
  const fanIndex = parseInt(selectedMonitorFan.value.replace('F', ''))
  
  // 确保数组已初始化
  if (!aiDiagnosisData.value[fanIndex]) {
    aiDiagnosisData.value[fanIndex] = []
  }
  if (!aiAdviceData.value[fanIndex]) {
    aiAdviceData.value[fanIndex] = []
  }
  
  // 🔥 修复：对于字符串数组，直接使用字符串内容
  // 后端返回的是字符串数组，不是对象数组
  aiDiagnosisData.value[fanIndex] = diagnosis.map((item, index) => {
    console.log(`🎯 [调试] 处理诊断项 ${index}:`, item)
    // 如果item是字符串，直接使用；如果是对象，使用对象的属性
    if (typeof item === 'string') {
      return {
        title: `诊断 ${index + 1}`,
        desc: item,
        time: 'AI分析',
        severity: 'info',
        deviceName: '综合分析',
        confidence: 0.85
      }
    } else {
      return {
        title: item?.title || `诊断 ${index + 1}`,
        desc: item?.desc || item?.description || '暂无详细描述',
        time: item?.time || 'AI分析',
        severity: item?.severity || 'info',
        deviceName: item?.deviceName || item?.device_name || '综合分析',
        confidence: item?.confidence || 0.85
      }
    }
  })
  
  // 🔥 修复：对于字符串数组，直接使用字符串内容
  aiAdviceData.value[fanIndex] = recommendations.map((item, index) => {
    console.log(`🎯 [调试] 处理建议项 ${index}:`, item)
    // 如果item是字符串，直接使用；如果是对象，使用对象的属性
    if (typeof item === 'string') {
      return {
        title: `建议 ${index + 1}`,
        desc: item,
        time: 'AI建议',
        priority: 'normal',
        deviceName: '维护计划',
        estimatedTime: '待评估'
      }
    } else {
      return {
        title: item?.title || `建议 ${index + 1}`,
        desc: item?.desc || item?.description || '暂无详细描述',
        time: item?.time || 'AI建议',
        priority: item?.priority || 'normal',
        deviceName: item?.deviceName || item?.device_name || '维护计划',
        estimatedTime: item?.estimatedTime || item?.estimated_time
      }
    }
  })
  
  console.log('🎯 [调试] 最终处理后的数据:')
  console.log('  - aiDiagnosisData[fanIndex]:', aiDiagnosisData.value[fanIndex])
  console.log('  - aiAdviceData[fanIndex]:', aiAdviceData.value[fanIndex])
  
  // 分析完成，显示结果
  aiDiagnosisFrozen.value = true
  aiAnalysisTriggered.value = true
  
  // 延迟更新显示，避免无限刷新
  nextTick(() => {
    console.log('🎯 [调试] 准备更新AI诊断显示')
    updateAIDiagnosis(fanIndex, true) // 强制渲染
    // 渲染完成后再冻结，确保数据能显示
    aiDiagnosisFrozen.value = true
  })
  
  console.log('✅ AI诊断数据已更新到界面')
}

/**
 * 处理诊断错误
 */
const handleDiagnosisError = (error) => {
  console.error('❌ 诊断错误:', error)
  
  let errorTitle = 'AI诊断失败'
  let errorMessage = error
  let suggestions = []
  
  // 专门处理超时错误
  if (error.includes('超时') || error.includes('timeout')) {
    errorTitle = '⏰ AI诊断处理超时'
    errorMessage = 'AI分析处理时间超过2分钟，请稍后重试'
    suggestions = [
      '1. 后端AI服务可能正在处理大量请求',
      '2. 检查后端服务器资源是否充足',
      '3. 确认AI模型服务是否正常运行',
      '4. 稍后重试或联系系统管理员'
    ]
  } else if (error.includes('网络') || error.includes('连接')) {
    errorTitle = '🌐 网络连接错误'
    errorMessage = '无法连接到AI诊断服务'
    suggestions = [
      '1. 检查网络连接是否正常',
      '2. 确认后端服务是否正在运行',
      '3. 检查防火墙设置',
      '4. 尝试刷新页面后重试'
    ]
  } else if (error.includes('404')) {
    errorTitle = '🔍 服务未找到'
    errorMessage = 'AI诊断接口不存在'
    suggestions = [
      '1. 确认后端API路由配置正确',
      '2. 检查后端服务版本是否支持AI诊断',
      '3. 联系开发人员检查接口实现'
    ]
  } else if (error.includes('500')) {
    errorTitle = '🔧 服务器内部错误'
    errorMessage = '后端AI诊断服务出现错误'
    suggestions = [
      '1. 检查后端服务器日志',
      '2. 确认AI模型服务状态',
      '3. 检查数据库连接',
      '4. 稍后重试或联系系统管理员'
    ]
  } else {
    suggestions = [
      '1. 检查后端服务是否正常运行',
      '2. 确认网络连接是否正常',
      '3. 验证风机编号是否正确',
      '4. 查看浏览器控制台获取详细错误信息'
    ]
  }
  
  // 构建完整的错误提示
  const fullErrorMessage = `${errorTitle}\n\n${errorMessage}\n\n建议解决方案：\n${suggestions.join('\n')}`
  
  // 显示用户友好的错误信息
  alert(fullErrorMessage)
  
  // 重置AI分析状态
  aiAnalysisTriggered.value = false
  
  console.log('🔧 错误处理完成，AI分析状态已重置')
}

/**
 * 格式化诊断类型
 * @param {number} index - 诊断索引
 */
const formatDiagnosisType = (index) => {
  const types = [
    { icon: '🔧', label: '设备状态分析' },
    { icon: '⚡', label: '运行性能评估' },
    { icon: '🌡️', label: '温度状况检查' },
    { icon: '🚨', label: '告警情况分析' },
    { icon: '📊', label: '数据趋势分析' },
    { icon: '🎯', label: '效率优化分析' }
  ]
  return types[index] || { icon: '📋', label: `AI诊断 ${index + 1}` }
}

/**
 * 获取健康度状态
 * @param {number} percentage - 健康度百分比
 */
const getHealthStatus = (percentage) => {
  if (percentage >= 90) {
    return { type: 'success', text: '健康', color: '#67C23A', icon: '✅' }
  } else if (percentage >= 70) {
    return { type: 'warning', text: '注意', color: '#E6A23C', icon: '⚠️' }
  } else {
    return { type: 'danger', text: '异常', color: '#F56C6C', icon: '❌' }
  }
}

/**
 * 🔥 新版本：主要的AI分析触发函数 - 使用当前界面实时数据
 */
const triggerAIAnalysis = async () => {
  // 重新分析，先解冻面板
  aiDiagnosisFrozen.value = false
  console.log('🚀 [新版AI分析] 开始基于当前界面实时数据的AI设备分析...')
  aiAnalysisLoading.value = true
  
  try {
    const currentTurbineId = selectedMonitorFan.value
    console.log(`🔍 [新版AI分析] 正在为风机 ${currentTurbineId} 进行基于实时数据的AI诊断...`)
    
    // 🔥 核心改动：使用新的基于实时数据的AI诊断方法
    const result = await getAIDiagnosisWithRealTimeData(currentTurbineId)
    
    if (!result.success) {
      throw new Error(result.error)
    }
    
    console.log(`🎉 [新版AI分析] 风机 ${currentTurbineId} 基于实时数据的AI分析完成`)
    console.log(`📊 [新版AI分析] 使用的数据源: 当前界面实时数据`)
    console.log(`📋 [新版AI分析] 数据来源详情:`, result.sourceData)
    
  } catch (error) {
    console.error('❌ [新版AI分析] 基于实时数据的AI分析触发失败:', error)
    // 错误已经在 handleDiagnosisError 中处理了
    
  } finally {
    aiAnalysisLoading.value = false
  }
}

const resetAIAnalysis = () => {
  console.log('🔄 重置AI分析状态')
  aiAnalysisTriggered.value = false
  aiAnalysisLoading.value = false
}

// 设备温度详情弹窗相关函数
const openDeviceTempModal = (deviceIndex) => {
  console.log(`🔍 打开设备温度详情弹窗，设备索引: ${deviceIndex}`)
  
  const fanIndex = parseInt(selectedMonitorFan.value.replace('F', ''))
  const deviceData = deviceTempData.value[fanIndex]
  
  if (!deviceData || !deviceData[deviceIndex]) {
    console.warn('设备温度数据不存在')
    return
  }
  
  selectedDeviceIndex.value = deviceIndex
  selectedDeviceName.value = deviceNames[deviceIndex]
  selectedDeviceForModal.value = deviceData[deviceIndex]
  deviceTempModalVisible.value = true
  
  // 等待弹窗渲染完成后绘制图表
  nextTick(() => {
    drawDetailedDeviceTempChart()
  })
}

const closeDeviceTempModal = () => {
  console.log('❌ 关闭设备温度详情弹窗')
  deviceTempModalVisible.value = false
  selectedDeviceForModal.value = null
  selectedDeviceIndex.value = 0
  selectedDeviceName.value = ''
}

// 绘制详细的设备温度图表
const drawDetailedDeviceTempChart = () => {
  const svg = document.getElementById('detailedDeviceTempChart')
  if (!svg || !selectedDeviceForModal.value) return
  
  const data = selectedDeviceForModal.value
  const deviceIndex = selectedDeviceIndex.value
  
  svg.innerHTML = ''
  const w = 800, h = 400, pad = 60
  
  // 处理变流器故障情况（所有数据为null）
  if (deviceIndex === 5 && data.every(val => val === null)) {
    svg.innerHTML = `
      <rect x="0" y="0" width="${w}" height="${h}" fill="rgba(239, 68, 68, 0.1)" rx="12" />
      <text x="${w/2}" y="${h/2 - 20}" font-size="24" fill="#ef4444" text-anchor="middle" font-weight="bold">设备故障</text>
      <text x="${w/2}" y="${h/2 + 10}" font-size="18" fill="#991b1b" text-anchor="middle">该设备当前处于故障状态，无温度数据</text>
      <text x="${w/2}" y="${h/2 + 40}" font-size="16" fill="#7f1d1d" text-anchor="middle">请联系维护人员进行检修</text>
    `
    return
  }
  
  const max = Math.max(...data)
  const min = Math.min(...data)
  const N = data.length
  
  // 设置设备特定的颜色
  let primaryColor = '#10b981' // 正常 - 绿色
  let secondaryColor = 'rgba(16, 185, 129, 0.2)'
  let lineColor = '#059669'
  
  if (deviceIndex === 3) { // 齿轮箱预警
    primaryColor = '#f59e0b'
    secondaryColor = 'rgba(245, 158, 11, 0.2)'
    lineColor = '#d97706'
  }
  
  // 背景网格
  for (let i = 0; i <= 10; i++) {
    const y = pad + i * (h - 2 * pad) / 10
    svg.innerHTML += `<line x1="${pad}" y1="${y}" x2="${w-pad}" y2="${y}" stroke="rgba(0,0,0,0.1)" stroke-width="1" stroke-dasharray="2,2" />`
  }
  
  for (let i = 0; i <= 24; i += 2) {
    const x = pad + i * (w - 2 * pad) / 24
    svg.innerHTML += `<line x1="${x}" y1="${pad}" x2="${x}" y2="${h-pad}" stroke="rgba(0,0,0,0.1)" stroke-width="1" stroke-dasharray="2,2" />`
  }
  
  // 坐标轴
  svg.innerHTML += `<line x1="${pad}" y1="${h-pad}" x2="${w-pad}" y2="${h-pad}" stroke="#374151" stroke-width="2" />`
  svg.innerHTML += `<line x1="${pad}" y1="${pad}" x2="${pad}" y2="${h-pad}" stroke="#374151" stroke-width="2" />`
  
  // 填充区域
  let fillPoints = `${pad},${h-pad}`
  data.forEach((v, i) => {
    let x = pad + i * (w - 2 * pad) / (N - 1)
    let y = h - pad - (v - min) / (max - min + 0.01) * (h - 2 * pad)
    fillPoints += ` ${x},${y}`
  })
  fillPoints += ` ${pad + (N-1) * (w - 2 * pad) / (N - 1)},${h-pad}`
  svg.innerHTML += `<polygon points="${fillPoints}" fill="${secondaryColor}" />`
  
  // 折线
  let points = data.map((v, i) => {
    let x = pad + i * (w - 2 * pad) / (N - 1)
    let y = h - pad - (v - min) / (max - min + 0.01) * (h - 2 * pad)
    return `${x},${y}`
  }).join(' ')
  svg.innerHTML += `<polyline points="${points}" fill="none" stroke="${lineColor}" stroke-width="3" />`
  
  // 数据点
  data.forEach((v, i) => {
    let x = pad + i * (w - 2 * pad) / (N - 1)
    let y = h - pad - (v - min) / (max - min + 0.01) * (h - 2 * pad)
    
    // 高亮关键时间点
    if (i % 2 === 0) {
      svg.innerHTML += `<circle cx="${x}" cy="${y}" r="5" fill="${primaryColor}" stroke="white" stroke-width="2" />`
      // 显示温度值
      svg.innerHTML += `<text x="${x}" y="${y - 12}" font-size="12" fill="#374151" text-anchor="middle" font-weight="bold">${v}°</text>`
    } else {
      svg.innerHTML += `<circle cx="${x}" cy="${y}" r="3" fill="${lineColor}" />`
    }
  })
  
  // Y轴刻度和标签
  for (let i = 0; i <= 10; i++) {
    let val = (max - (max - min) * i / 10).toFixed(1)
    let y = pad + i * (h - 2 * pad) / 10
    svg.innerHTML += `<text x="${pad - 12}" y="${y + 4}" font-size="14" fill="#374151" text-anchor="end" font-weight="500">${val}℃</text>`
  }
  
  // X轴刻度和标签
  for (let i = 0; i <= 24; i += 2) {
    let x = pad + i * (w - 2 * pad) / 24
    svg.innerHTML += `<text x="${x}" y="${h - pad + 25}" font-size="14" fill="#374151" text-anchor="middle" font-weight="500">${i}:00</text>`
  }
  
  // 图表标题
  svg.innerHTML += `<text x="${w/2}" y="30" font-size="18" fill="#1f2937" text-anchor="middle" font-weight="bold">${selectedDeviceName.value} - 24小时温度变化趋势</text>`
  
  // 温度统计信息
  const avgTemp = (data.reduce((a, b) => a + b, 0) / data.length).toFixed(1)
  const maxTemp = Math.max(...data)
  const minTemp = Math.min(...data)
  
  // 统计信息背景
  svg.innerHTML += `<rect x="${w - 200}" y="50" width="180" height="80" fill="rgba(255, 255, 255, 0.9)" stroke="${primaryColor}" stroke-width="1" rx="8" />`
  svg.innerHTML += `<text x="${w - 110}" y="70" font-size="14" fill="#1f2937" text-anchor="middle" font-weight="bold">温度统计</text>`
  svg.innerHTML += `<text x="${w - 110}" y="90" font-size="12" fill="#6b7280" text-anchor="middle">最高: ${maxTemp}℃</text>`
  svg.innerHTML += `<text x="${w - 110}" y="105" font-size="12" fill="#6b7280" text-anchor="middle">最低: ${minTemp}℃</text>`
  svg.innerHTML += `<text x="${w - 110}" y="120" font-size="12" fill="#6b7280" text-anchor="middle">平均: ${avgTemp}℃</text>`
}

/**
 * 🔥 新版本：从当前界面收集实时风机状态数据快照
 * 这个函数只在用户点击AI分析按钮时调用一次，收集当前时刻的数据快照
 * @param {string} turbineId - 风机编号
 * @returns {object} 当前时刻的状态数据快照
 */
const collectCurrentTurbineStatus = (turbineId) => {
  console.log(`📸 [数据快照] 正在收集风机 ${turbineId} 当前时刻的数据快照...`)
  
  const fanIndex = parseInt(turbineId.replace('F', ''))
  const currentFanData = fanData.value[fanIndex]
  
  if (!currentFanData) {
    console.warn(`⚠️ 风机 ${turbineId} 数据不存在`)
    return null
  }
  
  // 创建数据快照时间戳
  const snapshotTime = new Date().toISOString()
  console.log(`⏰ [数据快照] 快照时间: ${snapshotTime}`)
  
  // 从当前界面数据构建AI分析所需的数据结构快照
  const statusDataSnapshot = {
    // 元数据
    turbine_id: turbineId,
    snapshot_time: snapshotTime,
    data_source: "frontend_interface_snapshot",
    
    // 基本运行参数 - 从当前fanData获取快照
    status: currentFanData.status || '待机状态',
    power_output: parseFloat(currentFanData.power) || 0.0,
    wind_speed: parseFloat(currentFanData.windSpeed) || 0.0,
    vibration: parseFloat(currentFanData.vibration) || 0.0,
    temperature: parseFloat(currentFanData.temp) || 25.0,
    speed: parseFloat(currentFanData.rpm / 60) || 0.0, // 转换为转/秒
    
    // 6个带温度的设备状态 - 从devices数组获取快照
    pitch_system_status: currentFanData.devices?.[0]?.status || '正常',
    yaw_system_status: currentFanData.devices?.[1]?.status || '正常',
    main_bearing_status: currentFanData.devices?.[2]?.status || '正常',
    gearbox_status: currentFanData.devices?.[3]?.status || '正常',
    generator_status: currentFanData.devices?.[4]?.status || '正常',
    converter_status: currentFanData.devices?.[5]?.status || '正常',
    
    // 6个设备的温度 - 从devices数组获取快照
    pitch_system_temp: currentFanData.devices?.[0]?.temp || null,
    yaw_system_temp: currentFanData.devices?.[1]?.temp || null,
    main_bearing_temp: currentFanData.devices?.[2]?.temp || null,
    gearbox_temp: currentFanData.devices?.[3]?.temp || null,
    generator_temp: currentFanData.devices?.[4]?.temp || null,
    converter_temp: currentFanData.devices?.[5]?.temp || null,
    
    // 3个风扇状态（无温度传感器） - 使用设备状态推导快照
    fan1_status: currentFanData.devices?.[0]?.status === '故障' ? '故障' : '正常',
    fan2_status: currentFanData.devices?.[1]?.status === '故障' ? '故障' : '正常', 
    fan3_status: currentFanData.devices?.[2]?.status === '故障' ? '预警' : '正常'
  }
  
  console.log(`📊 [数据快照] 风机 ${turbineId} 数据快照收集完成:`)
  console.log(`   📋 基本状态快照:`, {
    状态: statusDataSnapshot.status,
    功率: statusDataSnapshot.power_output + 'kW',
    风速: statusDataSnapshot.wind_speed + 'm/s',
    振动: statusDataSnapshot.vibration + 'mm/s',
    温度: statusDataSnapshot.temperature + '℃',
    转速: statusDataSnapshot.speed + 'r/s'
  })
  console.log(`   🔧 设备状态快照:`, {
    变桨系统: statusDataSnapshot.pitch_system_status,
    偏航系统: statusDataSnapshot.yaw_system_status,
    主轴承: statusDataSnapshot.main_bearing_status,
    齿轮箱: statusDataSnapshot.gearbox_status,
    发电机: statusDataSnapshot.generator_status,
    变流器: statusDataSnapshot.converter_status
  })
  console.log(`   🌡️ 设备温度快照:`, {
    变桨系统: statusDataSnapshot.pitch_system_temp + '℃',
    偏航系统: statusDataSnapshot.yaw_system_temp + '℃',
    主轴承: statusDataSnapshot.main_bearing_temp + '℃',
    齿轮箱: statusDataSnapshot.gearbox_temp + '℃',
    发电机: statusDataSnapshot.generator_temp + '℃',
    变流器: statusDataSnapshot.converter_temp + '℃'
  })
  
  return statusDataSnapshot
}

/**
 * 🔥 新版本：验证AI分析所需的必需字段
 * @param {object} statusData - 状态数据
 * @returns {object} 验证结果
 */
const validateStatusData = (statusData) => {
  const requiredFields = [
    'status', 'power_output', 'wind_speed', 'vibration',
    'pitch_system_status', 'yaw_system_status', 'main_bearing_status',
    'gearbox_status', 'generator_status', 'converter_status',
    'fan1_status', 'fan2_status', 'fan3_status'
  ]
  
  const missingFields = requiredFields.filter(field => !(field in statusData) || statusData[field] === undefined)
  
  if (missingFields.length > 0) {
    return {
      valid: false,
      missingFields,
      error: `缺少必需字段: ${missingFields.join(', ')}`
    }
  }
  
  return { valid: true }
}

 
const getAIDiagnosisWithRealTimeData = async (turbineId) => {
  console.log(`🚀 [新版AI诊断] 开始为风机 ${turbineId} 进行基于实时数据的AI诊断`)
  
  const result = await fetchAIDiagnosisWithRealTimeData(turbineId)
  
  if (result.success) {
    // 诊断成功，处理结果
    handleDiagnosisSuccess(result)
    console.log(`✅ [新版AI诊断] 风机 ${turbineId} 基于实时数据的AI诊断完成`)
  } else {
    // 诊断失败，处理错误
    handleDiagnosisError(result.error)
    console.error(`❌ [新版AI诊断] 风机 ${turbineId} 基于实时数据的AI诊断失败:`, result.error)
  }
  
  return result
}

/**
 * 🔥 新版本：获取AI诊断和建议 - 使用点击时刻的数据快照
 * 这个函数只在用户点击AI分析按钮时调用一次
 * @param {string} turbineId - 风机编号
 * @returns {Promise} 诊断结果
 */
const fetchAIDiagnosisWithRealTimeData = async (turbineId) => {
  aiDiagnosis.value.loading = true
  aiDiagnosis.value.error = null
  
  try {
    console.log(`🤖 [AI诊断快照] 开始为风机 ${turbineId} 进行基于数据快照的AI诊断...`)
    
    // 🔥 核心改动：收集点击时刻的数据快照（不是持续的实时数据）
    const dataSnapshot = collectCurrentTurbineStatus(turbineId)
    
    if (!dataSnapshot) {
      throw new Error(`无法获取风机 ${turbineId} 的数据快照`)
    }
    
    // 验证数据完整性
    const validation = validateStatusData(dataSnapshot)
    if (!validation.valid) {
      throw new Error(validation.error)
    }
    
    console.log(`📤 [AI诊断快照] 发送POST请求到AI诊断接口，风机: ${turbineId}`)
    console.log(`📸 [AI诊断快照] 数据快照时间: ${dataSnapshot.snapshot_time}`)
    console.log(`🔧 [AI诊断快照] 快照数据:`, dataSnapshot)
    
    // 🔥 核心改动：发送数据快照（一次性请求，不是持续发送）
    const response = await aiDiagnosisAPI.analyzeWithRealTimeData(turbineId, {
      status_data: dataSnapshot
    })
    
    console.log(`📡 [AI诊断快照] API响应:`, response)
    
    // 🔥 适配后端实际返回格式：使用新文档字段
    aiDiagnosis.value.result = response
    
    // 根据文档解析字段
    const diagnosisArray = response.ai_diagnosis?.diagnosis || []
    const suggestionsArray = response.ai_diagnosis?.suggestions || []

    const healthPercentage = response.data_summary?.health_percentage
    const problemCount = response.data_summary?.problem_count
    const alertCount = response.data_summary?.alert_count
    const currentStatus = response.data_summary?.current_status

    const problemDevices = response.detailed_data?.problem_devices || []
    
    console.log('🧠 [AI诊断快照] diagnosisArray:', diagnosisArray)
    console.log('💡 [AI诊断快照] suggestionsArray:', suggestionsArray)
    console.log('📊 [AI诊断快照] healthPercentage:', healthPercentage)
    console.log('🔧 [AI诊断快照] problemDevices:', problemDevices)
    
    const diagnosisObjs = diagnosisArray.map((str, idx) => ({ title: `诊断 ${idx + 1}`, desc: str, time: 'AI分析' }))
    const suggestionObjs = suggestionsArray.map((str, idx) => ({ title: `建议 ${idx + 1}`, desc: str, time: 'AI建议' }))
    
    return {
      success: true,
      diagnosis: diagnosisObjs,
      suggestions: suggestionObjs,
      recommendations: suggestionObjs,
      healthPercentage: healthPercentage || 75,
      problemCount: problemCount || diagnosisObjs.length,
      alertCount: alertCount || 0,
      currentStatus: currentStatus || dataSnapshot.status,
      timestamp: dataSnapshot.snapshot_time,
      sourceData: dataSnapshot // 保存原始快照数据用于调试
    }
    
  } catch (error) {
    console.error('❌ [AI诊断快照] AI诊断失败:', error)
    
    let errorMessage = '基于数据快照的AI诊断失败'
    
    if (error.response) {
      const status = error.response.status
      switch (status) {
        case 404:
          errorMessage = `风机 ${turbineId} 不存在或AI诊断接口未找到`
          break
        case 503:
          errorMessage = 'AI诊断服务暂时不可用，请稍后重试'
          break
        case 500:
          errorMessage = 'AI诊断服务内部错误，请检查服务器状态'
          break
        case 400:
          errorMessage = error.response.data?.error || '请求参数错误，请检查数据快照格式'
          break
        default:
          errorMessage = error.response.data?.error || `AI诊断请求失败 (HTTP ${status})`
      }
    } else if (error.request) {
      errorMessage = 'AI诊断服务连接失败，请检查网络连接或服务器状态'
    } else {
      errorMessage = error.message || '未知的AI诊断错误'
    }
    
    aiDiagnosis.value.error = errorMessage
    
    return {
      success: false,
      error: errorMessage
    }
    
  } finally {
    aiDiagnosis.value.loading = false
  }
}


</script>

<template>
  <main class="main-content">
    <div class="content-columns">
      <!-- 主要内容区域 -->
      <div class="main-content-area">
        <!-- 左侧内容 -->
        <section class="content-left">
          <!-- 当前风机数据总览 - 在监控台和工作台模式下都显示 -->
          <div class="left-dashboard-panel">
            <div class="panel-title">
              当前风机信息
            </div>
            
            <!-- 风机选择和基本信息 -->
            <div class="fan-monitor-header">
              <div class="fan-selector-container">
                <label for="leftFanSelect">风机选择</label>
                <div style="display: flex; gap: 8px; align-items: center;">
                  <!-- 简化的原生选择器 -->
                  <select 
                    v-model="selectedMonitorFan" 
                    @change="selectFan(selectedMonitorFan)"
                    class="simple-fan-selector"
                    title="选择风机"
                  >
                    <option v-for="fan in fans" :key="fan" :value="fan">
                      {{ fan }} - {{ fanStatusMap[fan]?.status || '待机' }}
                    </option>
                  </select>
                  
                  <button 
                    @click="refreshSelectedFanData(selectedMonitorFan)" 
                    class="refresh-btn"
                    :disabled="loading.turbineStatus || loading.turbineInfo"
                    title="刷新当前风机数据"
                  >
                    <i class="fa fa-sync-alt" :class="{ 'fa-spin': loading.turbineStatus || loading.turbineInfo }"></i>
                  </button>
                  
                  <!-- 调试按钮 -->
                  <button 
                    @click="testFanSelection" 
                    class="refresh-btn"
                    style="background: #10b981; border-color: #10b981;"
                    title="测试风机选择"
                  >
                    <i class="fa fa-list"></i>
                  </button>
                  
                  <!-- 数据变化检测调试按钮 -->
                  <button 
                    @click="debugDataChangeDetection" 
                    class="refresh-btn"
                    style="background: #8b5cf6; border-color: #8b5cf6;"
                    title="调试数据变化检测"
                  >
                    <i class="fa fa-bug"></i>
                  </button>
                </div>
              </div>
              
              <div class="fan-basic-info">
                <div class="fan-info-item">
                  <span class="info-label">地理位置</span>
                  <span class="info-value" id="monitorLocationLeft">东经120.12° 北纬35.23°</span>
                </div>
                <div class="fan-info-item">
                  <span class="info-label">风机型号</span>
                  <div class="model-name-integrated" id="fanModelNameLeftIntegrated">WT-3.0MW-140</div>
                  <div class="model-specs-integrated">额定功率：3.0MW | 叶轮直径：140m</div>
                </div>
              </div>
            </div>

            <!-- 风机监控数据（监控台和工作台都显示） -->
            <div class="dashboard-panel compact-monitor-panel">
            <div class="panel-title">风机监控数据</div>
            <div class="compact-dashboard-wrapper">
              <!-- 紧凑关键参数监控卡片 -->
              <div class="compact-dashboard-cards">
                <div class="compact-dashboard-card power-card-compact">
                  <div class="compact-card-header">
                    <i class="fa fa-bolt compact-card-icon"></i>
                  </div>
                  <div class="compact-dashboard-info">
                    <div class="compact-dashboard-value"><span id="monitorPowerMonitor">800</span> <span class="compact-dashboard-unit">kW</span></div>
                    <div class="compact-dashboard-title">功率</div>
                  </div>
                </div>
                <div class="compact-dashboard-card wind-card-compact">
                  <div class="compact-card-header">
                    <i class="fa fa-wind compact-card-icon"></i>
                  </div>
                  <div class="compact-dashboard-info">
                    <div class="compact-dashboard-value"><span id="monitorWindSpeedMonitor">8.5</span> <span class="compact-dashboard-unit">m/s</span></div>
                    <div class="compact-dashboard-title">风速</div>
                  </div>
                </div>
                <div class="compact-dashboard-card rpm-card-compact">
                  <div class="compact-card-header">
                    <i class="fa fa-sync-alt compact-card-icon"></i>
                  </div>
                  <div class="compact-dashboard-info">
                    <div class="compact-dashboard-value"><span id="monitorRpmMonitor">1200</span> <span class="compact-dashboard-unit">rpm</span></div>
                    <div class="compact-dashboard-title">转速</div>
                  </div>
                </div>
                <div class="compact-dashboard-card temp-card-compact">
                  <div class="compact-card-header">
                    <i class="fa fa-thermometer-half compact-card-icon"></i>
                  </div>
                  <div class="compact-dashboard-info">
                    <div class="compact-dashboard-value"><span id="monitorTempMonitor">45</span> <span class="compact-dashboard-unit">℃</span></div>
                    <div class="compact-dashboard-title">温度</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

            <!-- 设备状态概览 -->
            <div class="dashboard-panel compact-monitor-panel">
              
            <div class="panel-title">设备温度状态概览</div>
            <div class="fan-monitor-header">
              <div class="overview-header">
                <div class="status-summary">
                  <span class="status-item normal">
                    <i class="fa fa-check-circle"></i>
                    正常:<strong id="normalDeviceCountLeft">4</strong>
                  </span>
                  <span class="status-item warning">
                    <i class="fa fa-exclamation-triangle"></i>
                    预警:<strong id="warningDeviceCountLeft">1</strong>
                  </span>
                  <span class="status-item fault">
                    <i class="fa fa-times-circle"></i>
                    故障:<strong id="faultDeviceCountLeft">1</strong>
                  </span>
                </div>
              </div>
              
              <div class="device-status-grid">
                <div class="device-status-item" id="deviceStatusPitchLeft" data-device="变桨系统">
                  <div class="device-icon">
                    <i class="fa fa-cog"></i>
                  </div>
                  <div class="device-info">
                    <div class="device-name">变桨系统</div>
                    <div><span class="device-temp" style="margin-right: 6px;color: #1f2937;">42.0℃</span><span class="device-status-tag running">正常</span></div>
                    
                  </div>
                </div>
                
                <div class="device-status-item" id="deviceStatusYawLeft" data-device="偏航系统">
                  <div class="device-icon">
                    <i class="fa fa-compass"></i>
                  </div>
                  <div class="device-info">
                    <div class="device-name">偏航系统</div>
                    <div><span class="device-temp" style="margin-right: 6px;color: #1f2937;">39.0℃</span><span class="device-status-tag running">正常</span></div>
                  </div>
                </div>
                
                <div class="device-status-item" id="deviceStatusMainBearingLeft" data-device="主轴承">
                  <div class="device-icon">
                    <i class="fa fa-circle"></i>
                  </div>
                  <div class="device-info">
                    <div class="device-name">主轴承</div>
                    <div><span class="device-temp" style="margin-right: 6px;color: #1f2937;">45.0℃</span><span class="device-status-tag running">正常</span></div>
                  </div>
                </div>
                
                <div class="device-status-item warning" id="deviceStatusGearboxLeft" data-device="齿轮箱">
                  <div class="device-icon">
                    <i class="fa fa-cogs"></i>
                  </div>
                  <div class="device-info">
                    <div class="device-name">齿轮箱</div>
                    <div><span class="device-temp" style="margin-right: 6px;color: #1f2937;">58.0℃</span><span class="device-status-tag warning">预警</span></div>
                  </div>
                </div>
                
                <div class="device-status-item" id="deviceStatusGeneratorLeft" data-device="发电机">
                  <div class="device-icon">
                    <i class="fa fa-bolt"></i>
                  </div>
                  <div class="device-info">
                    <div class="device-name">发电机</div>
                    <div><span class="device-temp" style="margin-right: 6px;color: #1f2937;">47.0℃</span><span class="device-status-tag running">正常</span></div>
                  </div>
                </div>
                
                <div class="device-status-item fault" id="deviceStatusConverterLeft" data-device="变流器">
                  <div class="device-icon">
                    <i class="fa fa-microchip"></i>
                  </div>
                  <div class="device-info">
                    <div class="device-name">变流器</div>
                    <div><span class="device-temp" style="margin-right: 6px;color: #1f2937;">--</span><span class="device-status-tag fault" style="margin-left: 16px;">故障</span></div>
                  </div>
                </div>
              </div>
            </div>
            </div>

            <!-- 风力发电机叶片监控模块 - 在监控台和工作台都显示 -->
            <div class="dashboard-panel compact-monitor-panel">
              <div class="panel-title">
                风机叶片监控
              </div>
              <div class="fan-monitor-header" style="height: 56px;">
              <div class="blade-overview" style="display:flex;gap:12px;font-size:14px;">

                <span class="status-item normal">
                    <i class="fa fa-check-circle"></i>
                    正常:<strong id="bladeNormal">3</strong>
                  </span>
                  <span class="status-item">
                    <i class="fa fa-exclamation-triangle"></i>
                    预警:<strong id="bladeWarning">0</strong>
                  </span>
                  <span class="status-item">
                    <i class="fa fa-times-circle"></i>
                    故障:<strong id="bladeFault">0</strong>
                  </span>
              </div>
            </div>
            </div>
          </div>
          
        </section>

        <!-- 右侧内容 -->
        <section class="content-right">
          <!-- 工作台模式的两列布局 -->
          <div class="workbench-layout" v-show="!isMonitorMode">
            <!-- 左栏 70% -->
            <div class="workbench-left-column">
              <!-- 远程控制指令模块 -->
              <div class="mode-panel remote-control-container">
                <div class="panel-title">远程控制指令</div>
            
            <div class="remote-control-panel remote-control-wrapper">
              <div class="control-group">
                <div class="control-header">
                  <label class="control-label">风机桨叶角度</label>
                  <div class="control-desc">当前角度: {{ remoteControlParams.bladeAngle }}° (范围: -90° ~ 90°)</div>   
                </div>
                <div class="control-input-group">
                  <input type="range" v-model="remoteControlParams.bladeAngle" 
                         min="-90" max="90" step="1" class="control-slider" 
                         @input="updateBladeAngle">
                  <div class="control-value">
                    <input type="number" v-model="remoteControlParams.bladeAngle" 
                           min="-90" max="90" class="control-number-input" 
                           @change="updateBladeAngle">
                    <span class="control-unit">°</span>
                  </div>
                  <div class="control-actions-inline">
                    <button class="control-btn-inline control-btn-apply-inline" @click="applyBladeAngle" title="应用桨叶角度">
                      <i class="fa fa-check"></i>
                    </button>
                    <button class="control-btn-inline control-btn-reset-inline" @click="resetBladeAngle" title="恢复默认值">
                      <i class="fa fa-undo"></i>
                    </button>
                  </div>
                </div>
                
              </div>

              <div class="control-group">
                <div class="control-header">
                  <label class="control-label">变桨角度</label>
                  <div class="control-desc">当前角度: {{ remoteControlParams.pitchAngle }}° (范围: 0° ~ 90°)</div>
                </div>
                <div class="control-input-group">
                  <input type="range" v-model="remoteControlParams.pitchAngle" 
                         min="0" max="90" step="0.5" class="control-slider" 
                         @input="updatePitchAngle">
                  <div class="control-value">
                    <input type="number" v-model="remoteControlParams.pitchAngle" 
                           min="0" max="90" step="0.5" class="control-number-input" 
                           @change="updatePitchAngle">
                    <span class="control-unit">°</span>
                  </div>
                  <div class="control-actions-inline">
                  <button class="control-btn-inline control-btn-apply-inline" @click="applyPitchAngle" title="应用变桨角度">
                    <i class="fa fa-check"></i>
                  </button>
                  <button class="control-btn-inline control-btn-reset-inline" @click="resetPitchAngle" title="恢复默认值">
                    <i class="fa fa-undo"></i>
                  </button>
                </div>
                </div>
                
              </div>

              <div class="control-group">
                <div class="control-header">
                  <label class="control-label">风向角度</label>
                  <div class="control-desc">当前方向: {{ remoteControlParams.windDirection }}° (0°=北, 90°=东)</div>
                </div>
                <div class="control-input-group">
                  <input type="range" v-model="remoteControlParams.windDirection" 
                         min="0" max="360" step="1" class="control-slider" 
                         @input="updateWindDirection">
                  <div class="control-value">
                    <input type="number" v-model="remoteControlParams.windDirection" 
                           min="0" max="360" class="control-number-input" 
                           @change="updateWindDirection">
                    <span class="control-unit">°</span>
                  </div>
                  <div class="control-actions-inline">
                  <button class="control-btn-inline control-btn-apply-inline" @click="applyWindDirection" title="应用风向角度">
                    <i class="fa fa-check"></i>
                  </button>
                  <button class="control-btn-inline control-btn-reset-inline" @click="resetWindDirection" title="恢复默认值">
                    <i class="fa fa-undo"></i>
                  </button>
                </div>
                </div>
                
              </div>

              <div class="control-group">
                <div class="control-header">
                  <label class="control-label">发电机定子电流</label>
                  <div class="control-desc">当前电流: {{ remoteControlParams.statorCurrent }}A (范围: 50 ~ 1500A)</div>
                </div>
                <div class="control-input-group">
                  <input type="range" v-model="remoteControlParams.statorCurrent" 
                         min="50" max="1500" step="10" class="control-slider" 
                         @input="updateStatorCurrent">
                  <div class="control-value">
                    <input type="number" v-model="remoteControlParams.statorCurrent" 
                           min="50" max="1500" step="10" class="control-number-input" 
                           @change="updateStatorCurrent">
                    <span class="control-unit">A</span>
                  </div>
                  <div class="control-actions-inline">
                  <button class="control-btn-inline control-btn-apply-inline" @click="applyStatorCurrent" title="应用定子电流">
                    <i class="fa fa-check"></i>
                  </button>
                  <button class="control-btn-inline control-btn-reset-inline" @click="resetStatorCurrent" title="恢复默认值">
                    <i class="fa fa-undo"></i>
                  </button>
                </div>
                </div>
                
              </div>
            </div>

              </div>

              <!-- 设备温度24小时趋势 -->
              <div class="mode-panel device-temp-trend-panel">
                <div class="panel-title">设备温度24小时趋势</div>
                <div class="device-temp-overview-panel">
                <div class="device-temp-grid">
                  <div class="device-temp-card" data-device="0" @click="openDeviceTempModal(0)" style="cursor: pointer;">
                    <div class="device-temp-header">
                      <div class="device-temp-icon">
                        <i class="fa fa-cog"></i>
                      </div>
                      <div class="device-temp-info">
                        <div class="device-temp-name">变桨系统</div>
                        <div class="device-temp-current">42.0℃</div>
                      </div>
                    </div>
                    <div class="device-temp-mini-chart">
                      <svg id="deviceChart0" width="100%" height="80"></svg>
                    </div>
                  </div>

                  <div class="device-temp-card" data-device="1" @click="openDeviceTempModal(1)" style="cursor: pointer;">
                    <div class="device-temp-header">
                      <div class="device-temp-icon">
                        <i class="fa fa-compass"></i>
                      </div>
                      <div class="device-temp-info">
                        <div class="device-temp-name">偏航系统</div>
                        <div class="device-temp-current">39.0℃</div>
                      </div>
                    </div>
                    <div class="device-temp-mini-chart">
                      <svg id="deviceChart1" width="100%" height="80"></svg>
                    </div>
                  </div>

                  <div class="device-temp-card" data-device="2" @click="openDeviceTempModal(2)" style="cursor: pointer;">
                    <div class="device-temp-header">
                      <div class="device-temp-icon">
                        <i class="fa fa-circle"></i>
                      </div>
                      <div class="device-temp-info">
                        <div class="device-temp-name">主轴承</div>
                        <div class="device-temp-current">45.0℃</div>
                      </div>
                    </div>
                    <div class="device-temp-mini-chart">
                      <svg id="deviceChart2" width="100%" height="80"></svg>
                    </div>
                  </div>

                  <div class="device-temp-card warning" data-device="3" @click="openDeviceTempModal(3)" style="cursor: pointer;">
                    <div class="device-temp-header">
                      <div class="device-temp-icon">
                        <i class="fa fa-cogs"></i>
                      </div>
                      <div class="device-temp-info">
                        <div class="device-temp-name">齿轮箱</div>
                        <div class="device-temp-current">58.0℃</div>
                      </div>
                    </div>
                    <div class="device-temp-mini-chart">
                      <svg id="deviceChart3" width="100%" height="80"></svg>
                    </div>
                  </div>

                  <div class="device-temp-card" data-device="4" @click="openDeviceTempModal(4)" style="cursor: pointer;">
                    <div class="device-temp-header">
                      <div class="device-temp-icon">
                        <i class="fa fa-bolt"></i>
                      </div>
                      <div class="device-temp-info">
                        <div class="device-temp-name">发电机</div>
                        <div class="device-temp-current">47.0℃</div>
                      </div>
                    </div>
                    <div class="device-temp-mini-chart">
                      <svg id="deviceChart4" width="100%" height="80"></svg>
                    </div>
                  </div>

                  <div class="device-temp-card" data-device="5" @click="openDeviceTempModal(5)" style="cursor: pointer;">
                    <div class="device-temp-header">
                      <div class="device-temp-icon">
                        <i class="fa fa-microchip"></i>
                      </div>
                      <div class="device-temp-info">
                        <div class="device-temp-name">变流器</div>
                        <div class="device-temp-current">35.0℃</div>
                      </div>
                    </div>
                    <div class="device-temp-mini-chart">
                      <svg id="deviceChart5" width="100%" height="80"></svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            </div>

            <!-- 右栏 30% -->
            <div class="workbench-right-column">
              <!-- 风机型号分布（饼图） -->
              <div class="mode-panel stats-panel">
                <div class="panel-title">风机型号分布</div>
                <div class="fan-monitor-header turbine-pie-chart-area">
                  <svg id="turbinePieChartWorkbench" width="100%" height="200" viewBox="0 0 220 220"></svg>
                  <div class="turbine-pie-legend">
                    <div class="pie-legend-item">
                      <span class="pie-legend-color" style="background:#4e8cff;"></span>
                      <span class="pie-legend-text">WT-3.0MW-140</span>
                      <span class="pie-legend-count">12台</span>
                    </div>
                    <div class="pie-legend-item">
                      <span class="pie-legend-color" style="background:#34c7be;"></span>
                      <span class="pie-legend-text">Vestas V150-4.2MW</span>
                      <span class="pie-legend-count">2台</span>
                    </div>
                    <div class="pie-legend-item">
                      <span class="pie-legend-color" style="background:#f7b500;"></span>
                      <span class="pie-legend-text">GE 2.5-132</span>
                      <span class="pie-legend-count">2台</span>
                    </div>
                    <div class="pie-legend-item">
                      <span class="pie-legend-color" style="background:#ff7d4e;"></span>
                      <span class="pie-legend-text">明阳SE172-6.45MW</span>
                      <span class="pie-legend-count">4台</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- AI分析设备 -->
              <div class="mode-panel ai-analysis-panel">
                <div class="panel-title">AI设备分析</div>
                <div class="ai-analysis-content">
                  
                  <!-- AI分析触发按钮 -->
                  <div v-if="!aiAnalysisTriggered" class="ai-trigger-section">
                    <div class="ai-trigger-description">
                      <img :src="aiIcon" class="ai-trigger-icon" alt="AI助手" />
                      <div class="ai-trigger-text">
                        <div class="ai-trigger-title">智能设备分析</div>
                        <div class="ai-trigger-subtitle">🔥 基于当前界面实时数据进行AI诊断分析</div>
                      </div>
                    </div>
                    <button 
                      class="ai-trigger-btn" 
                      @click="triggerAIAnalysis"
                      :disabled="aiAnalysisLoading"
                    >
                      <img v-if="!aiAnalysisLoading" :src="aiIcon" class="btn-icon" alt="AI" />
                      <i v-else class="fa fa-spinner fa-spin"></i>
                      {{ aiAnalysisLoading ? 'AI分析中...' : '开始实时AI分析' }}
                      <div v-if="!aiAnalysisLoading" class="btn-pulse"></div>
                    </button>
                    
                    <!-- 加载进度 -->
                    <div v-if="aiAnalysisLoading" class="ai-loading-progress">
                      <div class="ai-loading-bar">
                        <div class="ai-loading-fill"></div>
                      </div>
                      <div class="ai-loading-text">
                        🤖 正在基于当前界面实时数据分析风机 {{ selectedMonitorFan }} 的设备状态...
                        <br>
                        <small style="color: #8a98b3; margin-top: 8px; display: block;">
                          ⏰ AI分析可能需要1-2分钟，请耐心等待...
                        </small>
                      </div>
                    </div>
                  </div>
                  
                  <!-- AI分析结果 -->
                  <div v-show="aiAnalysisTriggered && !aiAnalysisLoading" class="ai-results-section">
                    <div class="ai-results-header">
                      <div class="ai-results-title">
                        <i class="fa fa-check-circle"></i>
                        AI分析完成 - {{ selectedMonitorFan }}
                      </div>
                      <button class="ai-reset-btn" @click="resetAIAnalysis" title="重新分析">
                        <i class="fa fa-redo"></i>
                      </button>
                    </div>
                    
                  <div class="warning-tabs">
                    <span class="warning-tab active" data-type="warning">AI诊断</span>
                    <span class="warning-tab" data-type="todo">AI建议</span>
                  </div>
                  <div class="ai-list-container">
                    <ul class="ai-list ai-list-warning" id="warningListWarningWorkbench">
                      <!-- 由JS动态生成当前风机的警告通知 -->
                    </ul>
                    <ul class="ai-list ai-list-todo" id="warningListTodoWorkbench" style="display:none;">
                      <!-- 由JS动态生成当前风机的代办事项 -->
                    </ul>
                  </div>
                  </div>
                  
                </div>
              </div>
            </div>
          </div>

          <!-- 监控台模式的右侧内容 -->
          <div v-show="isMonitorMode" style="display: flex; gap: 18px; align-items: flex-start;">
            
            
            <!-- 风力发电机型号分布（饼图） -->
            <div class="panel stats-panel" style="width: 300px; min-width: 280px;">
              <div class="panel-title">风力发电机型号分布</div>
              <div class="turbine-pie-chart-area" style="display:flex; flex-direction:column; align-items:center; margin-top:10px;">
                <svg id="turbinePieChart" width="220" height="220" viewBox="0 0 220 220"></svg>
                <div class="turbine-pie-legend" style="display:flex; gap:18px; margin-top:18px; flex-wrap:wrap; justify-content:center;">
                  <div class="pie-legend-item" style="display:flex;align-items:center;gap:6px;">
                    <span class="pie-legend-color" style="width:16px;height:16px;background:#4e8cff;border-radius:4px;display:inline-block;"></span>
                    <span>WT-3.0MW-140</span><span style="color:#8a98b3;">12台</span>
                  </div>
                  <div class="pie-legend-item" style="display:flex;align-items:center;gap:6px;">
                    <span class="pie-legend-color" style="width:16px;height:16px;background:#34c7be;border-radius:4px;display:inline-block;"></span>
                    <span>Vestas V150-4.2MW</span><span style="color:#8a98b3;">8台</span>
                  </div>
                  <div class="pie-legend-item" style="display:flex;align-items:center;gap:6px;">
                    <span class="pie-legend-color" style="width:16px;height:16px;background:#f7b500;border-radius:4px;display:inline-block;"></span>
                    <span>GE 2.5-132</span><span style="color:#8a98b3;">6台</span>
                  </div>
                  <div class="pie-legend-item" style="display:flex;align-items:center;gap:6px;">
                    <span class="pie-legend-color" style="width:16px;height:16px;background:#ff7d4e;border-radius:4px;display:inline-block;"></span>
                    <span>明阳SE172-6.45MW</span><span style="color:#8a98b3;">4台</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div style="display: flex; flex-direction: column; gap: 18px; width: 650px; min-width: 400px;">
              <!-- 其他监控台内容可以在这里添加 -->
            </div>
          </div>
        </section>
      </div>
    </div>
    
    <!-- 设备温度详情弹窗 -->
    <div v-if="deviceTempModalVisible" class="device-temp-modal" @click="closeDeviceTempModal">
      <div class="device-temp-modal-content" @click.stop>
        <div class="device-temp-modal-header">
          <div class="device-temp-modal-title">
            <i class="fa fa-thermometer-half"></i>
            {{ selectedDeviceName }} - 24小时温度详情
          </div>
          <div class="device-temp-modal-subtitle">
            风机 {{ selectedMonitorFan }} | 实时监控数据
          </div>
          <button class="device-temp-modal-close" @click="closeDeviceTempModal">
            <i class="fa fa-times"></i>
          </button>
        </div>
        
        <div class="device-temp-modal-body">
          <div class="device-temp-chart-container">
            <svg id="detailedDeviceTempChart" width="100%" height="400" viewBox="0 0 800 400"></svg>
          </div>
          
          <div class="device-temp-modal-footer">
            <div class="device-temp-info-panel">
              <div class="temp-info-item">
                <span class="temp-info-label">设备状态</span>
                <span class="temp-info-value" :class="{
                  'status-running': selectedDeviceIndex !== 5 && selectedDeviceIndex !== 3,
                  'status-warning': selectedDeviceIndex === 3,
                  'status-fault': selectedDeviceIndex === 5
                }">
                  {{ selectedDeviceIndex === 5 ? '故障' : (selectedDeviceIndex === 3 ? '预警' : '正常') }}
                </span>
              </div>
              <div class="temp-info-item">
                <span class="temp-info-label">监控时间</span>
                <span class="temp-info-value">过去24小时</span>
              </div>
              <div class="temp-info-item">
                <span class="temp-info-label">数据刷新</span>
                <span class="temp-info-value">每小时更新</span>
              </div>
            </div>
            
            <div class="device-temp-actions">
              <button class="temp-action-btn primary" @click="drawDetailedDeviceTempChart">
                <i class="fa fa-sync-alt"></i>
                刷新数据
              </button>
              <button class="temp-action-btn secondary" @click="closeDeviceTempModal">
                <i class="fa fa-times"></i>
                关闭
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>
<style scoped>
@import '../assets/css/fan.css';
@import '../assets/css/shouye.css';


</style>