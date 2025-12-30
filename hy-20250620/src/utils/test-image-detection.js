// 图像检测API测试工具
import { ImageDetectionAPI } from '@/utils/api-clients'

// 创建测试用的图像文件（1x1像素的PNG）
const createTestImage = () => {
  // 创建一个1x1像素的红色PNG图像的base64数据
  const canvas = document.createElement('canvas')
  canvas.width = 1
  canvas.height = 1
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = 'red'
  ctx.fillRect(0, 0, 1, 1)
  
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      const file = new File([blob], 'test-image.png', { type: 'image/png' })
      resolve(file)
    }, 'image/png')
  })
}

// 测试图像检测API
export const testImageDetectionAPI = async () => {
  console.log('🧪 开始测试图像检测API...')
  
  const api = new ImageDetectionAPI()
  const results = {}
  
  try {
    // 1. 测试健康检查
    console.log('\n1️⃣ 测试健康检查...')
    const health = await api.checkHealth()
    results.health = health
    
    if (health.success) {
      console.log('✅ 健康检查通过')
      console.log('   模型信息:', health.model_info || health.data)
    } else {
      console.log('❌ 健康检查失败:', health.error)
      return results
    }
    
    // 2. 测试模型信息
    console.log('\n2️⃣ 测试模型信息...')
    const modelInfo = await api.getModelInfo()
    results.modelInfo = modelInfo
    
    if (modelInfo.success) {
      console.log('✅ 模型信息获取成功')
      console.log('   模型详情:', modelInfo.model_info || modelInfo.data)
    } else {
      console.log('⚠️ 模型信息获取失败:', modelInfo.error)
    }
    
    // 3. 创建测试图像
    console.log('\n3️⃣ 创建测试图像...')
    const testImage = await createTestImage()
    console.log('✅ 测试图像创建成功:', {
      name: testImage.name,
      size: testImage.size,
      type: testImage.type
    })
    
    // 4. 测试单张图像检测（不生成标注）
    console.log('\n4️⃣ 测试单张图像检测（不生成标注）...')
    const detectResult1 = await api.detectImage(testImage, {
      confidence: 0.1,
      iou_threshold: 0.1,
      save_result: false
    })
    results.detectNoAnnotation = detectResult1
    
    if (detectResult1.success) {
      console.log('✅ 单张检测成功（无标注）')
      console.log('   检测结果:', {
        detectionsCount: detectResult1.detections?.length || 0,
        hasAnnotatedImage: !!detectResult1.annotated_image_base64,
        processingTime: detectResult1.api_info?.processing_time
      })
    } else {
      console.log('❌ 单张检测失败（无标注）:', detectResult1.error)
    }
    
    // 5. 测试单张图像检测（生成标注）
    console.log('\n5️⃣ 测试单张图像检测（生成标注）...')
    const detectResult2 = await api.detectImage(testImage, {
      confidence: 0.1,
      iou_threshold: 0.1,
      save_result: true
    })
    results.detectWithAnnotation = detectResult2
    
    if (detectResult2.success) {
      console.log('✅ 单张检测成功（生成标注）')
      console.log('   检测结果:', {
        detectionsCount: detectResult2.detections?.length || 0,
        hasAnnotatedImage: !!detectResult2.annotated_image_base64,
        annotatedImageLength: detectResult2.annotated_image_base64?.length || 0,
        processingTime: detectResult2.api_info?.processing_time
      })
      
      if (detectResult2.annotated_image_base64) {
        console.log('🎉 标注图像生成成功！')
      } else {
        console.log('⚠️ 未生成标注图像 - 可能因为没有检测到目标')
      }
    } else {
      console.log('❌ 单张检测失败（生成标注）:', detectResult2.error)
    }
    
    // 6. 测试批量检测
    console.log('\n6️⃣ 测试批量图像检测...')
    const batchResult = await api.batchDetect([testImage], {
      confidence: 0.1,
      iou_threshold: 0.1,
      save_result: true
    })
    results.batchDetect = batchResult
    
    if (batchResult.success) {
      console.log('✅ 批量检测成功')
      console.log('   批量结果:', {
        processedCount: batchResult.results?.length || 0,
        successfulCount: batchResult.results?.filter(r => r.success).length || 0,
        failedCount: batchResult.failed_results?.length || 0
      })
      
      if (batchResult.results?.[0]) {
        const firstResult = batchResult.results[0]
        console.log('   第一个图像结果:', {
          success: firstResult.success,
          detectionsCount: firstResult.detections?.length || 0,
          hasAnnotatedImage: !!firstResult.annotated_image_base64,
          annotatedImageLength: firstResult.annotated_image_base64?.length || 0
        })
      }
    } else {
      console.log('❌ 批量检测失败:', batchResult.error)
    }
    
    // 7. 总结
    console.log('\n📊 测试总结:')
    console.log('✅ 健康检查:', results.health?.success ? '通过' : '失败')
    console.log('✅ 模型信息:', results.modelInfo?.success ? '通过' : '失败')
    console.log('✅ 单张检测(无标注):', results.detectNoAnnotation?.success ? '通过' : '失败')
    console.log('✅ 单张检测(生成标注):', results.detectWithAnnotation?.success ? '通过' : '失败')
    console.log('✅ 批量检测:', results.batchDetect?.success ? '通过' : '失败')
    
    const hasAnnotationSupport = !!(
      results.detectWithAnnotation?.annotated_image_base64 || 
      results.batchDetect?.results?.[0]?.annotated_image_base64
    )
    
    console.log('🎨 标注图像支持:', hasAnnotationSupport ? '✅ 支持' : '❌ 不支持')
    
    if (!hasAnnotationSupport) {
      console.log('\n💡 标注图像故障排除建议:')
      console.log('1. 检查后端API是否正确实现了annotated_image_base64字段')
      console.log('2. 确认save_result参数是否正确传递到后端')
      console.log('3. 检查YOLO模型是否支持绘制检测框')
      console.log('4. 查看后端日志是否有相关错误信息')
    }
    
  } catch (error) {
    console.error('❌ 测试过程中发生错误:', error)
    results.error = error.message
  }
  
  return results
}

// 导出到全局供控制台使用
if (typeof window !== 'undefined') {
  window.testImageDetection = testImageDetectionAPI
  console.log('🧪 图像检测测试工具已加载!')
  console.log('📖 使用方法: 在控制台运行 testImageDetection()')
}

export default {
  testImageDetectionAPI,
  createTestImage
} 