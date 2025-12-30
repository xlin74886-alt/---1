<template>
  <div class="image-analysis-component">
    <!-- 图像分析面板 -->
    <div class="panel offline-image-analysis-panel">
      <div class="panel-header">
        <h3>
          {{ analysisType === 'overall' ? '总体图像检测分析' : `${selectedFan} 图像检测分析` }}
        </h3>
        <!-- API状态指示器 -->
        <div class="api-status" :class="apiStatus.status">
          <i :class="apiStatus.icon"></i>
          <span>{{ apiStatus.message }}</span>
        </div>
      </div>

      <!-- 文件上传区域 -->
      <div class="file-upload-section">
        <div class="upload-area" @click="$refs.imageFileInput.click()">
          <div class="upload-icon">
            <i class="fas fa-file-image"></i>
          </div>
          <div class="upload-text">上传叶片图像文件</div>
          <div class="upload-hint">支持 JPG, PNG, JPEG, BMP, TIFF 格式，单个文件最大100MB</div>
        </div>
        <input 
          ref="imageFileInput"
          type="file"
          accept="image/*"
          multiple
          style="display:none;"
          @change="handleImageUpload"
        >
      </div>

      <!-- 上传的文件列表 -->
      <div v-if="uploadedImages.length > 0" class="uploaded-files">
        <div class="uploaded-files-header">
          <span class="files-count">已上传 {{ uploadedImages.length }} 个图像文件</span>
          <button class="clear-all-btn" @click="clearAllImages" title="清空所有图像">
            <i class="fas fa-trash"></i>
            清空
          </button>
        </div>
        <div 
          v-for="(image, index) in uploadedImages" 
          :key="index"
          class="uploaded-image-item"
        >
          <div class="image-preview">
            <img :src="image.preview" :alt="image.name" />
          </div>
          <div class="image-info">
            <span class="image-name">{{ image.name }}</span>
            <span class="image-size">{{ Math.round(image.size / 1024) }}KB</span>
            <span class="image-dimensions" v-if="image.dimensions">
              {{ image.dimensions.width }}×{{ image.dimensions.height }}
            </span>
          </div>
          <button class="remove-image-btn" @click="removeImage(index)" title="删除此图像">
            <i class="fas fa-times"></i>
          </button>
        </div>
      </div>

      <!-- 检测参数设置 -->
      <div class="detection-parameters">
        <h4>检测参数</h4>
        <div class="parameter-grid">
          <div class="parameter-item">
            <label>置信度阈值: {{ confidence }}</label>
            <input 
              type="range" 
              v-model="confidence" 
              min="0.0" 
              max="1.0" 
              step="0.1"
              class="parameter-slider"
            >
            <div class="parameter-help">较高值减少误报，较低值增加检测率</div>
          </div>
          
          <div class="parameter-item">
            <label>IOU阈值: {{ iouThreshold }}</label>
            <input 
              type="range" 
              v-model="iouThreshold" 
              min="0.0" 
              max="1.0" 
              step="0.1"
              class="parameter-slider"
            >
            <div class="parameter-help">控制重叠检测框的合并</div>
          </div>
          
          <div class="parameter-item">
            <label class="checkbox-label">
              <input 
                type="checkbox" 
                v-model="saveResult"
              >
              <span class="checkmark"></span>
              生成标注图像
            </label>
            <div class="parameter-help">在检测结果上绘制边界框</div>
          </div>
        </div>
      </div>

      <!-- 分析控制按钮 -->
      <div class="analysis-controls">
        <button 
          class="start-analysis-btn"
          @click="startImageDetection"
          :disabled="uploadedImages.length === 0 || isAnalyzing || !apiStatus.available"
        >
          <i v-if="isAnalyzing" class="fas fa-spinner fa-spin"></i>
          <i v-else class="fas fa-search"></i>
          {{ getAnalysisButtonText() }}
        </button>
        
        <!-- 分析进度 -->
        <div v-if="isAnalyzing && analysisProgress" class="analysis-progress">
          <div class="progress-text">
            正在处理第 {{ analysisProgress.current }} / {{ analysisProgress.total }} 张图像...
          </div>
          <div class="progress-bar">
            <div 
              class="progress-fill" 
              :style="{ width: (analysisProgress.current / analysisProgress.total * 100) + '%' }"
            ></div>
          </div>
        </div>
      </div>
    </div>

    <!-- 分析结果显示 -->
    <div v-if="analysisResults" class="analysis-results-panel">
      <div class="panel-header">
        <h3>
          <i class="fas fa-chart-line"></i>
          检测结果
        </h3>
      </div>

      <!-- 结果概览 -->
      <div class="results-overview">
        <div class="overview-stats">
          <div class="stat-card">
            <div class="stat-icon detected" v-if="analysisResults.totalDetections > 0">
              <i class="fas fa-exclamation-triangle"></i>
            </div>
            <div class="stat-icon normal" v-else>
              <i class="fas fa-check-circle"></i>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ analysisResults.totalDetections }}</div>
              <div class="stat-label">检测到的目标</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">
              <i class="fas fa-images"></i>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ analysisResults.processedImages }}</div>
              <div class="stat-label">已处理图像</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">
              <i class="fas fa-clock"></i>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ analysisResults.totalProcessingTime }}s</div>
              <div class="stat-label">总处理时间</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">
              <i class="fas fa-percentage"></i>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ analysisResults.averageConfidence }}%</div>
              <div class="stat-label">平均置信度</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 详细结果 -->
      <div class="detailed-results">
        <div 
          v-for="(result, index) in analysisResults.imageResults" 
          :key="index"
          class="image-result-item"
        >
          <div class="result-header">
            <span class="image-name">{{ result.imageName }}</span>
            <div class="result-stats">
              <span class="detection-count">
                检测到 {{ result.detections.length }} 个目标
              </span>
              <span class="processing-time">
                {{ result.processingTime }}s
              </span>
            </div>
          </div>
          
          <div class="result-content">
            <!-- 原始图像和标注图像对比 -->
            <div class="image-comparison">
              <div class="image-section">
                <h5>原始图像</h5>
                <img :src="result.originalImage" :alt="result.imageName" />
                <div class="image-dimensions">
                  {{ result.imageInfo.width }} × {{ result.imageInfo.height }} px
                </div>
              </div>
              
              <div class="image-section">
                <h5>检测结果</h5>
                <!-- 如果API返回了标注图像，显示标注图像；否则显示原始图像 -->
                <img 
                  :src="result.annotatedImage || result.originalImage" 
                  :alt="result.imageName + ' - 检测结果'" 
                />
                <div class="detection-summary">
                  {{ result.detections.length }} 个目标被检测到
                  <span v-if="result.annotatedImage" class="annotation-status success">
                    ✓ 已生成标注
                  </span>
                  <span v-else class="annotation-status warning">
                    ⚠️ 无标注图像
                  </span>
                </div>
              </div>
            </div>
            
            <!-- 检测详情 -->
            <div class="detection-details">
              <h5>检测详情</h5>
              <div v-if="result.detections.length === 0" class="no-detections">
                <i class="fas fa-check-circle"></i>
                <span>未检测到任何目标</span>
              </div>
              <div v-else class="detections-list">
                <div 
                  v-for="(detection, detIndex) in result.detections" 
                  :key="detIndex"
                  class="detection-item"
                >
                  <div class="detection-header">
                    <span class="detection-class">{{ detection.class_name }}</span>
                    <span class="detection-confidence" :class="getConfidenceClass(detection.confidence)">
                      {{ (detection.confidence * 100).toFixed(1) }}%
                    </span>
                  </div>
                  <div class="detection-location">
                    <i class="fas fa-map-marker-alt"></i>
                    位置: ({{ Math.round(detection.bbox.x1) }}, {{ Math.round(detection.bbox.y1) }}) 
                    尺寸: {{ Math.round(detection.bbox.width) }}×{{ Math.round(detection.bbox.height) }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 建议措施 -->
      <div class="recommendations" v-if="analysisResults.recommendations.length > 0">
        <h4>
          <i class="fas fa-lightbulb"></i>
          建议措施
        </h4>
        <div class="recommendation-list">
          <div 
            v-for="(recommendation, index) in analysisResults.recommendations" 
            :key="index"
            class="recommendation-item"
            :class="recommendation.priority"
          >
            <div class="recommendation-icon">
              <i :class="getRecommendationIcon(recommendation.priority)"></i>
            </div>
            <div class="recommendation-content">
              <div class="recommendation-title">{{ recommendation.title }}</div>
              <div class="recommendation-description">{{ recommendation.description }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, defineProps, defineEmits, onMounted } from 'vue'
import { ImageDetectionAPI } from '@/utils/api-clients'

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
const uploadedImages = ref([])
const confidence = ref(0.5)
const iouThreshold = ref(0.5)
const saveResult = ref(true)
const isAnalyzing = ref(false)
const analysisResults = ref(null)
const analysisProgress = ref(null)

// API状态
const apiStatus = ref({
  status: 'checking',
  message: '检查服务状态...',
  icon: 'fas fa-spinner fa-spin',
  available: false
})

// API实例
const api = new ImageDetectionAPI()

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
        message: '检测服务在线',
        icon: 'fas fa-check-circle',
        available: true
      }
    } else {
      apiStatus.value = {
        status: 'offline',
        message: '检测服务离线',
        icon: 'fas fa-times-circle',
        available: false
      }
    }
  } catch (error) {
    apiStatus.value = {
      status: 'error',
      message: '无法连接到检测服务',
      icon: 'fas fa-exclamation-triangle',
      available: false
    }
  }
}

