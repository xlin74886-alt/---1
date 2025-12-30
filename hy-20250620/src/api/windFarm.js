import api from './index.js'
import axios from 'axios'

// 风机基础信息API (turbine_info表)
export const turbineInfoAPI = {
  // 获取所有风机信息
  getAll: () => api.get('/api/turbines'),
  
  // 根据风机编号获取信息
  getById: (turbineId) => api.get(`/api/turbines/${turbineId}`),
  
  // 更新风机信息
  update: (turbineId, data) => api.put(`/api/turbines/${turbineId}`, data),
  
  // 创建新风机信息
  create: (data) => api.post('/api/turbines', data),
  
  // 删除风机信息
  delete: (turbineId) => api.delete(`/api/turbines/${turbineId}`)
}

// 发电量API (power_generation表)
export const powerGenerationAPI = {
  // 获取所有发电量记录
  getAll: () => api.get('/api/power-generation'),
  
  // 获取今日发电量
  getToday: () => {
    const today = new Date().toISOString().split('T')[0];
    return api.get(`/api/power-generation?date=${today}`)
  },
  
  // 获取指定日期发电量
  getByDate: (date) => api.get(`/api/power-generation?date=${date}`),
  
  // 获取日期范围内的发电量
  getByDateRange: (startDate, endDate) => api.get(`/api/power-generation?start_date=${startDate}&end_date=${endDate}`),
  
  // 获取最近N天的发电量统计
  getRecentDays: (days = 7) => api.get(`/api/power-generation/recent?days=${days}`),
  
  // 获取月发电量统计
  getMonthlyStats: (year = new Date().getFullYear()) => api.get(`/api/power-generation/monthly?year=${year}`),
  
  // 获取累计发电量
  getTotalPower: () => api.get('/api/power-generation/total'),
  
  // 创建发电量记录
  create: (data) => api.post('/api/power-generation', data),
  
  // 更新发电量记录
  update: (id, data) => api.put(`/api/power-generation/${id}`, data),
  
  // 删除发电量记录
  delete: (id) => api.delete(`/api/power-generation/${id}`)
}

// 风机状态API (wind_turbine_status表)
export const windTurbineStatusAPI = {
  // 获取所有风机状态
  getAll: (filters = {}) => {
    const params = {};
    if (filters.status) params.status = filters.status;
    if (filters.turbine_id) params.turbine_id = filters.turbine_id;
    return api.get('/api/turbine-status', { params });
  },

  // 根据ID获取风机状态
  async getById(turbineId) {
    try {
      // 确保参数为字符串格式
      const id = String(turbineId);
      const response = await api.get(`/api/turbine-status/${id}`);
      const statusList = response.data.turbine_status || [];
      const latestStatusMap = {};

      // 先按turbine_id分组，取last_updated最大的一条
      statusList.forEach(item => {
        const fanId = item.turbine_id;
        if (!fanId) return;
        if (
          !latestStatusMap[fanId] ||
          new Date(item.last_updated) > new Date(latestStatusMap[fanId].last_updated)
        ) {
          latestStatusMap[fanId] = item;
        }
      });
      return latestStatusMap;
    } catch (error) {
      console.error(`获取风机${turbineId}状态失败:`, error);
      throw error;
    }
  },

  // 控制风机状态 - 修复参数处理
  async control(turbineId, action) {
    try {
      // 参数验证
      if (!turbineId) {
        throw new Error('风机ID不能为空');
      }
      if (!action) {
        throw new Error('操作类型不能为空');
      }
      
      // 验证action类型
      const validActions = ['start', 'stop', 'standby', 'fault', 'maintenance'];
      if (!validActions.includes(action)) {
        throw new Error(`无效的操作类型: ${action}。支持的操作: ${validActions.join(', ')}`);
      }
      
      // 确保turbineId为字符串格式（F01-F20）
      const id = String(turbineId);
      
      // 根据action映射为模拟器API的status参数
      let status;
      switch(action) {
        case 'start':
          status = '并网发电';
          break;
        case 'standby':
          status = '待机状态';
          break;
        case 'maintenance':
          status = '停机维护';
          break;
        case 'stop':
          status = '待机状态'; // stop映射为待机状态
          break;
        case 'fault':
          status = '故障';
          break;
        default:
          status = '待机状态';
      }
      
      // 调用模拟器API - 使用fetch直接调用，避免axios的路由问题
      const response = await fetch(`http://36.212.12.112:5050/api/turbines/${id}/control`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          status: status
        })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const result = await response.json();
      console.log(`✅ 风机${turbineId}控制成功:`, result);
      
      return result;
    } catch (error) {
      console.error(`控制风机${turbineId}失败:`, error);
      
      // 增强错误信息
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        throw new Error('请求失败: 模拟器服务器连接失败，请确认模拟器正在运行 (localhost:5050)');
      } else if (error.message.includes('HTTP')) {
        throw new Error(`请求失败: ${error.message}`);
      } else {
        throw error;
      }
    }
  },

  // 批量控制风机状态
  async batchControl(turbineIds, action) {
    try {
      if (!Array.isArray(turbineIds) || turbineIds.length === 0) {
        throw new Error('风机ID列表不能为空');
      }
      
      // 验证action类型
      const validActions = ['start', 'stop', 'standby', 'fault'];
      if (!validActions.includes(action)) {
        throw new Error(`无效的操作类型: ${action}。支持的操作: ${validActions.join(', ')}`);
      }
      
      // 转换所有ID为字符串格式
      const ids = turbineIds.map(id => String(id));
      
      const response = await api.post('/api/turbine-status/batch-control', {
        turbine_ids: ids,
        action: action
      });
      return response.data;
    } catch (error) {
      console.error('批量控制风机失败:', error);
      throw error;
    }
  },

  // 获取风机最新状态 - 新增方法对应后端API
  async getLatestStatus(turbineId) {
    try {
      // 根据后端路由，这个接口期望integer参数
      // 如果turbineId是F01格式，需要提取数字部分
      let id = turbineId;
      if (typeof turbineId === 'string' && turbineId.startsWith('F')) {
        id = parseInt(turbineId.substring(1)); // F01 -> 1
      }
      
      const response = await api.get(`/api/turbine-status/latest/${id}`);
      const statusList = response.data.turbine_status || [];
      const latestStatusMap = {};

      // 先按turbine_id分组，取last_updated最大的一条
      statusList.forEach(item => {
        const fanId = item.turbine_id;
        if (!fanId) return;
        if (
          !latestStatusMap[fanId] ||
          new Date(item.last_updated) > new Date(latestStatusMap[fanId].last_updated)
        ) {
          latestStatusMap[fanId] = item;
        }
      });

      const newFanRealtimeData = {};
      for (let i = 1; i <= 20; i++) {
        const fanId = `F${i.toString().padStart(2, '0')}`;
        const data = latestStatusMap[fanId] || {};
        newFanRealtimeData[fanId] = {
          speed: Number(data.speed) || 0,
          vibration: Number(data.vibration) || 0,
          temperature: Number(data.temperature) || 0
        };
      }
      this.fanRealtimeData = newFanRealtimeData;

      return latestStatusMap;
    } catch (error) {
      console.error(`获取风机${turbineId}最新状态失败:`, error);
      throw error;
    }
  },

  // 获取指定状态的风机列表
  getByStatus: (status) => api.get(`/api/turbine-status?status=${encodeURIComponent(status)}`),
  
  // 获取风机状态统计
  getStatusStats: () => api.get('/api/turbine-status/stats'),
  
  // 创建风机状态记录
  create: (data) => api.post('/api/turbine-status', data),
  
  // 更新风机状态
  update: (id, data) => api.put(`/api/turbine-status/${id}`, data),
  
  // 批量更新风机状态
  batchUpdate: (updates) => api.put('/api/turbine-status/batch', updates),
  
  // 删除风机状态记录
  delete: (id) => api.delete(`/api/turbine-status/${id}`)
}

