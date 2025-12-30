/**
 * 前端AI诊断修复示例
 * 解决 "request is not defined" 错误
 */

// ================== 方案1: 使用 fetch API ==================

/**
 * 基于实时数据的AI诊断 - 使用 fetch API
 */
async function performAIDiagnosisWithFetch(turbineId, statusData) {
  try {
    console.log('🧠 开始AI诊断:', turbineId);
    console.log('📊 状态数据:', statusData);
    
    // 使用 fetch API 发送 POST 请求
    const response = await fetch(`/api/ai-diagnosis/${turbineId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        status_data: statusData
      })
    });
    
    // 检查响应状态
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // 解析响应数据
    const result = await response.json();
    console.log('✅ AI诊断成功:', result);
    
    return {
      success: true,
      data: result
    };
    
  } catch (error) {
    console.error('❌ AI诊断失败:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// ================== 方案2: 使用 axios ==================

/**
 * 基于实时数据的AI诊断 - 使用 axios
 * 需要先安装: npm install axios
 */
async function performAIDiagnosisWithAxios(turbineId, statusData) {
  try {
    // 确保 axios 已导入
    const axios = require('axios'); // Node.js 环境
    // 或者在浏览器环境中: import axios from 'axios';
    
    console.log('🧠 开始AI诊断:', turbineId);
    
    const response = await axios.post(`/api/ai-diagnosis/${turbineId}`, {
      status_data: statusData
    });
    
    console.log('✅ AI诊断成功:', response.data);
    
    return {
      success: true,
      data: response.data
    };
    
  } catch (error) {
    console.error('❌ AI诊断失败:', error);
    
    let errorMessage = '网络连接失败';
    if (error.response) {
      // 服务器响应错误
      errorMessage = error.response.data.error || `HTTP ${error.response.status}`;
    } else if (error.request) {
      // 请求发送失败
      errorMessage = '请求发送失败';
    }
    
    return {
      success: false,
      error: errorMessage
    };
  }
}

// ================== 方案3: Vue.js 组件中的正确实现 ==================

/**
 * Vue.js 组件中的AI诊断方法
 */
const VueAIDiagnosisComponent = {
  data() {
    return {
      aiLoading: false,
      aiDiagnosis: null,
      aiError: null
    };
  },
  
  methods: {
    /**
     * 收集当前风机的实时状态数据
     */
    collectCurrentTurbineStatus() {
      // 从界面各个组件收集数据
      return {
        // 必需字段
        status: this.currentStatus || '并网发电',
        power_output: this.currentPowerOutput || 0,
        wind_speed: this.currentWindSpeed || 0,
        vibration: this.currentVibration || 0,
        
        // 设备状态
        pitch_system_status: this.deviceStatus?.pitch_system || '正常',
        yaw_system_status: this.deviceStatus?.yaw_system || '正常',
        main_bearing_status: this.deviceStatus?.main_bearing || '正常',
        gearbox_status: this.deviceStatus?.gearbox || '正常',
        generator_status: this.deviceStatus?.generator || '正常',
        converter_status: this.deviceStatus?.converter || '正常',
        fan1_status: this.deviceStatus?.fan1 || '正常',
        fan2_status: this.deviceStatus?.fan2 || '正常',
        fan3_status: this.deviceStatus?.fan3 || '正常',
        
        // 可选字段
        temperature: this.currentTemperature,
        speed: this.currentSpeed,
        
        // 设备温度
        pitch_system_temp: this.deviceTemperature?.pitch_system,
        yaw_system_temp: this.deviceTemperature?.yaw_system,
        main_bearing_temp: this.deviceTemperature?.main_bearing,
        gearbox_temp: this.deviceTemperature?.gearbox,
        generator_temp: this.deviceTemperature?.generator,
        converter_temp: this.deviceTemperature?.converter
      };
    },
    
    /**
     * 验证必需字段
     */
    validateRequiredFields(statusData) {
      const requiredFields = [
        'status', 'power_output', 'wind_speed', 'vibration',
        'pitch_system_status', 'yaw_system_status', 'main_bearing_status',
        'gearbox_status', 'generator_status', 'converter_status',
        'fan1_status', 'fan2_status', 'fan3_status'
      ];
      
      const missingFields = requiredFields.filter(field => 
        statusData[field] === undefined || statusData[field] === null
      );
      
      if (missingFields.length > 0) {
        throw new Error(`缺少必需字段: ${missingFields.join(', ')}`);
      }
    },
    
    /**
     * 执行AI诊断 - 修复版本
     */
    async performAIDiagnosis(turbineId) {
      this.aiLoading = true;
      this.aiError = null;
      
      try {
        // 1. 收集实时状态数据
        const statusData = this.collectCurrentTurbineStatus();
        console.log('📊 收集到的状态数据:', statusData);
        
        // 2. 验证必需字段
        this.validateRequiredFields(statusData);
        
        // 3. 发送请求 - 使用正确的方法
        let response;
        
        if (this.$http) {
          // 如果使用 Vue-resource 或类似库
          response = await this.$http.post(`/api/ai-diagnosis/${turbineId}`, {
            status_data: statusData
          });
        } else if (this.$axios) {
          // 如果使用 axios
          response = await this.$axios.post(`/api/ai-diagnosis/${turbineId}`, {
            status_data: statusData
          });
        } else {
          // 使用原生 fetch API
          const fetchResponse = await fetch(`/api/ai-diagnosis/${turbineId}`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              status_data: statusData
            })
          });
          
          if (!fetchResponse.ok) {
            throw new Error(`HTTP error! status: ${fetchResponse.status}`);
          }
          
          response = { data: await fetchResponse.json() };
        }
        
        // 4. 处理响应
        const result = response.data;
        
        this.aiDiagnosis = result.ai_diagnosis?.diagnosis || [];
        this.aiSuggestions = result.ai_diagnosis?.suggestions || [];
        
        console.log('✅ AI诊断成功:', result);
        
        // 显示成功消息
        if (this.$message) {
          this.$message.success('AI诊断完成！');
        }
        
        return {
          success: true,
          data: result
        };
        
      } catch (error) {
        console.error('❌ AI诊断失败:', error);
        
        // 设置错误信息
        if (error.response?.status === 400) {
          this.aiError = '数据不完整，请检查设备状态';
        } else if (error.response?.status === 404) {
          this.aiError = `风机 ${turbineId} 不存在`;
        } else if (error.response?.status === 503) {
          this.aiError = 'AI服务暂时不可用，请稍后重试';
        } else {
          this.aiError = error.message || '网络连接失败';
        }
        
        // 显示错误消息
        if (this.$message) {
          this.$message.error(this.aiError);
        }
        
        return {
          success: false,
          error: this.aiError
        };
        
      } finally {
        this.aiLoading = false;
      }
    },
    
    /**
     * 一键AI诊断按钮点击事件
     */
    async handleAIDiagnosisClick() {
      const turbineId = this.currentTurbineId || 'F01';
      
      console.log('🚀 用户点击一键AI诊断:', turbineId);
      
      const result = await this.performAIDiagnosis(turbineId);
      
      if (result.success) {
        // 显示诊断结果
        this.showDiagnosisResults(result.data);
      }
    },
    
    /**
     * 显示诊断结果
     */
    showDiagnosisResults(data) {
      console.log('📋 显示诊断结果:', data);
      
      // 可以在这里实现结果展示逻辑
      // 例如：更新界面、弹出对话框等
      
      // 示例：更新界面数据
      this.diagnosisResults = data;
      this.showDiagnosisDialog = true;
    }
  }
};

// ================== 方案4: 原生JavaScript类实现 ==================

/**
 * AI诊断工具类
 */
class TurbineAIDiagnosisClient {
  constructor(baseUrl = '/api') {
    this.baseUrl = baseUrl;
  }
  
  /**
   * 执行AI诊断
   */
  async diagnose(turbineId, statusData) {
    try {
      const url = `${this.baseUrl}/ai-diagnosis/${turbineId}`;
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          status_data: statusData
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP ${response.status}`);
      }
      
      return await response.json();
      
    } catch (error) {
      console.error('AI诊断失败:', error);
      throw error;
    }
  }
  
  /**
   * 验证状态数据
   */
  validateStatusData(statusData) {
    const requiredFields = [
      'status', 'power_output', 'wind_speed', 'vibration',
      'pitch_system_status', 'yaw_system_status', 'main_bearing_status',
      'gearbox_status', 'generator_status', 'converter_status',
      'fan1_status', 'fan2_status', 'fan3_status'
    ];
    
    const missingFields = requiredFields.filter(field => 
      statusData[field] === undefined || statusData[field] === null
    );
    
    if (missingFields.length > 0) {
      throw new Error(`缺少必需字段: ${missingFields.join(', ')}`);
    }
    
    return true;
  }
}