// 图像上传处理
const handleImageUpload = (event) => {
  const files = Array.from(event.target.files)
  
  files.forEach(file => {
    // 验证文件类型
    if (!file.type.startsWith('image/')) {
      alert(`${file.name} 不是有效的图像文件`)
      return
    }
    
    // 验证文件大小 (100MB)
    if (file.size > 100 * 1024 * 1024) {
      alert(`${file.name} 文件大小超过100MB限制`)
      return
    }
    
    // 检查重复文件
    if (uploadedImages.value.find(img => img.name === file.name)) {
      alert(`${file.name} 已存在`)
      return
    }
    
    // 创建预览
    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        uploadedImages.value.push({
          file: file,
          name: file.name,
          size: file.size,
          preview: e.target.result,
          dimensions: {
            width: img.width,
            height: img.height
          }
        })
      }
      img.src = e.target.result
    }
    reader.readAsDataURL(file)
  })
  
  // 重置输入框
  event.target.value = ''
}

// 删除图像
const removeImage = (index) => {
  if (index >= 0 && index < uploadedImages.value.length) {
    const removedImage = uploadedImages.value[index]
    uploadedImages.value.splice(index, 1)
    console.log('已删除图像:', removedImage.name)
  }
}

// 清空所有图像
const clearAllImages = () => {
  if (uploadedImages.value.length === 0) return
  
  if (confirm(`确定要删除所有 ${uploadedImages.value.length} 个图像吗？`)) {
    uploadedImages.value = []
    analysisResults.value = null
  }
}

