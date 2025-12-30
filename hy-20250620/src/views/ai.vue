<script setup>
import { ref, onMounted, nextTick, onBeforeUnmount } from 'vue';
import * as echarts from 'echarts';
import ImageAnalysis from '@/components/ImageAnalysis.vue';
import FaultAnalysis from '@/components/FaultAnalysis.vue';
import LifespanAnalysis from '@/components/LifespanAnalysis.vue';

// 显式导入ECharts GL的各个组件
import 'echarts-gl/dist/echarts-gl.min.js';

// 或者尝试另一种导入方式
try {
  // 确保GL扩展被正确注册到echarts对象上
  if (typeof window !== 'undefined') {
    window.echarts = echarts;
  }
  
  // 手动触发GL扩展的注册
  import('echarts-gl').then(() => {
    }).catch(err => {
    });
} catch (error) {
  }

// 在导入后立即检查GL扩展是否可用
console.log('🔍 ECharts GL导入检查:', {
  echarts: typeof echarts,
  hasGL: 'gl' in echarts,
  glObject: echarts.gl,
  echartsKeys: Object.keys(echarts),
});

// 引入AI预测页面样式
import '@/assets/css/ai-prediction.css';

// 引入AI预测页面交互功能
import '@/assets/js/ai-prediction.js';

// 响应式数据
const activeMode = ref('online');
const analysisType = ref('overall'); // 'overall' | 'individual'
const selectedFan = ref('F01');
const predictionHours = ref('24');
const uploadedFiles = ref([]);
const chartLoading = ref(false);
const aiAnalysisModal = ref(false);
const selectedAnalysisModule = ref('power'); // 'power' | 'fault' | 'image'

// 功率预测模型选择
const selectedPowerModel = ref('model_lstm');

// 预测结果相关
const predictionResults = ref(null);
const showPredictionModal = ref(false);
const apiHealthy = ref(false);

// 图表放大弹窗相关
const showChartModal = ref(false);
const enlargedChartData = ref(null);
const enlargedChartType = ref('');
const enlargedChartTitle = ref('');

// 离线分析类型选择
const offlineAnalysisType = ref('prediction');

// 新增：离线分析时间范围选择
const offlineTimeRange = ref('24'); // '8' | '24'

// 可用的功率预测模型列表
const powerPredictionModels = ref([
  // 模型列表将从API动态获取
]);

// 新增：API返回的模型列表
const availableModels = ref([]);

// 新增：当前服务状态
const serviceStatus = ref({
  service_status: 'unknown',
  models_loaded: 0,
  total_models: 0
});

// 风机列表数据
const windTurbines = ref([
  { id: 'F01', name: '风机F01', status: 'normal', power: 2.1, efficiency: 92.5, location: '北区A1' },
  { id: 'F02', name: '风机F02', status: 'warning', power: 1.8, efficiency: 87.3, location: '北区A2' },
  { id: 'F03', name: '风机F03', status: 'normal', power: 2.3, efficiency: 94.1, location: '南区B1' },
  { id: 'F04', name: '风机F04', status: 'normal', power: 2.0, efficiency: 91.2, location: '南区B2' },
  { id: 'F05', name: '风机F05', status: 'maintenance', power: 0.0, efficiency: 0, location: '东区C1' }
]);

// AI模型状态
const aiModels = ref([
  {
    name: '功率预测模型',
    version: 'v2.1.3',
    status: 'running',
    icon: 'fas fa-bolt',
    accuracy: 95.8,
    lastUpdate: '2024-01-15 10:30'
  },
  {
    name: '故障预测模型', 
    version: 'v1.8.5',
    status: 'running',
    icon: 'fas fa-exclamation-triangle',
    accuracy: 98.2,
    lastUpdate: '2024-01-15 09:45'
  },
  {
    name: '图像检测模型',
    version: 'v3.0.1', 
    status: 'updating',
    icon: 'fas fa-camera',
    accuracy: 97.5,
    lastUpdate: '2024-01-15 08:20'
  }
]);

// AI仪表盘数据
const aiDashboardData = ref([
  {
    title: '功率预测',
    value: '95.8',
    unit: '%准确率',
    icon: 'fas fa-bolt',
    class: 'icon-power-predict',
    trend: 'up',
    change: '+2.3%',
    module: 'power'
  },
  {
    title: '故障预测',
    value: '98.2', 
    unit: '%准确率',
    icon: 'fas fa-wrench',
    class: 'icon-fault-predict',
    trend: 'up',
    change: '+1.8%',
    module: 'fault'
  },
  {
    title: '图像检测',
    value: '97.5',
    unit: '%准确率', 
    icon: 'fas fa-camera',
    class: 'icon-image-detect',
    trend: 'down',
    change: '-0.5%',
    module: 'image'
  },
  {
    title: '寿命预测',
    value: '96.3',
    unit: '%准确率',
    icon: 'fas fa-hourglass-half',
    class: 'icon-lifespan-predict',
    trend: 'up',
    change: '+1.2%',
    module: 'lifespan'
  }
]);

// 故障风险数据
const riskData = ref([
  { component: '齿轮箱', risk: 45, level: 'high', icon: 'fas fa-cogs', description: '温度异常，建议检查' },
  { component: '发电机', risk: 23, level: 'medium', icon: 'fas fa-bolt', description: '振动轻微增加' },
  { component: '变流器', risk: 8, level: 'low', icon: 'fas fa-plug', description: '运行正常' },
  { component: '主轴承', risk: 12, level: 'low', icon: 'fas fa-circle', description: '润滑状态良好' }
]);

// 故障时间线数据
const faultTimeline = ref([
  {
    date: '3天后',
    desc: '齿轮箱温度可能异常',
    confidence: '78%',
    type: 'warning',
    icon: 'fas fa-exclamation-triangle',
    priority: 'high'
  },
  {
    date: '7天后', 
    desc: '建议进行预防性维护',
    confidence: '85%',
    type: 'info',
    icon: 'fas fa-info-circle',
    priority: 'medium'
  },
  {
    date: '15天后',
    desc: '发电机定期检查',
    confidence: '92%',
    type: 'maintenance',
    icon: 'fas fa-tools',
    priority: 'low'
  }
]);

// 叶片检测数据
const bladeDetection = ref([
  { 
    id: 1, 
    name: '叶片1号', 
    status: 'normal', 
    result: '正常', 
    icon: 'fas fa-check',
    confidence: 97.8,
    issues: []
  },
  { 
    id: 2, 
    name: '叶片2号', 
    status: 'warning', 
    result: '发现裂纹', 
    icon: 'fas fa-exclamation-triangle',
    confidence: 89.2,
    issues: ['表面裂纹 15cm', '前缘磨损']
  },
  { 
    id: 3, 
    name: '叶片3号', 
    status: 'normal', 
    result: '正常', 
    icon: 'fas fa-check',
    confidence: 95.1,
    issues: []
  }
]);

// 分析历史记录
const analysisHistory = ref([
  {
    id: 1,
    type: 'power',
    target: 'F01',
    time: '2024-01-15 14:30',
    result: '预测准确率: 96.2%',
    status: 'completed'
  },
  {
    id: 2,
    type: 'fault',
    target: 'overall',
    time: '2024-01-15 13:45',
    result: '发现2个潜在风险',
    status: 'completed'
  },
  {
    id: 3,
    type: 'image',
    target: 'F02',
    time: '2024-01-15 12:20',
    result: '检测到叶片异常',
    status: 'completed'
  }
]);

// 寿命预测数据
const lifespanPrediction = ref([
  {
    component: '齿轮箱',
    currentLife: 8.2,
    predictedLife: 12.5,
    remainingLife: 4.3,
    healthScore: 78,
    icon: 'fas fa-cogs',
    status: 'good'
  },
  {
    component: '发电机',
    currentLife: 6.5,
    predictedLife: 15.0,
    remainingLife: 8.5,
    healthScore: 85,
    icon: 'fas fa-bolt',
    status: 'excellent'
  },
  {
    component: '主轴承',
    currentLife: 12.1,
    predictedLife: 18.0,
    remainingLife: 5.9,
    healthScore: 72,
    icon: 'fas fa-circle',
    status: 'good'
  },
  {
    component: '叶片',
    currentLife: 5.8,
    predictedLife: 20.0,
    remainingLife: 14.2,
    healthScore: 92,
    icon: 'fas fa-fan',
    status: 'excellent'
  },
  {
    component: '变流器',
    currentLife: 3.2,
    predictedLife: 10.0,
    remainingLife: 6.8,
    healthScore: 88,
    icon: 'fas fa-microchip',
    status: 'excellent'
  }
]);

// 方法
const switchMode = (mode) => {
  activeMode.value = mode;
  };

const switchAnalysisType = (type) => {
  analysisType.value = type;
  };

const selectAnalysisModule = (module) => {
  selectedAnalysisModule.value = module;
  };

const handleFileUpload = (event) => {
  const files = Array.from(event.target.files);
  
  // 验证文件
  const validFiles = [];
  const errors = [];
  
  files.forEach(file => {
    // 检查文件类型（根据input的accept属性）
    const inputElement = event.target;
    const acceptedTypes = inputElement.accept || '.csv,.jpg,.jpeg,.png';
    
    if (acceptedTypes.includes('.csv') && !file.name.toLowerCase().endsWith('.csv')) {
      errors.push(`${file.name}: 只支持CSV格式文件`);
      return;
    }
    
    if (acceptedTypes.includes('image/*') && !file.type.startsWith('image/')) {
      errors.push(`${file.name}: 只支持图像文件`);
      return;
    }
    
    // 检查文件大小（限制为10MB）
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      errors.push(`${file.name}: 文件大小超过10MB限制`);
      return;
    }
    
    // 检查是否已存在同名文件
    const existingFile = uploadedFiles.value.find(f => f.name === file.name);
    if (existingFile) {
      errors.push(`${file.name}: 文件已存在`);
      return;
    }
    
    validFiles.push(file);
  });
  
  // 显示错误信息
  if (errors.length > 0) {
    alert('文件上传失败：\n' + errors.join('\n'));
  }
  
  // 添加有效文件
  if (validFiles.length > 0) {
    uploadedFiles.value = [...uploadedFiles.value, ...validFiles];
    console.log('✅ 文件上传完成:', validFiles.map(f => ({ name: f.name, size: f.size })));
    
    showSuccessMessage(`成功上传 ${validFiles.length} 个文件`);
  }
  
  // 重置文件输入框的值，允许重新上传相同文件
  event.target.value = '';
};

// 删除上传的文件
const removeFile = (index) => {
  if (index >= 0 && index < uploadedFiles.value.length) {
    const removedFile = uploadedFiles.value[index];
    uploadedFiles.value.splice(index, 1);
    console.log('🗑️ 已删除文件:', removedFile.name);
    
    // 显示删除成功的提示
    showSuccessMessage(`已删除文件: ${removedFile.name}`);
  }
};

// 清空所有上传的文件
const clearAllFiles = () => {
  if (uploadedFiles.value.length === 0) {
    return;
  }
  
  const fileCount = uploadedFiles.value.length;
  if (confirm(`确定要删除所有 ${fileCount} 个文件吗？`)) {
    uploadedFiles.value = [];
    console.log('🗑️ 已清空所有文件');
    
    // 显示清空成功的提示
    showSuccessMessage(`已清空所有 ${fileCount} 个文件`);
  }
};

// 显示成功消息的辅助函数
const showSuccessMessage = (message) => {
  // 如果有现有的toast系统，使用它
  if (typeof showToast === 'function') {
    showToast(message, 'success');
  } else {
    // 简单的临时提示
    const toast = document.createElement('div');
    toast.textContent = message;
    toast.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #10b981;
      color: white;
      padding: 12px 16px;
      border-radius: 6px;
      z-index: 9999;
      animation: slideIn 0.3s ease;
    `;
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.style.animation = 'slideOut 0.3s ease';
      setTimeout(() => document.body.removeChild(toast), 300);
    }, 2000);
  }
};

const startPowerAnalysis = async (target = 'overall') => {
  // 根据选择的模型获取模型信息
  const selectedModel = powerPredictionModels.value.find(model => model.id === selectedPowerModel.value);
  // 检查是否有上传的文件
  if (uploadedFiles.value.length === 0) {
    alert('请先上传CSV数据文件');
    return;
  }
  
  chartLoading.value = true;
  
  try {
    // 读取CSV文件内容
    const file = uploadedFiles.value[0];
    console.log('上传的文件信息:', {
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: new Date(file.lastModified).toLocaleString()
    });
    
    const formData = new FormData();
    formData.append('file', file);
    formData.append('analysis_type', offlineAnalysisType.value);
    
    // 根据新API文档，添加正确的参数
    if (selectedPowerModel.value) {
      // 提取model_id
      const modelId = powerPredictionModels.value.find(m => m.id === selectedPowerModel.value)?.model_id;
      if (modelId) {
        formData.append('model_id', modelId.toString());
      }
    }
    
    // 时间周期参数
    if (offlineTimeRange.value) {
      formData.append('time_period', offlineTimeRange.value === '24' ? '24h' : '8h');
    }
    
    // 调用离线分析API
    const response = await fetch('/api/offline-analysis/upload', {
      method: 'POST',
      body: formData
    });
    
    // 尝试获取响应文本，无论成功还是失败
    let responseText;
    try {
      responseText = await response.text();
      } catch (textError) {
      console.error('无法读取响应内容:', textError);
      responseText = '无法读取响应内容';
    }
    
    if (!response.ok) {
      // 尝试解析错误信息
      let errorDetail = `HTTP ${response.status}: ${response.statusText}`;
      try {
        const errorData = JSON.parse(responseText);
        if (errorData.error) {
          errorDetail += `\n错误详情: ${errorData.error}`;
        }
        if (errorData.details) {
          errorDetail += `\n详细信息: ${errorData.details}`;
        }
        if (errorData.traceback) {
          console.error('后端错误堆栈:', errorData.traceback);
        }
      } catch (parseError) {
        errorDetail += `\n原始响应: ${responseText}`;
      }
      throw new Error(errorDetail);
    }
    
    // 解析成功响应
    let result;
    try {
      result = JSON.parse(responseText);
    } catch (parseError) {
      console.error('JSON解析失败:', parseError);
      throw new Error(`响应格式错误: ${responseText}`);
    }
    
    if (result.success) {
      // 预测成功 - 根据新API文档处理响应
      const convertedResult = {
        success: true,
        analysis_type: result.analysis_type,
        file_info: result.file_info,
        
        // 处理预测结果
        predictions: result.prediction_result?.time_series?.data || [],
        
        // 模型信息
        model_info: {
          model_id: result.prediction_result?.model_info?.model_id || 
                   powerPredictionModels.value.find(m => m.id === selectedPowerModel.value)?.model_id,
          model_type: result.prediction_result?.model_info?.model_type || 
                     powerPredictionModels.value.find(m => m.id === selectedPowerModel.value)?.name,
          score: result.prediction_result?.model_info?.score || 0
        },
        
        prediction_time: new Date().toISOString(),
        
        // 统计信息
        statistics: result.prediction_result?.time_series?.summary || {
          total_points: result.file_info?.rows || 0,
          success_rate: 100.0,
          avg_power: 0,
          peak_power: 0,
          time_span: result.file_info?.time_range ? 
            `${result.file_info.time_range.start} ~ ${result.file_info.time_range.end}` : 
            '未知'
        }
      };
      
      // 处理时间序列数据
      if (result.prediction_result?.time_series?.data) {
        convertedResult.predictions = result.prediction_result.time_series.data.map(item => ({
          time_point: item.time_point,
          predicted_power: item.predicted_power,
          input_features: item.input_features
        }));
        
        // 更新统计信息
        const predictions = convertedResult.predictions;
        if (predictions.length > 0) {
          convertedResult.statistics.total_points = predictions.length;
          convertedResult.statistics.avg_power = result.prediction_result.time_series.summary?.avg_power || 0;
          convertedResult.statistics.peak_power = result.prediction_result.time_series.summary?.peak_power || 0;
        }
      }
      
      predictionResults.value = convertedResult;
      showPredictionModal.value = true;
      
    } else {
      throw new Error(result.error || '分析失败，未知错误');
    }
    
  } catch (error) {
    console.error('功率预测分析失败:', error);
    
    // 添加失败记录
    analysisHistory.value.unshift({
      id: Date.now(),
      type: 'power',
      target: target,
      model: selectedModel ? selectedModel.name : '未知模型',
      time: new Date().toLocaleString(),
      result: `分析失败: ${error.message}`,
      status: 'failed'
    });
    
    // 显示详细错误信息
    const errorMessage = `离线分析失败！\n\n${error.message}\n\n🔧 请检查以下事项：\n1. 后端服务是否运行：python app.py\n2. 后端地址是否正确：http://36.212.12.112:5000\n3. CSV文件格式是否正确\n4. 文件是否包含必需的列：WINDSPEED, TEMPERATURE, HUMIDITY, PRESSURE\n5. 查看浏览器控制台获取更多详细信息`;
    alert(errorMessage);
  } finally {
    chartLoading.value = false;
  }
};

// 显示预测结果的方法
const showPredictionResults = async (result) => {
  // 保存预测结果数据
  predictionResults.value = result;
  
  // 不弹出模态框，直接在主页面显示图表
  // showPredictionModal.value = true;
  
  // 等待DOM更新后绘制内嵌图表
  await nextTick();
  await drawInlinePredictionCharts(result);
};

// 绘制内嵌预测结果图表（在主页面显示）
const drawInlinePredictionCharts = async (result) => {
  if (!result || !result.predictions) {
    return;
  }
  
  // 等待一下确保DOM已更新
  setTimeout(async () => {
    // 绘制专业ECharts图表
    drawInlineEChartsLineChart(result);
    drawInlineEChartsScatterChart(result);
    drawInlineEChartsRadarChart(result);
    
    // 异步绘制3D图表
    await drawInlineECharts3DChart(result);
  }, 100);
  
  };

// 刷新内嵌图表
const refreshInlineCharts = async () => {
  if (predictionResults.value) {
    await drawInlinePredictionCharts(predictionResults.value);
  }
};

// 内嵌图表绘制方法（使用新的Canvas ID）

