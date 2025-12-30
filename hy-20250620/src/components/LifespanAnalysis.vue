<template>
  <div class="lifespan-analysis-component">
    <!-- 轴承寿命预测主面板 -->
    <div class="panel lifespan-prediction-panel">
      <div class="panel-header">
        <h3>
          <i class="fas fa-hourglass-half"></i>
          {{ analysisType === 'overall' ? '总体轴承寿命预测' : `${selectedFan} 轴承寿命预测` }}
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
            <div class="upload-text">上传轴承振动数据文件</div>
            <div class="upload-hint">支持 CSV 格式，每行包含2560个数值</div>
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
              <label>健康状态</label>
              <select v-model="generateHealthLevel">
                <option value="excellent">优秀 (≥80%)</option>
                <option value="good">良好 (60-80%)</option>
                <option value="attention">注意 (40-60%)</option>
                <option value="warning">警告 (20-40%)</option>
                <option value="critical">危险 (<20%)</option>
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
            <span class="data-rms">RMS: {{ dataItem.stats.rms.toFixed(3) }}</span>
          </div>
          <div class="data-quality" :class="dataItem.quality">
            {{ getQualityText(dataItem.quality) }}
          </div>
          <button class="remove-data-btn" @click="removeData(index)" title="删除此数据">
            <i class="fas fa-times"></i>
          </button>
        </div>
      </div>

      <!-- 预测参数设置 -->
      <div class="prediction-parameters">
        <h4>预测参数</h4>
        <div class="parameter-grid">
          <div class="parameter-item">
            <label>轴承ID</label>
            <input type="text" v-model="bearingId" placeholder="如：B001">
          </div>
          <div class="parameter-item">
            <label>预测模式</label>
            <select v-model="predictionMode">
              <option value="single">单个预测</option>
              <option value="batch">批量预测</option>
              <option value="trend">趋势分析</option>
            </select>
          </div>
        </div>
      </div>

      <!-- 预测控制按钮 -->
      <div class="prediction-controls">
        <button 
          class="start-prediction-btn"
          @click="startPrediction"
          :disabled="vibrationDataList.length === 0 || isAnalyzing || !apiStatus.available"
        >
          <i v-if="isAnalyzing" class="fas fa-spinner fa-spin"></i>
          <i v-else class="fas fa-brain"></i>
          {{ getPredictionButtonText() }}
        </button>
        
        <!-- 预测进度 -->
        <div v-if="isAnalyzing && predictionProgress" class="prediction-progress">
          <div class="progress-text">
            {{ predictionProgress.text }}
          </div>
          <div class="progress-bar">
            <div 
              class="progress-fill" 
              :style="{ width: predictionProgress.percentage + '%' }"
            ></div>
          </div>
        </div>
      </div>
    </div>

    <!-- 预测结果显示 -->
    <div v-if="predictionResults" class="prediction-results-panel">
      <div class="panel-header">
        <h3>
          <i class="fas fa-chart-line"></i>
          预测结果
        </h3>
      </div>

      <!-- 结果概览 -->
      <div class="results-overview">
        <div class="overview-stats">
          <div class="stat-card">
            <div class="stat-icon" :class="getOverallHealthClass(predictionResults.averageLife)">
              <i class="fas fa-heartbeat"></i>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ predictionResults.averageLife }}%</div>
              <div class="stat-label">平均剩余寿命</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon healthy">
              <i class="fas fa-check-circle"></i>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ predictionResults.healthyCount }}</div>
              <div class="stat-label">健康轴承</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon warning">
              <i class="fas fa-exclamation-triangle"></i>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ predictionResults.warningCount }}</div>
              <div class="stat-label">需要关注</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon time">
              <i class="fas fa-clock"></i>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ predictionResults.processingTime }}ms</div>
              <div class="stat-label">处理时间</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 详细预测结果 -->
      <div class="detailed-prediction-results">
        <div 
          v-for="(result, index) in predictionResults.detailedResults" 
          :key="index"
          class="prediction-result-item"
        >
          <div class="result-header">
            <span class="data-name">{{ result.dataName }}</span>
            <div class="result-badges">
              <span class="health-level-badge" :class="getHealthLevelClass(result.healthLevel)">
                {{ getHealthLevelText(result.healthLevel) }}
              </span>
              <span class="life-percentage-badge" :class="getLifePercentageClass(result.lifePercentage)">
                {{ result.lifePercentage.toFixed(1) }}%
              </span>
              <span class="urgency-badge" :class="getUrgencyClass(result.urgency)">
                {{ getUrgencyText(result.urgency) }}
              </span>
            </div>
          </div>
          
          <div class="result-content">
            <!-- 寿命预测详情 -->
            <div class="lifespan-details">
              <div class="lifespan-circle" :class="getHealthLevelClass(result.healthLevel)">
                <div class="lifespan-percentage">{{ result.lifePercentage.toFixed(1) }}%</div>
                <div class="lifespan-label">剩余寿命</div>
              </div>
              <div class="lifespan-info">
                <div class="info-item">
                  <span class="info-label">健康状态:</span>
                  <span class="info-value">{{ result.healthStatus }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">建议:</span>
                  <span class="info-value">{{ result.recommendation }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">处理时间:</span>
                  <span class="info-value">{{ result.processingTime }}ms</span>
                </div>
                <div v-if="result.timestamp" class="info-item">
                  <span class="info-label">预测时间:</span>
                  <span class="info-value">{{ formatTimestamp(result.timestamp) }}</span>
                </div>
              </div>
            </div>
            
            <!-- 数据分析 -->
            <div class="data-analysis">
              <h5>数据分析</h5>
              <div class="analysis-grid">
                <div class="analysis-item">
                  <span class="analysis-label">数据长度:</span>
                  <span class="analysis-value">{{ result.dataAnalysis?.originalLength || result.dataAnalysis?.data_length || 'N/A' }}</span>
                </div>
                <div class="analysis-item">
                  <span class="analysis-label">均值:</span>
                  <span class="analysis-value">{{ result.dataAnalysis?.stats?.mean?.toFixed(3) || 'N/A' }}</span>
                </div>
                <div class="analysis-item">
                  <span class="analysis-label">RMS:</span>
                  <span class="analysis-value">{{ result.dataAnalysis?.stats?.rms?.toFixed(3) || 'N/A' }}</span>
                </div>
                <div class="analysis-item">
                  <span class="analysis-label">FFT处理:</span>
                  <span class="analysis-value">{{ result.dataAnalysis?.fftApplied ? '是' : '否' }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 趋势分析结果 -->
      <div v-if="predictionResults.trendAnalysis" class="trend-analysis-results">
        <h4>
          <i class="fas fa-chart-line"></i>
          健康趋势分析
        </h4>
        <div class="trend-summary">
          <div class="trend-item">
            <span class="trend-label">趋势方向:</span>
            <span class="trend-value" :class="getTrendDirectionClass(predictionResults.trendAnalysis.trendDirection)">
              {{ getTrendDirectionText(predictionResults.trendAnalysis.trendDirection) }}
            </span>
          </div>
          <div class="trend-item">
            <span class="trend-label">健康变化:</span>
            <span class="trend-value">{{ (predictionResults.trendAnalysis.healthVariation * 100).toFixed(1) }}%</span>
          </div>
          <div class="trend-item">
            <span class="trend-label">平均寿命:</span>
            <span class="trend-value">{{ predictionResults.trendAnalysis.averageLifespan.toFixed(1) }}%</span>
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
            <span class="info-label">模型类型:</span>
            <span class="info-value">{{ modelInfo.model_type || 'BiLSTM-KAN' }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">设备:</span>
            <span class="info-value">{{ modelInfo.device }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">序列长度:</span>
            <span class="info-value">{{ modelInfo.sequence_length }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">KAN可用:</span>
            <span class="info-value">{{ modelInfo.kan_available ? '是' : '否' }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, defineProps, defineEmits, onMounted, nextTick } from 'vue'
import { LifespanPredictionAPI } from '@/utils/api-clients'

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
const predictionResults = ref(null)
const predictionProgress = ref(null)
const modelInfo = ref(null)

// 上传模式和参数
const uploadMode = ref('generate')
const generateHealthLevel = ref('good')
const generateCount = ref(1)
const bearingId = ref(props.selectedFan || 'B001')
const predictionMode = ref('single')

// API状态
const apiStatus = ref({
  status: 'checking',
  message: '检查服务状态...',
  icon: 'fas fa-spinner fa-spin',
  available: false
})

// API实例
const api = new LifespanPredictionAPI()

// 组件挂载时检查API状态
onMounted(async () => {
  await checkAPIStatus()
})

// 检查API服务状态
const checkAPIStatus = async () => {
  try {
    const health = await api.checkHealth()
    
    if (health.success && health.model_loaded) {
      apiStatus.value = {
        status: 'online',
        message: '寿命预测服务在线',
        icon: 'fas fa-check-circle',
        available: true
      }
    } else {
      apiStatus.value = {
        status: 'offline',
        message: '寿命预测服务离线',
        icon: 'fas fa-times-circle',
        available: false
      }
    }
  } catch (error) {
    apiStatus.value = {
      status: 'error',
      message: '无法连接到寿命预测服务',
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
        
        if (values.length === 2560) {
          addVibrationData(values, `${file.name}_行${i + 1}`)
        } else if (values.length > 0) {
          console.warn(`文件 ${file.name} 行 ${i + 1} 数据长度为 ${values.length}，需要2560`)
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
    const data = api.generateTestData(2560, generateHealthLevel.value)
    const name = `测试数据_${generateHealthLevel.value}_${i + 1}`
    addVibrationData(data, name)
  }
}

// 添加振动数据
const addVibrationData = (data, name) => {
  if (!Array.isArray(data) || data.length !== 2560) {
    console.error('数据格式错误：长度必须为2560')
    return
  }
  
  // 数据质量检查
  const qualityCheck = api.checkDataQuality(data)
  
  const dataItem = {
    name,
    data,
    stats: qualityCheck.stats,
    quality: qualityCheck.quality,
    warnings: qualityCheck.warnings || [],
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
  
  ctx.strokeStyle = '#4e8cff'
  ctx.lineWidth = 1
  ctx.beginPath()
  
  for (let i = 0; i < data.length; i += 25) {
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
    predictionResults.value = null
  }
}

// 开始预测
const startPrediction = async () => {
  if (vibrationDataList.value.length === 0) {
    alert('请先准备振动数据')
    return
  }
  
  if (!apiStatus.value.available) {
    alert('寿命预测服务不可用，请检查服务状态')
    return
  }
  
  isAnalyzing.value = true
  predictionProgress.value = {
    text: '正在初始化预测...',
    percentage: 0
  }
  
  try {
    let results = []
    let overallResults = null
    
    if (predictionMode.value === 'single') {
      // 单个预测模式
      for (let i = 0; i < vibrationDataList.value.length; i++) {
        const dataItem = vibrationDataList.value[i]
        
        predictionProgress.value = {
          text: `正在预测第 ${i + 1} / ${vibrationDataList.value.length} 个数据...`,
          percentage: Math.round((i / vibrationDataList.value.length) * 100)
        }
        
        const result = await api.predictLifespan(dataItem.data, {
          bearing_id: bearingId.value,
          timestamp: dataItem.timestamp
        })
        
        if (result.success) {
          results.push({
            dataName: dataItem.name,
            lifePercentage: result.prediction.life_percentage,
            healthStatus: result.prediction.health_status,
            healthLevel: result.prediction.health_level,
            urgency: result.prediction.urgency,
            recommendation: result.prediction.recommendation,
            dataAnalysis: result.data_analysis || {
              originalLength: dataItem.data.length,
              stats: {
                mean: 0,
                rms: 0
              },
              fftApplied: false
            },
            processingTime: Math.round(result.processing_time * 1000),
            timestamp: result.timestamp
          })
        } else {
          console.error(`预测失败 ${dataItem.name}:`, result.error)
        }
      }
    } else if (predictionMode.value === 'batch') {
      // 批量预测模式
      predictionProgress.value = {
        text: '正在执行批量预测...',
        percentage: 50
      }
      
      const dataList = vibrationDataList.value.map(item => item.data)
      const bearingIds = vibrationDataList.value.map((_, index) => `${bearingId.value}_${index + 1}`)
      
      const result = await api.batchPredictLifespan(dataList, {
        bearing_ids: bearingIds,
        batch_name: `预测批次_${Date.now()}`
      })
      
      if (result.success) {
        results = result.results.map((batchResult, index) => ({
          dataName: vibrationDataList.value[index].name,
          lifePercentage: batchResult.life_percentage,
          healthStatus: batchResult.health_status,
          healthLevel: batchResult.health_level,
          urgency: batchResult.urgency,
          recommendation: batchResult.recommendation,
          dataAnalysis: batchResult.data_analysis || {
            originalLength: vibrationDataList.value[index].data.length,
            stats: {
              mean: 0,
              rms: 0
            },
            fftApplied: false
          },
          processingTime: Math.round((result.batch_info.processing_time / result.results.length) * 1000),
          timestamp: result.timestamp
        }))
      }
    } else if (predictionMode.value === 'trend') {
      // 趋势分析模式
      if (vibrationDataList.value.length < 2) {
        throw new Error('趋势分析至少需要2个数据序列')
      }
      
      predictionProgress.value = {
        text: '正在执行趋势分析...',
        percentage: 50
      }
      
      const dataList = vibrationDataList.value.map(item => item.data)
      const timestamps = vibrationDataList.value.map(item => item.timestamp)
      
      const result = await api.analyzeHealthTrend(dataList, {
        timestamps,
        bearing_id: bearingId.value
      })
      
      if (result.success) {
        const trendData = result.trend_analysis
        
        // 处理趋势分析结果
        results = trendData.predictions.map((prediction, index) => ({
          dataName: vibrationDataList.value[index].name,
          lifePercentage: prediction.life_percentage,
          healthStatus: prediction.health_status,
          healthLevel: prediction.health_level,
          urgency: prediction.urgency,
          recommendation: prediction.recommendation,
          dataAnalysis: prediction.data_analysis || {
            originalLength: vibrationDataList.value[index].data.length,
            stats: {
              mean: 0,
              rms: 0
            },
            fftApplied: false
          },
          processingTime: 0,
          timestamp: prediction.timestamp
        }))
        
        overallResults = {
          trendAnalysis: {
            trendDirection: trendData.trend_direction,
            healthVariation: trendData.health_variation,
            averageLifespan: trendData.average_lifespan
          }
        }
      }
    }
    
    // 生成最终结果
    const healthyResults = results.filter(r => r.healthLevel === 'excellent' || r.healthLevel === 'good')
    const warningResults = results.filter(r => r.healthLevel === 'attention' || r.healthLevel === 'warning' || r.healthLevel === 'critical')
    
    const averageLife = results.length > 0 
      ? Math.round(results.reduce((sum, r) => sum + r.lifePercentage, 0) / results.length)
      : 0
    
    predictionResults.value = {
      averageLife,
      healthyCount: healthyResults.length,
      warningCount: warningResults.length,
      processingTime: Math.round(results.reduce((sum, r) => sum + r.processingTime, 0)),
      detailedResults: results,
      ...overallResults
    }
    
    emit('analysis-complete', predictionResults.value)
    
  } catch (error) {
    console.error('寿命预测失败:', error)
    alert(`寿命预测失败: ${error.message}`)
    emit('analysis-error', error)
  } finally {
    isAnalyzing.value = false
    predictionProgress.value = null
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
    const testData = api.generateTestData(2560, 'good')
    const result = await api.predictLifespan(testData, {
      bearing_id: 'TEST',
      timestamp: new Date().toISOString()
    })
    
    if (result.success) {
      alert(`快速测试成功！\n剩余寿命: ${result.prediction.life_percentage.toFixed(1)}%\n健康状态: ${result.prediction.health_status}`)
    } else {
      alert(`快速测试失败: ${result.error}`)
    }
  } catch (error) {
    alert(`快速测试失败: ${error.message}`)
  }
}

// 辅助方法
const getPredictionButtonText = () => {
  if (!apiStatus.value.available) {
    return '预测服务不可用'
  }
  if (isAnalyzing.value) {
    return '预测中...'
  }
  if (vibrationDataList.value.length === 0) {
    return '请先准备数据'
  }
  return `开始${predictionMode.value === 'single' ? '单个' : predictionMode.value === 'batch' ? '批量' : '趋势'}预测 (${vibrationDataList.value.length} 个数据)`
}

const getQualityText = (quality) => {
  return quality === 'good' ? '良好' : '警告'
}

const getOverallHealthClass = (lifePercentage) => {
  if (lifePercentage >= 80) return 'excellent'
  if (lifePercentage >= 60) return 'good'
  if (lifePercentage >= 40) return 'attention'
  if (lifePercentage >= 20) return 'warning'
  return 'critical'
}

const getHealthLevelClass = (healthLevel) => {
  return healthLevel
}

const getHealthLevelText = (healthLevel) => {
  const texts = {
    excellent: '优秀',
    good: '良好',
    attention: '注意',
    warning: '警告',
    critical: '危险'
  }
  return texts[healthLevel] || healthLevel
}

const getLifePercentageClass = (lifePercentage) => {
  if (lifePercentage >= 80) return 'excellent'
  if (lifePercentage >= 60) return 'good'
  if (lifePercentage >= 40) return 'attention'
  if (lifePercentage >= 20) return 'warning'
  return 'critical'
}

const getUrgencyClass = (urgency) => {
  return urgency
}

const getUrgencyText = (urgency) => {
  const texts = {
    low: '低',
    medium: '中',
    high: '高',
    critical: '严重'
  }
  return texts[urgency] || urgency
}

const getTrendDirectionClass = (direction) => {
  if (direction === 'deteriorating') return 'trend-down'
  if (direction === 'improving') return 'trend-up'
  return 'trend-stable'
}

const getTrendDirectionText = (direction) => {
  const texts = {
    improving: '改善',
    stable: '稳定',
    deteriorating: '恶化'
  }
  return texts[direction] || direction
}

const formatTimestamp = (timestamp) => {
  return new Date(timestamp).toLocaleString('zh-CN')
}

// 暴露方法给父组件
defineExpose({
  startPrediction,
  clearAllData,
  vibrationDataList,
  predictionResults,
  checkAPIStatus
})
</script>

<style scoped>
.lifespan-analysis-component {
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
  border-color: #4e8cff;
  background: #f8fafc;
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
  background: linear-gradient(135deg, #4e8cff, #2563eb);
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
  box-shadow: 0 4px 12px rgba(78, 140, 255, 0.3);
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

.data-length, .data-rms {
  font-size: 12px;
  color: #64748b;
}

.data-quality {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.data-quality.good {
  background: #dcfce7;
  color: #166534;
}

.data-quality.warning {
  background: #fef3c7;
  color: #92400e;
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

/* 预测参数设置 */
.prediction-parameters {
  margin: 24px 0;
}

.prediction-parameters h4 {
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

/* 预测控制按钮 */
.prediction-controls {
  margin-top: 24px;
}

.start-prediction-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: linear-gradient(135deg, #4e8cff, #2563eb);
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

.start-prediction-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(78, 140, 255, 0.3);
}

.start-prediction-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

/* 预测进度 */
.prediction-progress {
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
  background: linear-gradient(90deg, #4e8cff, #2563eb);
  transition: width 0.3s ease;
}

/* 预测结果样式 */
.prediction-results-panel {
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

.stat-icon.excellent {
  background: linear-gradient(135deg, #10b981, #059669);
}

.stat-icon.good {
  background: linear-gradient(135deg, #10b981, #059669);
}

.stat-icon.attention {
  background: linear-gradient(135deg, #f59e0b, #d97706);
}

.stat-icon.warning {
  background: linear-gradient(135deg, #f59e0b, #d97706);
}

.stat-icon.critical {
  background: linear-gradient(135deg, #dc2626, #b91c1c);
}

.stat-icon.healthy {
  background: linear-gradient(135deg, #10b981, #059669);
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

/* 详细预测结果 */
.detailed-prediction-results {
  margin: 24px 0;
}

.prediction-result-item {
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

.health-level-badge,
.life-percentage-badge,
.urgency-badge {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
}

.health-level-badge.excellent,
.life-percentage-badge.excellent {
  background: #dcfce7;
  color: #166534;
}

.health-level-badge.good,
.life-percentage-badge.good {
  background: #dcfce7;
  color: #166534;
}

.health-level-badge.attention,
.life-percentage-badge.attention {
  background: #fef3c7;
  color: #92400e;
}

.health-level-badge.warning,
.life-percentage-badge.warning {
  background: #fed7aa;
  color: #9a3412;
}

.health-level-badge.critical,
.life-percentage-badge.critical {
  background: #fecaca;
  color: #991b1b;
}

.urgency-badge.low {
  background: #dcfce7;
  color: #166534;
}

.urgency-badge.medium {
  background: #fef3c7;
  color: #92400e;
}

.urgency-badge.high,
.urgency-badge.critical {
  background: #fecaca;
  color: #991b1b;
}

.result-content {
  padding: 16px;
}

/* 寿命详情 */
.lifespan-details {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}

.lifespan-circle {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 6px solid;
  flex-shrink: 0;
}

.lifespan-circle.excellent {
  border-color: #10b981;
  background: linear-gradient(135deg, #d1fae5, #a7f3d0);
  color: #065f46;
}

.lifespan-circle.good {
  border-color: #10b981;
  background: linear-gradient(135deg, #d1fae5, #a7f3d0);
  color: #065f46;
}

.lifespan-circle.attention {
  border-color: #f59e0b;
  background: linear-gradient(135deg, #fef3c7, #fde68a);
  color: #92400e;
}

.lifespan-circle.warning {
  border-color: #f59e0b;
  background: linear-gradient(135deg, #fed7aa, #fdba74);
  color: #9a3412;
}

.lifespan-circle.critical {
  border-color: #dc2626;
  background: linear-gradient(135deg, #fecaca, #fca5a5);
  color: #991b1b;
}

.lifespan-percentage {
  font-size: 24px;
  font-weight: 700;
}

.lifespan-label {
  font-size: 12px;
  font-weight: 500;
}

.lifespan-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.info-item {
  display: flex;
  gap: 8px;
}

.info-label {
  font-weight: 500;
  color: #6b7280;
  min-width: 80px;
}

.info-value {
  color: #374151;
}

/* 数据分析 */
.data-analysis h5 {
  margin: 0 0 12px 0;
  color: #1e293b;
  font-size: 14px;
  font-weight: 600;
}

.analysis-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
}

.analysis-item {
  display: flex;
  gap: 8px;
}

.analysis-label {
  font-weight: 500;
  color: #6b7280;
  min-width: 60px;
}

.analysis-value {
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

.trend-value.trend-up {
  color: #10b981;
}

.trend-value.trend-down {
  color: #dc2626;
}

.trend-value.trend-stable {
  color: #6b7280;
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
  
  .lifespan-details {
    flex-direction: column;
    align-items: center;
  }
}

@media (max-width: 480px) {
  .upload-options {
    flex-direction: column;
    gap: 12px;
  }
  
  .analysis-grid {
    grid-template-columns: 1fr;
  }
}
</style> 