// 开始图像检测
const startImageDetection = async () => {
  if (uploadedImages.value.length === 0) {
    alert('请先上传图像文件')
    return
  }
  
  if (!apiStatus.value.available) {
    alert('检测服务不可用，请检查服务状态')
    return
  }
  
  isAnalyzing.value = true
  analysisProgress.value = {
    current: 0,
    total: uploadedImages.value.length
  }
  
  try {
    const detectionOptions = {
      confidence: parseFloat(confidence.value),
      iou_threshold: parseFloat(iouThreshold.value),
      save_result: saveResult.value
    }
    
    let imageResults = []
    let totalDetections = 0
    let totalProcessingTime = 0
    let allConfidences = []
    
    // 如果只有一张图像，使用单张检测API
    if (uploadedImages.value.length === 1) {
      analysisProgress.value.current = 1
      
      const image = uploadedImages.value[0]
      
      // 确保save_result为true
      console.log('🔧 单张图片检测参数:', {
        fileName: image.name,
        confidence: detectionOptions.confidence,
        iou_threshold: detectionOptions.iou_threshold,
        save_result: detectionOptions.save_result
      })
      
      const result = await api.detectImage(image.file, detectionOptions)
      
      // 调试API返回的数据
      console.log('📡 API返回的完整数据:', result)
      console.log('🖼️ 标注图像数据:', {
        hasAnnotatedImage: !!result.annotated_image_base64,
        annotatedImageLength: result.annotated_image_base64?.length || 0,
        annotatedImagePrefix: result.annotated_image_base64?.substring(0, 50) || 'N/A'
      })
      
      if (result.success) {
        // 处理标注图像数据格式
        let annotatedImageSrc = null
        if (result.annotated_image_base64) {
          // 检查是否已经有data URI前缀
          if (result.annotated_image_base64.startsWith('data:')) {
            annotatedImageSrc = result.annotated_image_base64
          } else {
            // 添加data URI前缀
            annotatedImageSrc = `data:image/jpeg;base64,${result.annotated_image_base64}`
          }
          console.log('🖼️ 标注图像处理后:', {
            original: result.annotated_image_base64.substring(0, 50),
            processed: annotatedImageSrc.substring(0, 70)
          })
        }
        
        const imageResult = {
          imageName: image.name,
          originalImage: image.preview,
          // 使用处理后的标注图像数据
          annotatedImage: annotatedImageSrc,
          imageInfo: result.image_info || image.dimensions,
          detections: result.detections || [],
          processingTime: result.api_info?.processing_time || 0
        }
        
        // 简单的状态日志
        console.log(`✅ 图像 ${image.name} 检测完成:`, {
          检测目标数: result.detections?.length || 0,
          是否有标注图像: !!result.annotated_image_base64
        })
        
        imageResults.push(imageResult)
        totalDetections += result.detections?.length || 0
        totalProcessingTime += imageResult.processingTime
        
        if (result.detections) {
          allConfidences.push(...result.detections.map(d => d.confidence))
        }
      } else {
        throw new Error(`图像 ${image.name} 检测失败: ${result.error}`)
      }
    } else {
      // 多张图像使用批量检测API
      const files = uploadedImages.value.map(img => img.file)
      const result = await api.batchDetect(files, detectionOptions)
      
      if (result.success) {
        analysisProgress.value.current = uploadedImages.value.length
        
        // 处理批量检测结果
        result.results.forEach((imgResult, index) => {
          if (imgResult.success) {
            // 处理标注图像数据格式
            let annotatedImageSrc = null
            if (imgResult.annotated_image_base64) {
              // 检查是否已经有data URI前缀
              if (imgResult.annotated_image_base64.startsWith('data:')) {
                annotatedImageSrc = imgResult.annotated_image_base64
              } else {
                // 添加data URI前缀
                annotatedImageSrc = `data:image/jpeg;base64,${imgResult.annotated_image_base64}`
              }
              console.log('🖼️ 标注图像处理后:', {
                original: imgResult.annotated_image_base64.substring(0, 50),
                processed: annotatedImageSrc.substring(0, 70)
              })
            }
            
            const imageResult = {
              imageName: uploadedImages.value[index].name,
              originalImage: uploadedImages.value[index].preview,
              // 优先使用API返回的标注图像，如果没有则使用原始图像
              annotatedImage: annotatedImageSrc || uploadedImages.value[index].preview,
              imageInfo: imgResult.image_info || uploadedImages.value[index].dimensions,
              detections: imgResult.detections || [],
              processingTime: imgResult.processing_time || 0
            }
            
            // 简单的状态日志
            console.log(`✅ 图像 ${uploadedImages.value[index].name} 检测完成:`, {
              检测目标数: imgResult.detections?.length || 0,
              是否有标注图像: !!imgResult.annotated_image_base64
            })
            
            imageResults.push(imageResult)
            totalDetections += imgResult.detections?.length || 0
            totalProcessingTime += imageResult.processingTime
            
            if (imgResult.detections) {
              allConfidences.push(...imgResult.detections.map(d => d.confidence))
            }
          }
        })
        
        // 如果有失败的结果，显示警告
        if (result.failed_results && result.failed_results.length > 0) {
          console.warn('部分图像检测失败:', result.failed_results)
        }
      } else {
        throw new Error(`批量检测失败: ${result.error}`)
      }
    }
    
    // 计算平均置信度
    const averageConfidence = allConfidences.length > 0 
      ? Math.round(allConfidences.reduce((sum, conf) => sum + conf, 0) / allConfidences.length * 100)
      : 0
    
    // 生成建议措施
    const recommendations = generateRecommendations(totalDetections, averageConfidence, imageResults)
    
    // 设置分析结果
    analysisResults.value = {
      totalDetections,
      processedImages: imageResults.length,
      totalProcessingTime: Math.round(totalProcessingTime * 100) / 100,
      averageConfidence,
      imageResults,
      recommendations
    }
    
    emit('analysis-complete', analysisResults.value)
    
  } catch (error) {
    console.error('图像检测失败:', error)
    alert(`图像检测失败: ${error.message}`)
    emit('analysis-error', error)
  } finally {
    isAnalyzing.value = false
    analysisProgress.value = null
  }
}