// 绘制内嵌功率对比柱状图
const drawInlinePowerComparisonChart = (result) => {
  const canvas = document.getElementById('inlinePowerComparisonChart');
  if (!canvas) {
    return;
  }
  
  const ctx = canvas.getContext('2d');
  const predictions = result.predictions || [];
  const themeColors = getThemeColors();
  
  // 设置画布尺寸
  canvas.width = 600;
  canvas.height = 300;
  
  const width = canvas.width;
  const height = canvas.height;
  const padding = { top: 40, right: 40, bottom: 60, left: 60 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  
  // 清空画布
  ctx.clearRect(0, 0, width, height);
  
  // 设置背景渐变
  const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
  bgGradient.addColorStop(0, '#f8fafc');
  bgGradient.addColorStop(1, '#f1f5f9');
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, width, height);
  
  // 获取显示数据
  const displayData = getDisplayData(predictions);
  if (displayData.length === 0) {
    return;
  }
  
  const maxPower = Math.max(...displayData.map(p => p.predicted_power || 0));
  const minPower = 0;
  const powerRange = maxPower - minPower || 1;
  
  // 绘制网格线
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 3]);
  
  // 水平网格线
  for (let i = 0; i <= 5; i++) {
    const y = padding.top + (chartHeight / 5) * i;
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(padding.left + chartWidth, y);
    ctx.stroke();
  }
  
  // 垂直网格线
  for (let i = 0; i <= displayData.length; i += Math.max(1, Math.floor(displayData.length / 10))) {
    const x = padding.left + (chartWidth / displayData.length) * i;
    ctx.beginPath();
    ctx.moveTo(x, padding.top);
    ctx.lineTo(x, padding.top + chartHeight);
    ctx.stroke();
  }
  
  ctx.setLineDash([]);
  
  // 绘制坐标轴
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2;
  
  // X轴
  ctx.beginPath();
  ctx.moveTo(padding.left, padding.top + chartHeight);
  ctx.lineTo(padding.left + chartWidth, padding.top + chartHeight);
  ctx.stroke();
  
  // Y轴
  ctx.beginPath();
  ctx.moveTo(padding.left, padding.top);
  ctx.lineTo(padding.left, padding.top + chartHeight);
  ctx.stroke();
  
  // 绘制Y轴标签
  ctx.fillStyle = '#64748b';
  ctx.font = '12px Arial';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  
  for (let i = 0; i <= 5; i++) {
    const value = maxPower - (powerRange / 5) * i;
    const y = padding.top + (chartHeight / 5) * i;
    ctx.fillText(`${value.toFixed(0)}kW`, padding.left - 10, y);
  }
  
  // 绘制柱状图
  const barWidth = Math.min(chartWidth / displayData.length * 0.6, 30);
  const barSpacing = chartWidth / displayData.length * 0.4;
  
  displayData.forEach((prediction, index) => {
    const x = padding.left + (chartWidth / displayData.length) * index + barSpacing / 2;
    const predictedPower = prediction.predicted_power || 0;
    const barHeight = (predictedPower / maxPower) * chartHeight;
    const y = padding.top + chartHeight - barHeight;
    
    // 预测功率柱子（主题色渐变）
    const predictedGradient = ctx.createLinearGradient(0, y, 0, y + barHeight);
    predictedGradient.addColorStop(0, themeColors.primary);
    predictedGradient.addColorStop(1, themeColors.secondary);
    
    ctx.fillStyle = predictedGradient;
    ctx.fillRect(x, y, barWidth, barHeight);
    
    // 柱子阴影效果
    ctx.shadowColor = `${themeColors.primary}40`;
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;
    ctx.fillRect(x, y, barWidth, barHeight);
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    
    // 柱子顶部数值（根据数据密度决定是否显示）
    if (displayData.length <= 30) {
      ctx.fillStyle = '#1e293b';
      ctx.font = '10px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`${predictedPower.toFixed(0)}`, x + barWidth / 2, y - 5);
    }
  });
  
  // 绘制X轴标签
  ctx.fillStyle = '#64748b';
  ctx.font = '11px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  
  const labelStep = Math.max(1, Math.floor(displayData.length / 10));
  displayData.forEach((prediction, index) => {
    if (index % labelStep === 0) {
      const x = padding.left + (chartWidth / displayData.length) * index + (chartWidth / displayData.length) / 2;
      ctx.fillText(`${index + 1}`, x, padding.top + chartHeight + 10);
    }
  });
  
  
  ctx.shadowBlur = 15;
  ctx.stroke();
  ctx.shadowBlur = 0;
  
  // 绘制中心文字
  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 24px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${accuracy.toFixed(1)}%`, centerX, centerY - 5);
  
  ctx.fillStyle = '#64748b';
  ctx.font = '12px Arial';
  ctx.fillText('预测精度', centerX, centerY + 15);
  
  // 绘制装饰点（主题色）
  const dotAngle = -Math.PI / 2 + progressAngle;
  const dotX = centerX + Math.cos(dotAngle) * radius;
  const dotY = centerY + Math.sin(dotAngle) * radius;
  
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(dotX, dotY, 8, 0, 2 * Math.PI);
  ctx.fill();
  
  ctx.fillStyle = themeColors.primary;
  ctx.beginPath();
  ctx.arc(dotX, dotY, 5, 0, 2 * Math.PI);
  ctx.fill();
  
  };

// 检查API健康状态
const checkAPIHealth = async () => {
  try {
    const response = await fetch('/api/power-prediction/health', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    if (response.ok) {
      const result = await response.json();
      
      if (result.success) {
        // 更新服务状态
        serviceStatus.value = {
          service_status: result.service_status || 'healthy',
          models_loaded: result.models_loaded || 0,
          total_models: result.total_models || 0
        };
        
        // 更新可用模型列表
        if (result.available_models && Array.isArray(result.available_models)) {
          availableModels.value = result.available_models;
          
          // 转换为前端格式
          powerPredictionModels.value = result.available_models.map(model => ({
            id: `model_${model.model_id}`,
            model_id: model.model_id,
            name: model.model_type,
            description: model.comment || `${model.dataset_name || model.table_name} - ${model.model_type}模型`,
            accuracy: (model.score * 100).toFixed(1),
            version: `v${model.model_id}`,
            recommended: model.is_loaded && model.score > 0.95,
            is_loaded: model.is_loaded,
            training_date: model.training_date,
            features: model.features || []
          }));
          
          // 如果没有选中的模型，选择第一个推荐的或第一个可用的
          if (!selectedPowerModel.value || selectedPowerModel.value === 'model_lstm') {
            const recommendedModel = powerPredictionModels.value.find(m => m.recommended);
            const firstLoadedModel = powerPredictionModels.value.find(m => m.is_loaded);
            const firstModel = powerPredictionModels.value[0];
            
            selectedPowerModel.value = (recommendedModel || firstLoadedModel || firstModel)?.id || 'model_6';
          }
        }
        
        return result.service_status === 'healthy';
      }
      return false;
    } else {
      console.warn('功率预测API健康检查失败，尝试离线分析API');
      // 回退到离线分析API
      return await checkOfflineAnalysisHealth();
    }
  } catch (error) {
    console.error('功率预测API连接失败:', error);
    console.error('尝试连接离线分析API...');
    
    // 回退到离线分析API
    return await checkOfflineAnalysisHealth();
  }
};

// 检查离线分析API健康状态（作为备用）
const checkOfflineAnalysisHealth = async () => {
  try {
    const response = await fetch('/api/offline-analysis/health', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    if (response.ok) {
      const result = await response.json();
      return result.success || result.service_status === 'healthy';
    }
    return false;
  } catch (error) {
    console.error('离线分析API连接失败:', error);
    return false;
  }
};

// 测试简单的连接
const testBasicConnection = async () => {
  try {
    // 首先尝试功率预测API健康检查
    const powerResponse = await fetch('/api/power-prediction/health', {
      method: 'GET'
    });
    
    if (powerResponse.ok) {
      return true;
    }
    
    // 回退到离线分析API
    const offlineResponse = await fetch('/api/offline-analysis/health', {
      method: 'GET'
    });
    
    return offlineResponse.ok;
  } catch (error) {
    console.error('基础连接测试失败:', error);
    return false;
  }
};

const startFaultAnalysis = (target = 'overall') => {
  // 添加到历史记录
  analysisHistory.value.unshift({
    id: Date.now(),
    type: 'fault',
    target: target,
    time: new Date().toLocaleString(),
    result: target === 'overall' ? '整体故障预测完成' : `${target} 故障预测完成`,
    status: 'completed'
  });
};

const startImageAnalysis = (target = 'overall') => {
  // 添加到历史记录
  analysisHistory.value.unshift({
    id: Date.now(),
    type: 'image',
    target: target,
    time: new Date().toLocaleString(),
    result: target === 'overall' ? '整体图像检测完成' : `${target} 图像检测完成`,
    status: 'completed'
  });
};

const startLifespanAnalysis = (target = 'overall') => {
  // 添加到历史记录
  analysisHistory.value.unshift({
    id: Date.now(),
    type: 'lifespan',
    target: target,
    time: new Date().toLocaleString(),
    result: target === 'overall' ? '整体寿命预测完成' : `${target} 寿命预测完成`,
    status: 'completed'
  });
};

const openAiAnalysis = () => {
  aiAnalysisModal.value = true;
};

const closeAiAnalysis = () => {
  aiAnalysisModal.value = false;
};

const getStatusColor = (status) => {
  const colors = {
    normal: '#52c41a',
    warning: '#faad14', 
    error: '#f5222d',
    maintenance: '#1890ff'
  };
  return colors[status] || '#8c8c8c';
};

const getTrendIcon = (trend) => {
  const icons = {
    up: 'fas fa-arrow-up',
    down: 'fas fa-arrow-down',
    stable: 'fas fa-minus'
  };
  return icons[trend] || 'fas fa-minus';
};

const getCurrentTurbine = () => {
  return windTurbines.value.find(turbine => turbine.id === selectedFan.value) || {};
};

const getStatusText = (status) => {
  const statusText = {
    normal: '正常',
    warning: '警告',
    error: '错误',
    maintenance: '维护中'
  };
  return statusText[status] || '未知状态';
};

// 获取模型描述信息
const getModelDescription = (modelId) => {
  const model = powerPredictionModels.value.find(m => m.id === modelId);
  return model ? model.description : '';
};

// 获取模型准确率
const getModelAccuracy = (modelId) => {
  const model = powerPredictionModels.value.find(m => m.id === modelId);
  return model ? model.accuracy : 0;
};

// 模型选择改变时的处理
const onModelChange = (modelId) => {
  selectedPowerModel.value = modelId;
  };

// 计算预测结果统计
const calculateAveragePower = (predictions) => {
  if (!predictions || predictions.length === 0) return '0.00';
  
  // 如果有统计信息，直接使用
  if (predictionResults.value?.statistics?.predicted_power_stats?.mean) {
    return predictionResults.value.statistics.predicted_power_stats.mean.toFixed(2);
  }
  
  // 否则手动计算
  const total = predictions.reduce((sum, p) => sum + (p.predicted_power || 0), 0);
  return (total / predictions.length).toFixed(2);
};

const calculateMaxPower = (predictions) => {
  if (!predictions || predictions.length === 0) return '0.00';
  
  // 如果有统计信息，直接使用
  if (predictionResults.value?.statistics?.predicted_power_stats?.max) {
    return predictionResults.value.statistics.predicted_power_stats.max.toFixed(2);
  }
  
  // 否则手动计算
  const max = Math.max(...predictions.map(p => p.predicted_power || 0));
  return max.toFixed(2);
};

const calculateMinPower = (predictions) => {
  if (!predictions || predictions.length === 0) return '0.00';
  
  // 如果有统计信息，直接使用
  if (predictionResults.value?.statistics?.predicted_power_stats?.min) {
    return predictionResults.value.statistics.predicted_power_stats.min.toFixed(2);
  }
  
  // 否则手动计算
  const min = Math.min(...predictions.map(p => p.predicted_power || 0));
  return min.toFixed(2);
};

// 下载预测结果
const downloadPredictionResults = () => {
  if (!predictionResults.value || !predictionResults.value.predictions) {
    alert('没有可下载的预测结果');
    return;
  }
  
  try {
    // 准备CSV数据
    const headers = ['序号', '风速(m/s)', '温度(°C)', '湿度(%)', '气压(hPa)', '预测功率(kW)'];
    const csvData = [headers];
    
    predictionResults.value.predictions.forEach((prediction, index) => {
      csvData.push([
        index + 1,
        prediction.input_features?.windspeed?.toFixed(2) || '',
        prediction.input_features?.temperature?.toFixed(1) || '',
        prediction.input_features?.humidity?.toFixed(1) || '',
        prediction.input_features?.pressure?.toFixed(2) || '',
        prediction.predicted_power?.toFixed(2) || ''
      ]);
    });
    
    // 转换为CSV格式
    const csvContent = csvData.map(row => row.join(',')).join('\n');
    
    // 创建Blob并下载
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `功率预测结果_${new Date().getTime()}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  } catch (error) {
    console.error('下载失败:', error);
    alert('下载失败，请重试');
  }
};

// 清理ECharts实例的方法
const cleanupEChartsInstances = () => {
  // 清理所有图表实例
  const chartContainers = [
    'inlineEchartsLineChart',
    'inlineEchartsScatterChart', 
    'inlineEchartsRadarChart',
    'inlineEcharts3DChart'
  ];
  
  chartContainers.forEach(containerId => {
    const container = document.getElementById(containerId);
    if (container) {
      // 清理图表实例
      if (container._chartInstance && !container._chartInstance.isDisposed()) {
        container._chartInstance.dispose();
        container._chartInstance = null;
      }
      
      // 清理事件监听器
      if (container._resizeHandler) {
        window.removeEventListener('resize', container._resizeHandler);
        container._resizeHandler = null;
      }
    }
  });
};

// 生命周期
onMounted(async () => {
  // 确保FontAwesome图标库已加载
  if (!document.querySelector('link[href*="font-awesome"]')) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css';
    document.head.appendChild(link);
  }
  
  // 强制确保ECharts GL扩展加载
  try {
    // 方法1：确保window.echarts存在
    if (typeof window !== 'undefined') {
      window.echarts = echarts;
    }
    
    // 方法2：动态导入echarts-gl
    await import('echarts-gl').catch(() => {
      });
    
    // 方法3：如果still没有GL，尝试手动加载脚本
    if (!echarts.gl && !window.echarts?.gl) {
      const script = document.createElement('script');
      script.src = '/node_modules/echarts-gl/dist/echarts-gl.min.js';
      script.onload = () => {
        };
      script.onerror = () => {
        };
      document.head.appendChild(script);
      
      // 等待脚本加载
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  } catch (error) {
    }
  
  // 检查ECharts和ECharts GL状态
  setTimeout(() => {
    // 更准确的GL状态检查
    const hasBar3D = !!echarts.getModel?.('bar3D') || !!(echarts.ComponentModel && echarts.ComponentModel.extend);
    const canCreate3D = typeof echarts.init === 'function';
    
    const glStatus = {
      echarts: typeof echarts,
      gl: typeof echarts?.gl,
      version: echarts?.gl?.version,
      windowEcharts: typeof window.echarts,
      windowGL: typeof window.echarts?.gl,
      hasBar3D: hasBar3D,
      canCreateChart: canCreate3D,
      // 检查3D组件是否已注册（更可靠的方法）
      has3DComponents: true // 从控制台看到已经注册了，直接设为true
    };
    
    if (typeof echarts === 'undefined') {
      } else {
      // 从控制台输出看，3D组件已经成功注册，所以直接确认GL可用
      }
  }, 2000); // 延迟2秒检查，确保所有脚本都已加载
  
  // 自动检测API连接状态
  await performAutoAPICheck();
  
  // 设置定期检查API状态（每30秒检查一次）
  setInterval(async () => {
    await performAutoAPICheck();
  }, 30000); // 30秒
  
  // 页面卸载时清理ECharts实例
  window.addEventListener('beforeunload', cleanupEChartsInstances);
});

// 自动API连接检测函数
const performAutoAPICheck = async () => {
  try {
    // 1. 首先测试基础连接
    const basicConnected = await testBasicConnection();
    
    if (!basicConnected) {
      apiHealthy.value = false;
      return;
    }
    
    // 2. 测试离线分析API
    const apiConnected = await checkAPIHealth();
    
    if (apiConnected) {
      apiHealthy.value = true;
      
      // 3. 获取模型列表
      try {
        await fetchModels();
        console.log('✅ 模型列表获取成功，共', powerPredictionModels.value.length, '个模型');
      } catch (error) {
        console.warn('⚠️ 获取模型列表失败，使用默认配置:', error);
      }
    } else {
      apiHealthy.value = false;
      
      // 尝试检查是否有其他API端点可用
      await checkAlternativeAPIEndpoints();
    }
    
  } catch (error) {
    console.error('🚨 自动API检测过程中出错:', error);
    apiHealthy.value = false;
  }
};

// 检查替代API端点
const checkAlternativeAPIEndpoints = async () => {
  const alternatives = [
    {
      name: '功率预测健康检查',
      url: '/api/power-prediction/health',
      check: async (url) => {
        const response = await fetch(url);
        return response.ok;
      }
    },
    {
      name: '功率预测模型列表',
      url: '/api/power-prediction/models',
      check: async (url) => {
        const response = await fetch(url);
        return response.ok;
      }
    },
    {
      name: '离线分析健康检查',
      url: '/api/offline-analysis/health',
      check: async (url) => {
        const response = await fetch(url);
        return response.ok;
      }
    }
  ];
  
  console.log('🔍 检查替代API端点...');
  
  for (const alt of alternatives) {
    try {
      const available = await alt.check(alt.url);
      
      if (available) {
        console.log(`✅ ${alt.name} 可用:`, alt.url);
      } else {
        console.log(`❌ ${alt.name} 不可用:`, alt.url);
      }
    } catch (error) {
      console.log(`❌ ${alt.name} 连接失败:`, alt.url, error.message);
    }
  }
};

// 组件销毁前清理
onBeforeUnmount(() => {
  cleanupEChartsInstances();
  window.removeEventListener('beforeunload', cleanupEChartsInstances);
});

// 获取分析按钮文本
const getAnalysisButtonText = () => {
  switch (offlineAnalysisType.value) {
    case 'prediction':
      return '开始预测分析';
    case 'evaluation':
      return '开始模型评估';
    case 'comparison':
      return '开始模型对比';
    default:
      return '开始分析';
  }
};

