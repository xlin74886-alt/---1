<template>
  <div class="fault-analysis-component">
    <!-- 故障诊断主面板 -->
    <div class="panel fault-diagnosis-panel">
      <div class="panel-header">
        <h3>
          <i class="fas fa-shield-alt"></i>
          {{ analysisType === 'overall' ? '总体故障诊断分析' : `${selectedFan} 故障诊断分析` }}
        </h3>
        <!-- API状态指示器 -->
        <div class="api-status" :class="apiStatus.status">
          <i :class="apiStatus.icon"></i>
          <span>{{ apiStatus.message }}</span>
        </div>
      </div>

      <!-- 数据上传区域 -->
      <div class="data-upload-section">
        <div class="upload-options">
          <label class="upload-option">
            <input type="radio" v-model="uploadMode" value="file" name="uploadMode">
            <span>文件上传</span>
          </label>
          <label class="upload-option">
            <input type="radio" v-model="uploadMode" value="generate" name="uploadMode">
            <span>生成测试数据</span>
          </label>
        </div>

        <!-- 文件上传模式 -->
        <div v-if="uploadMode === 'file'" class="file-upload-mode">
          <div class="upload-area" @click="$refs.vibrationFileInput.click()">
            <div class="upload-icon">
              <i class="fas fa-file-csv"></i>
            </div>
            <div class="upload-text">上传振动数据文件</div>
            <div class="upload-hint">支持 CSV 格式，每行包含1024个数值</div>
          </div>
          <input 
            ref="vibrationFileInput"
            type="file" 
            accept=".csv,.txt"
            multiple 
            style="display:none;"
            @change="handleFileUpload"
          >
        </div>

        <!-- 生成测试数据模式 -->
        <div v-if="uploadMode === 'generate'" class="generate-data-mode">
          <div class="generate-controls">
            <div class="control-group">
              <label>故障类型</label>
              <select v-model="generateFaultType">
                <option value="normal">正常</option>
                <option value="inner_race">内圈故障</option>
                <option value="outer_race">外圈故障</option>
                <option value="ball">滚动体故障</option>
              </select>
            </div>
            <div class="control-group">
              <label>生成数量</label>
              <input type="number" v-model="generateCount" min="1" max="10" />
            </div>
            <button class="generate-btn" @click="generateTestData">
              <i class="fas fa-magic"></i>
              生成数据
            </button>
          </div>
        </div>
      </div>

      <!-- 已上传数据列表 -->
      <div v-if="vibrationDataList.length > 0" class="uploaded-data">
        <div class="uploaded-data-header">
          <span class="data-count">已准备 {{ vibrationDataList.length }} 个振动数据序列</span>
          <button class="clear-all-btn" @click="clearAllData" title="清空所有数据">
            <i class="fas fa-trash"></i>
            清空
          </button>
        </div>
        <div 
          v-for="(dataItem, index) in vibrationDataList" 
          :key="index"
          class="data-item"
        >
          <div class="data-preview">
            <canvas 
              :ref="`chart-${index}`"
              width="100" 
              height="40"
              class="mini-chart"
            ></canvas>
          </div>
          <div class="data-info">
            <span class="data-name">{{ dataItem.name }}</span>
            <span class="data-length">长度: {{ dataItem.data.length }}</span>
            <span class="data-range">
              范围: {{ dataItem.range.min.toFixed(3) }} ~ {{ dataItem.range.max.toFixed(3) }}
            </span>
          </div>
          <button class="remove-data-btn" @click="removeData(index)" title="删除此数据">
            <i class="fas fa-times"></i>
          </button>
        </div>
      </div>

      <!-- 诊断参数设置 -->
      <div class="diagnosis-parameters">
        <h4>诊断参数</h4>
        <div class="parameter-grid">
          <div class="parameter-item">
            <label>风机ID</label>
            <input type="text" v-model="turbineId" placeholder="如：T001">
          </div>
          <div class="parameter-item">
            <label>诊断模式</label>
            <select v-model="diagnosisMode">
              <option value="single">单个诊断</option>
              <option value="batch">批量诊断</option>
              <option value="trend">趋势分析</option>
            </select>
          </div>
        </div>
      </div>

      <!-- 诊断控制按钮 -->
      <div class="diagnosis-controls">
        <button 
          class="start-diagnosis-btn"
          @click="startDiagnosis"
          :disabled="vibrationDataList.length === 0 || isAnalyzing || !apiStatus.available"
        >
          <i v-if="isAnalyzing" class="fas fa-spinner fa-spin"></i>
          <i v-else class="fas fa-stethoscope"></i>
          {{ getDiagnosisButtonText() }}
        </button>
        
        <!-- 诊断进度 -->
        <div v-if="isAnalyzing && diagnosisProgress" class="diagnosis-progress">
          <div class="progress-text">
            {{ diagnosisProgress.text }}
          </div>
          <div class="progress-bar">
            <div 
              class="progress-fill" 
              :style="{ width: diagnosisProgress.percentage + '%' }"
            ></div>
          </div>
        </div>
      </div>
    </div>

    <!-- 诊断结果显示 -->
    <div v-if="diagnosisResults" class="diagnosis-results-panel">
      <div class="panel-header">
        <h3>
          <i class="fas fa-chart-line"></i>
          诊断结果
        </h3>
      </div>

      <!-- 结果概览 -->
      <div class="results-overview">
        <div class="overview-stats">
          <div class="stat-card">
            <div class="stat-icon" :class="getSeverityClass(diagnosisResults.overallSeverity)">
              <i :class="getSeverityIcon(diagnosisResults.overallSeverity)"></i>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ diagnosisResults.faultCount }}</div>
              <div class="stat-label">故障检出</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon normal">
              <i class="fas fa-check-circle"></i>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ diagnosisResults.normalCount }}</div>
              <div class="stat-label">正常设备</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon accuracy">
              <i class="fas fa-bullseye"></i>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ diagnosisResults.avgConfidence }}%</div>
              <div class="stat-label">平均置信度</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon time">
              <i class="fas fa-clock"></i>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ diagnosisResults.processingTime }}s</div>
              <div class="stat-label">处理时间</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 详细诊断结果 -->
      <div class="detailed-diagnosis-results">
        <div 
          v-for="(result, index) in diagnosisResults.detailedResults" 
          :key="index"
          class="diagnosis-result-item"
        >
          <div class="result-header">
            <span class="data-name">{{ result.dataName }}</span>
            <div class="result-badges">
              <span class="fault-type-badge" :class="getFaultTypeClass(result.faultType)">
                {{ result.faultType }}
              </span>
              <span class="confidence-badge" :class="getConfidenceClass(result.confidence)">
                {{ (result.confidence * 100).toFixed(1) }}%
              </span>
              <span class="severity-badge" :class="getSeverityClass(result.severity)">
                {{ getSeverityText(result.severity) }}
              </span>
            </div>
          </div>
          
          <div class="result-content">
            <!-- 故障类型概率分布 -->
            <div class="probability-distribution">
              <h5>故障类型概率分布</h5>
              <div class="probability-bars">
                <div 
                  v-for="(prob, faultType) in result.probabilities" 
                  :key="faultType"
                  class="probability-bar-item"
                >
                  <span class="fault-name">{{ getFaultTypeName(faultType) }}</span>
                  <div class="probability-bar">
                    <div 
                      class="probability-fill"
                      :style="{ 
                        width: `${prob.probability * 100}%`,
                        backgroundColor: prob.is_predicted ? '#dc2626' : '#e5e7eb'
                      }"
                    ></div>
                  </div>
                  <span class="probability-value">{{ (prob.probability * 100).toFixed(1) }}%</span>
                </div>
              </div>
            </div>
            
            <!-- 诊断详情 -->
            <div class="diagnosis-details">
              <div class="detail-item">
                <span class="detail-label">描述:</span>
                <span class="detail-value">{{ result.description }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">建议:</span>
                <span class="detail-value">{{ result.recommendation }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">处理时间:</span>
                <span class="detail-value">{{ result.processingTime }}秒</span>
              </div>
              <div v-if="result.timestamp" class="detail-item">
                <span class="detail-label">诊断时间:</span>
                <span class="detail-value">{{ formatTimestamp(result.timestamp) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 趋势分析结果 -->
      <div v-if="diagnosisResults.trendAnalysis" class="trend-analysis-results">
        <h4>
          <i class="fas fa-chart-line"></i>
          趋势分析
        </h4>
        <div class="trend-summary">
          <div class="trend-item">
            <span class="trend-label">主要故障类型:</span>
            <span class="trend-value">{{ diagnosisResults.trendAnalysis.dominantFault }}</span>
          </div>
          <div class="trend-item">
            <span class="trend-label">故障分布:</span>
            <span class="trend-value">
              <span 
                v-for="(count, faultType) in diagnosisResults.trendAnalysis.faultDistribution" 
                :key="faultType"
                class="fault-distribution-item"
              >
                {{ getFaultTypeName(faultType) }}({{ count }})
              </span>
            </span>
          </div>
          <div class="trend-item">
            <span class="trend-label">置信度稳定性:</span>
            <span class="trend-value">{{ (diagnosisResults.trendAnalysis.confidenceStability * 100).toFixed(1) }}%</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 测试工具面板 -->
    <div class="panel test-tools-panel">
      <div class="panel-header">
        <h3>
          <i class="fas fa-tools"></i>
          测试工具
        </h3>
      </div>

      <div class="test-tools">
        <button class="test-btn" @click="testAPIConnection">
          <i class="fas fa-network-wired"></i>
          测试API连接
        </button>
        <button class="test-btn" @click="getModelInfo">
          <i class="fas fa-info-circle"></i>
          获取模型信息
        </button>
        <button class="test-btn" @click="runQuickTest">
          <i class="fas fa-zap"></i>
          快速测试
        </button>
      </div>

      <!-- 模型信息显示 -->
      <div v-if="modelInfo" class="model-info">
        <h4>模型信息</h4>
        <div class="info-grid">
          <div class="info-item">
            <span class="info-label">设备:</span>
            <span class="info-value">{{ modelInfo.device }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">输入长度:</span>
            <span class="info-value">{{ modelInfo.input_requirements?.sequence_length }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">故障类型:</span>
            <span class="info-value">{{ modelInfo.fault_types?.join(', ') }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, defineProps, defineEmits, onMounted, nextTick } from 'vue'
import { FaultDiagnosisAPI } from '@/utils/api-clients'

// Props
const props = defineProps({
  analysisType: {
    type: String,
    default: 'overall'
  },
  selectedFan: {
    type: String,
    default: 'F01'
  }
})

// Emits
const emit = defineEmits(['analysis-complete', 'analysis-error'])

// 响应式数据
const isAnalyzing = ref(false)
const vibrationDataList = ref([])
const diagnosisResults = ref(null)
const diagnosisProgress = ref(null)
const modelInfo = ref(null)

// 上传模式和参数
const uploadMode = ref('generate')
const generateFaultType = ref('normal')
const generateCount = ref(1)
const turbineId = ref(props.selectedFan || 'T001')
const diagnosisMode = ref('single')

// API状态
const apiStatus = ref({
  status: 'checking',
  message: '检查服务状态...',
  icon: 'fas fa-spinner fa-spin',
  available: false
})

// API实例
const api = new FaultDiagnosisAPI()

// 组件挂载时检查API状态
onMounted(async () => {
  await checkAPIStatus()
})

// 检查API服务状态
const checkAPIStatus = async () => {
  try {
    const health = await api.checkHealth()
    
    if (health.success) {
      apiStatus.value = {
        status: 'online',
        message: '故障诊断服务在线',
        icon: 'fas fa-check-circle',
        available: true
      }
    } else {
      apiStatus.value = {
        status: 'offline',
        message: '故障诊断服务离线',
        icon: 'fas fa-times-circle',
        available: false
      }
    }
  } catch (error) {
    apiStatus.value = {
      status: 'error',
      message: '无法连接到故障诊断服务',
      icon: 'fas fa-exclamation-triangle',
      available: false
    }
  }
}

// 文件上传处理
const handleFileUpload = async (event) => {
  const files = Array.from(event.target.files)
  
  for (const file of files) {
    if (!file.name.toLowerCase().endsWith('.csv') && !file.name.toLowerCase().endsWith('.txt')) {
      alert(`${file.name} 不是支持的文件格式`)
      continue
    }
    
    if (file.size > 10 * 1024 * 1024) {
      alert(`${file.name} 文件大小超过10MB限制`)
      continue
    }
    
    try {
      const text = await file.text()
      const lines = text.trim().split('\n')
      
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim()
        if (!line) continue
        
        const values = line.split(',').map(v => parseFloat(v.trim())).filter(v => !isNaN(v))
        
        if (values.length === 1024) {
          addVibrationData(values, `${file.name}_行${i + 1}`)
        } else if (values.length > 0) {
          console.warn(`文件 ${file.name} 行 ${i + 1} 数据长度为 ${values.length}，需要1024`)
        }
      }
    } catch (error) {
      console.error(`读取文件 ${file.name} 失败:`, error)
      alert(`读取文件 ${file.name} 失败`)
    }
  }
  
  event.target.value = ''
}

// 生成测试数据
const generateTestData = () => {
  for (let i = 0; i < generateCount.value; i++) {
    const sequence = api.generateTestSequence(1024, generateFaultType.value)
    const name = `测试数据_${generateFaultType.value}_${i + 1}`
    addVibrationData(sequence, name)
  }
}

// 添加振动数据
const addVibrationData = (data, name) => {
  if (!Array.isArray(data) || data.length !== 1024) {
    console.error('数据格式错误：长度必须为1024')
    return
  }
  
  const dataItem = {
    name,
    data,
    range: {
      min: Math.min(...data),
      max: Math.max(...data),
      mean: data.reduce((a, b) => a + b) / data.length
    },
    timestamp: new Date().toISOString()
  }
  
  vibrationDataList.value.push(dataItem)
  
  // 渲染图表
  nextTick(() => {
    renderMiniChart(vibrationDataList.value.length - 1, data)
  })
}

// 渲染迷你图表
const renderMiniChart = (index, data) => {
  const canvas = document.querySelector(`canvas[ref="chart-${index}"]`)
  if (!canvas) return
  
  const ctx = canvas.getContext('2d')
  const width = canvas.width
  const height = canvas.height
  
  ctx.clearRect(0, 0, width, height)
  
  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1
  
  ctx.strokeStyle = '#dc2626'
  ctx.lineWidth = 1
  ctx.beginPath()
  
  for (let i = 0; i < data.length; i += 10) {
    const x = (i / data.length) * width
    const y = height - ((data[i] - min) / range) * height
    
    if (i === 0) {
      ctx.moveTo(x, y)
    } else {
      ctx.lineTo(x, y)
    }
  }
  
  ctx.stroke()
}

// 删除数据
const removeData = (index) => {
  if (index >= 0 && index < vibrationDataList.value.length) {
    vibrationDataList.value.splice(index, 1)
  }
}

// 清空所有数据
const clearAllData = () => {
  if (vibrationDataList.value.length === 0) return
  
  if (confirm(`确定要删除所有 ${vibrationDataList.value.length} 个数据吗？`)) {
    vibrationDataList.value = []
    diagnosisResults.value = null
  }
}

// 开始诊断
const startDiagnosis = async () => {
  if (vibrationDataList.value.length === 0) {
    alert('请先准备振动数据')
    return
  }
  
  if (!apiStatus.value.available) {
    alert('故障诊断服务不可用，请检查服务状态')
    return
  }
  
  isAnalyzing.value = true
  diagnosisProgress.value = {
    text: '正在初始化诊断...',
    percentage: 0
  }
  
  try {
    let results = []
    let overallResults = null
    
    if (diagnosisMode.value === 'single') {
      // 单个诊断模式
      for (let i = 0; i < vibrationDataList.value.length; i++) {
        const dataItem = vibrationDataList.value[i]
        
        diagnosisProgress.value = {
          text: `正在诊断第 ${i + 1} / ${vibrationDataList.value.length} 个数据...`,
          percentage: Math.round((i / vibrationDataList.value.length) * 100)
        }
        
        const result = await api.diagnoseFault(dataItem.data, {
          turbine_id: turbineId.value,
          timestamp: dataItem.timestamp
        })
        
        if (result.success) {
          results.push({
            dataName: dataItem.name,
            faultType: result.prediction.fault_type,
            confidence: result.prediction.confidence,
            severity: result.prediction.severity,
            description: result.prediction.description,
            recommendation: result.prediction.recommendation,
            probabilities: result.probabilities,
            processingTime: result.processing_time,
            timestamp: result.timestamp
          })
        } else {
          console.error(`诊断失败 ${dataItem.name}:`, result.error)
        }
      }
    } else if (diagnosisMode.value === 'batch') {
      // 批量诊断模式
      diagnosisProgress.value = {
        text: '正在执行批量诊断...',
        percentage: 50
      }
      
      const sequences = vibrationDataList.value.map(item => item.data)
      const turbineIds = vibrationDataList.value.map((_, index) => `${turbineId.value}_${index + 1}`)
      
      const result = await api.batchDiagnose(sequences, {
        turbine_ids: turbineIds,
        batch_name: `诊断批次_${Date.now()}`
      })
      
      if (result.success) {
        results = result.results.map((batchResult, index) => ({
          dataName: vibrationDataList.value[index].name,
          faultType: batchResult.fault_type,
          confidence: batchResult.confidence,
          severity: batchResult.severity,
          description: '批量诊断结果',
          recommendation: getSeverityRecommendation(batchResult.severity),
          probabilities: batchResult.probabilities || {},
          processingTime: result.batch_info.processing_time / result.results.length,
          timestamp: result.timestamp
        }))
      }
    } else if (diagnosisMode.value === 'trend') {
      // 趋势分析模式
      if (vibrationDataList.value.length < 2) {
        throw new Error('趋势分析至少需要2个数据序列')
      }
      
      diagnosisProgress.value = {
        text: '正在执行趋势分析...',
        percentage: 50
      }
      
      const sequences = vibrationDataList.value.map(item => item.data)
      const timestamps = vibrationDataList.value.map(item => item.timestamp)
      
      const result = await api.analyzeTrend(sequences, {
        timestamps,
        turbine_id: turbineId.value
      })
      
      if (result.success) {
        const trendData = result.trend_analysis
        
        // 处理趋势分析结果
        results = trendData.predictions.map((prediction, index) => ({
          dataName: vibrationDataList.value[index].name,
          faultType: prediction.fault_type,
          confidence: prediction.confidence,
          severity: prediction.severity,
          description: '趋势分析结果',
          recommendation: getSeverityRecommendation(prediction.severity),
          probabilities: {},
          processingTime: 0,
          timestamp: prediction.timestamp
        }))
        
        overallResults = {
          trendAnalysis: {
            dominantFault: trendData.trend_summary.dominant_fault,
            faultDistribution: trendData.trend_summary.fault_distribution,
            confidenceStability: trendData.trend_summary.confidence_stability
          }
        }
      }
    }
    
    // 生成最终结果
    const faultResults = results.filter(r => r.faultType !== '正常')
    const normalResults = results.filter(r => r.faultType === '正常')
    const avgConfidence = results.length > 0 
      ? Math.round(results.reduce((sum, r) => sum + r.confidence, 0) / results.length * 100)
      : 0
    
    const overallSeverity = faultResults.length > 0 
      ? faultResults.reduce((max, r) => getSeverityLevel(r.severity) > getSeverityLevel(max) ? r.severity : max, 'normal')
      : 'normal'
    
    diagnosisResults.value = {
      faultCount: faultResults.length,
      normalCount: normalResults.length,
      avgConfidence,
      overallSeverity,
      processingTime: results.reduce((sum, r) => sum + r.processingTime, 0).toFixed(2),
      detailedResults: results,
      ...overallResults
    }
    
    emit('analysis-complete', diagnosisResults.value)
    
  } catch (error) {
    console.error('故障诊断失败:', error)
    alert(`故障诊断失败: ${error.message}`)
    emit('analysis-error', error)
  } finally {
    isAnalyzing.value = false
    diagnosisProgress.value = null
  }
}

// 测试API连接
const testAPIConnection = async () => {
  try {
    const result = await api.testAPI()
    if (result.success) {
      alert('API连接测试成功！')
    } else {
      alert(`API连接测试失败: ${result.error}`)
    }
  } catch (error) {
    alert(`API连接测试失败: ${error.message}`)
  }
}

// 获取模型信息
const getModelInfo = async () => {
  try {
    const result = await api.getModelInfo()
    if (result.success) {
      modelInfo.value = result.model_info
    } else {
      alert(`获取模型信息失败: ${result.error}`)
    }
  } catch (error) {
    alert(`获取模型信息失败: ${error.message}`)
  }
}

// 快速测试
const runQuickTest = async () => {
  try {
    const testData = api.generateTestSequence(1024, 'inner_race')
    const result = await api.diagnoseFault(testData, {
      turbine_id: 'TEST',
      timestamp: new Date().toISOString()
    })
    
    if (result.success) {
      alert(`快速测试成功！\n故障类型: ${result.prediction.fault_type}\n置信度: ${(result.prediction.confidence * 100).toFixed(1)}%`)
    } else {
      alert(`快速测试失败: ${result.error}`)
    }
  } catch (error) {
    alert(`快速测试失败: ${error.message}`)
  }
}

// 辅助方法
const getDiagnosisButtonText = () => {
  if (!apiStatus.value.available) {
    return '诊断服务不可用'
  }
  if (isAnalyzing.value) {
    return '诊断中...'
  }
  if (vibrationDataList.value.length === 0) {
    return '请先准备数据'
  }
  return `开始${diagnosisMode.value === 'single' ? '单个' : diagnosisMode.value === 'batch' ? '批量' : '趋势'}诊断 (${vibrationDataList.value.length} 个数据)`
}

const getSeverityClass = (severity) => {
  switch (severity) {
    case 'critical': return 'critical'
    case 'warning': return 'warning'
    case 'attention': return 'attention'
    case 'normal': return 'normal'
    default: return 'normal'
  }
}

const getSeverityIcon = (severity) => {
  switch (severity) {
    case 'critical': return 'fas fa-exclamation-triangle'
    case 'warning': return 'fas fa-exclamation-circle'
    case 'attention': return 'fas fa-info-circle'
    case 'normal': return 'fas fa-check-circle'
    default: return 'fas fa-question-circle'
  }
}

const getSeverityText = (severity) => {
  switch (severity) {
    case 'critical': return '严重'
    case 'warning': return '警告'
    case 'attention': return '注意'
    case 'normal': return '正常'
    default: return '未知'
  }
}

const getSeverityLevel = (severity) => {
  switch (severity) {
    case 'critical': return 4
    case 'warning': return 3
    case 'attention': return 2
    case 'normal': return 1
    default: return 0
  }
}

const getSeverityRecommendation = (severity) => {
  switch (severity) {
    case 'critical': return '立即停机检查，安排紧急维修'
    case 'warning': return '安排维护检查，监控设备状态'
    case 'attention': return '加强监测，定期检查'
    case 'normal': return '继续正常运行'
    default: return '需要进一步分析'
  }
}

const getFaultTypeClass = (faultType) => {
  if (faultType.includes('内圈')) return 'inner-race'
  if (faultType.includes('外圈')) return 'outer-race'
  if (faultType.includes('滚动体')) return 'ball'
  if (faultType.includes('正常')) return 'normal'
  return 'unknown'
}

const getFaultTypeName = (faultType) => {
  const mapping = {
    'ib600_2_new': '内圈故障',
    'n600_3_2_new': '正常',
    'ob600_2_new': '外圈故障',
    'tb600_2_new': '滚动体故障'
  }
  return mapping[faultType] || faultType
}

const getConfidenceClass = (confidence) => {
  if (confidence >= 0.8) return 'high-confidence'
  if (confidence >= 0.6) return 'medium-confidence'
  return 'low-confidence'
}

const formatTimestamp = (timestamp) => {
  return new Date(timestamp).toLocaleString('zh-CN')
}

// 暴露方法给父组件
defineExpose({
  startDiagnosis,
  clearAllData,
  vibrationDataList,
  diagnosisResults,
  checkAPIStatus
})
</script>

<style scoped>
.fault-analysis-component {
  width: 100%;
  display: grid;
  gap: 24px;
}

.panel {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.panel-header h3 {
  margin: 0;
  color: #1e293b;
  font-size: 18px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* API状态指示器 */
.api-status {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
}

.api-status.checking {
  background: #fef3c7;
  color: #92400e;
}

.api-status.online {
  background: #dcfce7;
  color: #166534;
}

.api-status.offline, .api-status.error {
  background: #fecaca;
  color: #991b1b;
}

/* 数据上传区域 */
.data-upload-section {
  margin-bottom: 24px;
}

.upload-options {
  display: flex;
  gap: 20px;
  margin-bottom: 16px;
}

.upload-option {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-weight: 500;
}

.upload-option input[type="radio"] {
  margin: 0;
}

.upload-area {
  border: 2px dashed #cbd5e1;
  border-radius: 12px;
  padding: 40px 20px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.upload-area:hover {
  border-color: #dc2626;
  background: #fef2f2;
}

.upload-icon {
  font-size: 48px;
  color: #94a3b8;
  margin-bottom: 16px;
}

.upload-text {
  font-size: 16px;
  font-weight: 500;
  color: #334155;
  margin-bottom: 8px;
}

.upload-hint {
  font-size: 14px;
  color: #64748b;
}

/* 生成数据模式 */
.generate-data-mode {
  padding: 20px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #f8fafc;
}

.generate-controls {
  display: flex;
  align-items: end;
  gap: 16px;
}

.control-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.control-group label {
  font-weight: 500;
  color: #374151;
  font-size: 14px;
}

.control-group select,
.control-group input {
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
}

.generate-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: linear-gradient(135deg, #dc2626, #b91c1c);
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.generate-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(220, 38, 38, 0.3);
}

/* 已上传数据列表 */
.uploaded-data {
  margin: 20px 0;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 16px;
}

.uploaded-data-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #e5e7eb;
}

.data-count {
  font-size: 14px;
  color: #6b7280;
  font-weight: 500;
}

.clear-all-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: linear-gradient(135deg, #ef4444, #dc2626);
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.clear-all-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
}

.data-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  margin-bottom: 8px;
  position: relative;
}

.data-preview {
  width: 100px;
  height: 40px;
  flex-shrink: 0;
}

.mini-chart {
  width: 100%;
  height: 100%;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
}

.data-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.data-name {
  font-weight: 500;
  color: #1e293b;
}

.data-length, .data-range {
  font-size: 12px;
  color: #64748b;
}

.remove-data-btn {
  position: absolute;
  right: 8px;
  top: 8px;
  width: 24px;
  height: 24px;
  background: #f87171;
  color: white;
  border: none;
  border-radius: 50%;
  font-size: 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.remove-data-btn:hover {
  background: #ef4444;
  transform: scale(1.1);
}

/* 诊断参数设置 */
.diagnosis-parameters {
  margin: 24px 0;
}

.diagnosis-parameters h4 {
  margin: 0 0 16px 0;
  color: #1e293b;
  font-size: 16px;
  font-weight: 600;
}

.parameter-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.parameter-item label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #374151;
}

.parameter-item input,
.parameter-item select {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
}

/* 诊断控制按钮 */
.diagnosis-controls {
  margin-top: 24px;
}

.start-diagnosis-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: linear-gradient(135deg, #dc2626, #b91c1c);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  width: 100%;
  justify-content: center;
}

.start-diagnosis-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(220, 38, 38, 0.3);
}

.start-diagnosis-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

/* 诊断进度 */
.diagnosis-progress {
  margin-top: 16px;
}

.progress-text {
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 8px;
  text-align: center;
}

.progress-bar {
  width: 100%;
  height: 4px;
  background: #e5e7eb;
  border-radius: 2px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #dc2626, #b91c1c);
  transition: width 0.3s ease;
}

/* 诊断结果样式 */
.diagnosis-results-panel {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.results-overview {
  margin-bottom: 24px;
}

.overview-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-radius: 8px;
  background: #f8fafc;
  border: 1px solid #e5e7eb;
}

.stat-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 18px;
}

.stat-icon.critical {
  background: linear-gradient(135deg, #dc2626, #b91c1c);
}

.stat-icon.warning {
  background: linear-gradient(135deg, #f59e0b, #d97706);
}

.stat-icon.attention {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
}

.stat-icon.normal {
  background: linear-gradient(135deg, #10b981, #059669);
}

.stat-icon.accuracy {
  background: linear-gradient(135deg, #8b5cf6, #7c3aed);
}

.stat-icon.time {
  background: linear-gradient(135deg, #6b7280, #4b5563);
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #1e293b;
}

.stat-label {
  font-size: 14px;
  color: #64748b;
}

/* 详细诊断结果 */
.detailed-diagnosis-results {
  margin: 24px 0;
}

.diagnosis-result-item {
  margin-bottom: 20px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: #f8fafc;
  border-bottom: 1px solid #e5e7eb;
}

.data-name {
  font-weight: 600;
  color: #1e293b;
}

.result-badges {
  display: flex;
  gap: 8px;
}

.fault-type-badge,
.confidence-badge,
.severity-badge {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
}

.fault-type-badge.inner-race {
  background: #fecaca;
  color: #991b1b;
}

.fault-type-badge.outer-race {
  background: #fed7aa;
  color: #9a3412;
}

.fault-type-badge.ball {
  background: #fde68a;
  color: #92400e;
}

.fault-type-badge.normal {
  background: #dcfce7;
  color: #166534;
}

.confidence-badge.high-confidence {
  background: #dcfce7;
  color: #166534;
}

.confidence-badge.medium-confidence {
  background: #fef3c7;
  color: #92400e;
}

.confidence-badge.low-confidence {
  background: #fecaca;
  color: #991b1b;
}

.severity-badge.critical {
  background: #fecaca;
  color: #991b1b;
}

.severity-badge.warning {
  background: #fed7aa;
  color: #9a3412;
}

.severity-badge.attention {
  background: #dbeafe;
  color: #1e40af;
}

.severity-badge.normal {
  background: #dcfce7;
  color: #166534;
}

.result-content {
  padding: 16px;
}

/* 概率分布 */
.probability-distribution h5 {
  margin: 0 0 12px 0;
  color: #1e293b;
  font-size: 14px;
  font-weight: 600;
}

.probability-bars {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.probability-bar-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.fault-name {
  width: 80px;
  font-size: 12px;
  color: #6b7280;
}

.probability-bar {
  flex: 1;
  height: 16px;
  background: #f0f0f0;
  border-radius: 8px;
  overflow: hidden;
}

.probability-fill {
  height: 100%;
  transition: width 0.3s ease;
}

.probability-value {
  width: 50px;
  text-align: right;
  font-size: 12px;
  color: #6b7280;
}

/* 诊断详情 */
.diagnosis-details {
  margin-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.detail-item {
  display: flex;
  gap: 8px;
}

.detail-label {
  font-weight: 500;
  color: #6b7280;
  min-width: 80px;
}

.detail-value {
  color: #374151;
}

/* 趋势分析结果 */
.trend-analysis-results h4 {
  margin: 0 0 16px 0;
  color: #1e293b;
  font-size: 16px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}

.trend-summary {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.trend-item {
  display: flex;
  gap: 12px;
}

.trend-label {
  font-weight: 500;
  color: #6b7280;
  min-width: 120px;
}

.trend-value {
  color: #374151;
}

.fault-distribution-item {
  margin-right: 12px;
  padding: 2px 6px;
  background: #f3f4f6;
  border-radius: 4px;
  font-size: 12px;
}

/* 测试工具 */
.test-tools {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.test-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: linear-gradient(135deg, #6b7280, #4b5563);
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.test-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(107, 114, 128, 0.3);
}

/* 模型信息 */
.model-info h4 {
  margin: 0 0 12px 0;
  color: #1e293b;
  font-size: 14px;
  font-weight: 600;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}

.info-item {
  display: flex;
  gap: 8px;
}

.info-label {
  font-weight: 500;
  color: #6b7280;
}

.info-value {
  color: #374151;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .parameter-grid {
    grid-template-columns: 1fr;
  }
  
  .overview-stats {
    grid-template-columns: 1fr;
  }
  
  .generate-controls {
    flex-direction: column;
    align-items: stretch;
  }
  
  .result-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .test-tools {
    flex-direction: column;
  }
}

@media (max-width: 480px) {
  .upload-options {
    flex-direction: column;
    gap: 12px;
  }
  
  .probability-bar-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .fault-name {
    width: auto;
  }
  
  .probability-value {
    width: auto;
    text-align: left;
  }
}
</style> 