// 生成建议措施
const generateRecommendations = (totalDetections, averageConfidence, imageResults) => {
  const recommendations = []
  
  if (totalDetections === 0) {
    recommendations.push({
      priority: 'low',
      title: '检测正常',
      description: '所有图像检测正常，未发现异常目标。建议定期进行检测以确保持续安全。'
    })
  } else {
    if (totalDetections > imageResults.length * 2) {
      recommendations.push({
        priority: 'urgent',
        title: '多处异常检测',
        description: `检测到 ${totalDetections} 个异常目标，建议立即进行详细检查和维护。`
      })
    } else if (totalDetections > 0) {
      recommendations.push({
        priority: 'high',
        title: '发现异常目标',
        description: `检测到 ${totalDetections} 个可能的异常目标，建议进一步检查。`
      })
    }
    
    if (averageConfidence < 70) {
      recommendations.push({
        priority: 'medium',
        title: '检测置信度较低',
        description: `平均检测置信度为 ${averageConfidence}%，建议提高图像质量或调整检测参数。`
      })
    }
  }
  
  return recommendations
}

// 获取分析按钮文本
const getAnalysisButtonText = () => {
  if (!apiStatus.value.available) {
    return '检测服务不可用'
  }
  if (isAnalyzing.value) {
    return '检测中...'
  }
  if (uploadedImages.value.length === 0) {
    return '请先上传图像'
  }
  return `开始检测 (${uploadedImages.value.length} 张图像)`
}