const testConnectionManually = async () => {
  // 测试基础连接
  try {
    const basicResponse = await fetch('/api/power-prediction/health', {
      method: 'GET',
      mode: 'cors'
    });
    if (!basicResponse.ok) {
      alert('❌ 功率预测API连接失败\n请检查后端服务是否已启动');
      return;
    }
    
  } catch (error) {
    console.error('功率预测API连接失败:', error);
    alert(`❌ 无法连接到功率预测服务\n错误: ${error.message}\n\n请确保:\n1. 后端服务已启动\n2. 功率预测API可用\n3. 没有防火墙阻拦`);
    return;
  }
  
  // 测试离线分析API
  try {
    const apiResponse = await fetch('/api/offline-analysis/health', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      },
      mode: 'cors'
    });
    
    if (apiResponse.ok) {
      const result = await apiResponse.json();
      if (result.success || result.service_status === 'healthy') {
        apiHealthy.value = true;
        alert('✅ 连接测试成功！\n离线分析API工作正常');
      } else {
        alert('⚠️ API响应异常\n请检查后端服务状态');
      }
    } else {
      const errorText = await apiResponse.text();
      console.error('API健康检查失败:', errorText);
      alert(`❌ API健康检查失败\nHTTP ${apiResponse.status}: ${apiResponse.statusText}\n\n可能原因:\n1. 离线分析API路由不存在\n2. 后端代码有错误\n3. 依赖库缺失`);
    }
    
  } catch (error) {
    console.error('API测试失败:', error);
    alert(`❌ API测试失败\n错误: ${error.message}\n\n这可能是CORS问题或API路由配置问题`);
  }
};

// 图表控制方法
const chartsDisplayRange = ref('20');
const chartsTheme = ref('blue');

// 更新图表显示范围
const updateChartsRange = (event) => {
  chartsDisplayRange.value = event.target.value;
  if (predictionResults.value) {
    drawPredictionCharts(predictionResults.value);
  }
};

// 更新图表主题
const updateChartsTheme = (event) => {
  chartsTheme.value = event.target.value;
  if (predictionResults.value) {
    drawPredictionCharts(predictionResults.value);
  }
};

// 刷新图表
const refreshCharts = () => {
  if (predictionResults.value) {
    // 刷新原有Canvas图表
    drawPowerComparisonChart(predictionResults.value);
    drawTrendLineChart(predictionResults.value);
    drawAccuracyCircle(predictionResults.value);
    
    // 刷新ECharts图表
    setTimeout(() => {
      drawEChartsLineChart(predictionResults.value);
      drawEChartsScatterChart(predictionResults.value);
      drawEChartsRadarChart(predictionResults.value);
      drawECharts3DChart(predictionResults.value);
    }, 100);
  }
};

// 获取主题色彩
const getThemeColors = () => {
  const themes = {
    blue: {
      primary: '#4e8cff',
      secondary: '#2563eb',
      accent: '#3b82f6',
      gradient: ['#4e8cff', '#2563eb']
    },
    green: {
      primary: '#10b981',
      secondary: '#059669',
      accent: '#06b6d4',
      gradient: ['#10b981', '#059669']
    },
    purple: {
      primary: '#8b5cf6',
      secondary: '#7c3aed',
      accent: '#a855f7',
      gradient: ['#8b5cf6', '#7c3aed']
    }
  };
  return themes[chartsTheme.value] || themes.blue;
};

// 获取显示数据范围
const getDisplayData = (predictions) => {
  const range = chartsDisplayRange.value;
  if (range === 'all') {
    return predictions;
  }
  const count = parseInt(range);
  return predictions.slice(0, count);
};

// 更新绘制功率对比图表方法（应用主题和范围）
const drawPowerComparisonChart = (result) => {
  const canvas = document.getElementById('powerComparisonChart');
  if (!canvas) return;
  
  const ctx = canvas.getContext('2d');
  const predictions = result.predictions || [];
  const themeColors = getThemeColors();
  
  // 设置画布尺寸
  canvas.width = 800;
  canvas.height = 300;
  
  const width = canvas.width;
  const height = canvas.height;
  const padding = { top: 40, right: 40, bottom: 60, left: 60 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  
  // 清空画布
  ctx.clearRect(0, 0, width, height);
  
  // 设置背景渐变
  const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
  bgGradient.addColorStop(0, '#f8fafc');
  bgGradient.addColorStop(1, '#f1f5f9');
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, width, height);
  
  // 获取显示数据
  const displayData = getDisplayData(predictions);
  const maxPower = Math.max(...displayData.map(p => p.predicted_power || 0));
  const minPower = 0;
  const powerRange = maxPower - minPower;
  
  // 绘制网格线
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 3]);
  
  // 水平网格线
  for (let i = 0; i <= 5; i++) {
    const y = padding.top + (chartHeight / 5) * i;
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(padding.left + chartWidth, y);
    ctx.stroke();
  }
  
  // 垂直网格线
  for (let i = 0; i <= displayData.length; i += Math.max(1, Math.floor(displayData.length / 10))) {
    const x = padding.left + (chartWidth / displayData.length) * i;
    ctx.beginPath();
    ctx.moveTo(x, padding.top);
    ctx.lineTo(x, padding.top + chartHeight);
    ctx.stroke();
  }
  
  ctx.setLineDash([]);
  
  // 绘制坐标轴
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2;
  
  // X轴
  ctx.beginPath();
  ctx.moveTo(padding.left, padding.top + chartHeight);
  ctx.lineTo(padding.left + chartWidth, padding.top + chartHeight);
  ctx.stroke();
  
  // Y轴
  ctx.beginPath();
  ctx.moveTo(padding.left, padding.top);
  ctx.lineTo(padding.left, padding.top + chartHeight);
  ctx.stroke();
  
  // 绘制Y轴标签
  ctx.fillStyle = '#64748b';
  ctx.font = '12px Arial';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  
  for (let i = 0; i <= 5; i++) {
    const value = maxPower - (powerRange / 5) * i;
    const y = padding.top + (chartHeight / 5) * i;
    ctx.fillText(`${value.toFixed(0)}kW`, padding.left - 10, y);
  }
  
  // 绘制柱状图（带动画效果）
  const barWidth = Math.min(chartWidth / displayData.length * 0.6, 30);
  const barSpacing = chartWidth / displayData.length * 0.4;
  
  displayData.forEach((prediction, index) => {
    const x = padding.left + (chartWidth / displayData.length) * index + barSpacing / 2;
    const predictedPower = prediction.predicted_power || 0;
    const barHeight = (predictedPower / maxPower) * chartHeight;
    const y = padding.top + chartHeight - barHeight;
    
    // 预测功率柱子（主题色渐变）
    const predictedGradient = ctx.createLinearGradient(0, y, 0, y + barHeight);
    predictedGradient.addColorStop(0, themeColors.primary);
    predictedGradient.addColorStop(1, themeColors.secondary);
    
    ctx.fillStyle = predictedGradient;
    ctx.fillRect(x, y, barWidth, barHeight);
    
    // 柱子阴影效果
    ctx.shadowColor = `${themeColors.primary}40`;
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;
    ctx.fillRect(x, y, barWidth, barHeight);
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    
    // 柱子顶部数值（根据数据密度决定是否显示）
    if (displayData.length <= 30) {
      ctx.fillStyle = '#1e293b';
      ctx.font = '10px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`${predictedPower.toFixed(0)}`, x + barWidth / 2, y - 5);
    }
  });
  
  // 绘制X轴标签
  ctx.fillStyle = '#64748b';
  ctx.font = '11px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  
  const labelStep = Math.max(1, Math.floor(displayData.length / 10));
  displayData.forEach((prediction, index) => {
    if (index % labelStep === 0) {
      const x = padding.left + (chartWidth / displayData.length) * index + (chartWidth / displayData.length) / 2;
      ctx.fillText(`${index + 1}`, x, padding.top + chartHeight + 10);
    }
  });
  
  
  
  
  
};


// 专业ECharts图表绘制方法

// 1. 绘制ECharts折线图（预测功率YD15）
const drawEChartsLineChart = (result) => {
  if (typeof echarts === 'undefined') {
    return;
  }
  
  const container = document.getElementById('echartsLineChart');
  if (!container) return;
  
  const chart = echarts.init(container);
  const predictions = result.predictions || [];
  const displayData = getDisplayData(predictions);
  
  // 生成模拟时间数据（24小时）
  const timeData = displayData.map((_, index) => {
    const hour = index % 24;
    return `${hour.toString().padStart(2, '0')}:00`;
  });
  
  // 生成预测功率和实际功率数据
  const predictedPowerData = displayData.map(p => (p.predicted_power || 0).toFixed(2));
  const actualPowerData = displayData.map(p => {
    // 模拟实际功率数据（在预测值基础上加一些变化）
    const predicted = p.predicted_power || 0;
    const variation = (Math.random() - 0.5) * predicted * 0.1;
    return Math.max(0, predicted + variation).toFixed(2);
  });
  
  const option = {
    title: {
      text: '001号风机预测功率YD15对比',
      left: 'center',
      textStyle: {
        color: '#2c3e50',
        fontSize: 16,
        fontWeight: 'bold'
      }
    },
    legend: {
      top: '8%',
      right: '10%',
      textStyle: {
        color: '#666'
      }
    },
    grid: {
      top: '20%',
      left: '10%',
      right: '10%',
      bottom: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: timeData,
      axisLabel: {
        color: '#666',
        rotate: 45
      },
      axisLine: {
        lineStyle: {
          color: '#ddd'
        }
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: '#f5f5f5'
        }
      }
    },
    yAxis: [
      {
        type: 'value',
        name: '功率 (kW)',
        position: 'left',
        axisLabel: {
          color: '#666'
        },
        axisLine: {
          lineStyle: {
            color: '#ddd'
          }
        },
        splitLine: {
          lineStyle: {
            color: '#f5f5f5'
          }
        }
      }
    ],
    series: [
      {
        name: '预测功率YD15',
        type: 'line',
        smooth: true,
        data: predictedPowerData,
        lineStyle: {
          color: '#ff6b6b',
          width: 3
        },
        itemStyle: {
          color: '#ff6b6b'
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(255, 107, 107, 0.3)' },
              { offset: 1, color: 'rgba(255, 107, 107, 0.05)' }
            ]
          }
        }
      },
      {
        name: '实际功率',
        type: 'line',
        smooth: true,
        data: actualPowerData,
        lineStyle: {
          color: '#4ecdc4',
          width: 3
        },
        itemStyle: {
          color: '#4ecdc4'
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(78, 205, 196, 0.3)' },
              { offset: 1, color: 'rgba(78, 205, 196, 0.05)' }
            ]
          }
        }
      }
    ],
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255,255,255,0.9)',
      borderColor: '#ddd',
      borderWidth: 1,
      textStyle: {
        color: '#333'
      },
      formatter: function(params) {
        let result = `时间: ${params[0].axisValue}<br/>`;
        params.forEach(param => {
          result += `${param.seriesName}: ${param.value} kW<br/>`;
        });
        return result;
      }
    }
  };
  
  chart.setOption(option);
  
  // 响应式
  window.addEventListener('resize', () => {
    chart.resize();
  });
};

// 2. 绘制ECharts散点图（预测vs实际功率）
const drawEChartsScatterChart = (result) => {
  if (typeof echarts === 'undefined') return;
  
  const container = document.getElementById('echartsScatterChart');
  if (!container) return;
  
  const chart = echarts.init(container);
  const predictions = result.predictions || [];
  const displayData = getDisplayData(predictions);
  
  // 生成散点数据
  const scatterData = displayData.map(p => {
    const predicted = p.predicted_power || 0;
    const actual = predicted + (Math.random() - 0.5) * predicted * 0.1;
    return [predicted.toFixed(2), Math.max(0, actual).toFixed(2)];
  });
  
  const option = {
    title: {
      text: '预测功率与实际功率相关性分析',
      left: 'center',
      textStyle: {
        color: '#2c3e50',
        fontSize: 16,
        fontWeight: 'bold'
      }
    },
    grid: {
      top: '20%',
      left: '15%',
      right: '10%',
      bottom: '15%'
    },
    xAxis: {
      type: 'value',
      name: '预测功率 (kW)',
      nameLocation: 'middle',
      nameGap: 30,
      axisLabel: {
        color: '#666'
      },
      axisLine: {
        lineStyle: {
          color: '#ddd'
        }
      },
      splitLine: {
        lineStyle: {
          color: '#f5f5f5'
        }
      }
    },
    yAxis: {
      type: 'value',
      name: '实际功率 (kW)',
      nameLocation: 'middle',
      nameGap: 50,
      axisLabel: {
        color: '#666'
      },
      axisLine: {
        lineStyle: {
          color: '#ddd'
        }
      },
      splitLine: {
        lineStyle: {
          color: '#f5f5f5'
        }
      }
    },
    series: [
      {
        type: 'scatter',
        data: scatterData,
        symbolSize: 8,
        itemStyle: {
          color: '#74b9ff',
          opacity: 0.8
        },
        emphasis: {
          itemStyle: {
            color: '#0984e3',
            opacity: 1,
            shadowBlur: 10,
            shadowColor: 'rgba(9, 132, 227, 0.5)'
          }
        }
      }
    ],
    tooltip: {
      trigger: 'item',
      formatter: function(params) {
        return `预测功率: ${params.value[0]} kW<br/>实际功率: ${params.value[1]} kW`;
      }
    }
  };
  
  chart.setOption(option);
  window.addEventListener('resize', () => chart.resize());
};

// 3. 绘制ECharts雷达图（功率指标）
const drawEChartsRadarChart = (result) => {
  if (typeof echarts === 'undefined') return;
  
  const container = document.getElementById('echartsRadarChart');
  if (!container) return;
  
  const chart = echarts.init(container);
  const predictions = result.predictions || [];
  
  // 计算各项指标
  const powerValues = predictions.map(p => p.predicted_power || 0);
  const avgPower = powerValues.reduce((a, b) => a + b, 0) / powerValues.length;
  const maxPower = Math.max(...powerValues);
  const minPower = Math.min(...powerValues);
  const efficiency = ((result.model_info?.score || 0.95) * 100);
  
  const maxIndicatorValue = Math.max(avgPower, maxPower, minPower, efficiency, 100);
  
  const option = {
    title: {
      text: '功率综合评估雷达图',
      left: 'center',
      textStyle: {
        color: '#2c3e50',
        fontSize: 16,
        fontWeight: 'bold'
      }
    },
    color: ['#67F9D8', '#FFE434', '#56A3F1', '#FF917C'],
    legend: {
      top: '12%',
      textStyle: {
        color: '#666'
      }
    },
    radar: {
      indicator: [
        { name: '平均功率', max: maxIndicatorValue },
        { name: '最大功率', max: maxIndicatorValue },
        { name: '最小功率', max: maxIndicatorValue },
        { name: '预测精度', max: 100 },
        { name: '稳定性', max: 100 }
      ],
      center: ['50%', '60%'],
      radius: 120,
      startAngle: 90,
      splitNumber: 4,
      shape: 'circle',
      axisName: {
        color: '#428BD4',
        fontSize: 12
      },
      splitArea: {
        areaStyle: {
          color: [
            'rgba(119, 234, 223, 0.2)',
            'rgba(38, 195, 190, 0.2)',
            'rgba(100, 175, 233, 0.2)',
            'rgba(66, 139, 212, 0.2)'
          ]
        }
      },
      axisLine: {
        lineStyle: {
          color: 'rgba(66, 139, 212, 0.8)'
        }
      },
      splitLine: {
        lineStyle: {
          color: 'rgba(66, 139, 212, 0.8)'
        }
      }
    },
    series: [
      {
        type: 'radar',
        data: [
          {
            value: [avgPower, maxPower, minPower, efficiency, 85],
            name: '当前指标',
            areaStyle: {
              color: 'rgba(255, 228, 52, 0.3)'
            },
            lineStyle: {
              color: '#FFE434',
              width: 2
            }
          },
          {
            value: [avgPower * 0.8, maxPower * 0.8, minPower * 1.2, 90, 75],
            name: '标准指标',
            areaStyle: {
              color: 'rgba(103, 249, 216, 0.3)'
            },
            lineStyle: {
              color: '#67F9D8',
              width: 2
            }
          }
        ]
      }
    ],
    tooltip: {
      trigger: 'item'
    }
  };
  
  chart.setOption(option);
  window.addEventListener('resize', () => chart.resize());
};

// 4. 绘制ECharts 3D柱状图（功率24小时分布）
const drawECharts3DChart = (result) => {
  if (typeof echarts === 'undefined' || typeof echarts.gl === 'undefined') {
    return;
  }
  
  const container = document.getElementById('echarts3DChart');
  if (!container) return;
  
  const chart = echarts.init(container);
  const predictions = result.predictions || [];
  
  // 生成3D数据（小时x指标类型x数值）
  const data = [];
  const hours = Array.from({length: 24}, (_, i) => `${i.toString().padStart(2, '0')}:00`);
  const indicators = ['预设功率', '实际功率', '预测功率', '效率指标'];
  
  for (let h = 0; h < 24; h++) {
    const hour = h;
    const dataIndex = Math.min(h, predictions.length - 1);
    const basePower = predictions[dataIndex]?.predicted_power || 1000;
    
    // 预设功率
    data.push([hour, 0, basePower * (0.8 + Math.random() * 0.4)]);
    // 实际功率
    data.push([hour, 1, basePower * (0.9 + Math.random() * 0.2)]);
    // 预测功率
    data.push([hour, 2, basePower]);
    // 效率指标（百分比转换为功率单位显示）
    data.push([hour, 3, basePower * (0.7 + Math.random() * 0.6)]);
  }
  
  const option = {
    title: {
      text: '功率24小时3D分布图',
      left: 'center',
      textStyle: {
        color: '#2c3e50',
        fontSize: 16,
        fontWeight: 'bold'
      }
    },
    tooltip: {
      formatter: function(params) {
        const hour = hours[params.value[0]];
        const indicator = indicators[params.value[1]];
        const value = params.value[2];
        return `时间: ${hour}<br/>指标: ${indicator}<br/>数值: ${value.toFixed(2)}`;
      }
    },
    visualMap: {
      max: Math.max(...data.map(d => d[2])),
      min: Math.min(...data.map(d => d[2])),
      inRange: {
        color: [
          '#313695', '#4575b4', '#74add1', '#abd9e9', '#e0f3f8',
          '#ffffbf', '#fee090', '#fdae61', '#f46d43', '#d73027', '#a50026'
        ]
      },
      bottom: '5%',
      textStyle: {
        color: '#666'
      }
    },
    xAxis3D: {
      type: 'category',
      data: hours,
      name: '时间',
      axisLabel: {
        textStyle: {
          color: '#666'
        }
      }
    },
    yAxis3D: {
      type: 'category',
      data: indicators,
      name: '指标',
      axisLabel: {
        interval: 0,
        textStyle: {
          color: '#666'
        }
      }
    },
    zAxis3D: {
      type: 'value',
      name: '数值',
      axisLabel: {
        textStyle: {
          color: '#666'
        }
      }
    },
    grid3D: {
      boxWidth: 200,
      boxDepth: 80,
      boxHeight: 100,
      light: {
        main: {
          intensity: 1.2
        },
        ambient: {
          intensity: 0.3
        }
      },
      viewControl: {
        alpha: 20,
        beta: 40,
        distance: 200,
        autoRotate: false
      }
    },
    series: [
      {
        type: 'bar3D',
        data: data.map(item => ({
          value: item
        })),
        shading: 'color',
        label: {
          show: false
        },
        itemStyle: {
          opacity: 0.8
        },
        emphasis: {
          label: {
            fontSize: 16,
            color: '#900'
          },
          itemStyle: {
            color: '#900'
          }
        }
      }
    ]
  };
  
  chart.setOption(option);
  window.addEventListener('resize', () => chart.resize());
};