// ================== 使用示例 ==================

/**
 * 使用示例
 */
async function exampleUsage() {
  // 创建AI诊断客户端
  const aiClient = new TurbineAIDiagnosisClient();
  
  // 模拟状态数据
  const statusData = {
    status: '并网发电',
    power_output: 1450.0,
    wind_speed: 8.2,
    vibration: 0.7,
    pitch_system_status: '正常',
    yaw_system_status: '正常',
    main_bearing_status: '预警',
    gearbox_status: '正常',
    generator_status: '故障',
    converter_status: '正常',
    fan1_status: '正常',
    fan2_status: '正常',
    fan3_status: '预警'
  };
  
  try {
    // 验证数据
    aiClient.validateStatusData(statusData);
    
    // 执行诊断
    const result = await aiClient.diagnose('F01', statusData);
    
    console.log('诊断结果:', result.ai_diagnosis);
    console.log('维护建议:', result.ai_diagnosis.suggestions);
    
  } catch (error) {
    console.error('诊断失败:', error.message);
  }
}

// ================== 错误处理工具函数 ==================

/**
 * 通用错误处理函数
 */
function handleAIDiagnosisError(error, context = '') {
  console.error(`❌ [${context}] AI诊断错误:`, error);
  
  let userMessage = '诊断失败';
  
  if (error.message.includes('缺少必需字段')) {
    userMessage = '数据不完整，请检查设备状态';
  } else if (error.message.includes('HTTP 400')) {
    userMessage = '请求参数错误';
  } else if (error.message.includes('HTTP 404')) {
    userMessage = '风机不存在';
  } else if (error.message.includes('HTTP 503')) {
    userMessage = 'AI服务暂时不可用';
  } else if (error.message.includes('fetch')) {
    userMessage = '网络连接失败';
  }
  
  return userMessage;
}

// 导出供其他模块使用
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    performAIDiagnosisWithFetch,
    performAIDiagnosisWithAxios,
    TurbineAIDiagnosisClient,
    handleAIDiagnosisError
  };
} 