// 辅助方法
const getConfidenceClass = (confidence) => {
  if (confidence >= 0.8) return 'high-confidence'
  if (confidence >= 0.6) return 'medium-confidence'
  return 'low-confidence'
}

const getRecommendationIcon = (priority) => {
  switch (priority) {
    case 'urgent': return 'fas fa-exclamation-triangle'
    case 'high': return 'fas fa-clock'
    case 'medium': return 'fas fa-info-circle'
    case 'low': return 'fas fa-check-circle'
    default: return 'fas fa-info-circle'
  }
}

// 调试标注图像
const debugAnnotationImage = (result) => {
  console.log('🔍 调试标注图像数据:', {
    imageName: result.imageName,
    originalImageLength: result.originalImage?.length || 0,
    annotatedImageLength: result.annotatedImage?.length || 0,
    imagesAreIdentical: result.annotatedImage === result.originalImage,
    detectionsCount: result.detections?.length || 0,
    detections: result.detections
  })
  
  // 显示详细信息
  const message = `📊 标注图像调试信息:
  
🖼️ 图像名称: ${result.imageName}
📏 原始图像数据长度: ${result.originalImage?.length || 0} 字符
📏 标注图像数据长度: ${result.annotatedImage?.length || 0} 字符
🔍 数据是否相同: ${result.annotatedImage === result.originalImage ? '是' : '否'}
🎯 检测到的目标数: ${result.detections?.length || 0}

${result.detections?.length > 0 ? '🎯 检测详情:\n' + result.detections.map(d => 
  `- ${d.class_name}: ${(d.confidence * 100).toFixed(1)}% (${Math.round(d.bbox.x1)},${Math.round(d.bbox.y1)}) ${Math.round(d.bbox.width)}×${Math.round(d.bbox.height)}`
).join('\n') : '❌ 未检测到任何目标'}

💡 可能的问题:
${result.annotatedImage === result.originalImage ? 
  '⚠️ 标注图像与原始图像数据完全相同\n   - 后端API可能返回了原始图像而不是标注图像\n   - 检查后端save_result参数处理逻辑' :
  result.detections?.length === 0 ?
  '⚠️ 没有检测到目标，所以没有标注内容' :
  '✅ 标注图像数据与原始图像不同，可能有标注内容'
}`
  
  alert(message)
}