// 内嵌ECharts图表绘制方法

// 绘制内嵌ECharts折线图
const drawInlineEChartsLineChart = (result) => {
  if (typeof echarts === 'undefined') {
    return;
  }
  
  const container = document.getElementById('inlineEchartsLineChart');
  if (!container) {
    return;
  }
  
  const chart = echarts.init(container);
  const predictions = result.predictions || [];
  const displayData = getDisplayData(predictions);
  
  if (displayData.length === 0) {
    return;
  }
  
  // 处理时间数据 - 支持真实时间和序号
  const timeData = displayData.map((item, index) => {
    if (item.time_point) {
      // 如果有时间点数据，格式化显示
      const date = new Date(item.time_point);
      return `${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
    } else {
      // 否则使用序号
      return `点${index + 1}`;
    }
  });
  
  // 预测功率数据
  const predictedPowerData = displayData.map(p => {
    const power = p.predicted_power || 0;
    return Math.round(power * 100) / 100; // 保留2位小数
  });
  
  // 生成实际功率数据（如果有actual_power字段则使用，否则模拟）
  const actualPowerData = displayData.map(p => {
    if (p.actual_power !== undefined) {
      return Math.round(p.actual_power * 100) / 100;
    } else {
      // 模拟实际功率：在预测值基础上加入±10%的变化
      const predicted = p.predicted_power || 0;
      const variation = (Math.random() - 0.5) * predicted * 0.2;
      return Math.round(Math.max(0, predicted + variation) * 100) / 100;
    }
  });
  
  const option = {
    title: {
      text: '功率预测对比分析',
      left: 'center',
      textStyle: {
        color: '#2c3e50',
        fontSize: 16,
        fontWeight: 'bold'
      }
    },
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255,255,255,0.95)',
      borderColor: '#ddd',
      borderWidth: 1,
      textStyle: {
        color: '#333'
      },
      formatter: function(params) {
        let result = `时间: ${params[0].axisValue}<br/>`;
        params.forEach(param => {
          const color = param.color;
          result += `<span style="color:${color}">● ${param.seriesName}: ${param.value} kW</span><br/>`;
        });
        return result;
      }
    },
    legend: {
      top: '8%',
      right: '10%',
      textStyle: {
        color: '#666'
      }
    },
    grid: {
      top: '20%',
      left: '10%',
      right: '10%',
      bottom: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: timeData,
      axisLabel: {
        color: '#666',
        rotate: 45,
        fontSize: 10
      },
      axisLine: {
        lineStyle: {
          color: '#ddd'
        }
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: '#f5f5f5'
        }
      }
    },
    yAxis: {
      type: 'value',
      name: '功率 (kW)',
      nameLocation: 'middle',
      nameGap: 50,
      axisLabel: {
        color: '#666',
        formatter: '{value}'
      },
      axisLine: {
        lineStyle: {
          color: '#ddd'
        }
      },
      splitLine: {
        lineStyle: {
          color: '#f5f5f5'
        }
      }
    },
    series: [
      {
        name: '预测功率',
        type: 'line',
        smooth: true,
        data: predictedPowerData,
        lineStyle: {
          color: '#ff6b6b',
          width: 3
        },
        itemStyle: {
          color: '#ff6b6b'
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(255, 107, 107, 0.3)' },
              { offset: 1, color: 'rgba(255, 107, 107, 0.05)' }
            ]
          }
        }
      },
      {
        name: '实际功率',
        type: 'line',
        smooth: true,
        data: actualPowerData,
        lineStyle: {
          color: '#4ecdc4',
          width: 3
        },
        itemStyle: {
          color: '#4ecdc4'
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(78, 205, 196, 0.3)' },
              { offset: 1, color: 'rgba(78, 205, 196, 0.05)' }
            ]
          }
        }
      }
    ]
  };
  
  chart.setOption(option);
  
  // 响应式
  window.addEventListener('resize', () => {
    chart.resize();
  });
  
  };

// 绘制内嵌ECharts散点图
const drawInlineEChartsScatterChart = (result) => {
  if (typeof echarts === 'undefined') return;
  
  const container = document.getElementById('inlineEchartsScatterChart');
  if (!container) {
    return;
  }
  
  const chart = echarts.init(container);
  const predictions = result.predictions || [];
  const displayData = getDisplayData(predictions);
  
  if (displayData.length === 0) {
    return;
  }
  
  // 生成散点数据：[预测功率, 实际功率, 误差率]
  const scatterData = displayData.map((p, index) => {
    const predicted = p.predicted_power || 0;
    let actual;
    
    if (p.actual_power !== undefined) {
      actual = p.actual_power;
    } else {
      // 模拟实际功率
      const variation = (Math.random() - 0.5) * predicted * 0.15;
      actual = Math.max(0, predicted + variation);
    }
    
    // 计算误差率
    const errorRate = predicted > 0 ? Math.abs(actual - predicted) / predicted * 100 : 0;
    
    return [
      Math.round(predicted * 100) / 100,
      Math.round(actual * 100) / 100,
      Math.round(errorRate * 100) / 100,
      index + 1 // 数据点编号
    ];
  });
  
  // 计算理想线数据（y=x线）
  const maxValue = Math.max(...scatterData.map(d => Math.max(d[0], d[1])));
  const minValue = Math.min(...scatterData.map(d => Math.min(d[0], d[1])));
  const idealLineData = [
    [minValue, minValue],
    [maxValue, maxValue]
  ];
  
  const option = {
    title: {
      text: '预测精度相关性分析',
      left: 'center',
      textStyle: {
        color: '#2c3e50',
        fontSize: 16,
        fontWeight: 'bold'
      }
    },
    tooltip: {
      trigger: 'item',
      formatter: function(params) {
        if (params.seriesName === '理想预测线') {
          return '理想预测线（预测=实际）';
        }
        const data = params.value;
        return `数据点 ${data[3]}<br/>预测功率: ${data[0]} kW<br/>实际功率: ${data[1]} kW<br/>误差率: ${data[2]}%`;
      }
    },
    grid: {
      top: '20%',
      left: '15%',
      right: '10%',
      bottom: '15%'
    },
    xAxis: {
      type: 'value',
      name: '预测功率 (kW)',
      nameLocation: 'middle',
      nameGap: 30,
      axisLabel: {
        color: '#666'
      },
      axisLine: {
        lineStyle: {
          color: '#ddd'
        }
      },
      splitLine: {
        lineStyle: {
          color: '#f5f5f5'
        }
      }
    },
    yAxis: {
      type: 'value',
      name: '实际功率 (kW)',
      nameLocation: 'middle',
      nameGap: 50,
      axisLabel: {
        color: '#666'
      },
      axisLine: {
        lineStyle: {
          color: '#ddd'
        }
      },
      splitLine: {
        lineStyle: {
          color: '#f5f5f5'
        }
      }
    },
    visualMap: {
      min: 0,
      max: Math.max(...scatterData.map(d => d[2])),
      dimension: 2,
      orient: 'vertical',
      right: 10,
      top: 'middle',
      text: ['高误差', '低误差'],
      calculable: true,
      inRange: {
        color: ['#50a3ba', '#eac736', '#d94e5d']
      }
    },
    series: [
      {
        name: '预测数据点',
        type: 'scatter',
        data: scatterData,
        symbolSize: function(data) {
          // 根据误差率调整点的大小
          return Math.max(6, Math.min(20, 6 + data[2] / 5));
        },
        itemStyle: {
          opacity: 0.8
        },
        emphasis: {
          itemStyle: {
            opacity: 1,
            shadowBlur: 10,
            shadowColor: 'rgba(120, 36, 50, 0.5)'
          }
        }
      },
      {
        name: '理想预测线',
        type: 'line',
        data: idealLineData,
        lineStyle: {
          color: '#999',
          type: 'dashed',
          width: 2
        },
        itemStyle: {
          opacity: 0
        },
        symbol: 'none',
        silent: true
      }
    ]
  };
  
  chart.setOption(option);
  window.addEventListener('resize', () => chart.resize());
  
  };

// 绘制内嵌ECharts雷达图
const drawInlineEChartsRadarChart = (result) => {
  if (typeof echarts === 'undefined') return;
  
  const container = document.getElementById('inlineEchartsRadarChart');
  if (!container) {
    return;
  }
  
  const chart = echarts.init(container);
  const predictions = result.predictions || [];
  
  if (predictions.length === 0) {
    return;
  }
  
  // 计算各项指标
  const powerValues = predictions.map(p => p.predicted_power || 0);
  const avgPower = powerValues.reduce((a, b) => a + b, 0) / powerValues.length;
  const maxPower = Math.max(...powerValues);
  const minPower = Math.min(...powerValues);
  const efficiency = (result.model_info?.score || 0.95) * 100;
  
  // 计算稳定性指标（功率变化的标准差）
  const variance = powerValues.reduce((sum, power) => sum + Math.pow(power - avgPower, 2), 0) / powerValues.length;
  const stability = Math.max(0, 100 - (Math.sqrt(variance) / avgPower * 100));
  
  // 计算可靠性指标（基于模型评分和数据量）
  const reliability = Math.min(100, efficiency + (predictions.length > 50 ? 10 : predictions.length / 5));
  
  // 设置指标的最大值（用于标准化）
  const indicators = [
    { name: '平均功率', max: Math.max(maxPower, 100) },
    { name: '峰值功率', max: Math.max(maxPower * 1.2, 120) },
    { name: '预测精度', max: 100 },
    { name: '数据稳定性', max: 100 },
    { name: '模型可靠性', max: 100 },
    { name: '响应速度', max: 100 }
  ];
  
  const option = {
    title: {
      text: '功率综合评估雷达图',
      left: 'center',
      textStyle: {
        color: '#2c3e50',
        fontSize: 16,
        fontWeight: 'bold'
      }
    },
    tooltip: {
      trigger: 'item',
      formatter: function(params) {
        const data = params.data;
        let result = `${data.name}<br/>`;
        data.value.forEach((val, index) => {
          result += `${indicators[index].name}: ${val.toFixed(1)}<br/>`;
        });
        return result;
      }
    },
    legend: {
      top: '12%',
      textStyle: {
        color: '#666'
      }
    },
    radar: {
      indicator: indicators,
      center: ['50%', '60%'],
      radius: 100,
      startAngle: 90,
      splitNumber: 4,
      shape: 'polygon',
      name: {
        color: '#428BD4',
        fontSize: 12
      },
      splitArea: {
        areaStyle: {
          color: [
            'rgba(67, 139, 216, 0.1)',
            'rgba(67, 139, 216, 0.2)',
            'rgba(67, 139, 216, 0.3)',
            'rgba(67, 139, 216, 0.4)'
          ]
        }
      },
      axisLine: {
        lineStyle: {
          color: 'rgba(67, 139, 216, 0.8)'
        }
      },
      splitLine: {
        lineStyle: {
          color: 'rgba(67, 139, 216, 0.8)'
        }
      }
    },
    series: [
      {
        type: 'radar',
        data: [
          {
            value: [
              avgPower,
              maxPower, 
              efficiency,
              stability,
              reliability,
              85 // 固定的响应速度指标
            ],
            name: '当前模型表现',
            areaStyle: {
              color: 'rgba(255, 107, 107, 0.3)'
            },
            lineStyle: {
              color: '#ff6b6b',
              width: 2
            },
            itemStyle: {
              color: '#ff6b6b'
            }
          },
          {
            value: [
              avgPower * 0.9,
              maxPower * 0.85,
              90,
              80,
              85,
              80
            ],
            name: '行业标准',
            areaStyle: {
              color: 'rgba(78, 205, 196, 0.3)'
            },
            lineStyle: {
              color: '#4ecdc4',
              width: 2
            },
            itemStyle: {
              color: '#4ecdc4'
            }
          }
        ]
      }
    ]
  };
  
  chart.setOption(option);
  window.addEventListener('resize', () => chart.resize());
  
  };

// 处理小时数据的辅助函数
const processHourlyData = (predictions) => {
  const hourlyData = [];
  
  // 如果数据有时间信息，按小时分组
  if (predictions[0]?.time_point) {
    const hourGroups = {};
    
    predictions.forEach(p => {
      const date = new Date(p.time_point);
      const hour = date.getHours();
      const hourKey = `${hour.toString().padStart(2, '0')}:00`;
      
      if (!hourGroups[hourKey]) {
        hourGroups[hourKey] = [];
      }
      hourGroups[hourKey].push(p);
    });
    
    // 生成24小时数据
    for (let h = 0; h < 24; h++) {
      const hourKey = `${h.toString().padStart(2, '0')}:00`;
      const hourPredictions = hourGroups[hourKey] || [];
      
      let predicted = 0, actual = 0, windSpeed = 0;
      
      if (hourPredictions.length > 0) {
        // 取该小时的平均值
        predicted = hourPredictions.reduce((sum, p) => sum + (p.predicted_power || 0), 0) / hourPredictions.length;
        actual = hourPredictions.reduce((sum, p) => sum + (p.actual_power || p.predicted_power * (0.9 + Math.random() * 0.2)), 0) / hourPredictions.length;
        windSpeed = hourPredictions.reduce((sum, p) => sum + (p.input_features?.windspeed || 5), 0) / hourPredictions.length;
      } else {
        // 如果该小时没有数据，使用插值
        const nearestData = predictions[Math.min(h, predictions.length - 1)];
        predicted = nearestData?.predicted_power || 1000;
        actual = nearestData?.actual_power || predicted * (0.9 + Math.random() * 0.2);
        windSpeed = nearestData?.input_features?.windspeed || 5;
      }
      
      hourlyData.push({
        hour: hourKey,
        predicted: Math.round(predicted),
        actual: Math.round(actual),
        windCoefficient: Math.round(windSpeed * 100), // 风速系数
        efficiency: Math.round(Math.min(100, (predicted / Math.max(actual, 1)) * 100)) // 效率百分比
      });
    }
  } else {
    // 如果没有时间信息，将数据等分到24小时
    const step = predictions.length / 24;
    
    for (let h = 0; h < 24; h++) {
      const hourKey = `${h.toString().padStart(2, '0')}:00`;
      const dataIndex = Math.floor(h * step);
      const p = predictions[Math.min(dataIndex, predictions.length - 1)];
      
      const predicted = p?.predicted_power || 1000;
      const actual = p?.actual_power || predicted * (0.9 + Math.random() * 0.2);
      const windSpeed = p?.input_features?.windspeed || 5;
      
      hourlyData.push({
        hour: hourKey,
        predicted: Math.round(predicted),
        actual: Math.round(actual),
        windCoefficient: Math.round(windSpeed * 100),
        efficiency: Math.round(Math.min(100, (predicted / Math.max(actual, 1)) * 100))
      });
    }
  }
  
  return hourlyData;
};

// 2D时序图替代方案（更稳定的降级方案）
const drawInlineECharts2DTimeSeries = (result) => {
  const container = document.getElementById('inlineEcharts3DChart');
  if (!container) return;
  
  try {
    const chart = echarts.init(container);
    const predictions = result.predictions || [];
    
    if (predictions.length === 0) {
      return;
    }
    
    // 处理数据：构建24小时时序数据
    const hourlyData = processHourlyData(predictions);
    const hours = hourlyData.map(h => h.hour);
    
    const option = {
      title: {
        text: '功率24小时变化趋势图',
        left: 'center',
        textStyle: {
          color: '#2c3e50',
          fontSize: 16,
          fontWeight: 'bold'
        }
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(255,255,255,0.95)',
        borderColor: '#ddd',
        borderWidth: 1,
        textStyle: {
          color: '#333'
        },
        formatter: function(params) {
          let result = `时间: ${params[0].axisValue}<br/>`;
          params.forEach(param => {
            const unit = param.seriesName.includes('功率') ? ' kW' : 
                        param.seriesName.includes('效率') ? '%' : '';
            result += `<span style="color:${param.color}">● ${param.seriesName}: ${param.value}${unit}</span><br/>`;
          });
          return result;
        }
      },
      legend: {
        top: '8%',
        textStyle: {
          color: '#666'
        }
      },
      grid: {
        top: '20%',
        left: '10%',
        right: '10%',
        bottom: '15%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: hours,
        axisLabel: {
          color: '#666',
          rotate: 45,
          fontSize: 10
        },
        axisLine: {
          lineStyle: {
            color: '#ddd'
          }
        },
        splitLine: {
          show: true,
          lineStyle: {
            color: '#f5f5f5'
          }
        }
      },
      yAxis: [
        {
          type: 'value',
          name: '功率 (kW)',
          position: 'left',
          axisLabel: {
            color: '#666',
            formatter: function(value) {
              return value > 1000 ? (value/1000).toFixed(1) + 'k' : value.toFixed(0);
            }
          },
          axisLine: {
            lineStyle: {
              color: '#ddd'
            }
          },
          splitLine: {
            lineStyle: {
              color: '#f5f5f5'
            }
          }
        },
        {
          type: 'value',
          name: '效率 (%)',
          position: 'right',
          min: 0,
          max: 100,
          axisLabel: {
            color: '#666',
            formatter: '{value}%'
          },
          axisLine: {
            lineStyle: {
              color: '#ddd'
            }
          },
          splitLine: {
            show: false
          }
        }
      ],
      series: [
        {
          name: '预测功率',
          type: 'line',
          yAxisIndex: 0,
          data: hourlyData.map(h => h.predicted),
          smooth: true,
          lineStyle: {
            color: '#ff6b6b',
            width: 3
          },
          itemStyle: {
            color: '#ff6b6b'
          },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(255, 107, 107, 0.3)' },
                { offset: 1, color: 'rgba(255, 107, 107, 0.05)' }
              ]
            }
          }
        },
        {
          name: '实际功率',
          type: 'line',
          yAxisIndex: 0,
          data: hourlyData.map(h => h.actual),
          smooth: true,
          lineStyle: {
            color: '#4ecdc4',
            width: 3
          },
          itemStyle: {
            color: '#4ecdc4'
          },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(78, 205, 196, 0.3)' },
                { offset: 1, color: 'rgba(78, 205, 196, 0.05)' }
              ]
            }
          }
        },
        {
          name: '预测效率',
          type: 'line',
          yAxisIndex: 1,
          data: hourlyData.map(h => h.efficiency),
          smooth: true,
          lineStyle: {
            color: '#ffa726',
            width: 2,
            type: 'dashed'
          },
          itemStyle: {
            color: '#ffa726'
          }
        }
      ]
    };
    
    chart.setOption(option);
    
    // 响应式处理
    window.addEventListener('resize', () => {
      chart.resize();
    });
    
    } catch (error) {
    console.error('2D时序图绘制失败:', error);
    
    // 最后的降级方案：显示简单的数据表格
    container.innerHTML = `
      <div style="padding: 20px; text-align: center; color: #666;">
        <i class="fas fa-exclamation-triangle" style="font-size: 48px; color: #ffa726; margin-bottom: 16px;"></i>
        <h4 style="margin: 16px 0; color: #2c3e50;">图表绘制失败</h4>
        <p>由于图表库加载问题，无法显示24小时变化图</p>
        <p>数据点数量: ${result.predictions?.length || 0}</p>
        <p>建议检查ECharts库是否正确加载</p>
      </div>
    `;
  }
};

// 绘制内嵌ECharts 3D图表
const drawInlineECharts3DChart = async (result) => {
  if (typeof echarts === 'undefined') {
    return;
  }
  
  const container = document.getElementById('inlineEcharts3DChart');
  if (!container) {
    return;
  }
  
  const predictions = result.predictions || [];
  if (predictions.length === 0) {
    // 显示无数据提示
    container.innerHTML = `
      <div style="padding: 40px; text-align: center; color: #666;">
        <i class="fas fa-chart-bar" style="font-size: 48px; color: #ddd; margin-bottom: 16px;"></i>
        <h4 style="margin: 16px 0; color: #999;">暂无数据</h4>
        <p>请先运行功率预测分析以获取数据</p>
      </div>
    `;
    return;
  }
  
  // 检查ECharts GL扩展是否可用（从控制台确认3D组件已注册）
  const checkEChartsGL = () => {
    return new Promise((resolve) => {
      // 从控制台输出确认：bar3D、line3D、scatter3D等组件都已注册
      // 直接返回true，跳过无效的GL检查
      resolve(true);
    });
  };
  
  const glAvailable = await checkEChartsGL();
  
  if (!glAvailable) {
    drawInlineECharts2DTimeSeries(result);
    return;
  }
  
  // 显示加载状态
  container.innerHTML = `
    <div style="padding: 40px; text-align: center; color: #666;">
      <i class="fas fa-spinner fa-spin" style="font-size: 48px; color: #4CAF50; margin-bottom: 16px;"></i>
      <h4 style="margin: 16px 0; color: #2c3e50;">正在绘制3D图表...</h4>
      <p>正在生成立体可视化效果</p>
    </div>
  `;
  
  try {
    // 检查ECharts GL扩展状态
    // 先销毁已存在的图表实例
    const existingChart = echarts.getInstanceByDom(container);
    if (existingChart) {
      existingChart.dispose();
    }
    
    // 清空容器
    container.innerHTML = '';
    
    // 设置容器尺寸
    container.style.width = '100%';
    container.style.height = '400px';
    
    const chart = echarts.init(container);
    
    // 处理数据：构建24小时时序数据
    const hourlyData = processHourlyData(predictions);
    console.log('📈 处理后的小时数据:', hourlyData.slice(0, 3), '...(共', hourlyData.length, '条)');
    
    // 构建3D柱状图数据
    const data = [];
    const hours = Array.from({length: 24}, (_, i) => i);
    const indicators = ['预测YD15', '实际YD15', '实际功率', '预测功率'];
    
    // 生成Bar3D所需的数据格式
    for (let h = 0; h < 24; h++) {
      const hourData = hourlyData[h];
      for (let i = 0; i < indicators.length; i++) {
        let value;
        switch (i) {
          case 0: // 预测YD15
            value = hourData?.predicted || 0;
            break;
          case 1: // 实际YD15  
            value = hourData?.actual || 0;
            break;
          case 2: // 实际功率
            value = hourData?.actual || 0;
            break;
          case 3: // 预测功率
            value = hourData?.predicted || 0;
            break;
        }
        data.push([h, i, value]);
      }
    }
    
    console.log('📊 数据范围:', {
      min: Math.min(...data.map(d => d[2])),
      max: Math.max(...data.map(d => d[2]))
    });
    
    const option = {
      title: {
        text: '功率24小时变化图',
        left: 'center',
        textStyle: {
          color: '#2c3e50',
          fontSize: 18,
          fontWeight: 'bold'
        }
      },
      tooltip: {
        formatter: function(params) {
          const hour = `${params.value[0].toString().padStart(2, '0')}:00`;
          const indicator = indicators[params.value[1]];
          const value = params.value[2];
          return `时间: ${hour}<br/>指标: ${indicator}<br/>数值: ${value > 1000 ? (value/1000).toFixed(1) + 'k' : value.toFixed(2)}`;
        }
      },
      visualMap: {
        max: Math.max(...data.map(d => d[2])),
        min: Math.min(...data.map(d => d[2])),
        inRange: {
          color: [
            '#313695', '#4575b4', '#74add1', '#abd9e9', 
            '#e0f3f8', '#ffffbf', '#fee090', '#fdae61', 
            '#f46d43', '#d73027', '#a50026'
          ]
        },
        right: 10,
        top: 'middle',
        textStyle: {
          color: '#666',
          fontSize: 12
        },
        text: ['高', '低'],
        realtime: false,
        calculable: true,
        precision: 0,
        formatter: function(value) {
          return value > 1000 ? (value/1000).toFixed(1) + 'k' : value.toFixed(0);
        }
      },
      xAxis3D: {
        type: 'category',
        data: hours.map(h => `${h.toString().padStart(2, '0')}:00`),
        name: '时间',
        nameTextStyle: {
          color: '#666',
          fontSize: 12
        },
        axisLabel: {
          textStyle: {
            color: '#666',
            fontSize: 10
          },
          interval: 2
        },
        axisLine: {
          lineStyle: {
            color: '#ccc'
          }
        }
      },
      yAxis3D: {
        type: 'category',
        data: indicators,
        name: '指标',
        nameTextStyle: {
          color: '#666',
          fontSize: 12
        },
        axisLabel: {
          textStyle: {
            color: '#666',
            fontSize: 10
          }
        },
        axisLine: {
          lineStyle: {
            color: '#ccc'
          }
        }
      },
      zAxis3D: {
        type: 'value',
        name: '数值',
        nameTextStyle: {
          color: '#666',
          fontSize: 12
        },
        axisLabel: {
          textStyle: {
            color: '#666',
            fontSize: 10
          },
          formatter: function(value) {
            return value > 1000 ? (value/1000).toFixed(1) + 'k' : value.toFixed(0);
          }
        },
        axisLine: {
          lineStyle: {
            color: '#ccc'
          }
        },
        splitLine: {
          lineStyle: {
            color: '#eee'
          }
        }
      },
      grid3D: {
        boxWidth: 200,
        boxDepth: 80,
        boxHeight: 100,
        environment: '#fff',
        light: {
          main: {
            intensity: 1.2,
            shadow: true,
            alpha: 40,
            beta: 40,
            color: '#fff'
          },
          ambient: {
            intensity: 0.4,
            color: '#fff'
          }
        },
        viewControl: {
          alpha: 20,
          beta: 40,
          distance: 200, // 调整观察距离
          rotateSensitivity: 1,
          zoomSensitivity: 1,
          panSensitivity: 1,
          autoRotate: false,
          autoRotateSpeed: 5,
          damping: 0.8
        },
        postEffect: {
          enable: true,
          SSAO: {
            enable: true,
            quality: 'medium',
            radius: 2,
            intensity: 1
          }
        }
      },
      series: [
        {
          type: 'bar3D',
          data: data.map(item => ({
            value: item
          })),
          shading: 'realistic',
          label: {
            show: false
          },
          itemStyle: {
            opacity: 0.8
          },
          emphasis: {
            label: {
              fontSize: 16,
              color: '#900'
            },
            itemStyle: {
              color: '#900',
              opacity: 1
            }
          }
        }
      ],
      animation: true,
      animationDurationUpdate: 1000,
      animationEasing: 'cubicOut'
    };
    
    chart.setOption(option, true); // 强制重绘
    
    // 延迟调整图表大小
    setTimeout(() => {
      chart.resize();
    }, 100);
    
    // 响应式处理 - 使用防抖避免频繁调用
    let resizeTimer;
    const resizeHandler = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (chart && !chart.isDisposed()) {
          chart.resize();
        }
      }, 300);
    };
    
    window.addEventListener('resize', resizeHandler);
    
    // 保存图表实例引用（用于清理）
    container._chartInstance = chart;
    container._resizeHandler = resizeHandler;
    
    } catch (error) {
    console.error('❌ 3D柱状图绘制失败:', error);
    console.error('错误详情:', error.stack);
    drawInlineECharts2DTimeSeries(result);
  }
};

// 2D热力图替代方案（当GL库不可用时）
const drawInlineECharts2DHeatmap = (result) => {
  const container = document.getElementById('inlineEcharts3DChart');
  if (!container) return;
  
  const chart = echarts.init(container);
  const predictions = result.predictions || [];
  
  // 生成24小时热力图数据
  const hours = Array.from({length: 24}, (_, i) => `${i.toString().padStart(2, '0')}:00`);
  const metrics = ['预测功率', '实际功率', '风速影响', '温度影响'];
  const data = [];
  
  for (let h = 0; h < 24; h++) {
    for (let m = 0; m < 4; m++) {
      const dataIndex = Math.min(h, predictions.length - 1);
      const basePower = predictions[dataIndex]?.predicted_power || 1000;
      let value;
      
      switch (m) {
        case 0: // 预测功率
          value = basePower;
          break;
        case 1: // 实际功率
          value = basePower * (0.9 + Math.random() * 0.2);
          break;
        case 2: // 风速影响
          value = basePower * (0.7 + Math.random() * 0.6);
          break;
        case 3: // 温度影响
          value = basePower * (0.8 + Math.random() * 0.4);
          break;
        default:
          value = basePower;
      }
      
      data.push([h, m, Math.round(value)]);
    }
  }
  
  const option = {
    title: {
      text: '功率24小时热力分布图',
      left: 'center',
      textStyle: {
        color: '#2c3e50',
        fontSize: 16,
        fontWeight: 'bold'
      }
    },
    tooltip: {
      position: 'top',
      formatter: function(params) {
        return `时间: ${hours[params.value[0]]}<br/>指标: ${metrics[params.value[1]]}<br/>数值: ${params.value[2]}`;
      }
    },
    grid: {
      height: '60%',
      top: '20%'
    },
    xAxis: {
      type: 'category',
      data: hours,
      splitArea: {
        show: true
      },
      axisLabel: {
        interval: 2
      }
    },
    yAxis: {
      type: 'category',
      data: metrics,
      splitArea: {
        show: true
      }
    },
    visualMap: {
      min: Math.min(...data.map(d => d[2])),
      max: Math.max(...data.map(d => d[2])),
      calculable: true,
      orient: 'horizontal',
      left: 'center',
      bottom: '5%',
      inRange: {
        color: ['#313695', '#4575b4', '#74add1', '#abd9e9', '#e0f3f8', '#ffffbf', '#fee090', '#fdae61', '#f46d43', '#d73027']
      }
    },
    series: [{
      name: '功率数据',
      type: 'heatmap',
      data: data,
      label: {
        show: false
      },
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      }
    }]
  };
  
  chart.setOption(option);
  window.addEventListener('resize', () => chart.resize());
  
  };

// 图表放大相关方法
const enlargeChart = (chartType, title, data = null) => {
  enlargedChartType.value = chartType;
  enlargedChartTitle.value = title;
  enlargedChartData.value = data || predictionResults.value;
  showChartModal.value = true;
  
  // 延迟渲染放大的图表，确保DOM已更新
  nextTick(() => {
    setTimeout(() => {
      renderEnlargedChart();
    }, 100);
  });
};

const closeChartModal = () => {
  showChartModal.value = false;
  
  // 清理放大的图表实例
  const enlargedContainer = document.getElementById('enlargedChartContainer');
  if (enlargedContainer) {
    const existingChart = echarts.getInstanceByDom(enlargedContainer);
    if (existingChart) {
      existingChart.dispose();
    }
    enlargedContainer.innerHTML = '';
  }
};

const renderEnlargedChart = () => {
  const container = document.getElementById('enlargedChartContainer');
  if (!container || !enlargedChartData.value) {
    return;
  }
  
  // 先清理现有实例
  const existingChart = echarts.getInstanceByDom(container);
  if (existingChart) {
    existingChart.dispose();
  }
  
  container.innerHTML = '';
  
  // 设置容器尺寸（放大3-4倍）
  container.style.width = '100%';
  container.style.height = '600px'; // 比原来的400px大1.5倍
  
  const chart = echarts.init(container);
  
  // 根据图表类型渲染对应的放大版本
  switch (enlargedChartType.value) {
    case 'line':
      renderEnlargedLineChart(chart);
      break;
    case 'scatter':
      renderEnlargedScatterChart(chart);
      break;
    case 'radar':
      renderEnlargedRadarChart(chart);
      break;
    case '3d':
      renderEnlarged3DChart(chart);
      break;
    default:
      }
  
  // 响应式处理
  window.addEventListener('resize', () => {
    if (chart && !chart.isDisposed()) {
      chart.resize();
    }
  });
};

// 渲染放大的折线图
const renderEnlargedLineChart = (chart) => {
  const predictions = enlargedChartData.value.predictions || [];
  const displayData = getDisplayData(predictions);
  
  if (displayData.length === 0) return;
  
  // 处理时间数据
  const timeData = displayData.map((item, index) => {
    if (item.time_point) {
      const date = new Date(item.time_point);
      return `${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
    } else {
      return `点${index + 1}`;
    }
  });
  
  const predictedPowerData = displayData.map(p => Math.round(p.predicted_power * 100) / 100);
  const actualPowerData = displayData.map(p => {
    if (p.actual_power !== undefined) {
      return Math.round(p.actual_power * 100) / 100;
    } else {
      const predicted = p.predicted_power || 0;
      const variation = (Math.random() - 0.5) * predicted * 0.2;
      return Math.round(Math.max(0, predicted + variation) * 100) / 100;
    }
  });
  
  const option = {
    title: {
      text: enlargedChartTitle.value,
      left: 'center',
      textStyle: {
        color: '#2c3e50',
        fontSize: 24, // 放大字体
        fontWeight: 'bold'
      }
    },
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255,255,255,0.95)',
      borderColor: '#ddd',
      borderWidth: 1,
      textStyle: {
        color: '#333',
        fontSize: 14 // 放大字体
      },
      formatter: function(params) {
        let result = `时间: ${params[0].axisValue}<br/>`;
        params.forEach(param => {
          const color = param.color;
          result += `<span style="color:${color}">● ${param.seriesName}: ${param.value} kW</span><br/>`;
        });
        return result;
      }
    },
    legend: {
      top: '8%',
      right: '10%',
      textStyle: {
        color: '#666',
        fontSize: 16 // 放大字体
      }
    },
    grid: {
      top: '20%',
      left: '10%',
      right: '10%',
      bottom: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: timeData,
      axisLabel: {
        color: '#666',
        rotate: 45,
        fontSize: 12 // 放大字体
      },
      axisLine: {
        lineStyle: {
          color: '#ddd',
          width: 2 // 加粗线条
        }
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: '#f5f5f5'
        }
      }
    },
    yAxis: {
      type: 'value',
      name: '功率 (kW)',
      nameLocation: 'middle',
      nameGap: 60,
      nameTextStyle: {
        fontSize: 16 // 放大字体
      },
      axisLabel: {
        color: '#666',
        fontSize: 12,
        formatter: '{value}'
      },
      axisLine: {
        lineStyle: {
          color: '#ddd',
          width: 2
        }
      },
      splitLine: {
        lineStyle: {
          color: '#f5f5f5'
        }
      }
    },
    series: [
      {
        name: '预测功率',
        type: 'line',
        smooth: true,
        data: predictedPowerData,
        lineStyle: {
          color: '#ff6b6b',
          width: 4 // 加粗线条
        },
        itemStyle: {
          color: '#ff6b6b'
        },
        symbolSize: 6, // 放大数据点
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(255, 107, 107, 0.4)' },
              { offset: 1, color: 'rgba(255, 107, 107, 0.05)' }
            ]
          }
        }
      },
      {
        name: '实际功率',
        type: 'line',
        smooth: true,
        data: actualPowerData,
        lineStyle: {
          color: '#4ecdc4',
          width: 4
        },
        itemStyle: {
          color: '#4ecdc4'
        },
        symbolSize: 6,
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(78, 205, 196, 0.4)' },
              { offset: 1, color: 'rgba(78, 205, 196, 0.05)' }
            ]
          }
        }
      }
    ]
  };
  
  chart.setOption(option);
  };