// 告警API (alerts表)
export const alertsAPI = {
  // 获取所有告警
  getAll: (params = {}) => {
    const query = new URLSearchParams(params).toString()
    return api.get(`/api/alerts${query ? '?' + query : ''}`)
  },
  
  // 获取未解决的告警
  getUnresolved: () => api.get('/api/alerts?is_resolved=0'),
  
  // 获取已解决的告警
  getResolved: () => api.get('/api/alerts?is_resolved=1'),
  
  // 获取指定风机的告警
  getByTurbineId: (turbineId) => api.get(`/api/alerts?turbine_id=${turbineId}`),
  
  // 按告警类型获取
  getByType: (alertType) => api.get(`/api/alerts?alert_type=${encodeURIComponent(alertType)}`),
  
  // 按告警级别获取
  getByLevel: (alertLevel) => api.get(`/api/alerts?alert_level=${encodeURIComponent(alertLevel)}`),
  
  // 按时间范围获取告警
  getByTimeRange: (startTime, endTime) => api.get(`/api/alerts?start_time=${startTime}&end_time=${endTime}`),
  
  // 获取告警统计
  getStats: () => api.get('/api/alerts/stats'),
  
  // 创建新告警
  create: (data) => api.post('/api/alerts', data),
  
  // 更新告警
  update: (id, data) => api.put(`/api/alerts/${id}`, data),
  
  // 解决告警（根据 README：PUT /api/alerts/{id}，只需传 is_resolved=true，resolution_time 由后端写）
  resolve: (id, description = '') => api.put(`/api/alerts/${id}`, {
    is_resolved: true,
    description
  }),
  
  // 批量解决告警
  batchResolve: (ids, resolutionData = {}) => api.put('/api/alerts/batch-resolve', {
    alert_ids: ids,
    is_resolved: 1,
    resolution_time: new Date().toISOString(),
    ...resolutionData
  }),
  
  // 删除告警
  delete: (id) => api.delete(`/api/alerts/${id}`)
}

// 待办事项API (to_do_list表)
export const todoListAPI = {
  // 获取所有待办事项
  getAll: (params = {}) => {
    const query = new URLSearchParams(params).toString()
    return api.get(`/api/todos${query ? '?' + query : ''}`)
  },
  
  // 获取待处理的任务
  getPending: () => api.get('/api/todos?status=待处理'),
  
  // 获取处理中的任务
  getInProgress: () => api.get('/api/todos?status=处理中'),
  
  // 获取已完成的任务
  getCompleted: () => api.get('/api/todos?status=已完成'),
  
  // 获取已逾期的任务
  getOverdue: () => api.get('/api/todos?status=已逾期'),
  
  // 获取指定风机的待办事项
  getByTurbineId: (turbineId) => api.get(`/api/todos?turbine_id=${turbineId}`),
  
  // 按任务类型获取
  getByTaskType: (taskType) => api.get(`/api/todos?task_type=${encodeURIComponent(taskType)}`),
  
  // 按负责人获取
  getByAssignee: (assignee) => api.get(`/api/todos?assignee=${encodeURIComponent(assignee)}`),
  
  // 按截止日期获取
  getByDueDate: (dueDate) => api.get(`/api/todos?due_date=${dueDate}`),
  
  // 获取即将到期的任务（未来N天内到期）
  getUpcoming: (days = 7) => api.get(`/api/todos/upcoming?days=${days}`),
  
  // 获取待办事项统计
  getStats: () => api.get('/api/todos/stats'),
  
  // 创建新待办事项
  create: (data) => api.post('/api/todos', data),
  
  // 更新待办事项
  update: (id, data) => api.put(`/api/todos/${id}`, data),
  
  // 完成待办事项
  complete: (id, completionData = {}) => api.put(`/api/todos/${id}/complete`, {
    status: '已完成',
    update_time: new Date().toISOString(),
    ...completionData
  }),
  
  // 标记为处理中
  markInProgress: (id) => api.put(`/api/todos/${id}`, { status: '处理中' }),
  
  // 标记为逾期
  markOverdue: (id) => api.put(`/api/todos/${id}`, { status: '已逾期' }),
  
  // 批量更新状态
  batchUpdateStatus: (ids, status) => api.put('/api/todos/batch-status', {
    todo_ids: ids,
    status: status
  }),
  
  // 删除待办事项
  delete: (id) => api.delete(`/api/todos/${id}`)
}