// 对比原始图像和标注图像
const compareImages = (result) => {
  console.log('📊 开始对比图像...')
  
  // 在新窗口中显示对比
  const newWindow = window.open('', '_blank', 'width=1200,height=800')
  
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>图像对比 - ${result.imageName}</title>
      <style>
        body { 
          font-family: Arial, sans-serif; 
          margin: 20px; 
          background: #f5f5f5; 
        }
        .container { 
          display: flex; 
          gap: 20px; 
          justify-content: center; 
        }
        .image-container { 
          background: white; 
          padding: 20px; 
          border-radius: 8px; 
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          text-align: center; 
        }
        img { 
          max-width: 500px; 
          max-height: 500px; 
          border: 1px solid #ddd;
          border-radius: 4px;
        }
        .title { 
          font-size: 18px; 
          font-weight: bold; 
          margin-bottom: 10px; 
        }
        .info { 
          font-size: 12px; 
          color: #666; 
          margin-top: 10px; 
        }
        .header {
          text-align: center;
          margin-bottom: 20px;
        }
        .comparison-result {
          background: #e3f2fd;
          padding: 15px;
          border-radius: 8px;
          margin-bottom: 20px;
          text-align: center;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>🔍 图像对比分析 - ${result.imageName}</h1>
        <div class="comparison-result">
          <strong>对比结果:</strong> 
          ${result.annotatedImage === result.originalImage ? 
            '❌ 两张图像数据完全相同' : 
            '✅ 两张图像数据不同'}
        </div>
      </div>
      
      <div class="container">
        <div class="image-container">
          <div class="title">原始图像</div>
          <img src="${result.originalImage}" alt="原始图像" />
          <div class="info">
            数据长度: ${result.originalImage?.length || 0} 字符<br>
            尺寸: ${result.imageInfo?.width || '未知'} × ${result.imageInfo?.height || '未知'}
          </div>
        </div>
        
        <div class="image-container">
          <div class="title">标注图像</div>
          <img src="${result.annotatedImage}" alt="标注图像" />
          <div class="info">
            数据长度: ${result.annotatedImage?.length || 0} 字符<br>
            检测目标: ${result.detections?.length || 0} 个
            ${result.detections?.length > 0 ? '<br>目标: ' + result.detections.map(d => d.class_name).join(', ') : ''}
          </div>
        </div>
      </div>
      
      <div style="margin-top: 20px; text-align: center;">
        <button onclick="window.close()" style="padding: 10px 20px; background: #2196F3; color: white; border: none; border-radius: 4px; cursor: pointer;">
          关闭对比窗口
        </button>
      </div>
    </body>
    </html>
  `
  
  newWindow.document.write(htmlContent)
  newWindow.document.close()
}

// 暴露方法给父组件
defineExpose({
  startImageDetection,
  clearAllImages,
  uploadedImages,
  analysisResults,
  checkAPIStatus
})
</script>

<style scoped>
.image-analysis-component {
  width: 100%;
}

.offline-image-analysis-panel {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  margin-bottom: 24px;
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

.file-upload-section {
  margin-bottom: 24px;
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

/* 上传文件列表样式 */
.uploaded-files {
  margin: 20px 0;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 16px;
}

.uploaded-files-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #e5e7eb;
}

.files-count {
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

.uploaded-image-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  margin-bottom: 8px;
  position: relative;
}

.image-preview {
  width: 60px;
  height: 60px;
  border-radius: 6px;
  overflow: hidden;
  flex-shrink: 0;
}

.image-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.image-name {
  font-weight: 500;
  color: #1e293b;
}

.image-size, .image-dimensions {
  font-size: 12px;
  color: #64748b;
}

.remove-image-btn {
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

.remove-image-btn:hover {
  background: #ef4444;
  transform: scale(1.1);
}

/* 检测参数设置 */
.detection-parameters {
  margin: 24px 0;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 20px;
}

.detection-parameters h4 {
  margin: 0 0 16px 0;
  color: #1e293b;
  font-size: 16px;
  font-weight: 600;
}

.parameter-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.parameter-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.parameter-item label {
  font-weight: 500;
  color: #374151;
  font-size: 14px;
}

.parameter-slider {
  width: 100%;
  height: 4px;
  border-radius: 2px;
  background: #d1d5db;
  outline: none;
  -webkit-appearance: none;
}

.parameter-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #4e8cff;
  cursor: pointer;
}

.parameter-slider::-moz-range-thumb {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #4e8cff;
  cursor: pointer;
  border: none;
}

.parameter-help {
  font-size: 12px;
  color: #6b7280;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.checkbox-label input[type="checkbox"] {
  display: none;
}

.checkmark {
  width: 16px;
  height: 16px;
  border: 2px solid #d1d5db;
  border-radius: 3px;
  position: relative;
  transition: all 0.2s ease;
}

.checkbox-label input[type="checkbox"]:checked + .checkmark {
  background: #4e8cff;
  border-color: #4e8cff;
}

.checkbox-label input[type="checkbox"]:checked + .checkmark::after {
  content: "✓";
  position: absolute;
  top: -2px;
  left: 2px;
  color: white;
  font-size: 12px;
  font-weight: bold;
}

/* 分析控制按钮 */
.analysis-controls {
  margin-top: 24px;
}

.start-analysis-btn {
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

.start-analysis-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(78, 140, 255, 0.3);
}

.start-analysis-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

/* 分析进度 */
.analysis-progress {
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

/* 分析结果样式 */
.analysis-results-panel {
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

.stat-icon.detected {
  background: linear-gradient(135deg, #ef4444, #dc2626);
}

.stat-icon.normal {
  background: linear-gradient(135deg, #10b981, #059669);
}

.stat-icon:not(.detected):not(.normal) {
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

/* 详细结果 */
.detailed-results {
  margin: 24px 0;
}

.image-result-item {
  margin-bottom: 24px;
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

.image-name {
  font-weight: 600;
  color: #1e293b;
}

.result-stats {
  display: flex;
  gap: 16px;
  font-size: 14px;
}

.detection-count {
  color: #6b7280;
}

.processing-time {
  color: #6b7280;
}

.result-content {
  padding: 16px;
}

/* 图像对比 */
.image-comparison {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.image-section {
  text-align: center;
}

.image-section h5 {
  margin: 0 0 12px 0;
  color: #1e293b;
  font-size: 14px;
  font-weight: 600;
}

.image-section img {
  width: 100%;
  max-height: 300px;
  object-fit: contain;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}

.image-dimensions, .detection-summary {
  margin-top: 8px;
  font-size: 12px;
  color: #6b7280;
}

/* 标注状态指示器 */
.annotation-status {
  display: inline-block;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 500;
  margin-left: 8px;
}

.annotation-status.success {
  background: #dcfce7;
  color: #166534;
}

.annotation-status.warning {
  background: #fef3c7;
  color: #92400e;
}

.annotation-help {
  margin-top: 4px;
  text-align: center;
}

.annotation-help small {
  color: #9ca3af;
  font-size: 10px;
  line-height: 1.2;
}

/* 调试控制按钮 */
.debug-controls {
  margin-top: 8px;
  display: flex;
  gap: 8px;
  justify-content: center;
}

.debug-btn {
  padding: 4px 8px;
  background: #f3f4f6;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  font-size: 11px;
  cursor: pointer;
  transition: all 0.2s ease;
  color: #6b7280;
}

.debug-btn:hover {
  background: #e5e7eb;
  border-color: #9ca3af;
  color: #374151;
}

/* 检测详情 */
.detection-details h5 {
  margin: 0 0 12px 0;
  color: #1e293b;
  font-size: 16px;
  font-weight: 600;
}

.no-detections {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 16px;
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  border-radius: 8px;
  color: #166534;
}

.detections-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.detection-item {
  padding: 12px;
  border-radius: 8px;
  background: #f8fafc;
  border: 1px solid #e5e7eb;
}

.detection-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.detection-class {
  font-weight: 600;
  color: #1e293b;
}

.detection-confidence {
  font-size: 14px;
  font-weight: 500;
  padding: 4px 8px;
  border-radius: 4px;
}

.detection-confidence.high-confidence {
  background: #dcfce7;
  color: #166534;
}

.detection-confidence.medium-confidence {
  background: #fef3c7;
  color: #92400e;
}

.detection-confidence.low-confidence {
  background: #fecaca;
  color: #991b1b;
}

.detection-location {
  font-size: 12px;
  color: #6b7280;
  display: flex;
  align-items: center;
  gap: 4px;
}

/* 建议措施 */
.recommendations h4 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 16px 0;
  color: #1e293b;
  font-size: 16px;
  font-weight: 600;
}

.recommendation-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.recommendation-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px;
  border-radius: 8px;
  border-left: 4px solid;
}

.recommendation-item.urgent {
  background: #fef2f2;
  border-left-color: #dc2626;
}

.recommendation-item.high {
  background: #fffbeb;
  border-left-color: #d97706;
}

.recommendation-item.medium {
  background: #eff6ff;
  border-left-color: #2563eb;
}

.recommendation-item.low {
  background: #f0fdf4;
  border-left-color: #16a34a;
}

.recommendation-icon {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  color: white;
  flex-shrink: 0;
  margin-top: 2px;
}

.recommendation-item.urgent .recommendation-icon {
  background: #dc2626;
}

.recommendation-item.high .recommendation-icon {
  background: #d97706;
}

.recommendation-item.medium .recommendation-icon {
  background: #2563eb;
}

.recommendation-item.low .recommendation-icon {
  background: #16a34a;
}

.recommendation-title {
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 4px;
}

.recommendation-description {
  font-size: 14px;
  color: #374151;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .image-comparison {
    grid-template-columns: 1fr;
  }
  
  .overview-stats {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .parameter-grid {
    grid-template-columns: 1fr;
  }
  
  .panel-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
}

@media (max-width: 480px) {
  .overview-stats {
    grid-template-columns: 1fr;
  }
}
</style> 