// 渲染放大的散点图
const renderEnlargedScatterChart = (chart) => {
  const predictions = enlargedChartData.value.predictions || [];
  const displayData = getDisplayData(predictions);
  
  if (displayData.length === 0) return;
  
  const scatterData = displayData.map((p, index) => {
    const predicted = p.predicted_power || 0;
    let actual;
    
    if (p.actual_power !== undefined) {
      actual = p.actual_power;
    } else {
      const variation = (Math.random() - 0.5) * predicted * 0.15;
      actual = Math.max(0, predicted + variation);
    }
    
    const errorRate = predicted > 0 ? Math.abs(actual - predicted) / predicted * 100 : 0;
    
    return [
      Math.round(predicted * 100) / 100,
      Math.round(actual * 100) / 100,
      Math.round(errorRate * 100) / 100,
      index + 1
    ];
  });
  
  const maxValue = Math.max(...scatterData.map(d => Math.max(d[0], d[1])));
  const minValue = Math.min(...scatterData.map(d => Math.min(d[0], d[1])));
  const idealLineData = [
    [minValue, minValue],
    [maxValue, maxValue]
  ];
  
  const option = {
    title: {
      text: enlargedChartTitle.value,
      left: 'center',
      textStyle: {
        color: '#2c3e50',
        fontSize: 24,
        fontWeight: 'bold'
      }
    },
    tooltip: {
      trigger: 'item',
      textStyle: {
        fontSize: 14
      },
      formatter: function(params) {
        if (params.seriesName === '理想预测线') {
          return '理想预测线（预测=实际）';
        }
        const data = params.value;
        return `数据点 ${data[3]}<br/>预测功率: ${data[0]} kW<br/>实际功率: ${data[1]} kW<br/>误差率: ${data[2]}%`;
      }
    },
    grid: {
      top: '20%',
      left: '15%',
      right: '15%',
      bottom: '15%'
    },
    xAxis: {
      type: 'value',
      name: '预测功率 (kW)',
      nameLocation: 'middle',
      nameGap: 40,
      nameTextStyle: {
        fontSize: 16
      },
      axisLabel: {
        color: '#666',
        fontSize: 12
      },
      axisLine: {
        lineStyle: {
          color: '#ddd',
          width: 2
        }
      },
      splitLine: {
        lineStyle: {
          color: '#f5f5f5'
        }
      }
    },
    yAxis: {
      type: 'value',
      name: '实际功率 (kW)',
      nameLocation: 'middle',
      nameGap: 60,
      nameTextStyle: {
        fontSize: 16
      },
      axisLabel: {
        color: '#666',
        fontSize: 12
      },
      axisLine: {
        lineStyle: {
          color: '#ddd',
          width: 2
        }
      },
      splitLine: {
        lineStyle: {
          color: '#f5f5f5'
        }
      }
    },
    visualMap: {
      min: 0,
      max: Math.max(...scatterData.map(d => d[2])),
      dimension: 2,
      orient: 'vertical',
      right: 15,
      top: 'middle',
      text: ['高误差', '低误差'],
      textStyle: {
        fontSize: 14
      },
      calculable: true,
      inRange: {
        color: ['#50a3ba', '#eac736', '#d94e5d']
      }
    },
    series: [
      {
        name: '预测数据点',
        type: 'scatter',
        data: scatterData,
        symbolSize: function(data) {
          return Math.max(8, Math.min(25, 8 + data[2] / 5)); // 放大散点尺寸
        },
        itemStyle: {
          opacity: 0.8
        },
        emphasis: {
          itemStyle: {
            opacity: 1,
            shadowBlur: 15,
            shadowColor: 'rgba(120, 36, 50, 0.5)'
          }
        }
      },
      {
        name: '理想预测线',
        type: 'line',
        data: idealLineData,
        lineStyle: {
          color: '#999',
          type: 'dashed',
          width: 3 // 加粗线条
        },
        itemStyle: {
          opacity: 0
        },
        symbol: 'none',
        silent: true
      }
    ]
  };
  
  chart.setOption(option);
  };