// 公告API (notifications表)
export const notificationsAPI = {
  // 新建通告
  create: (data) => api.post('/api/notifications', data),
  // 获取通告列表
  getAll: (params = {}) => api.get('/api/notifications', { params }),
};

// 报修API (repairs表)
export const repairsAPI = {
  // 获取所有报修记录 (支持分页和筛选)
  getAll: (params = {}) => {
    const query = new URLSearchParams(params).toString()
    return api.get(`/api/repairs${query ? '?' + query : ''}`)
  },
  
  // 根据ID获取报修记录
  getById: (id) => api.get(`/api/repairs/${id}`),
  
  // 创建新的报修记录
  create: (data) => api.post('/api/repairs', data),
  
  // 更新报修记录
  update: (id, data) => api.put(`/api/repairs/${id}`, data),
  
  // 删除报修记录
  delete: (id) => api.delete(`/api/repairs/${id}`)
}

// 维修上报API (maintenance-reports表)
export const maintenanceReportsAPI = {
  // 图片上传
  uploadImage: (imageFile) => {
    const formData = new FormData();
    formData.append('image', imageFile);
    
    return fetch(`${API_BASE}/api/maintenance-reports/upload-image`, {
      method: 'POST',
      body: formData
    }).then(response => response.json());
  },

  // 获取所有维修记录 (支持分页和筛选)
  getAll: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(`/api/maintenance-reports${query ? '?' + query : ''}`);
  },
  
  // 根据ID获取维修记录详情
  getById: (id) => api.get(`/api/maintenance-reports/${id}`),
  
  // 创建新的维修记录
  create: (data) => api.post('/api/maintenance-reports', data),
  
  // 更新维修记录
  update: (id, data) => api.put(`/api/maintenance-reports/${id}`, data),
  
  // 删除维修记录
  delete: (id) => api.delete(`/api/maintenance-reports/${id}`),
  
  // 获取统计信息
  getStatistics: () => api.get('/api/maintenance-reports/statistics')
};

// 综合数据API
export const dashboardAPI = {
  // 获取首页仪表盘数据
  getSummary: () => api.get('/api/dashboard/summary'),
  
  // 获取实时数据
  getRealtime: () => api.get('/api/dashboard/realtime'),
  
  // 获取设备健康状态
  getHealth: () => api.get('/api/dashboard/health'),
  
  // 获取运行统计
  getOperationStats: () => api.get('/api/dashboard/operation-stats'),
  
  // 健康检查
  health: () => api.get('/api/health')
}

// 数据类型定义（用于前端类型检查）
export const DATA_TYPES = {
  // 风机状态枚举
  TURBINE_STATUS: {
    GRID_CONNECTED: '并网发电',
    STANDBY: '待机状态', 
    MAINTENANCE: '停机维护',
    FAULT: '故障'
  },
  
  // 告警类型枚举
  ALERT_TYPES: {
    TURBINE_FAULT: '风机故障',
    SENSOR_ABNORMAL: '传感器异常',
    COMMUNICATION_INTERRUPTION: '通信中断',
    PERFORMANCE_DEGRADATION: '性能下降',
    TEMPERATURE_HIGH: '温度过高'
  },
  
  // 告警级别枚举
  ALERT_LEVELS: {
    URGENT: '紧急',
    IMPORTANT: '重要',
    GENERAL: '一般',
    INFO: '提示'
  },
  
  // 任务类型枚举
  TASK_TYPES: {
    EQUIPMENT_INSPECTION: '设备巡检',
    SCHEDULED_MAINTENANCE: '定期维护',
    FAULT_REPAIR: '故障修复',
    DATA_REPORT: '数据报表',
    SPARE_REPLACEMENT: '备件更换'
  },
  
  // 任务状态枚举
  TASK_STATUS: {
    PENDING: '待处理',
    IN_PROGRESS: '处理中',
    COMPLETED: '已完成',
    OVERDUE: '已逾期'
  }
}

