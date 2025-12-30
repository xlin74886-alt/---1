import { APIClient } from '@/utils/api-config'

// 图像检测API客户端
export class ImageDetectionAPI extends APIClient {
  constructor() {
    super('imageDetection')
  }

  // 单张图像检测
  async detectImage(file, options = {}) {
    const formData = new FormData()
    formData.append('image', file)
    
    const {
      confidence = 0.5,
      iou_threshold = 0.5,
      save_result = true
    } = options
    
    formData.append('confidence', confidence.toString())
    formData.append('iou_threshold', iou_threshold.toString())
    formData.append('save_result', save_result.toString())

    // 调试日志
    if (this.debug) {
      console.log('🖼️ 单张图像检测参数:', {
        fileName: file.name,
        fileSize: `${Math.round(file.size / 1024)}KB`,
        confidence,
        iou_threshold,
        save_result
      })
    }

    try {
      const result = await this.request('detect', {
        method: 'POST',
        body: formData
      })

      // 调试标注图像
      if (this.debug) {
        console.log('🖼️ 单张检测结果:', {
          success: result.success,
          detectionsCount: result.detections?.length || 0,
          hasAnnotatedImage: !!result.annotated_image_base64,
          annotatedImageLength: result.annotated_image_base64?.length || 0,
          saveResultParam: save_result
        })
        
        if (save_result && !result.annotated_image_base64) {
          console.warn('⚠️ 请求生成标注图像但API未返回annotated_image_base64字段')
        }
      }

      return result
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // 批量图像检测
  async batchDetect(files, options = {}) {
    const formData = new FormData()
    
    files.forEach(file => {
      formData.append('images', file)
    })
    
    const {
      confidence = 0.5,
      iou_threshold = 0.5,
      save_result = true  // 👈 修改默认值为true，确保生成标注图像
    } = options
    
    formData.append('confidence', confidence.toString())
    formData.append('iou_threshold', iou_threshold.toString())
    formData.append('save_result', save_result.toString())

    // 调试日志
    if (this.debug) {
      console.log('🖼️ 批量图像检测参数:', {
        filesCount: files.length,
        fileNames: files.map(f => f.name),
        totalSize: `${Math.round(files.reduce((sum, f) => sum + f.size, 0) / 1024)}KB`,
        confidence,
        iou_threshold,
        save_result
      })
    }

    try {
      const result = await this.request('batchDetect', {
        method: 'POST',
        body: formData
      })

      // 调试批量检测结果
      if (this.debug) {
        console.log('🖼️ 批量检测结果:', {
          success: result.success,
          processedCount: result.results?.length || 0,
          successfulCount: result.results?.filter(r => r.success).length || 0,
          failedCount: result.failed_results?.length || 0,
          saveResultParam: save_result
        })

        // 检查每个结果的标注图像
        if (result.results) {
          result.results.forEach((imgResult, index) => {
            if (imgResult.success) {
              const hasAnnotated = !!imgResult.annotated_image_base64
              console.log(`  📸 图像 ${index + 1}(${files[index]?.name}):`, {
                detectionsCount: imgResult.detections?.length || 0,
                hasAnnotatedImage: hasAnnotated,
                annotatedImageLength: imgResult.annotated_image_base64?.length || 0
              })
              
              if (save_result && !hasAnnotated) {
                console.warn(`⚠️ 图像 ${index + 1} 请求生成标注图像但未返回annotated_image_base64`)
              }
            }
          })
        }
      }

      return result
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // 获取模型信息
  async getModelInfo() {
    try {
      return await this.request('modelInfo', { method: 'GET' })
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // 测试API
  async testAPI() {
    try {
      return await this.request('test', { method: 'GET' })
    } catch (error) {
      return { success: false, error: error.message }
    }
  }
}

// 故障诊断API客户端
export class FaultDiagnosisAPI extends APIClient {
  constructor() {
    super('faultDiagnosis')
  }

  // 单个序列故障诊断
  async diagnoseFault(sequence, options = {}) {
    const {
      turbine_id = 'unknown',
      timestamp = new Date().toISOString()
    } = options

    // 数据验证
    if (!Array.isArray(sequence)) {
      return { success: false, error: '振动数据必须是数组格式' }
    }
    
    if (sequence.length !== 1024) {
      return { 
        success: false, 
        error: `数据长度必须为1024，当前长度：${sequence.length}` 
      }
    }
    
    // 数值有效性检查
    if (sequence.some(val => typeof val !== 'number' || isNaN(val))) {
      return { success: false, error: '数据包含无效数值' }
    }

    const requestData = {
      sequence,
      turbine_id,
      timestamp
    }

    if (this.debug) {
      console.log('🔧 故障诊断参数:', {
        turbineId: turbine_id,
        sequenceLength: sequence.length,
        dataRange: {
          min: Math.min(...sequence).toFixed(3),
          max: Math.max(...sequence).toFixed(3),
          mean: (sequence.reduce((a, b) => a + b) / sequence.length).toFixed(3)
        },
        timestamp
      })
    }

    try {
      const result = await this.request('predict', {
        method: 'POST',
        body: JSON.stringify(requestData)
      })

      if (this.debug) {
        console.log('🔧 故障诊断结果:', {
          success: result.success,
          faultType: result.prediction?.fault_type,
          confidence: result.prediction?.confidence,
          severity: result.prediction?.severity,
          processingTime: result.processing_time
        })
      }

      return result
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // 批量序列故障诊断
  async batchDiagnose(sequences, options = {}) {
    const {
      turbine_ids = [],
      batch_name = `batch_${Date.now()}`
    } = options

    // 数据验证
    if (!Array.isArray(sequences) || sequences.length === 0) {
      return { success: false, error: '序列数据不能为空' }
    }

    if (sequences.length > 50) {
      return { 
        success: false, 
        error: `批量预测最多支持50个序列，当前数量：${sequences.length}` 
      }
    }

    // 验证每个序列
    for (let i = 0; i < sequences.length; i++) {
      const sequence = sequences[i]
      if (!Array.isArray(sequence)) {
        return { success: false, error: `序列 ${i + 1} 不是数组格式` }
      }
      if (sequence.length !== 1024) {
        return { 
          success: false, 
          error: `序列 ${i + 1} 长度必须为1024，当前长度：${sequence.length}` 
        }
      }
      if (sequence.some(val => typeof val !== 'number' || isNaN(val))) {
        return { success: false, error: `序列 ${i + 1} 包含无效数值` }
      }
    }

    const requestData = {
      sequences,
      turbine_ids,
      batch_name
    }

    if (this.debug) {
      console.log('🔧 批量故障诊断参数:', {
        sequencesCount: sequences.length,
        turbineIds: turbine_ids,
        batchName: batch_name
      })
    }

    try {
      const result = await this.request('predictBatch', {
        method: 'POST',
        body: JSON.stringify(requestData)
      })

      if (this.debug) {
        console.log('🔧 批量故障诊断结果:', {
          success: result.success,
          totalProcessed: result.summary?.total_processed,
          successful: result.summary?.successful,
          failed: result.summary?.failed,
          successRate: result.summary?.success_rate
        })
      }

      return result
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // 故障趋势分析
  async analyzeTrend(sequences, options = {}) {
    const {
      timestamps = [],
      turbine_id = 'unknown'
    } = options

    // 数据验证
    if (!Array.isArray(sequences) || sequences.length < 2) {
      return { success: false, error: '趋势分析至少需要2个序列' }
    }

    // 验证每个序列
    for (let i = 0; i < sequences.length; i++) {
      const sequence = sequences[i]
      if (!Array.isArray(sequence)) {
        return { success: false, error: `序列 ${i + 1} 不是数组格式` }
      }
      if (sequence.length !== 1024) {
        return { 
          success: false, 
          error: `序列 ${i + 1} 长度必须为1024，当前长度：${sequence.length}` 
        }
      }
    }

    const requestData = {
      sequences,
      timestamps,
      turbine_id
    }

    if (this.debug) {
      console.log('🔧 趋势分析参数:', {
        sequencesCount: sequences.length,
        turbineId: turbine_id,
        hasTimestamps: timestamps.length > 0
      })
    }

    try {
      const result = await this.request('analyzeTrend', {
        method: 'POST',
        body: JSON.stringify(requestData)
      })

      if (this.debug) {
        console.log('🔧 趋势分析结果:', {
          success: result.success,
          sequenceCount: result.trend_analysis?.sequence_count,
          dominantFault: result.trend_analysis?.trend_summary?.dominant_fault,
          averageConfidence: result.trend_analysis?.trend_summary?.average_confidence
        })
      }

      return result
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // 获取模型信息
  async getModelInfo() {
    try {
      return await this.request('modelInfo', { method: 'GET' })
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // 测试API
  async testAPI() {
    try {
      return await this.request('test', { method: 'GET' })
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // 生成测试数据
  generateTestSequence(length = 1024, faultType = 'normal') {
    const sequence = []
    
    switch (faultType) {
      case 'inner_race':
        // 内圈故障：高频冲击特征
        for (let i = 0; i < length; i++) {
          const base = Math.sin(2 * Math.PI * i / 64) * 0.1
          const impulse = i % 127 === 0 ? Math.random() * 2 : 0
          const noise = (Math.random() - 0.5) * 0.1
          sequence.push(base + impulse + noise)
        }
        break
        
      case 'outer_race':
        // 外圈故障：周期性冲击
        for (let i = 0; i < length; i++) {
          const base = Math.sin(2 * Math.PI * i / 96) * 0.1
          const impulse = i % 156 === 0 ? Math.random() * 1.5 : 0
          const noise = (Math.random() - 0.5) * 0.1
          sequence.push(base + impulse + noise)
        }
        break
        
      case 'ball':
        // 滚动体故障：不规则冲击
        for (let i = 0; i < length; i++) {
          const base = Math.sin(2 * Math.PI * i / 128) * 0.1
          const impulse = Math.random() > 0.95 ? Math.random() * 1.2 : 0
          const noise = (Math.random() - 0.5) * 0.1
          sequence.push(base + impulse + noise)
        }
        break
        
      default:
        // 正常状态：平稳信号
        for (let i = 0; i < length; i++) {
          const base = Math.sin(2 * Math.PI * i / 256) * 0.05
          const noise = (Math.random() - 0.5) * 0.05
          sequence.push(base + noise)
        }
    }
    
    return sequence
  }
}

// 寿命预测API客户端
export class LifespanPredictionAPI extends APIClient {
  constructor() {
    super('lifespanPrediction')
  }

  // 单个轴承寿命预测
  async predictLifespan(vibrationData, options = {}) {
    const {
      bearing_id = 'unknown',
      timestamp = new Date().toISOString()
    } = options

    // 数据验证
    if (!Array.isArray(vibrationData)) {
      return { success: false, error: '振动数据必须是数组格式' }
    }
    
    if (vibrationData.length !== 2560) {
      return { 
        success: false, 
        error: `数据长度必须为2560，当前长度：${vibrationData.length}` 
      }
    }
    
    // 数值有效性检查
    if (vibrationData.some(val => typeof val !== 'number' || isNaN(val))) {
      return { success: false, error: '数据包含无效数值' }
    }

    const requestData = {
      data: vibrationData,
      bearing_id,
      timestamp
    }

    if (this.debug) {
      console.log('⏰ 寿命预测参数:', {
        bearingId: bearing_id,
        dataLength: vibrationData.length,
        dataRange: {
          min: Math.min(...vibrationData).toFixed(3),
          max: Math.max(...vibrationData).toFixed(3),
          mean: (vibrationData.reduce((a, b) => a + b) / vibrationData.length).toFixed(3),
          rms: Math.sqrt(vibrationData.reduce((sum, val) => sum + val * val, 0) / vibrationData.length).toFixed(3)
        },
        timestamp
      })
    }

    try {
      const result = await this.request('predict', {
        method: 'POST',
        body: JSON.stringify(requestData)
      })

      if (this.debug) {
        console.log('⏰ 寿命预测结果:', {
          success: result.success,
          lifePercentage: result.prediction?.life_percentage,
          healthStatus: result.prediction?.health_status,
          healthLevel: result.prediction?.health_level,
          urgency: result.prediction?.urgency,
          processingTime: result.processing_time
        })
      }

      return result
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // 批量寿命预测
  async batchPredictLifespan(dataList, options = {}) {
    const {
      bearing_ids = [],
      batch_name = `batch_${Date.now()}`
    } = options

    // 数据验证
    if (!Array.isArray(dataList) || dataList.length === 0) {
      return { success: false, error: '数据列表不能为空' }
    }

    if (dataList.length > 20) {
      return { 
        success: false, 
        error: `批量预测最多支持20个序列，当前数量：${dataList.length}` 
      }
    }

    // 验证每个数据序列
    for (let i = 0; i < dataList.length; i++) {
      const data = dataList[i]
      if (!Array.isArray(data)) {
        return { success: false, error: `数据 ${i + 1} 不是数组格式` }
      }
      if (data.length !== 2560) {
        return { 
          success: false, 
          error: `数据 ${i + 1} 长度必须为2560，当前长度：${data.length}` 
        }
      }
      if (data.some(val => typeof val !== 'number' || isNaN(val))) {
        return { success: false, error: `数据 ${i + 1} 包含无效数值` }
      }
    }

    const requestData = {
      data_list: dataList,
      bearing_ids,
      batch_name
    }

    if (this.debug) {
      console.log('⏰ 批量寿命预测参数:', {
        dataCount: dataList.length,
        bearingIds: bearing_ids,
        batchName: batch_name
      })
    }

    try {
      const result = await this.request('predictBatch', {
        method: 'POST',
        body: JSON.stringify(requestData)
      })

      if (this.debug) {
        console.log('⏰ 批量寿命预测结果:', {
          success: result.success,
          totalProcessed: result.batch_info?.total_processed,
          successful: result.batch_info?.successful,
          failed: result.batch_info?.failed,
          successRate: result.batch_info?.success_rate
        })
      }

      return result
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // 健康趋势分析
  async analyzeHealthTrend(dataList, options = {}) {
    const {
      timestamps = [],
      bearing_id = 'unknown'
    } = options

    // 数据验证
    if (!Array.isArray(dataList) || dataList.length < 2) {
      return { success: false, error: '趋势分析至少需要2个数据序列' }
    }

    // 验证每个数据序列
    for (let i = 0; i < dataList.length; i++) {
      const data = dataList[i]
      if (!Array.isArray(data)) {
        return { success: false, error: `数据 ${i + 1} 不是数组格式` }
      }
      if (data.length !== 2560) {
        return { 
          success: false, 
          error: `数据 ${i + 1} 长度必须为2560，当前长度：${data.length}` 
        }
      }
    }

    const requestData = {
      data_list: dataList,
      timestamps,
      bearing_id
    }

    if (this.debug) {
      console.log('⏰ 健康趋势分析参数:', {
        dataCount: dataList.length,
        bearingId: bearing_id,
        hasTimestamps: timestamps.length > 0
      })
    }

    try {
      const result = await this.request('analyzeTrend', {
        method: 'POST',
        body: JSON.stringify(requestData)
      })

      if (this.debug) {
        console.log('⏰ 健康趋势分析结果:', {
          success: result.success,
          trendDirection: result.trend_analysis?.trend_direction,
          healthVariation: result.trend_analysis?.health_variation,
          averageLifespan: result.trend_analysis?.average_lifespan
        })
      }

      return result
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // 获取模型信息
  async getModelInfo() {
    try {
      return await this.request('modelInfo', { method: 'GET' })
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // 测试API
  async testAPI() {
    try {
      return await this.request('test', { method: 'GET' })
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // 生成测试数据
  generateTestData(length = 2560, healthLevel = 'good') {
    const data = []
    
    switch (healthLevel) {
      case 'excellent':
        // 优秀状态：低噪声，规律信号
        for (let i = 0; i < length; i++) {
          const base = Math.sin(2 * Math.PI * i / 512) * 0.5
          const harmonic = Math.sin(2 * Math.PI * i / 256) * 0.2
          const noise = (Math.random() - 0.5) * 0.05
          data.push(base + harmonic + noise)
        }
        break
        
      case 'good':
        // 良好状态：轻微磨损信号
        for (let i = 0; i < length; i++) {
          const base = Math.sin(2 * Math.PI * i / 512) * 0.6
          const harmonic = Math.sin(2 * Math.PI * i / 256) * 0.25
          const wear = Math.sin(2 * Math.PI * i / 128) * 0.1
          const noise = (Math.random() - 0.5) * 0.08
          data.push(base + harmonic + wear + noise)
        }
        break
        
      case 'attention':
        // 需要注意：明显磨损信号
        for (let i = 0; i < length; i++) {
          const base = Math.sin(2 * Math.PI * i / 512) * 0.7
          const harmonic = Math.sin(2 * Math.PI * i / 256) * 0.3
          const wear = Math.sin(2 * Math.PI * i / 128) * 0.2
          const impact = i % 200 === 0 ? Math.random() * 0.5 : 0
          const noise = (Math.random() - 0.5) * 0.1
          data.push(base + harmonic + wear + impact + noise)
        }
        break
        
      case 'warning':
        // 警告状态：严重磨损
        for (let i = 0; i < length; i++) {
          const base = Math.sin(2 * Math.PI * i / 512) * 0.8
          const harmonic = Math.sin(2 * Math.PI * i / 256) * 0.4
          const wear = Math.sin(2 * Math.PI * i / 128) * 0.3
          const impact = i % 150 === 0 ? Math.random() * 0.8 : 0
          const noise = (Math.random() - 0.5) * 0.15
          data.push(base + harmonic + wear + impact + noise)
        }
        break
        
      case 'critical':
        // 危险状态：即将失效
        for (let i = 0; i < length; i++) {
          const base = Math.sin(2 * Math.PI * i / 512) * 1.0
          const harmonic = Math.sin(2 * Math.PI * i / 256) * 0.5
          const wear = Math.sin(2 * Math.PI * i / 128) * 0.4
          const impact = i % 100 === 0 ? Math.random() * 1.2 : 0
          const chaos = Math.random() > 0.9 ? Math.random() * 0.8 : 0
          const noise = (Math.random() - 0.5) * 0.2
          data.push(base + harmonic + wear + impact + chaos + noise)
        }
        break
        
      default:
        // 正常状态
        for (let i = 0; i < length; i++) {
          const base = Math.sin(2 * Math.PI * i / 512) * 0.5
          const noise = (Math.random() - 0.5) * 0.05
          data.push(base + noise)
        }
    }
    
    return data
  }

  // 数据质量检查
  checkDataQuality(vibrationData) {
    if (!Array.isArray(vibrationData) || vibrationData.length !== 2560) {
      return {
        valid: false,
        error: '数据长度必须为2560'
      }
    }

    const stats = {
      mean: vibrationData.reduce((a, b) => a + b) / vibrationData.length,
      max: Math.max(...vibrationData),
      min: Math.min(...vibrationData),
      rms: Math.sqrt(vibrationData.reduce((sum, val) => sum + val * val, 0) / vibrationData.length)
    }

    const warnings = []

    // 检查信号幅值
    if (stats.max - stats.min < 0.01) {
      warnings.push('信号幅值过小，可能影响预测精度')
    }

    // 检查直流偏置
    if (Math.abs(stats.mean) > 1.0) {
      warnings.push('信号存在较大直流偏置')
    }

    // 检查数据范围
    if (stats.max > 10 || stats.min < -10) {
      warnings.push('信号幅值超出推荐范围(-10 ~ +10)')
    }

    return {
      valid: true,
      stats,
      warnings,
      quality: warnings.length === 0 ? 'good' : 'warning'
    }
  }
}

// 故障分析API客户端
export class FaultAnalysisAPI extends APIClient {
  constructor() {
    super('faultAnalysis')
  }

  // 故障分析
  async analyzeFault(formData) {
    try {
      return await this.request('analyze', {
        method: 'POST',
        body: formData
      })
    } catch (error) {
      return { success: false, error: error.message }
    }
  }
}

// 寿命分析API客户端
export class LifespanAnalysisAPI extends APIClient {
  constructor() {
    super('lifespanAnalysis')
  }

  // 寿命分析
  async analyzeLifespan(formData) {
    try {
      return await this.request('analyze', {
        method: 'POST',
        body: formData
      })
    } catch (error) {
      return { success: false, error: error.message }
    }
  }
}

// 功率预测API客户端
export class PowerPredictionAPI extends APIClient {
  constructor() {
    super('powerPrediction')
  }

  // 功率预测
  async predict(data) {
    try {
      return await this.request('predict', {
        method: 'POST',
        body: JSON.stringify(data)
      })
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // 获取模型列表
  async getModels() {
    try {
      return await this.request('models', { method: 'GET' })
    } catch (error) {
      return { success: false, error: error.message }
    }
  }
}

// 离线分析API客户端
export class OfflineAnalysisAPI extends APIClient {
  constructor() {
    super('offlineAnalysis')
  }

  // 离线分析
  async analyze(formData) {
    try {
      return await this.request('analyze', {
        method: 'POST',
        body: formData
      })
    } catch (error) {
      return { success: false, error: error.message }
    }
  }
}

// 导出所有API客户端
export default {
  ImageDetectionAPI,
  FaultDiagnosisAPI,
  LifespanPredictionAPI,
  FaultAnalysisAPI,
  LifespanAnalysisAPI,
  PowerPredictionAPI,
  OfflineAnalysisAPI
} 