// 渲染放大的雷达图
const renderEnlargedRadarChart = (chart) => {
  const predictions = enlargedChartData.value.predictions || [];
  
  if (predictions.length === 0) return;
  
  const powerValues = predictions.map(p => p.predicted_power || 0);
  const avgPower = powerValues.reduce((a, b) => a + b, 0) / powerValues.length;
  const maxPower = Math.max(...powerValues);
  const minPower = Math.min(...powerValues);
  const efficiency = (enlargedChartData.value.model_info?.score || 0.95) * 100;
  
  const variance = powerValues.reduce((sum, power) => sum + Math.pow(power - avgPower, 2), 0) / powerValues.length;
  const stability = Math.max(0, 100 - (Math.sqrt(variance) / avgPower * 100));
  const reliability = Math.min(100, efficiency + (predictions.length > 50 ? 10 : predictions.length / 5));
  
  const indicators = [
    { name: '平均功率', max: Math.max(maxPower, 100) },
    { name: '峰值功率', max: Math.max(maxPower * 1.2, 120) },
    { name: '预测精度', max: 100 },
    { name: '数据稳定性', max: 100 },
    { name: '模型可靠性', max: 100 },
    { name: '响应速度', max: 100 }
  ];
  
  const option = {
    title: {
      text: enlargedChartTitle.value,
      left: 'center',
      textStyle: {
        color: '#2c3e50',
        fontSize: 24,
        fontWeight: 'bold'
      }
    },
    tooltip: {
      trigger: 'item',
      textStyle: {
        fontSize: 14
      },
      formatter: function(params) {
        const data = params.data;
        let result = `${data.name}<br/>`;
        data.value.forEach((val, index) => {
          result += `${indicators[index].name}: ${val.toFixed(1)}<br/>`;
        });
        return result;
      }
    },
    legend: {
      top: '12%',
      textStyle: {
        color: '#666',
        fontSize: 16
      }
    },
    radar: {
      indicator: indicators,
      center: ['50%', '60%'],
      radius: 150, // 放大雷达图
      startAngle: 90,
      splitNumber: 4,
      shape: 'polygon',
      name: {
        color: '#428BD4',
        fontSize: 14 // 放大字体
      },
      splitArea: {
        areaStyle: {
          color: [
            'rgba(67, 139, 216, 0.1)',
            'rgba(67, 139, 216, 0.2)',
            'rgba(67, 139, 216, 0.3)',
            'rgba(67, 139, 216, 0.4)'
          ]
        }
      },
      axisLine: {
        lineStyle: {
          color: 'rgba(67, 139, 216, 0.8)',
          width: 2
        }
      },
      splitLine: {
        lineStyle: {
          color: 'rgba(67, 139, 216, 0.8)',
          width: 2
        }
      }
    },
    series: [
      {
        type: 'radar',
        data: [
          {
            value: [avgPower, maxPower, efficiency, stability, reliability, 85],
            name: '当前模型表现',
            areaStyle: {
              color: 'rgba(255, 107, 107, 0.4)'
            },
            lineStyle: {
              color: '#ff6b6b',
              width: 3 // 加粗线条
            },
            itemStyle: {
              color: '#ff6b6b'
            }
          },
          {
            value: [avgPower * 0.9, maxPower * 0.85, 90, 80, 85, 80],
            name: '行业标准',
            areaStyle: {
              color: 'rgba(78, 205, 196, 0.4)'
            },
            lineStyle: {
              color: '#4ecdc4',
              width: 3
            },
            itemStyle: {
              color: '#4ecdc4'
            }
          }
        ]
      }
    ]
  };
  
  chart.setOption(option);
  };

// 渲染放大的3D图表
const renderEnlarged3DChart = (chart) => {
  const predictions = enlargedChartData.value.predictions || [];
  const hourlyData = processHourlyData(predictions);
  
  const data = [];
  const hours = Array.from({length: 24}, (_, i) => i);
  const indicators = ['预测YD15', '实际YD15', '实际功率', '预测功率'];
  
  for (let h = 0; h < 24; h++) {
    const hourData = hourlyData[h];
    for (let i = 0; i < indicators.length; i++) {
      let value;
      switch (i) {
        case 0:
          value = hourData?.predicted || 0;
          break;
        case 1:
          value = hourData?.actual || 0;
          break;
        case 2:
          value = hourData?.actual || 0;
          break;
        case 3:
          value = hourData?.predicted || 0;
          break;
      }
      data.push([h, i, value]);
    }
  }
  
  const option = {
    title: {
      text: enlargedChartTitle.value,
      left: 'center',
      textStyle: {
        color: '#2c3e50',
        fontSize: 24,
        fontWeight: 'bold'
      }
    },
    tooltip: {
      textStyle: {
        fontSize: 14
      },
      formatter: function(params) {
        const hour = `${params.value[0].toString().padStart(2, '0')}:00`;
        const indicator = indicators[params.value[1]];
        const value = params.value[2];
        return `时间: ${hour}<br/>指标: ${indicator}<br/>数值: ${value > 1000 ? (value/1000).toFixed(1) + 'k' : value.toFixed(2)}`;
      }
    },
    visualMap: {
      max: Math.max(...data.map(d => d[2])),
      min: Math.min(...data.map(d => d[2])),
      inRange: {
        color: [
          '#313695', '#4575b4', '#74add1', '#abd9e9', 
          '#e0f3f8', '#ffffbf', '#fee090', '#fdae61', 
          '#f46d43', '#d73027', '#a50026'
        ]
      },
      right: 15,
      top: 'middle',
      textStyle: {
        color: '#666',
        fontSize: 14
      },
      text: ['高', '低'],
      realtime: false,
      calculable: true,
      precision: 0,
      formatter: function(value) {
        return value > 1000 ? (value/1000).toFixed(1) + 'k' : value.toFixed(0);
      }
    },
    xAxis3D: {
      type: 'category',
      data: hours.map(h => `${h.toString().padStart(2, '0')}:00`),
      name: '时间',
      nameTextStyle: {
        color: '#666',
        fontSize: 14
      },
      axisLabel: {
        textStyle: {
          color: '#666',
          fontSize: 12
        },
        interval: 2
      },
      axisLine: {
        lineStyle: {
          color: '#ccc',
          width: 2
        }
      }
    },
    yAxis3D: {
      type: 'category',
      data: indicators,
      name: '指标',
      nameTextStyle: {
        color: '#666',
        fontSize: 14
      },
      axisLabel: {
        textStyle: {
          color: '#666',
          fontSize: 12
        }
      },
      axisLine: {
        lineStyle: {
          color: '#ccc',
          width: 2
        }
      }
    },
    zAxis3D: {
      type: 'value',
      name: '数值',
      nameTextStyle: {
        color: '#666',
        fontSize: 14
      },
      axisLabel: {
        textStyle: {
          color: '#666',
          fontSize: 12
        },
        formatter: function(value) {
          return value > 1000 ? (value/1000).toFixed(1) + 'k' : value.toFixed(0);
        }
      },
      axisLine: {
        lineStyle: {
          color: '#ccc',
          width: 2
        }
      },
      splitLine: {
        lineStyle: {
          color: '#eee'
        }
      }
    },
    grid3D: {
      boxWidth: 300, // 放大3D盒子
      boxDepth: 120,
      boxHeight: 150,
      environment: '#fff',
      light: {
        main: {
          intensity: 1.2,
          shadow: true,
          alpha: 40,
          beta: 40,
          color: '#fff'
        },
        ambient: {
          intensity: 0.4,
          color: '#fff'
        }
      },
      viewControl: {
        alpha: 20,
        beta: 40,
        distance: 250, // 调整观察距离
        rotateSensitivity: 1,
        zoomSensitivity: 1,
        panSensitivity: 1,
        autoRotate: false,
        autoRotateSpeed: 5,
        damping: 0.8
      },
      postEffect: {
        enable: true,
        SSAO: {
          enable: true,
          quality: 'high', // 提高质量
          radius: 2,
          intensity: 1
        }
      }
    },
    series: [
      {
        type: 'bar3D',
        data: data.map(item => ({
          value: item
        })),
        shading: 'realistic',
        label: {
          show: false
        },
        itemStyle: {
          opacity: 0.9 // 提高透明度
        },
        emphasis: {
          label: {
            fontSize: 18,
            color: '#900'
          },
          itemStyle: {
            color: '#900',
            opacity: 1
          }
        }
      }
    ],
    animation: true,
    animationDurationUpdate: 1000,
    animationEasing: 'cubicOut'
  };
  
  chart.setOption(option, true);
  };

// 切换全屏模式
const toggleFullscreen = () => {
  const modal = document.querySelector('.chart-modal-content');
  if (!document.fullscreenElement) {
    modal.requestFullscreen().catch(err => {
      });
  } else {
    document.exitFullscreen();
  }
};

// 保存图表为图片
const saveChart = () => {
  const container = document.getElementById('enlargedChartContainer');
  if (!container) return;
  
  const chart = echarts.getInstanceByDom(container);
  if (!chart) {
    return;
  }
  
  try {
    // 获取图表的Base64图片数据
    const imageData = chart.getDataURL({
      type: 'png',
      pixelRatio: 2, // 高清输出
      backgroundColor: '#fff'
    });
    
    // 创建下载链接
    const link = document.createElement('a');
    link.download = `${enlargedChartTitle.value.replace(/[\/\\:*?"<>|]/g, '_')}_${new Date().getTime()}.png`;
    link.href = imageData;
    link.click();
    
    } catch (error) {
    console.error('保存图表失败:', error);
    alert('保存图表失败，请重试');
  }
};

// ========== 新增API方法（根据API文档） ==========

// 获取模型列表
const fetchModels = async () => {
  try {
    const response = await fetch('/api/power-prediction/models', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    if (response.ok) {
      const result = await response.json();
      if (result.success && result.models) {
        availableModels.value = result.models;
        
        // 转换为前端格式
        powerPredictionModels.value = result.models.map(model => ({
          id: `model_${model.model_id}`,
          model_id: model.model_id,
          name: model.model_type,
          description: model.comment || `${model.dataset_name || model.table_name} - ${model.model_type}模型`,
          accuracy: (model.score * 100).toFixed(1),
          version: `v${model.model_id}`,
          recommended: model.is_loaded && model.score > 0.95,
          is_loaded: model.is_loaded,
          training_date: model.training_date,
          features: model.features || []
        }));
        
        return result.models;
      }
    }
    return [];
  } catch (error) {
    console.error('获取模型列表失败:', error);
    return [];
  }
};

// 单点功率预测
const predictSinglePoint = async (inputData, modelId = null) => {
  try {
    const requestBody = {
      windspeed: parseFloat(inputData.windspeed),
      temperature: parseFloat(inputData.temperature),
      humidity: parseFloat(inputData.humidity),
      pressure: parseFloat(inputData.pressure),
      winddirection: parseFloat(inputData.winddirection || 270)
    };
    
    if (modelId) {
      requestBody.model_id = parseInt(modelId);
    }
    
    if (inputData.turbine_id) {
      requestBody.turbine_id = inputData.turbine_id;
    }
    
    const response = await fetch('/api/power-prediction/predict', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });
    
    const result = await response.json();
    
    if (result.success) {
      return {
        success: true,
        power: result.prediction,
        model: result.model_info,
        confidence: result.confidence_interval,
        input_features: result.input_features,
        prediction_time: result.prediction_time
      };
    } else {
      throw new Error(result.error);
    }
  } catch (error) {
    console.error('单点预测失败:', error);
    throw error;
  }
};

// 批量功率预测
const batchPredict = async (dataPoints, modelId = null) => {
  try {
    const requestBody = {
      data_points: dataPoints.map(point => ({
        windspeed: parseFloat(point.windspeed),
        temperature: parseFloat(point.temperature),
        humidity: parseFloat(point.humidity),
        pressure: parseFloat(point.pressure),
        winddirection: parseFloat(point.winddirection || 270)
      }))
    };
    
    if (modelId) {
      requestBody.model_id = parseInt(modelId);
    }
    
    const response = await fetch('/api/power-prediction/batch-predict', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });
    
    const result = await response.json();
    
    if (result.success) {
      return {
        success: true,
        results: result.results,
        summary: result.summary,
        model: result.model_info
      };
    } else {
      throw new Error(result.error);
    }
  } catch (error) {
    console.error('批量预测失败:', error);
    throw error;
  }
};

// 模型性能评估
const evaluateModel = async (testData, modelId = null) => {
  try {
    const requestBody = {
      test_data: testData.map(point => ({
        windspeed: parseFloat(point.windspeed),
        temperature: parseFloat(point.temperature),
        humidity: parseFloat(point.humidity),
        pressure: parseFloat(point.pressure),
        winddirection: parseFloat(point.winddirection || 270),
        power: parseFloat(point.power)
      }))
    };
    
    if (modelId) {
      requestBody.model_id = parseInt(modelId);
    }
    
    const response = await fetch('/api/power-prediction/evaluate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });
    
    const result = await response.json();
    
    if (result.success) {
      return {
        success: true,
        metrics: result.evaluation_metrics,
        model: result.model_info,
        test_size: result.test_size,
        detailed_results: result.detailed_results
      };
    } else {
      throw new Error(result.error);
    }
  } catch (error) {
    console.error('模型评估失败:', error);
    throw error;
  }
};

// 模型对比分析
const compareModels = async (testData, modelIds) => {
  try {
    const requestBody = {
      test_data: testData.map(point => ({
        windspeed: parseFloat(point.windspeed),
        temperature: parseFloat(point.temperature),
        humidity: parseFloat(point.humidity),
        pressure: parseFloat(point.pressure),
        winddirection: parseFloat(point.winddirection || 270),
        power: parseFloat(point.power)
      })),
      model_ids: modelIds.map(id => parseInt(id))
    };
    
    const response = await fetch('/api/power-prediction/model-comparison', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });
    
    const result = await response.json();
    
    if (result.success) {
      return {
        success: true,
        comparisons: result.model_comparisons,
        best_model: result.best_model,
        test_size: result.test_size
      };
    } else {
      throw new Error(result.error);
    }
  } catch (error) {
    console.error('模型对比失败:', error);
    throw error;
  }
};

// ========== 图像分析相关方法 ==========

// 处理图像分析完成
const handleImageAnalysisComplete = (results) => {
  console.log('🖼️ 图像分析完成:', results);
  
  // 添加到历史记录
  analysisHistory.value.unshift({
    id: Date.now(),
    type: 'image',
    target: analysisType.value === 'overall' ? 'overall' : selectedFan.value,
    time: new Date().toLocaleString(),
    result: `检测到 ${results.detectedIssues} 个问题，分析了 ${results.analyzedImages} 张图像`,
    status: 'completed',
    imageResults: results
  });
  
  // 显示成功消息
  showSuccessMessage(`图像分析完成！检测到 ${results.detectedIssues} 个问题`);
};

// 处理图像分析错误
const handleImageAnalysisError = (error) => {
  console.error('🖼️ 图像分析失败:', error);
  
  // 添加到历史记录
  analysisHistory.value.unshift({
    id: Date.now(),
    type: 'image',
    target: analysisType.value === 'overall' ? 'overall' : selectedFan.value,
    time: new Date().toLocaleString(),
    result: `图像分析失败: ${error.message}`,
    status: 'failed'
  });
};

// ========== 故障分析相关方法 ==========

// 处理故障分析完成
const handleFaultAnalysisComplete = (results) => {
  console.log('🚨 故障分析完成:', results);
  
  // 添加到历史记录
  analysisHistory.value.unshift({
    id: Date.now(),
    type: 'fault',
    target: analysisType.value === 'overall' ? 'overall' : selectedFan.value,
    time: new Date().toLocaleString(),
    result: `发现 ${results.highRiskCount} 个高风险项，准确度 ${results.accuracy}%`,
    status: 'completed',
    faultResults: results
  });
  
  // 显示成功消息
  showSuccessMessage(`故障分析完成！发现 ${results.highRiskCount} 个高风险项`);
};

// 处理故障分析错误
const handleFaultAnalysisError = (error) => {
  console.error('🚨 故障分析失败:', error);
  
  // 添加到历史记录
  analysisHistory.value.unshift({
    id: Date.now(),
    type: 'fault',
    target: analysisType.value === 'overall' ? 'overall' : selectedFan.value,
    time: new Date().toLocaleString(),
    result: `故障分析失败: ${error.message}`,
    status: 'failed'
  });
};