// AI诊断相关API
export const aiDiagnosisAPI = {
  // 🔥 新增：基于前端实时数据的AI诊断 - POST方法，专门设置长超时
  async analyzeWithRealTimeData(turbineId, requestData) {
    try {
      console.log(`📡 [API] 发送基于实时数据的AI诊断请求: POST /api/ai-diagnosis/${turbineId}`)
      console.log(`🔧 [API] 请求数据:`, requestData)
      console.log(`⏰ [API] 设置超时时间: 120秒 (2分钟)`)
      
      // 为AI诊断设置专门的超时时间（2分钟 = 120000毫秒）
      const response = await api.post(`/api/ai-diagnosis/${turbineId}`, requestData, {
        timeout: 120000, // 2分钟超时
        headers: {
          'Content-Type': 'application/json'
        }
      })
      
      console.log(`📡 [API] AI诊断响应:`, response)
      return response
      
    } catch (error) {
      console.error(`❌ [API] 基于实时数据的AI诊断请求失败:`, error)
      
      // 专门处理超时错误
      if (error.code === 'ECONNABORTED' && error.message.includes('timeout')) {
        console.error(`⏰ [API] AI诊断请求超时 (>2分钟)`)
        throw new Error('AI诊断处理超时，请稍后重试。如果问题持续，请检查后端服务状态。')
      }
      
      throw error
    }
  },
  
  // 原有的基于数据库数据的AI诊断方法（保留作为备用），也设置长超时
  async getByTurbineId(turbineId) {
    try {
      console.log(`📡 [API] 发送传统AI诊断请求: GET /api/ai-diagnosis/${turbineId}`)
      console.log(`⏰ [API] 设置超时时间: 120秒 (2分钟)`)
      
      // 为AI诊断设置专门的超时时间（2分钟 = 120000毫秒）
      const response = await api.get(`/api/ai-diagnosis/${turbineId}`, {
        timeout: 120000 // 2分钟超时
      })
      
      console.log(`📡 [API] 传统AI诊断响应:`, response)
      return response
      
    } catch (error) {
      console.error(`❌ [API] 传统AI诊断请求失败:`, error)
      
      // 专门处理超时错误
      if (error.code === 'ECONNABORTED' && error.message.includes('timeout')) {
        console.error(`⏰ [API] AI诊断请求超时 (>2分钟)`)
        throw new Error('AI诊断处理超时，请稍后重试。如果问题持续，请检查后端服务状态。')
      }
      
      throw error
    }
  },
  
  // 批量获取多个风机的AI诊断
  getBatch: async (turbineIds) => {
    try {
      if (!Array.isArray(turbineIds) || turbineIds.length === 0) {
        throw new Error('风机ID列表不能为空');
      }
      
      const response = await api.post('/api/ai-diagnosis/batch', {
        turbine_ids: turbineIds
      });
      
      return {
        success: true,
        data: response.data,
        message: '批量AI诊断获取成功'
      };
    } catch (error) {
      console.error('批量获取AI诊断失败:', error);
      throw error;
    }
  },
  
  // 触发AI诊断分析
  triggerAnalysis: async (turbineId, options = {}) => {
    try {
      const response = await api.post(`/api/ai-diagnosis/${turbineId}/analyze`, {
        force_refresh: options.forceRefresh || false,
        analysis_type: options.analysisType || 'comprehensive',
        include_historical: options.includeHistorical || true
      });
      
      return {
        success: true,
        data: response.data,
        message: 'AI诊断分析已触发'
      };
    } catch (error) {
      console.error(`触发风机 ${turbineId} AI诊断分析失败:`, error);
      throw error;
    }
  },
  
  // 获取AI诊断历史记录
  getHistory: async (turbineId, options = {}) => {
    try {
      const params = {
        limit: options.limit || 50,
        page: options.page || 1
      };
      
      if (options.startDate) params.start_date = options.startDate;
      if (options.endDate) params.end_date = options.endDate;
      
      const response = await api.get(`/api/ai-diagnosis/${turbineId}/history`, { params });
      
      return {
        success: true,
        data: response.data,
        message: 'AI诊断历史获取成功'
      };
    } catch (error) {
      console.error(`获取风机 ${turbineId} AI诊断历史失败:`, error);
      throw error;
    }
  }
}

// 员工管理API (Employee表)
export const employeeAPI = {
  // 员工登录
  login: async (phone, password) => {
    try {
      const response = await api.post('/api/login', {
        phone: phone,
        password: password
      });
      
      console.log('✅ 登录API原始响应:', response);
      
      // 处理不同的响应格式
      let responseData;
      if (response && typeof response === 'object') {
        responseData = response;
      } else {
        responseData = {};
      }
      
      // 检查是否有employee数据
      if (responseData.employee) {
        return {
          success: true,
          data: responseData,
          message: responseData.message || '登录成功'
        };
      } else {
        console.error('❌ 响应中缺少employee数据:', responseData);
        return {
          success: false,
          message: '登录响应格式错误：缺少用户信息'
        };
      }
    } catch (error) {
      console.error('❌ 员工登录失败:', error);
      return {
        success: false,
        message: error.response?.data?.error || error.message || '登录失败'
      };
    }
  },

  // 获取所有员工
  getAll: async () => {
    try {
      const response = await api.get('/api/employees');
      
      // 添加调试日志来查看实际响应结构
      console.log('✅ 员工API原始响应:', response);
      console.log('📡 响应数据结构:', response?.data);
      console.log('📊 响应数据类型:', typeof response?.data);
      
      // 安全地处理响应数据
      let responseData = {};
      if (response && typeof response === 'object') {
        responseData = response.data || response || {};
      }
      
      // 处理不同的响应格式
      let employees = [];
      let count = 0;
      
      if (Array.isArray(responseData)) {
        // 如果响应直接是数组
        employees = responseData;
        count = responseData.length;
      } else if (responseData.employees && Array.isArray(responseData.employees)) {
        // 如果响应是 { employees: [...], count: ... } 格式
        employees = responseData.employees;
        count = responseData.count || responseData.employees.length;
      } else if (responseData.data && Array.isArray(responseData.data)) {
        // 如果响应是 { data: [...] } 格式
        employees = responseData.data;
        count = responseData.data.length;
      } else {
        // 如果都不匹配，使用空数组
        console.warn('⚠️ 员工API响应格式不符合预期:', responseData);
        employees = [];
        count = 0;
      }
      
      console.log(`✅ 解析后的员工数据: ${employees.length} 个员工`);
      
      return {
        success: true,
        data: employees,
        count: count,
        message: '获取员工列表成功'
      };
    } catch (error) {
      console.error('❌ 获取员工列表失败:', error);
      console.error('❌ 错误详情:', {
        message: error.message,
        response: error.response,
        status: error.response?.status,
        data: error.response?.data
      });
      
      return {
        success: false,
        data: [],
        count: 0,
        message: error.response?.data?.error || error.message || '获取员工列表失败'
      };
    }
  },

  // 根据ID获取员工信息
  getById: async (employeeId) => {
    try {
      const response = await api.get(`/api/employees/${employeeId}`);
      return {
        success: true,
        data: response.data.employee,
        message: '获取员工信息成功'
      };
    } catch (error) {
      console.error(`❌ 获取员工${employeeId}信息失败:`, error);
      return {
        success: false,
        message: error.response?.data?.error || error.message || '获取员工信息失败'
      };
    }
  },

  // 创建新员工
  create: async (employeeData) => {
    try {
      const response = await api.post('/api/employees', employeeData);
      return {
        success: true,
        data: response.data.employee,
        message: response.data.message || '员工创建成功'
      };
    } catch (error) {
      console.error('❌ 创建员工失败:', error);
      return {
        success: false,
        message: error.response?.data?.error || error.message || '创建员工失败'
      };
    }
  },

  // 更新员工信息
  update: async (employeeId, employeeData) => {
    try {
      const response = await api.put(`/api/employees/${employeeId}`, employeeData);
      return {
        success: true,
        data: response.data.employee,
        message: response.data.message || '员工信息更新成功'
      };
    } catch (error) {
      console.error(`❌ 更新员工${employeeId}信息失败:`, error);
      return {
        success: false,
        message: error.response?.data?.error || error.message || '更新员工信息失败'
      };
    }
  },

  // 删除员工
  delete: async (employeeId) => {
    try {
      const response = await api.delete(`/api/employees/${employeeId}`);
      return {
        success: true,
        message: response.data.message || '员工删除成功'
      };
    } catch (error) {
      console.error(`❌ 删除员工${employeeId}失败:`, error);
      return {
        success: false,
        message: error.response?.data?.error || error.message || '删除员工失败'
      };
    }
  },

  // 根据手机号查找员工
  getByPhone: async (phone) => {
    try {
      const response = await api.get('/api/employees');
      const employees = response.data.employees || [];
      const employee = employees.find(emp => emp.phone === phone);
      
      if (employee) {
        return {
          success: true,
          data: employee,
          message: '获取员工信息成功'
        };
      } else {
        return {
          success: false,
          message: '未找到对应员工'
        };
      }
    } catch (error) {
      console.error(`❌ 根据手机号${phone}查找员工失败:`, error);
      return {
        success: false,
        message: error.response?.data?.error || error.message || '查找员工失败'
      };
    }
  }
};

// 工单管理API
export const workOrderAPI = {
  // 获取所有工单
  getAll: async (params = {}) => {
    try {
      const response = await api.get('/api/work-orders', { params });
      return {
        success: true,
        data: response.work_orders || [],
        total: response.total || 0,
        pages: response.pages || 1,
        currentPage: response.current_page || 1,
        perPage: response.per_page || 10,
        message: '工单列表获取成功'
      };
    } catch (error) {
      console.error('❌ 获取工单列表失败:', error);
      throw error;
    }
  },

  // 根据ID获取单个工单
  getById: async (workOrderId) => {
    try {
      const response = await api.get(`/api/work-orders/${workOrderId}`);
      return {
        success: true,
        data: response.work_order,
        message: '工单信息获取成功'
      };
    } catch (error) {
      console.error(`❌ 获取工单 ${workOrderId} 信息失败:`, error);
      throw error;
    }
  },

  // 创建新工单
  create: async (workOrderData) => {
    try {
      // 验证必需字段
      const requiredFields = ['title', 'type', 'wind_turbine_id', 'reported_by'];
      const missingFields = requiredFields.filter(field => !workOrderData[field]);
      
      if (missingFields.length > 0) {
        throw new Error(`缺少必需字段: ${missingFields.join(', ')}`);
      }
      
      const response = await api.post('/api/work-orders', workOrderData);
      return {
        success: true,
        data: response.work_order,
        message: response.message || '工单创建成功'
      };
    } catch (error) {
      console.error('❌ 创建工单失败:', error);
      throw error;
    }
  },

  // 更新工单信息
  update: async (workOrderId, workOrderData) => {
    try {
      const response = await api.put(`/api/work-orders/${workOrderId}`, workOrderData);
      return {
        success: true,
        data: response.work_order,
        message: response.message || '工单信息更新成功'
      };
    } catch (error) {
      console.error(`❌ 更新工单 ${workOrderId} 信息失败:`, error);
      throw error;
    }
  },

  // 删除工单
  delete: async (workOrderId) => {
    try {
      const response = await api.delete(`/api/work-orders/${workOrderId}`);
      return {
        success: true,
        message: response.message || '工单删除成功'
      };
    } catch (error) {
      console.error(`❌ 删除工单 ${workOrderId} 失败:`, error);
      throw error;
    }
  },

  // 分配工单
  assign: async (workOrderId, assignData) => {
    try {
      const response = await api.put(`/api/work-orders/${workOrderId}/assign`, assignData);
      return {
        success: true,
        data: response.work_order,
        message: response.message || '工单分配成功'
      };
    } catch (error) {
      console.error(`❌ 分配工单 ${workOrderId} 失败:`, error);
      throw error;
    }
  },

  // 更新工单进度
  updateProgress: async (workOrderId, progress) => {
    try {
      const response = await api.put(`/api/work-orders/${workOrderId}/progress`, { progress });
      return {
        success: true,
        data: response.work_order,
        message: response.message || '工单进度更新成功'
      };
    } catch (error) {
      console.error(`❌ 更新工单 ${workOrderId} 进度失败:`, error);
      throw error;
    }
  },

  // 获取工单统计信息
  getStatistics: async () => {
    try {
      const response = await api.get('/api/work-orders/statistics');
      return {
        success: true,
        data: response.statistics,
        message: '工单统计信息获取成功'
      };
    } catch (error) {
      console.error('❌ 获取工单统计信息失败:', error);
      throw error;
    }
  },

  // 搜索工单
  search: async (searchParams) => {
    try {
      const response = await api.get('/api/work-orders', { params: searchParams });
      return {
        success: true,
        data: response.work_orders || [],
        total: response.total || 0,
        message: '工单搜索成功'
      };
    } catch (error) {
      console.error('❌ 搜索工单失败:', error);
      throw error;
    }
  }
}