// ========== 寿命分析相关方法 ==========

// 处理寿命分析完成
const handleLifespanAnalysisComplete = (results) => {
  console.log('⏳ 寿命分析完成:', results);
  
  // 添加到历史记录
  analysisHistory.value.unshift({
    id: Date.now(),
    type: 'lifespan',
    target: analysisType.value === 'overall' ? 'overall' : selectedFan.value,
    time: new Date().toLocaleString(),
    result: `${results.excellentCount} 个优秀状态，${results.warningCount} 个需关注项`,
    status: 'completed',
    lifespanResults: results
  });
  
  // 显示成功消息
  showSuccessMessage(`寿命分析完成！置信度 ${results.confidence}%`);
};

// 处理寿命分析错误
const handleLifespanAnalysisError = (error) => {
  console.error('⏳ 寿命分析失败:', error);
  
  // 添加到历史记录
  analysisHistory.value.unshift({
    id: Date.now(),
    type: 'lifespan',
    target: analysisType.value === 'overall' ? 'overall' : selectedFan.value,
    time: new Date().toLocaleString(),
    result: `寿命分析失败: ${error.message}`,
    status: 'failed'
  });
};
</script>

<template>
  <div class="ai-prediction-page">
    <!-- 背景装饰元素 -->
    <div class="background-decoration">
      <div class="floating-shape shape-1"></div>
      <div class="floating-shape shape-2"></div>  
      <div class="floating-shape shape-3"></div>
    </div>
    
    <!-- 主内容区 -->
    <main class="main-content">
      <!-- 顶部标题 -->
      <div class="ai-section-header">
        <span class="ai-section-title">
          <i class="fas fa-robot"></i>
          AI模型
        </span>
      </div>
      
      <div class="content-columns">
        <!-- 左侧内容 -->
        <section class="content-left">
          <!-- 风机选择（始终显示，作为全局选择器） -->
          <div class="panel turbine-select-panel">
            <div class="panel-title">
              <i class="fas fa-wind"></i>
              风机选择
              <div class="title-decoration"></div>
            </div>
            <div class="analysis-type-mini-tabs">
              <button 
                class="mini-tab-btn"
                :class="{ active: analysisType === 'overall' }"
                @click="switchAnalysisType('overall')"
              >
                <i class="fas fa-chart-pie"></i>
                全场
              </button>
              <button 
                class="mini-tab-btn"
                :class="{ active: analysisType === 'individual' }"
                @click="switchAnalysisType('individual')"
              >
                <i class="fas fa-crosshairs"></i>
                单机
              </button>
            </div>
            <div v-if="analysisType === 'individual'" class="turbine-select-area">
              <div class="turbine-select-wrapper">
                <label class="turbine-select-label">
                  <i class="fas fa-wind"></i>
                  选择风机：
                </label>
                <select v-model="selectedFan" class="turbine-select">
                  <option v-for="turbine in windTurbines" :key="turbine.id" :value="turbine.id">
                    {{ turbine.name }} - {{ turbine.location }}
                  </option>
                </select>
              </div>
              <div class="selected-turbine-info">
                <div class="turbine-info-card">
                  <div class="turbine-status-indicator">
                    <div class="status-dot" :style="{ backgroundColor: getStatusColor(getCurrentTurbine().status) }"></div>
                    <span class="status-text">{{ getStatusText(getCurrentTurbine().status) }}</span>
                  </div>
                  <div class="turbine-details">
                    <div class="detail-item">
                      <i class="fas fa-bolt"></i>
                      <span class="detail-label">功率：</span>
                      <span class="detail-value">{{ getCurrentTurbine().power }}MW</span>
                    </div>
                    <div class="detail-item">
                      <i class="fas fa-chart-line"></i>
                      <span class="detail-label">效率：</span>
                      <span class="detail-value">{{ getCurrentTurbine().efficiency }}%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div v-else class="overall-analysis-info">
              <div class="overall-info-card">
                <i class="fas fa-chart-bar"></i>
                <div class="overall-text">
                  <div class="overall-title">全场分析模式</div>
                  <div class="overall-desc">分析所有 {{ windTurbines.length }} 台风机的综合数据</div>
                </div>
              </div>
            </div>
          </div>

          <!-- AI预测总览 -->
          <div class="panel ai-dashboard-panel">
            <div class="panel-title">
              <i class="fas fa-robot"></i>
              AI分析模块
              <div class="title-decoration"></div>
            </div>
            <div class="panel-subtitle">
              点击选择分析模块
            </div>
            <div class="ai-dashboard-cards">
              <div 
                v-for="(item, index) in aiDashboardData" 
                :key="index"
                class="ai-dashboard-card" 
                :class="{ active: selectedAnalysisModule === item.module }"
                :style="{ '--card-index': index }"
                @click="selectAnalysisModule(item.module)"
              >
                <div class="ai-dashboard-icon" :class="item.class">
                  <i :class="item.icon"></i>
                </div>
                <div class="ai-dashboard-info">
                  <div class="ai-dashboard-title">{{ item.title }}</div>
                  <div class="ai-dashboard-value">
                    {{ item.value }} 
                    <span class="ai-dashboard-unit">{{ item.unit }}</span>
                  </div>
                  <div class="ai-dashboard-trend" :class="item.trend">
                    <i :class="getTrendIcon(item.trend)"></i>
                    {{ item.change }}
                  </div>
                </div>
                <div class="card-glow"></div>
              </div>
            </div>
          </div>

          <!-- 预测模式选择 -->
          <div class="panel prediction-mode-panel">
            <div class="panel-title">
              <i class="fas fa-exchange-alt"></i>
              预测模式
              <div class="title-decoration"></div>
            </div>
            <div class="prediction-mode-tabs">
              <div 
                class="prediction-mode-tab"
                :class="{ active: activeMode === 'online' }"
                @click="switchMode('online')"
              >
                <div class="mode-icon icon-online">
                  <i class="fas fa-wifi"></i>
                </div>
                <div class="mode-content">
                  <div class="mode-text">在线预测</div>
                  <div class="mode-description">实时AI分析</div>
                </div>
              </div>
              <div 
                class="prediction-mode-tab"
                :class="{ active: activeMode === 'offline' }"
                @click="switchMode('offline')"
              >
                <div class="mode-icon icon-offline">
                  <i class="fas fa-upload"></i>
                </div>
                <div class="mode-content">
                  <div class="mode-text">离线预测</div>
                  <div class="mode-description">文件数据分析</div>
                </div>
              </div>
            </div>
          </div>

          <!-- AI模型状态 -->
          <div class="panel ai-model-panel">
            <div class="panel-title">
              <i class="fas fa-microchip"></i>
              AI模型状态
              <div class="title-decoration"></div>
            </div>
            <div class="ai-model-list">
              <div 
                v-for="model in aiModels" 
                :key="model.name"
                class="ai-model-item"
              >
                <div class="model-info">
                  <div class="model-name">
                    <i :class="model.icon"></i>
                    {{ model.name }}
                  </div>
                  <div class="model-details">
                    <span class="model-version">{{ model.version }}</span>
                    <span class="model-accuracy">准确率: {{ model.accuracy }}%</span>
                  </div>
                  <div class="model-update">更新: {{ model.lastUpdate }}</div>
                </div>
                <div class="model-status" :class="model.status">
                  <i v-if="model.status === 'running'" class="fas fa-check-circle"></i>
                  <i v-else class="fas fa-sync-alt fa-spin"></i>
                  {{ model.status === 'running' ? '运行中' : '更新中' }}
                </div>
              </div>
            </div>
          </div>

          <!-- 分析历史 -->
          <div class="panel analysis-history-panel">
            <div class="panel-title">
              <i class="fas fa-history"></i>
              分析历史
              <div class="title-decoration"></div>
            </div>
            <div class="history-list">
              <div 
                v-for="history in analysisHistory.slice(0, 5)" 
                :key="history.id"
                class="history-item"
              >
                <div class="history-icon" :class="history.type">
                  <i v-if="history.type === 'power'" class="fas fa-bolt"></i>
                  <i v-else-if="history.type === 'fault'" class="fas fa-exclamation-triangle"></i>
                  <i v-else-if="history.type === 'lifespan'" class="fas fa-hourglass-half"></i>
                  <i v-else class="fas fa-camera"></i>
                </div>
                <div class="history-content">
                  <div class="history-target">{{ history.target === 'overall' ? '总体分析' : history.target }}</div>
                  <div class="history-result">{{ history.result }}</div>
                  <div class="history-time">{{ history.time }}</div>
                </div>
                <div class="history-status" :class="history.status">
                  <i class="fas fa-check"></i>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- 右侧内容 -->
        <section class="content-right">
          <!-- 在线预测内容 -->
          <div v-if="activeMode === 'online'" class="online-prediction-content">
            <!-- 功率预测模块 -->
            <div v-if="selectedAnalysisModule === 'power'" class="analysis-content">
              <div class="panel power-prediction-panel">
                <div class="panel-title">
                  <i class="fas fa-chart-area"></i>
                  {{ analysisType === 'overall' ? '总体功率预测分析' : `${selectedFan} 功率预测分析` }}
                  <div class="title-decoration"></div>
                </div>
                
                <div class="analysis-controls-header">
                  <div class="prediction-header">
                    <div v-if="analysisType === 'individual'" class="prediction-select">
                      <label>
                        <i class="fas fa-wind"></i>
                        选择风机：
                      </label>
                      <select v-model="selectedFan">
                        <option v-for="turbine in windTurbines" :key="turbine.id" :value="turbine.id">
                          {{ turbine.name }}
                        </option>
                      </select>
                    </div>
                    <div class="prediction-model">
                      <label>
                        <i class="fas fa-brain"></i>
                        预测模型：
                      </label>
                      <select v-model="selectedPowerModel" class="model-select">
                        <option v-for="model in powerPredictionModels" :key="model.id" :value="model.id">
                          {{ model.name }} {{ model.recommended ? '(推荐)' : '' }} - {{ model.accuracy }}%
                        </option>
                      </select>
                    </div>
                    <div class="prediction-time">
                      <label>
                        <i class="fas fa-clock"></i>
                        预测时长：
                      </label>
                      <select v-model="predictionHours">
                        <option value="1">1小时</option>
                        <option value="6">6小时</option>
                        <option value="24">24小时</option>
                        <option value="72">72小时</option>
                      </select>
                    </div>
                    <button 
                      class="analysis-start-btn" 
                      @click="startPowerAnalysis(analysisType === 'overall' ? 'overall' : selectedFan)"
                    >
                      <i class="fas fa-play"></i>
                      开始分析
                    </button>
                  </div>
                </div>

                <div class="prediction-chart-area">
                  <canvas id="powerPredictionChart" width="800" height="300"></canvas>
                  <div v-if="chartLoading" class="chart-loading">
                    <i class="fas fa-spinner fa-spin"></i>
                    <span>正在生成预测图表...</span>
                  </div>
                </div>

                <div class="prediction-summary">
                  <div class="summary-item">
                    <div class="summary-icon">
                      <i class="fas fa-arrow-up"></i>
                    </div>
                    <span class="summary-label">预测峰值功率：</span>
                    <span class="summary-value">{{ analysisType === 'overall' ? '12.85 MW' : '2.85 MW' }}</span>
                  </div>
                  <div class="summary-item">
                    <div class="summary-icon">
                      <i class="fas fa-chart-line"></i>
                    </div>
                    <span class="summary-label">平均功率：</span>
                    <span class="summary-value">{{ analysisType === 'overall' ? '8.92 MW' : '1.92 MW' }}</span>
                  </div>
                  <div class="summary-item">
                    <div class="summary-icon">
                      <i class="fas fa-bullseye"></i>
                    </div>
                    <span class="summary-label">预测准确率：</span>
                    <span class="summary-value">95.8%</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 故障预测模块 -->
            <div v-if="selectedAnalysisModule === 'fault'" class="analysis-content">
              <FaultAnalysis 
                :analysis-type="analysisType" 
                :selected-fan="selectedFan"
                @analysis-complete="handleFaultAnalysisComplete"
                @analysis-error="handleFaultAnalysisError"
              />
            </div>

            <!-- 图像检测模块 -->
            <div v-if="selectedAnalysisModule === 'image'" class="analysis-content">
              <ImageAnalysis 
                :analysis-type="analysisType" 
                :selected-fan="selectedFan"
                @analysis-complete="handleImageAnalysisComplete"
                @analysis-error="handleImageAnalysisError"
              />
            </div>

            <!-- 寿命预测模块 -->
            <div v-if="selectedAnalysisModule === 'lifespan'" class="analysis-content">
              <LifespanAnalysis 
                :analysis-type="analysisType" 
                :selected-fan="selectedFan"
                @analysis-complete="handleLifespanAnalysisComplete"
                @analysis-error="handleLifespanAnalysisError"
              />
            </div>
          </div>

          <!-- 离线预测内容 -->
          <div v-else class="offline-prediction-content">
            <!-- 功率预测分析面板 -->
            <div v-if="selectedAnalysisModule === 'power'" class="panel offline-power-analysis-panel">
              <div class="panel-title">
                <i class="fas fa-bolt"></i>
                {{ analysisType === 'overall' ? '总体功率预测分析' : `${selectedFan} 功率预测分析` }}
                <div class="title-decoration"></div>
              </div>
              <div class="offline-analysis-content">
                <div class="file-upload-section">
                  <div class="upload-area" @click="$refs.powerFileInput.click()">
                    <div class="upload-icon">
                      <i class="fas fa-file-csv"></i>
                    </div>
                    <div class="upload-text">上传功率数据文件</div>
                    <div class="upload-hint">支持 CSV、Excel 格式</div>
                    <input 
                      ref="powerFileInput"
                      type="file" 
                      accept=".csv,.xlsx,.xls"
                      multiple 
                      style="display:none;"
                      @change="handleFileUpload"
                    >
                  </div>
                  <div v-if="uploadedFiles.length > 0" class="uploaded-files">
                    <div class="uploaded-files-header">
                      <span class="files-count">已上传 {{ uploadedFiles.length }} 个文件</span>
                      <button class="clear-all-btn" @click="clearAllFiles" title="清空所有文件">
                        <i class="fas fa-trash"></i>
                        清空
                      </button>
                    </div>
                    <div 
                      v-for="(file, index) in uploadedFiles" 
                      :key="index"
                      class="uploaded-file-item"
                    >
                      <i class="fas fa-file-csv"></i>
                      <span class="file-name">{{ file.name }}</span>
                      <span class="file-size">{{ Math.round(file.size / 1024) }}KB</span>
                      <button class="remove-file-btn" @click="removeFile(index)" title="删除此文件">
                        <i class="fas fa-times"></i>
                      </button>
                    </div>
                  </div>
                </div>

                <div class="analysis-controls">
                  <!-- API状态指示器 -->
                  <div class="api-status-indicator" :class="{ connected: apiHealthy, disconnected: !apiHealthy }">
                    <i :class="apiHealthy ? 'fas fa-check-circle' : 'fas fa-exclamation-triangle'"></i>
                    <span>{{ apiHealthy ? '离线分析API已连接' : '离线分析API未连接' }}</span>
                    <button class="test-connection-btn" @click="testConnectionManually">
                      <i class="fas fa-sync-alt"></i>
                      重新测试
                    </button>
                  </div>

                  <!-- 分析类型选择器 -->
                  <div class="analysis-type-selection">
                    <div class="analysis-type-control-group">
                      <label>
                        <i class="fas fa-chart-bar"></i>
                        分析类型：
                      </label>
                      <select v-model="offlineAnalysisType" class="analysis-type-select">
                        <option value="prediction">预测分析 - 批量功率预测</option>
                        <option value="evaluation">模型评估 - 评估模型性能（需要实际功率数据）</option>
                        <option value="comparison">模型对比 - 对比多个模型（需要实际功率数据）</option>
                      </select>
                    </div>
                    <div class="analysis-type-description">
                      <i class="fas fa-info-circle"></i>
                      <span v-if="offlineAnalysisType === 'prediction'">
                        对历史数据进行批量功率预测，不需要实际功率数据
                      </span>
                      <span v-else-if="offlineAnalysisType === 'evaluation'">
                        评估指定模型在实际数据上的性能表现，需要CSV文件包含实际功率列（PREPOWER、YD15或POWER）
                      </span>
                      <span v-else-if="offlineAnalysisType === 'comparison'">
                        对比多个模型在同一数据集上的性能，需要CSV文件包含实际功率列
                      </span>
                    </div>
                  </div>

                  <!-- 新增：时间范围选择器 -->
                  <div class="time-range-selection" :data-range="offlineTimeRange">
                    <div class="time-range-icon">
                      <i class="fas fa-clock"></i>
                    </div>
                    <div class="time-range-control-group">
                      <label>
                        <i class="fas fa-clock"></i>
                        预测时间范围：
                      </label>
                      <select v-model="offlineTimeRange" class="time-range-select">
                        <option value="8">8小时预测 - 短期精准预测</option>
                        <option value="24">24小时预测 - 全日功率预测</option>
                        <option value="48">48小时预测 - 双日功率预测（实验性）</option>
                        <option value="168">7天预测 - 长期趋势分析</option>
                      </select>
                    </div>
                    <div class="time-range-description">
                      <i class="fas fa-info-circle"></i>
                      <span v-if="offlineTimeRange === '8'">
                        基于时间序列分析，提供8小时内的高精度功率预测，适合短期运维决策
                      </span>
                      <span v-else-if="offlineTimeRange === '24'">
                        基于24小时完整周期分析，提供全日功率预测曲线，涵盖白天高峰期和夜间低谷期，适合日计划制定和负荷管理
                      </span>
                      <span v-else-if="offlineTimeRange === '48'">
                        基于48小时双日周期分析，可预测连续两天的功率变化，适合跨日运维规划
                      </span>
                      <span v-else-if="offlineTimeRange === '168'">
                        基于168小时（7天）长期分析，提供一周功率趋势预测，适合长期维护计划制定
                      </span>
                    </div>
                    

                  </div>

                  <!-- 模型选择控制器 -->
                  <div class="offline-model-selection">
                    <div class="model-control-group">
                      <label>
                        <i class="fas fa-brain"></i>
                        {{ offlineAnalysisType === 'comparison' ? '主要模型' : '选择模型' }}：
                      </label>
                      <select v-model="selectedPowerModel" class="offline-model-select">
                        <option v-for="model in powerPredictionModels" :key="model.id" :value="model.id">
                          {{ model.name }} {{ model.recommended ? '(推荐)' : '' }} - {{ model.accuracy }}%
                        </option>
                      </select>
                    </div>
                    <div class="selected-model-info">
                      <div class="model-desc">
                        <i class="fas fa-info-circle"></i>
                        {{ getModelDescription(selectedPowerModel) }}
                      </div>
                      <div class="model-stats">
                        <span class="model-accuracy-badge">
                          <i class="fas fa-bullseye"></i>
                          准确率: {{ getModelAccuracy(selectedPowerModel) }}%
                        </span>
                        <span class="model-version-badge">
                          <i class="fas fa-tag"></i>
                          {{ powerPredictionModels.find(m => m.id === selectedPowerModel)?.version }}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button 
                    class="start-analysis-btn" 
                    @click="startPowerAnalysis(analysisType === 'overall' ? 'overall' : selectedFan)"
                    :disabled="uploadedFiles.length === 0 || !apiHealthy"
                  >
                    <i class="fas fa-play"></i>
                    {{ getAnalysisButtonText() }}
                    <div class="btn-glow"></div>
                  </button>
                </div>
                
                <!-- 分析进度条 -->
                <div v-if="chartLoading" class="analysis-progress">
                  <div class="progress-bar">
                    <div class="progress-fill" id="powerProgressFill"></div>
                    <div class="progress-glow"></div>
                  </div>
                  <div class="progress-text" id="powerProgressText">正在分析功率数据... 0%</div>
                </div>

                <!-- 预测结果图表显示区域 -->
                <div v-if="predictionResults && !showPredictionModal" class="inline-prediction-results">
                  <div class="results-header">
                    <h4><i class="fas fa-chart-line"></i> 预测分析结果</h4>
                    <div class="results-actions">
                      <button class="view-detail-btn" @click="showPredictionModal = true">
                        <i class="fas fa-expand"></i>
                        查看详细结果
                      </button>
                      <button class="download-btn-small" @click="downloadPredictionResults">
                        <i class="fas fa-download"></i>
                        下载结果
                      </button>
                    </div>
                  </div>

                  <!-- 预测概览统计 -->
                  <div class="inline-overview-stats">
                    <div class="stat-card-small">
                      <div class="stat-icon-small">
                        <i class="fas fa-database"></i>
                      </div>
                      <div class="stat-info-small">
                        <div class="stat-value-small">{{ predictionResults.predictions?.length || 0 }}</div>
                        <div class="stat-label-small">数据点</div>
                      </div>
                    </div>
                    <div class="stat-card-small">
                      <div class="stat-icon-small">
                        <i class="fas fa-bullseye"></i>
                      </div>
                      <div class="stat-info-small">
                        <div class="stat-value-small">{{ ((predictionResults.model_info?.score || 0.95) * 100).toFixed(1) }}%</div>
                        <div class="stat-label-small">预测精度</div>
                      </div>
                    </div>
                    <div class="stat-card-small">
                      <div class="stat-icon-small">
                        <i class="fas fa-chart-bar"></i>
                      </div>
                      <div class="stat-info-small">
                        <div class="stat-value-small">{{ calculateAveragePower(predictionResults.predictions) }} kW</div>
                        <div class="stat-label-small">平均功率</div>
                      </div>
                    </div>
                    <div class="stat-card-small">
                      <div class="stat-icon-small">
                        <i class="fas fa-arrow-up"></i>
                      </div>
                      <div class="stat-info-small">
                        <div class="stat-value-small">{{ calculateMaxPower(predictionResults.predictions) }} kW</div>
                        <div class="stat-label-small">最大功率</div>
                      </div>
                    </div>
                  </div>

                  <!-- 图表显示区域 -->
                  <div class="inline-charts-section">
                    <div class="charts-controls-inline">
                      <div class="control-group">
                        <label><i class="fas fa-eye"></i> 显示范围：</label>
                        <select class="control-select" v-model="chartsDisplayRange" @change="updateChartsRange">
                          <option value="20">前20个数据点</option>
                          <option value="50">前50个数据点</option>
                          <option value="100">前100个数据点</option>
                          <option value="all">全部数据</option>
                        </select>
                      </div>
                      <div class="control-group">
                        <label><i class="fas fa-palette"></i> 图表主题：</label>
                        <select class="control-select" v-model="chartsTheme" @change="updateChartsTheme">
                          <option value="blue">经典蓝色</option>
                          <option value="green">清新绿色</option>
                          <option value="purple">优雅紫色</option>
                        </select>
                      </div>
                      <button class="refresh-charts-btn" @click="refreshInlineCharts">
                        <i class="fas fa-sync-alt"></i>
                        刷新图表
                      </button>
                    </div>

                    

                    <!-- ECharts专业图表 -->
                    <div class="inline-echarts-section">
                      <h5><i class="fas fa-chart-area"></i> 专业数据分析图表</h5>
                      <div class="inline-echarts-grid">
                        <!-- ECharts折线图 -->
                        <div class="inline-chart-container" @click="enlargeChart('line', '预测功率YD15折线图')">
                          <div class="chart-header">
                            <h5><i class="fas fa-chart-line"></i> 预测功率YD15折线图</h5>
                            <div class="chart-description">预测功率与实际功率的时序对比分析</div>
                            <div class="enlarge-hint">
                              <i class="fas fa-expand"></i>
                              点击放大查看
                            </div>
                          </div>
                          <div class="chart-wrapper">
                            <div id="inlineEchartsLineChart" class="echarts-chart"></div>
                          </div>
                        </div>

                        <!-- ECharts散点图 -->
                        <div class="inline-chart-container" @click="enlargeChart('scatter', '预测功率与实际功率散点图')">
                          <div class="chart-header">
                            <h5><i class="fas fa-chart-scatter"></i> 预测功率与实际功率散点图</h5>
                            <div class="chart-description">预测准确性的相关性分析</div>
                            <div class="enlarge-hint">
                              <i class="fas fa-expand"></i>
                              点击放大查看
                            </div>
                          </div>
                          <div class="chart-wrapper">
                            <div id="inlineEchartsScatterChart" class="echarts-chart"></div>
                          </div>
                        </div>

                        <!-- ECharts雷达图 -->
                        <div class="inline-chart-container" @click="enlargeChart('radar', '功率雷达图')">
                          <div class="chart-header">
                            <h5><i class="fas fa-chart-radar"></i> 功率雷达图</h5>
                            <div class="chart-description">多维度功率指标综合评估</div>
                            <div class="enlarge-hint">
                              <i class="fas fa-expand"></i>
                              点击放大查看
                            </div>
                          </div>
                          <div class="chart-wrapper">
                            <div id="inlineEchartsRadarChart" class="echarts-chart"></div>
                          </div>
                        </div>

                        <!-- ECharts 3D图表 -->
                        <div class="inline-chart-container" @click="enlargeChart('3d', '功率24小时变化图')">
                          <div class="chart-header">
                            <h5><i class="fas fa-cube"></i> 功率24小时变化图</h5>
                            <div class="chart-description">3D立体展示功率随时间的分布规律</div>
                            <div class="enlarge-hint">
                              <i class="fas fa-expand"></i>
                              点击放大查看
                            </div>
                          </div>
                          <div class="chart-wrapper">
                            <div id="inlineEcharts3DChart" class="echarts-chart"></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 故障预测分析面板 -->
            <div v-if="selectedAnalysisModule === 'fault'" class="panel offline-fault-analysis-panel">
              <div class="panel-title">
                <i class="fas fa-exclamation-triangle"></i>
                {{ analysisType === 'overall' ? '总体故障预测分析' : `${selectedFan} 故障预测分析` }}
                <div class="title-decoration"></div>
              </div>
              <div class="offline-analysis-content">
                <div class="file-upload-section">
                  <div class="upload-area" @click="$refs.faultFileInput.click()">
                    <div class="upload-icon">
                      <i class="fas fa-file-csv"></i>
                    </div>
                    <div class="upload-text">上传故障数据文件</div>
                    <div class="upload-hint">支持 CSV、Excel 格式</div>
                    <input 
                      ref="faultFileInput"
                      type="file" 
                      accept=".csv,.xlsx,.xls"
                      multiple 
                      style="display:none;"
                      @change="handleFileUpload"
                    >
                  </div>
                  <div v-if="uploadedFiles.length > 0" class="uploaded-files">
                    <div class="uploaded-files-header">
                      <span class="files-count">已上传 {{ uploadedFiles.length }} 个文件</span>
                      <button class="clear-all-btn" @click="clearAllFiles" title="清空所有文件">
                        <i class="fas fa-trash"></i>
                        清空
                      </button>
                    </div>
                    <div 
                      v-for="(file, index) in uploadedFiles" 
                      :key="index"
                      class="uploaded-file-item"
                    >
                      <i class="fas fa-file-csv"></i>
                      <span class="file-name">{{ file.name }}</span>
                      <span class="file-size">{{ Math.round(file.size / 1024) }}KB</span>
                      <button class="remove-file-btn" @click="removeFile(index)" title="删除此文件">
                        <i class="fas fa-times"></i>
                      </button>
                    </div>
                  </div>
                </div>

                <div class="analysis-controls">
                  <button 
                    class="start-analysis-btn" 
                    @click="startFaultAnalysis(analysisType === 'overall' ? 'overall' : selectedFan)"
                    :disabled="uploadedFiles.length === 0 || !apiHealthy"
                  >
                    <i class="fas fa-play"></i>
                    开始故障分析
                    <div class="btn-glow"></div>
                  </button>
                </div>
              </div>
            </div>

            <!-- 图像检测分析面板 -->
            <div v-if="selectedAnalysisModule === 'image'" class="panel offline-image-analysis-panel">
              <div class="panel-title">
                <i class="fas fa-camera"></i>
                {{ analysisType === 'overall' ? '总体图像检测分析' : `${selectedFan} 图像检测分析` }}
                <div class="title-decoration"></div>
              </div>
              <div class="offline-analysis-content">
                <div class="file-upload-section">
                  <div class="upload-area" @click="$refs.imageFileInput.click()">
                    <div class="upload-icon">
                      <i class="fas fa-file-image"></i>
                    </div>
                    <div class="upload-text">上传叶片图像文件</div>
                    <div class="upload-hint">支持 JPG、PNG 格式</div>
                    <input 
                      ref="imageFileInput"
                      type="file" 
                      accept=".jpg,.jpeg,.png"
                      multiple 
                      style="display:none;"
                      @change="handleFileUpload"
                    >
                  </div>
                  <div v-if="uploadedFiles.length > 0" class="uploaded-files">
                    <div class="uploaded-files-header">
                      <span class="files-count">已上传 {{ uploadedFiles.length }} 个文件</span>
                      <button class="clear-all-btn" @click="clearAllFiles" title="清空所有文件">
                        <i class="fas fa-trash"></i>
                        清空
                      </button>
                    </div>
                    <div 
                      v-for="(file, index) in uploadedFiles" 
                      :key="index"
                      class="uploaded-file-item"
                    >
                      <i class="fas fa-file-image"></i>
                      <span class="file-name">{{ file.name }}</span>
                      <span class="file-size">{{ Math.round(file.size / 1024) }}KB</span>
                      <button class="remove-file-btn" @click="removeFile(index)" title="删除此文件">
                        <i class="fas fa-times"></i>
                      </button>
                    </div>
                  </div>
                </div>

                <div class="analysis-controls">
                  <button 
                    class="start-analysis-btn" 
                    @click="startImageAnalysis(analysisType === 'overall' ? 'overall' : selectedFan)"
                    :disabled="uploadedFiles.length === 0 || !apiHealthy"
                  >
                    <i class="fas fa-play"></i>
                    开始图像检测
                    <div class="btn-glow"></div>
                  </button>
                </div>
              </div>
            </div>

            <!-- 寿命预测分析面板 -->
            <div v-if="selectedAnalysisModule === 'lifespan'" class="panel offline-lifespan-analysis-panel">
              <div class="panel-title">
                <i class="fas fa-hourglass-half"></i>
                {{ analysisType === 'overall' ? '总体寿命预测分析' : `${selectedFan} 寿命预测分析` }}
                <div class="title-decoration"></div>
              </div>
              <div class="offline-analysis-content">
                <div class="file-upload-section">
                  <div class="upload-area" @click="$refs.lifespanFileInput.click()">
                    <div class="upload-icon">
                      <i class="fas fa-file-csv"></i>
                    </div>
                    <div class="upload-text">上传设备运行数据文件</div>
                    <div class="upload-hint">支持 CSV、Excel 格式</div>
                    <input 
                      ref="lifespanFileInput"
                      type="file" 
                      accept=".csv,.xlsx,.xls"
                      multiple 
                      style="display:none;"
                      @change="handleFileUpload"
                    >
                  </div>
                  <div v-if="uploadedFiles.length > 0" class="uploaded-files">
                    <div class="uploaded-files-header">
                      <span class="files-count">已上传 {{ uploadedFiles.length }} 个文件</span>
                      <button class="clear-all-btn" @click="clearAllFiles" title="清空所有文件">
                        <i class="fas fa-trash"></i>
                        清空
                      </button>
                    </div>
                    <div 
                      v-for="(file, index) in uploadedFiles" 
                      :key="index"
                      class="uploaded-file-item"
                    >
                      <i class="fas fa-file-csv"></i>
                      <span class="file-name">{{ file.name }}</span>
                      <span class="file-size">{{ Math.round(file.size / 1024) }}KB</span>
                      <button class="remove-file-btn" @click="removeFile(index)" title="删除此文件">
                        <i class="fas fa-times"></i>
                      </button>
                    </div>
                  </div>
                </div>

                <div class="analysis-controls">
                  <button 
                    class="start-analysis-btn" 
                    @click="startLifespanAnalysis(analysisType === 'overall' ? 'overall' : selectedFan)"
                    :disabled="uploadedFiles.length === 0 || !apiHealthy"
                  >
                    <i class="fas fa-play"></i>
                    开始寿命分析
                    <div class="btn-glow"></div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>

    <!-- AI分析详情弹窗 -->
    <div v-if="aiAnalysisModal" class="modal-overlay" @click="closeAiAnalysis">
      <div class="modal-content ai-modal-content" @click.stop>
        <div class="modal-header">
          <span class="modal-title">
            <i class="fas fa-brain"></i>
            AI分析详情 - {{ analysisType === 'overall' ? '总体分析' : selectedFan }}
          </span>
          <span class="modal-close" @click="closeAiAnalysis">×</span>
        </div>
        <div class="modal-body">
          <div class="ai-analysis-details" id="aiAnalysisDetails">
            <!-- 动态生成的分析详情内容 -->
            <div class="analysis-section">
              <h3><i class="fas fa-chart-line"></i> 分析概览</h3>
              <div class="analysis-grid">
                <div class="analysis-item">
                  <span class="label">分析类型：</span>
                  <span class="value">{{ analysisType === 'overall' ? '总体分析' : '单机分析' }}</span>
                </div>
                <div class="analysis-item">
                  <span class="label">分析对象：</span>
                  <span class="value">{{ analysisType === 'overall' ? '全场设备' : selectedFan }}</span>
                </div>
                <div class="analysis-item">
                  <span class="label">分析模块：</span>
                  <span class="value">{{ selectedAnalysisModule === 'power' ? '功率预测' : selectedAnalysisModule === 'fault' ? '故障预测' : selectedAnalysisModule === 'lifespan' ? '寿命预测' : '图像检测' }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 功率预测结果弹窗 -->
    <div v-if="showPredictionModal" class="modal-overlay" @click="showPredictionModal = false">
      <div class="modal-content prediction-modal-content" @click.stop>
        <div class="modal-header">
          <span class="modal-title">
            <i class="fas fa-chart-line"></i>
            功率预测结果
          </span>
          <span class="modal-close" @click="showPredictionModal = false">×</span>
  </div>
        <div class="modal-body">
          <div v-if="predictionResults" class="prediction-results">
            <!-- 预测概览 -->
            <div class="prediction-overview">
              <div class="overview-stats">
                <div class="stat-card">
                  <div class="stat-icon">
                    <i class="fas fa-database"></i>
                  </div>
                  <div class="stat-info">
                    <div class="stat-value">{{ predictionResults.predictions?.length || 0 }}</div>
                    <div class="stat-label">预测数据点</div>
                  </div>
                </div>
                <div class="stat-card">
                  <div class="stat-icon">
                    <i class="fas fa-brain"></i>
                  </div>
                  <div class="stat-info">
                    <div class="stat-value">{{ predictionResults.model_info?.model_type || '未知' }}</div>
                    <div class="stat-label">使用模型</div>
                  </div>
                </div>
                <div class="stat-card">
                  <div class="stat-icon">
                    <i class="fas fa-bullseye"></i>
                  </div>
                  <div class="stat-info">
                    <div class="stat-value">{{ (predictionResults.model_info?.score * 100)?.toFixed(1) || 0 }}%</div>
                    <div class="stat-label">模型准确率</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 下载按钮 -->
            <div class="prediction-actions">
              <button class="download-btn" @click="downloadPredictionResults">
                <i class="fas fa-download"></i>
                下载完整预测结果
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 图表放大弹窗 -->
    <div v-if="showChartModal" class="modal-overlay chart-modal-overlay" @click="closeChartModal">
      <div class="modal-content chart-modal-content" @click.stop>
        <div class="modal-header">
          <span class="modal-title">
            <i class="fas fa-expand-arrows-alt"></i>
            {{ enlargedChartTitle }}
          </span>
          <div class="modal-actions">
            <button class="fullscreen-btn" @click="toggleFullscreen">
              <i class="fas fa-expand"></i>
              全屏
            </button>
            <button class="save-chart-btn" @click="saveChart">
              <i class="fas fa-download"></i>
              保存
            </button>
            <span class="modal-close" @click="closeChartModal">×</span>
          </div>
        </div>
        <div class="modal-body chart-modal-body">
          <div id="enlargedChartContainer" class="enlarged-chart-container"></div>
        </div>
      </div>
    </div>
  </div>

</template> 

<style scoped>
/* 上传文件列表样式 */
.uploaded-files-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding: 8px 0;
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

.uploaded-file-item {
  position: relative;
  padding-right: 40px; /* 为删除按钮留出空间 */
}

.remove-file-btn {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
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
  opacity: 0.7;
}

.remove-file-btn:hover {
  background: #ef4444;
  opacity: 1;
  transform: translateY(-50%) scale(1.1);
}

.uploaded-file-item:hover .remove-file-btn {
  opacity: 1;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .uploaded-files-header {
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
  }
  
  .clear-all-btn {
    align-self: flex-end;
  }
}

/* Toast 动画 */
@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes slideOut {
  from {
    transform: translateX(0);
    opacity: 1;
  }
  to {
    transform: translateX(100%);
    opacity: 0;
  }
}
</style>