// 文档管理API
export const documentAPI = {
  // 获取上传配置信息
  getUploadConfig: async () => {
    try {
      const response = await api.get('/api/documents/info');
      return {
        success: true,
        upload_config: response.upload_config || {
          max_file_size: 52428800,
          max_file_size_mb: 50,
          allowed_extensions: ['txt', 'pdf', 'png', 'jpg', 'jpeg', 'gif', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'zip', 'rar', '7z', 'md'],
          server_info: {
            hostname: '117.72.82.85',
            remote_path: '/var/www/hy/wd'
          }
        },
        message: '文档上传配置获取成功'
      };
    } catch (error) {
      // 返回默认配置作为后备
      return {
        success: true,
        upload_config: {
          max_file_size: 52428800,
          max_file_size_mb: 50,
          allowed_extensions: ['txt', 'pdf', 'png', 'jpg', 'jpeg', 'gif', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'zip', 'rar', '7z', 'md'],
          server_info: {
            hostname: '117.72.82.85',
            remote_path: '/var/www/hy/wd'
          }
        },
        message: '使用默认配置（后端API暂不可用）'
      };
    }
  },

  // 上传文档
  upload: async (formData) => {
    try {
      console.log('📤 正在上传文档...', formData.get('file')?.name);
      const response = await api.post('/api/documents/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return {
        success: true,
        file_info: response.file_info || response.document,
        message: response.message || '文档上传成功'
      };
    } catch (error) {
      console.error('❌ 文档上传失败:', error);
      
      // 如果是404错误，说明后端API未实现
      if (error.response?.status === 404) {
        return {
          success: false,
          message: '文档上传功能暂不可用：后端API未实现。请联系开发人员配置文档服务器。'
        };
      }
      
      return {
        success: false,
        message: error.response?.data?.message || error.message || '文档上传失败'
      };
    }
  },

  // 获取文档列表 - 修改为正确的API地址
  getList: async (params = {}) => {
    try {
      // 使用正确的API地址：/api/documents/
      const response = await api.get('/api/documents/', { params });
      return {
        success: true,
        documents: response.documents || response.data || [],
        pagination: response.pagination || {
          total: response.total || 0,
          page: params.page || 1,
          per_page: params.per_page || 12
        },
        message: '文档列表获取成功'
      };
    } catch (error) {
      // 如果是404错误，返回示例数据
      if (error.response?.status === 404) {
        return {
          success: true,
          documents: [
            {
              id: 1,
              title: '风机维护手册',
              filename: '风机维护手册.pdf',
              doc_type: 'manuals',
              category: 'manuals',
              status: 'published',
              upload_time: new Date().toISOString(),
              description: '风机设备维护操作指南',
              file_size: 1024000,
              downloads: 0,
              uploaded_by: '系统管理员',
              file_url: 'http://117.72.82.85/hy/wd/manuals/风机维护手册.pdf',
              remote_path: '/var/www/hy/wd/manuals/风机维护手册.pdf'
            },
            {
              id: 2,
              title: '安全操作规程',
              filename: '安全操作规程.doc',
              doc_type: 'safety',
              category: 'safety',
              status: 'published',
              upload_time: new Date().toISOString(),
              description: '风电场安全操作标准流程',
              file_size: 512000,
              downloads: 0,
              uploaded_by: '安全主管',
              file_url: 'http://117.72.82.85/hy/wd/safety/安全操作规程.doc',
              remote_path: '/var/www/hy/wd/safety/安全操作规程.doc'
            }
          ],
          pagination: {
            total: 2,
            page: params.page || 1,
            per_page: params.per_page || 12
          },
          message: '文档列表获取成功（示例数据）'
        };
      }
      
      return {
        success: false,
        message: error.response?.data?.message || error.message || '获取文档列表失败'
      };
    }
  },

  // 获取文档分类
  getCategories: async () => {
    try {
      const response = await api.get('/api/documents/categories');
      return {
        success: true,
        categories: response.categories || ['general', 'reports', 'manuals', 'contracts', 'images', 'technical', 'safety', 'specification', 'training', 'quality'],
        message: '文档分类获取成功'
      };
    } catch (error) {
      // 返回默认分类作为后备
      return {
        success: true,
        categories: ['general', 'reports', 'manuals', 'contracts', 'images', 'technical', 'safety', 'specification', 'training', 'quality'],
        message: '使用默认分类（后端API暂不可用）'
      };
    }
  },

  // 删除文档 - 使用后端提供的 DELETE /api/documents/{id}?force=true
  delete: async (documentId, options = {}) => {
    try {
      if (!documentId) throw new Error('文档ID不能为空');

      // 根据需要添加 ?force=true 查询参数
      const params = {};
      if (options.force) params.force = true;

      const response = await api.delete(`/api/documents/${documentId}`, { params });
      return {
        success: true,
        message: response.message || '文档删除成功'
      };
    } catch (error) {
      console.error(`❌ 删除文档 ${documentId} 失败:`, error);

      if (error.response?.status === 404) {
        return {
          success: false,
          message: '文档删除接口未找到，请确认后端路由是否存在'
        };
      }

      return {
        success: false,
        message: error.response?.data?.message || error.message || '文档删除失败'
      };
    }
  },

  // 记录下载 - 保持原有逻辑，因为API文档中没有明确的下载记录接口
  download: async (documentId) => {
    try {
      const response = await api.post(`/api/documents/${documentId}/download`);
      return {
        success: true,
        message: response.message || '下载记录成功'
      };
    } catch (error) {
      // 下载记录失败不影响实际下载功能
      return {
        success: true,
        message: '下载开始（记录功能暂不可用）'
      };
    }
  },

  // 获取统计信息 - 使用正确的API地址
  getStats: async () => {
    try {
      // 使用正确的API地址：/api/documents/stats
      const response = await api.get('/api/documents/stats');
      return {
        success: true,
        stats: response.stats || {
          total_count: 0,
          type_stats: []
        },
        message: '文档统计信息获取成功'
      };
    } catch (error) {
      return {
        success: true,
        stats: {
          total_count: 2,
          type_stats: [
            { type: 'manuals', count: 1 },
            { type: 'safety', count: 1 }
          ]
        },
        message: '使用默认统计（后端API暂不可用）'
      };
    }
  },

  // 新增：获取已删除文档
  getDeleted: async (params = {}) => {
    try {
      // 使用正确的API地址：/api/documents/deleted
      const response = await api.get('/api/documents/deleted', { params });
      return {
        success: true,
        documents: response.documents || response.data || [],
        pagination: response.pagination || {
          total: response.total || 0,
          page: params.page || 1,
          per_page: params.per_page || 12
        },
        message: '已删除文档列表获取成功'
      };
    } catch (error) {
      // 如果是404错误，返回空数据
      if (error.response?.status === 404) {
        return {
          success: true,
          documents: [],
          pagination: {
            total: 0,
            page: params.page || 1,
            per_page: params.per_page || 12
          },
          message: '已删除文档列表获取成功（暂无数据）'
        };
      }
      
      return {
        success: false,
        message: error.response?.data?.message || error.message || '获取已删除文档列表失败'
      };
    }
  },

  // 新增：直接文件下载功能 - 根据API文档中的文件访问URL格式
  downloadFile: async (fileUrl, filename) => {
    try {
      // 创建一个隐藏的a标签进行下载
      const link = document.createElement('a');
      link.href = fileUrl;
      link.download = filename;
      link.style.display = 'none';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      return {
        success: true,
        message: '文件下载已启动'
      };
    } catch (error) {
      console.error('❌ 文件下载失败:', error);
      
      // 尝试使用 window.open 作为后备方案
      try {
        window.open(fileUrl, '_blank');
        return {
          success: true,
          message: '文件下载已启动（后备方案）'
        };
      } catch (fallbackError) {
        console.error('❌ 后备下载方案也失败:', fallbackError);
        return {
          success: false,
          message: '文件下载失败，请检查文件URL是否有效'
        };
      }
    }
  }
}

export const inspectionHistoryAPI = {
  // 列表
  getAll: (params = {}) => api.get('/api/inspection-history', { params }),
  // 获取单条
  getById: (id) => api.get(`/api/inspection-history/${id}`),
  // 按设备ID获取巡检历史（新接口）
  getByDevice: (deviceId, params = {}) => api.get(`/api/inspection-history/device/${deviceId}`, { params }),
  // 新增
  create: (data) => api.post('/api/inspection-history', data),
  // 更新
  update: (id, data) => api.put(`/api/inspection-history/${id}`, data),
  // 删除
  delete: (id) => api.delete(`/api/inspection-history/${id}`)
}

// 巡检专用接口
export const aiXunjianAPI = {
  // 更新上次巡检日期
  updateLastInspection: (turbineId, date) => {
    return api.put(`/api/ai-xunjian/last-inspection/${turbineId}`, {
      last_inspection: date
    })
  }
}

// BB报表模块 API (BB_reports) - 根据接口对接指南完善
export const bbReportAPI = {
  /**
   * 上传并创建报表
   * @param {FormData} formData - 包含 file, title, file_type, description 的表单数据
   * @returns Promise
   */
  upload: async (formData) => {
    try {
      const response = await api.post('/api/bb/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      // 检查响应格式，支持多种返回格式
      const responseData = response.data;
      if (responseData.success || responseData.data || responseData.id) {
        return {
          success: true,
          data: responseData.data || responseData,
          message: responseData.message || '报表上传成功'
        };
      } else {
        throw new Error(responseData.message || '上传失败');
      }
    } catch (error) {
      console.error('❌ BB报表上传失败:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || '上传失败'
      };
    }
  },

  /**
   * 获取所有报表列表
   * @param {object} params - 查询参数 (page, per_page, search, file_type, status)
   * @returns Promise
   */
  getAll: async (params = {}) => {
    try {
      console.log('📡 [BB API] 发送请求: GET /api/bb', { params });
      const response = await api.get('/api/bb', { params });
      console.log('📡 [BB API] 原始响应:', response);
      
      const responseData = response.data;
      console.log('📡 [BB API] 响应数据:', responseData);
      console.log('📡 [BB API] 响应数据类型:', typeof responseData);
      console.log('📡 [BB API] 是否为数组:', Array.isArray(responseData));
      
      // 检查响应格式，支持多种返回格式
      if (responseData.success || responseData.data || Array.isArray(responseData)) {
        const data = responseData.data || responseData;
        const pagination = responseData.pagination || {
          total: Array.isArray(data) ? data.length : 0,
          page: params.page || 1,
          per_page: params.per_page || 10
        };
        
        console.log('✅ [BB API] 处理后的数据:', { data, pagination });
        
        return {
          success: true,
          data: Array.isArray(data) ? data : [],
          pagination,
          message: responseData.message || '获取报表列表成功'
        };
      } else {
        console.error('❌ [BB API] 响应格式不支持:', responseData);
        throw new Error(responseData.message || '获取报表列表失败');
      }
    } catch (error) {
      console.error('❌ 获取BB报表列表失败:', error);
      console.error('❌ 错误详情:', {
        message: error.message,
        response: error.response,
        status: error.response?.status,
        data: error.response?.data
      });
      
      return {
        success: false,
        data: [],
        pagination: {
          total: 0,
          page: params.page || 1,
          per_page: params.per_page || 10
        },
        message: error.response?.data?.message || error.message || '获取报表列表失败'
      };
    }
  },

  /**
   * 获取单个报表详情
   * @param {number} id - 报表ID
   * @returns Promise
   */
  getById: async (id) => {
    try {
      const response = await api.get(`/api/bb/${id}`);
      const responseData = response.data;
      
      if (responseData.success || responseData.data || responseData.id) {
        return {
          success: true,
          data: responseData.data || responseData,
          message: responseData.message || '获取报表详情成功'
        };
      } else {
        throw new Error(responseData.message || '获取报表详情失败');
      }
    } catch (error) {
      console.error(`❌ 获取BB报表详情失败 (ID: ${id}):`, error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || '获取报表详情失败'
      };
    }
  },

  /**
   * 更新报表信息
   * @param {number} id - 报表ID
   * @param {object} data - 要更新的字段 (title, file_type, description)
   * @returns Promise
   */
  update: async (id, data) => {
    try {
      const response = await api.put(`/api/bb/${id}`, data, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      const responseData = response.data;
      if (responseData.success || responseData.data || responseData.id) {
        return {
          success: true,
          data: responseData.data || responseData,
          message: responseData.message || '报表更新成功'
        };
      } else {
        throw new Error(responseData.message || '更新失败');
      }
    } catch (error) {
      console.error(`❌ BB报表更新失败 (ID: ${id}):`, error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || '更新失败'
      };
    }
  },

  /**
   * 删除报表
   * @param {number} id - 报表ID
   * @param {boolean} force - 是否永久删除 (默认false，软删除)
   * @returns Promise
   */
  delete: async (id, force = false) => {
    try {
      const response = await api.delete(`/api/bb/${id}`, { 
        params: { force } 
      });
      
      const responseData = response.data;
      if (responseData.success || responseData.message) {
        return {
          success: true,
          message: responseData.message || '报表删除成功'
        };
      } else {
        throw new Error(responseData.message || '删除失败');
      }
    } catch (error) {
      console.error(`❌ BB报表删除失败 (ID: ${id}):`, error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || '删除失败'
      };
    }
  },

  /**
   * 从回收站恢复报表
   * @param {number} id - 报表ID
   * @returns Promise
   */
  restore: async (id) => {
    try {
      const response = await api.post(`/api/bb/${id}/restore`);
      
      const responseData = response.data;
      if (responseData.success || responseData.message) {
        return {
          success: true,
          message: responseData.message || '报表恢复成功'
        };
      } else {
        throw new Error(responseData.message || '恢复失败');
      }
    } catch (error) {
      console.error(`❌ BB报表恢复失败 (ID: ${id}):`, error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || '恢复失败'
      };
    }
  },

  /**
   * 获取回收站列表
   * @param {object} params - 查询参数 (page, per_page)
   * @returns Promise
   */
  getDeleted: async (params = {}) => {
    try {
      const response = await api.get('/api/bb/deleted', { params });
      const responseData = response.data;
      
      if (responseData.success || responseData.data || Array.isArray(responseData)) {
        const data = responseData.data || responseData;
        const pagination = responseData.pagination || {
          total: Array.isArray(data) ? data.length : 0,
          page: params.page || 1,
          per_page: params.per_page || 10
        };
        
        return {
          success: true,
          data: Array.isArray(data) ? data : [],
          pagination,
          message: responseData.message || '获取回收站列表成功'
        };
      } else {
        throw new Error(responseData.message || '获取回收站列表失败');
      }
    } catch (error) {
      console.error('❌ 获取BB报表回收站列表失败:', error);
      return {
        success: false,
        data: [],
        pagination: {
          total: 0,
          page: params.page || 1,
          per_page: params.per_page || 10
        },
        message: error.response?.data?.message || error.message || '获取回收站列表失败'
      };
    }
  }
};


