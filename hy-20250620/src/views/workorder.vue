<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

// 引入工单管理页面样式
import '@/assets/css/ai-prediction.css';

// 引入API
import { employeeAPI } from '@/api/windFarm.js';
import { workOrderAPI } from '@/api/windFarm.js';
import { aiXunjianAPI } from '@/api/windFarm.js';

// 响应式数据
const title = ref('工单管理系统');
const searchInput = ref('');
const statusFilter = ref('');
const priorityFilter = ref('');
const typeFilter = ref('');
const currentPage = ref(1);
const itemsPerPage = ref(12);

// 模态框状态
const createWorkOrderModal = ref(false);
const assignModal = ref(false);
const workOrderDetailModal = ref(false);
const selectedWorkOrder = ref(null);

// 表单状态
const isSubmitting = ref(false);
const formErrors = ref({});

// 表单数据
const workOrderForm = ref({
  id: null,
  title: '',
  description: '',
  type: '',
  priority: 'medium',
  windTurbineId: '',
  location: '',
  reportedBy: '',
  requiredSkills: []
});

// 派遣表单数据
const assignForm = ref({
  assignedTo: '',
  estimatedStartTime: '',
  estimatedDuration: '',
  equipment: [],
  notes: ''
});

// 统计数据
const stats = ref({
  total: 0,
  pending: 0,
  inProgress: 0,
  completed: 0,
  urgent: 0,
  high: 0,
  medium: 0,
  low: 0
});

// 工单类型
const workOrderTypes = ref([
  '设备维修',
  '定期巡检',
  '无人机巡逻',
  '紧急抢修',
  '预防性维护',
  '设备升级'
]);

// 优先级选项
const priorities = ref([
  { value: 'low', label: '低', color: '#6b7280' },
  { value: 'medium', label: '中', color: '#f59e0b' },
  { value: 'high', label: '高', color: '#ef4444' },
  { value: 'urgent', label: '紧急', color: '#dc2626' }
]);

// 技能要求
const skillOptions = ref([
  '电气维修',
  '机械维修',
  '高空作业',
  '无人机操作',
  '安全检查',
  '数据分析'
]);


// 所有人员列表（用于报告人选择和派遣人员选择）
const allEmployees = ref([

]);

// 设备清单
const equipmentOptions = ref([
  '安全带',
  '工具箱',
  '无人机',
  '检测仪器',
  '备用零件',
  '梯子',
  '防护设备'
]);

// 工单数据
const workOrders = ref([]);

// 分页信息
const pagination = ref({
  total: 0,
  pages: 1,
  currentPage: 1,
  perPage: 12
});

// 加载状态
const isLoading = ref(false);

// 通知系统
const notifications = ref([]);
const notificationId = ref(0);

// 显示通知
const showNotification = (message, type = 'info', duration = 3000) => {
  const id = ++notificationId.value;
  const notification = {
    id,
    message,
    type,
    visible: true
  };
  
  notifications.value.push(notification);
  
  // 自动移除通知
  setTimeout(() => {
    removeNotification(id);
  }, duration);
};

// 移除通知
const removeNotification = (id) => {
  const index = notifications.value.findIndex(n => n.id === id);
  if (index > -1) {
    notifications.value.splice(index, 1);
  }
};

// 清除表单错误
const clearFormError = (field) => {
  if (formErrors.value[field]) {
    delete formErrors.value[field];
  }
};

// 重置表单并清除错误
const resetForm = () => {
  workOrderForm.value = {
    id: null,
    title: '',
    description: '',
    type: '',
    priority: 'medium',
    windTurbineId: '',
    location: '',
    reportedBy: '', // 重置为空字符串，让用户重新选择
    requiredSkills: []
  };
  formErrors.value = {};
  isSubmitting.value = false;
};

// 获取风机状态（模拟）
const getTurbineStatus = (turbineId) => {
  // 模拟获取风机状态
  const statuses = ['正常运行', '维护中', '故障', '停机'];
  const hash = turbineId.split('').reduce((a, b) => {
    a = ((a << 5) - a) + b.charCodeAt(0);
    return a & a;
  }, 0);
  return statuses[Math.abs(hash) % statuses.length];
};

// 获取建议的技能要求（基于工单类型）
const getSuggestedSkills = (workOrderType) => {
  const skillMap = {
    '设备维修': ['电气维修', '机械维修'],
    '定期巡检': ['安全检查'],
    '无人机巡逻': ['无人机操作'],
    '紧急抢修': ['电气维修', '机械维修', '高空作业'],
    '预防性维护': ['机械维修'],
    '设备升级': ['电气维修', '数据分析']
  };
  return skillMap[workOrderType] || [];
};

// 自动填充建议技能
const autoFillSkills = () => {
  if (workOrderForm.value.type) {
    const suggestedSkills = getSuggestedSkills(workOrderForm.value.type);
    // 只添加未选择的技能
    suggestedSkills.forEach(skill => {
      if (!workOrderForm.value.requiredSkills.includes(skill)) {
        workOrderForm.value.requiredSkills.push(skill);
      }
    });
  }
};

// 计算属性
const filteredWorkOrders = computed(() => {
  return workOrders.value; // 直接使用从API获取的数据，筛选由API处理
});

const paginatedWorkOrders = computed(() => {
  return workOrders.value; // 直接使用从API获取的数据，分页由API处理
});

// 方法
const openCreateModal = () => {
  resetForm();
  createWorkOrderModal.value = true;
  };

const closeCreateModal = () => {
  createWorkOrderModal.value = false;
  resetForm();
};

const openAssignModal = (workOrder) => {
  selectedWorkOrder.value = workOrder;
  // 如果工单详情模态框是打开的，先关闭它
  if (workOrderDetailModal.value) {
    workOrderDetailModal.value = false;
  }
  assignModal.value = true;
};

const closeAssignModal = () => {
  assignModal.value = false;
  selectedWorkOrder.value = null;
  resetAssignForm();
};

const openDetailModal = (workOrder) => {
  selectedWorkOrder.value = workOrder;
  workOrderDetailModal.value = true;
};

const closeDetailModal = () => {
  workOrderDetailModal.value = false;
  selectedWorkOrder.value = null;
};

const resetAssignForm = () => {
  assignForm.value = {
    assignedTo: '',
    estimatedStartTime: '',
    estimatedDuration: '',
    equipment: [],
    notes: ''
  };
};

// 表单验证函数
const validateForm = () => {
  const errors = {};
  
  // 验证工单标题
  if (!workOrderForm.value.title.trim()) {
    errors.title = '请输入工单标题';
  } else if (workOrderForm.value.title.length > 100) {
    errors.title = '工单标题不能超过100个字符';
  }
  
  // 验证工单类型
  if (!workOrderForm.value.type) {
    errors.type = '请选择工单类型';
  }
  
  // 验证风机编号
  if (!workOrderForm.value.windTurbineId.trim()) {
    errors.windTurbineId = '请输入风机编号';
  }
  
  // 验证报告人
  if (!workOrderForm.value.reportedBy.trim()) {
    errors.reportedBy = '请选择报告人';
  }
  
  formErrors.value = errors;
  return Object.keys(errors).length === 0;
};

// 生成唯一工单ID
const generateWorkOrderId = () => {
  const currentYear = new Date().getFullYear();
  const currentMonth = String(new Date().getMonth() + 1).padStart(2, '0');
  const currentDate = String(new Date().getDate()).padStart(2, '0');
  const timestamp = Date.now().toString().slice(-4);
  return `WO${currentYear}${currentMonth}${currentDate}${timestamp}`;
};

// 创建工单 - 使用真实API
const createWorkOrder = async () => {
  try {
    console.log('表单数据:', JSON.stringify(workOrderForm.value, null, 2));
    
    // 防止重复提交
    if (isSubmitting.value) {
      return;
    }
    
    // 表单验证
    if (!validateForm()) {
      showNotification('请检查表单输入', 'error');
      return;
    }
    isSubmitting.value = true;
    // 构建API请求数据
    const workOrderData = {
      title: workOrderForm.value.title.trim(),
      description: workOrderForm.value.description.trim() || '',
      type: workOrderForm.value.type,
      priority: workOrderForm.value.priority,
      wind_turbine_id: workOrderForm.value.windTurbineId.trim(),
      location: workOrderForm.value.location.trim() || '',
      reported_by: workOrderForm.value.reportedBy.trim(),
      required_skills: workOrderForm.value.requiredSkills || []
    };
    
    // 调用API创建工单
    const response = await workOrderAPI.create(workOrderData);
    
    if (response && response.success) {
      // 显示成功消息
      showNotification(`工单 ${response.data.id} 创建成功！`, 'success');
    
    // 关闭模态框并重置表单
    closeCreateModal();
      
      // 刷新工单列表
      await fetchWorkOrders();
    
    // 如果当前不在第一页，跳转到第一页查看新建的工单
    if (currentPage.value !== 1) {
      currentPage.value = 1;
    }
    
    } else {
      throw new Error(response?.message || '工单创建失败');
    }
    
  } catch (error) {
    console.error('创建工单失败:', error);
    const errorMessage = error.response?.data?.message || error.message || '创建工单失败，请重试';
    showNotification(errorMessage, 'error');
  } finally {
    isSubmitting.value = false;
  }
};

// 分配工单 - 使用真实API
const assignWorkOrder = async () => {
  try {
    if (isSubmitting.value) return;
    if (!assignForm.value.assignedTo.trim()) {
      showNotification('请选择派遣人员', 'error');
      return;
    }
    isSubmitting.value = true;
    
    const workOrderId = selectedWorkOrder.value.id;
    const assignedToName = assignForm.value.assignedTo;

    // 步骤1: 分配人员
    await workOrderAPI.assign(workOrderId, {
      assigned_to: assignedToName.trim(),
    });

    // 步骤2: 更新工单的其他信息
    const updateData = {
      estimated_hours: Number(assignForm.value.estimatedDuration) || null,
      estimated_start_time: assignForm.value.estimatedStartTime || null,
      equipment: assignForm.value.equipment,
      notes: assignForm.value.notes.trim()
    };
    const response = await workOrderAPI.update(workOrderId, updateData);

    if (response && response.success) {
      showNotification(`工单 ${workOrderId} 已成功派遣给 ${assignedToName}！`, 'success');
      
      const index = workOrders.value.findIndex(wo => wo.id === workOrderId);
      if (index > -1) {
        // 使用更新后返回的完整工单信息来刷新列表
        const updatedOrder = response.data;
        workOrders.value.splice(index, 1, {
          id: updatedOrder.id,
          title: updatedOrder.title,
          description: updatedOrder.description,
          type: updatedOrder.type,
          priority: updatedOrder.priority,
          status: updatedOrder.status,
          windTurbineId: updatedOrder.wind_turbine_id,
          location: updatedOrder.location,
          reportedBy: updatedOrder.reported_by,
          createdAt: updatedOrder.created_at,
          scheduledTime: updatedOrder.scheduled_time,
          estimatedHours: updatedOrder.estimated_hours,
          assignedTo: updatedOrder.assigned_to,
          assignedTeam: updatedOrder.assigned_team,
          requiredSkills: updatedOrder.required_skills || [],
          progress: updatedOrder.progress || 0
        });
      } else {
        await fetchWorkOrders();
      }
      closeAssignModal();
    } else {
      throw new Error(response?.message || '更新工单详情失败');
    }
  } catch (error) {
    console.error('分配工单失败:', error);
    const errorMessage = error.response?.data?.message || error.message || '分配工单失败，请重试';
    showNotification(errorMessage, 'error');
  } finally {
    isSubmitting.value = false;
  }
};

// 更新进度 - 使用真实API
const updateProgress = async (workOrderId, newProgress) => {
  try {
    // 调用API更新进度
    const response = await workOrderAPI.updateProgress(workOrderId, newProgress);
    
    if (response && response.success) {
      // 显示成功消息
      showNotification(`工单 ${workOrderId} 进度更新为 ${newProgress}%`, 'success');
      
      // 刷新工单列表
      await fetchWorkOrders();

      // --- 新增逻辑 ---
      // 如果任务完成，且为巡检任务，则更新上次巡检日期
      if (newProgress === 100) {
        const completedOrder = workOrders.value.find(o => o.id === workOrderId);
        const inspectionTypes = ['定期巡检', '无人机巡逻', '巡检任务']; // 增加 "巡检任务" 类型
        if (completedOrder && inspectionTypes.includes(completedOrder.type)) {
          const turbineId = completedOrder.windTurbineId;
          // 使用工单的计划时间作为巡检日期，如果不存在则用今天作为后备
          const inspectionDate = completedOrder.scheduledTime
            ? new Date(completedOrder.scheduledTime).toISOString().split('T')[0]
            : new Date().toISOString().split('T')[0];
          try {
            await aiXunjianAPI.updateLastInspection(turbineId, inspectionDate);
            showNotification(`风机 ${turbineId} 上次巡检日期已更新为 ${inspectionDate}`, 'success');
          } catch (err) {
            console.error('更新上次巡检日期失败:', err);
            showNotification('更新巡检日期失败', 'error');
          }
        }
      }
      // --- 结束新增逻辑 ---
      
      } else {
      throw new Error(response?.message || '工单进度更新失败');
    }
    
  } catch (error) {
    console.error('更新工单进度失败:', error);
    const errorMessage = error.response?.data?.message || error.message || '更新工单进度失败，请重试';
    showNotification(errorMessage, 'error');
  }
};

// 删除工单 - 使用真实API
const deleteWorkOrder = async (workOrderId) => {
  if (!confirm('确定要删除这个工单吗？此操作不可恢复。')) {
    return;
  }
  
  try {
    // 调用API删除工单
    const response = await workOrderAPI.delete(workOrderId);
    
    if (response && response.success) {
      // 显示成功消息
      showNotification(`工单 ${workOrderId} 删除成功`, 'success');
      
      // 刷新工单列表
      await fetchWorkOrders();
      
      } else {
      throw new Error(response?.message || '工单删除失败');
    }
    
  } catch (error) {
    console.error('删除工单失败:', error);
    const errorMessage = error.response?.data?.message || error.message || '删除工单失败，请重试';
    showNotification(errorMessage, 'error');
  }
};

// 更新统计数据 - 使用真实API
const updateStats = async () => {
  try {
    // 调用API获取统计信息
    const response = await workOrderAPI.getStatistics();
    
    if (response && response.success && response.data) {
      // 安全地获取状态和优先级数据
      const statusData = response.data.status || {};
      const priorityData = response.data.priority || {};
      
      // 更新统计数据
      stats.value = {
        total: (statusData.pending || 0) + (statusData['in-progress'] || 0) + (statusData.completed || 0) + (statusData.cancelled || 0),
        pending: statusData.pending || 0,
        inProgress: statusData['in-progress'] || 0,
        completed: statusData.completed || 0,
        urgent: priorityData.urgent || 0,
        high: priorityData.high || 0,
        medium: priorityData.medium || 0,
        low: priorityData.low || 0
      };
      
      } else {
      // 如果API失败，从当前工单列表计算统计数据
      calculateStatsFromWorkOrders();
    }
    
  } catch (error) {
    console.error('获取统计数据失败:', error);
    // 发生错误时从当前工单列表计算统计数据
    calculateStatsFromWorkOrders();
  }
};

// 从工单列表计算统计数据（备用方法）
const calculateStatsFromWorkOrders = () => {
  const statusCount = { pending: 0, 'in-progress': 0, completed: 0, cancelled: 0 };
  const priorityCount = { urgent: 0, high: 0, medium: 0, low: 0 };
  
  workOrders.value.forEach(order => {
    // 统计状态
    if (order.status && statusCount.hasOwnProperty(order.status)) {
      statusCount[order.status]++;
    }
    
    // 统计优先级
    if (order.priority && priorityCount.hasOwnProperty(order.priority)) {
      priorityCount[order.priority]++;
    }
  });
  
  // 计算总数
  const total = workOrders.value.length;
  
  stats.value = {
    total: total,
    pending: statusCount.pending,
    inProgress: statusCount['in-progress'],
    completed: statusCount.completed,
    urgent: priorityCount.urgent,
    high: priorityCount.high,
    medium: priorityCount.medium,
    low: priorityCount.low
  };
  
  };

// 刷新数据
const refreshData = async () => {
  showNotification('正在刷新数据...', 'info', 1000);
  await fetchWorkOrders();
  showNotification('数据刷新完成', 'success');
};

// 导出数据
const exportData = () => {
  showNotification('导出功能开发中...', 'info');
};

const goToPage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page;
  }
};

const getStatusText = (status) => {
  const statusMap = {
    pending: '待处理',
    'in-progress': '进行中',
    completed: '已完成',
    cancelled: '已取消'
  };
  return statusMap[status] || status;
};

const getStatusClass = (status) => {
  return `status-${status}`;
};

const getPriorityText = (priority) => {
  const priorityItem = priorities.value.find(p => p.value === priority);
  return priorityItem ? priorityItem.label : priority;
};

const getPriorityClass = (priority) => {
  return `priority-${priority}`;
};



// 生命周期
onMounted(() => {
  // 确保FontAwesome图标库已加载
  if (!document.querySelector('link[href*="font-awesome"]')) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css';
    document.head.appendChild(link);
  }
  
  // 初始化统计数据为0，避免显示undefined
  stats.value = {
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
    urgent: 0,
    high: 0,
    medium: 0,
    low: 0
  };
  
  // 测试模态框功能
  window.testModal = () => {
    createWorkOrderModal.value = !createWorkOrderModal.value;
    };
  
  // 获取所有人员数据
  fetchAllEmployees();
  
  // 检查URL Query，若包含create=1则自动打开创建工单模态
  if (route.query.create === '1') {
    // 预填字段
    if (route.query.title) {
      workOrderForm.value.title = decodeURIComponent(route.query.title);
    }
    if (route.query.windTurbineId) {
      workOrderForm.value.windTurbineId = decodeURIComponent(route.query.windTurbineId);
    }
    openCreateModal();
    // 可选择清理URL参数，避免重复触发
    router.replace({ query: {} });
  }
});

// 获取所有人员数据
const fetchAllEmployees = async () => {
  try {
    // 调用真实的人员API
    const response = await employeeAPI.getAll();
    if (response && response.success && response.data && response.data.length > 0) {
      // 将API返回的数据转换为需要的格式
      allEmployees.value = response.data.map(emp => ({
        id: emp.id,
        name: emp.name,
        position: emp.position || '未指定',
        department: emp.department || '未指定',
        email: emp.email || '',
        phone: emp.phone || ''
      }));
      } else {
      // 如果API返回空数据，保持原有的模拟数据
    }
  } catch (error) {
    console.error('获取人员数据失败，使用模拟数据:', error);
    // 发生错误时使用模拟数据，确保功能正常
    showNotification('无法连接到人员数据库，使用默认数据', 'warning');
  }
};

// 获取工单列表
const fetchWorkOrders = async (params = {}) => {
  try {
    isLoading.value = true;
    // 构建查询参数
    const queryParams = {
      page: currentPage.value,
      per_page: itemsPerPage.value,
      ...params
    };
    
    // 添加筛选条件
    if (statusFilter.value) queryParams.status = statusFilter.value;
    if (priorityFilter.value) queryParams.priority = priorityFilter.value;
    if (typeFilter.value) queryParams.type = typeFilter.value;
    if (searchInput.value.trim()) queryParams.search = searchInput.value.trim();
    
    const response = await workOrderAPI.getAll(queryParams);
    if (response && response.success) {
      // 转换API数据格式为前端需要的格式
      workOrders.value = response.data.map(wo => ({
        id: wo.id,
        title: wo.title,
        description: wo.description,
        type: wo.type,
        priority: wo.priority,
        status: wo.status,
        windTurbineId: wo.wind_turbine_id,
        location: wo.location,
        reportedBy: wo.reported_by,
        createdAt: wo.created_at,
        scheduledTime: wo.scheduled_time,
        estimatedHours: wo.estimated_hours, // <--- 恢复此行
        assignedTo: wo.assigned_to,
        assignedTeam: wo.assigned_team,
        requiredSkills: wo.required_skills || [],
        progress: wo.progress || 0
      }));
      
      // 更新分页信息
      pagination.value = {
        total: response.total,
        pages: response.pages,
        currentPage: response.currentPage,
        perPage: response.perPage
      };
      
      // 更新统计数据
      await updateStats();
    } else {
      // 清空工单列表
      workOrders.value = [];
      
      // 重置分页信息
      pagination.value = {
        total: 0,
        pages: 1,
        currentPage: 1,
        perPage: itemsPerPage.value
      };
      
      // 计算统计数据（此时应该都是0）
      calculateStatsFromWorkOrders();
    }
  } catch (error) {
    console.error('获取工单列表失败:', error);
    showNotification('获取工单列表失败，请检查网络连接', 'warning');
    
    // 发生错误时也要确保统计数据有默认值
    if (workOrders.value.length === 0) {
      stats.value = {
        total: 0,
        pending: 0,
        inProgress: 0,
        completed: 0,
        urgent: 0,
        high: 0,
        medium: 0,
        low: 0
      };
    } else {
      calculateStatsFromWorkOrders();
    }
  } finally {
    isLoading.value = false;
  }
};

// 筛选功能 - 使用API搜索
const applyFilters = async () => {
  // 重置到第一页
  currentPage.value = 1;
  
  // 重新获取数据
  await fetchWorkOrders();
};

// 清除筛选
const clearFilters = async () => {
  statusFilter.value = '';
  priorityFilter.value = '';
  typeFilter.value = '';
  searchInput.value = '';
  
  // 重置到第一页
  currentPage.value = 1;
  
  // 重新获取数据
  await fetchWorkOrders();
};

// 搜索功能
const searchWorkOrders = async () => {
  // 重置到第一页
  currentPage.value = 1;
  
  // 重新获取数据
  await fetchWorkOrders();
};

// 总页数计算
const totalPages = computed(() => {
  return Math.ceil(pagination.value.total / itemsPerPage.value);
});

// 分页变化处理
const handlePageChange = async (page) => {
  if (page < 1 || page > totalPages.value) return;
  
  currentPage.value = page;
  
  // 重新获取数据
  await fetchWorkOrders();
};

// 上一页
const previousPage = async () => {
  if (currentPage.value > 1) {
    await handlePageChange(currentPage.value - 1);
  }
};

// 下一页
const nextPage = async () => {
  if (currentPage.value < totalPages.value) {
    await handlePageChange(currentPage.value + 1);
  }
};

// 每页显示数量变化
const handleItemsPerPageChange = async () => {
  currentPage.value = 1; // 重置到第一页
  await fetchWorkOrders();
};

// 组件挂载时初始化
onMounted(async () => {
  try {
    // 初始化加载数据
    await Promise.all([
      fetchWorkOrders(),
      fetchAllEmployees()
    ]);
    
    } catch (error) {
    console.error('初始化失败:', error);
    showNotification('系统初始化失败，请刷新页面重试', 'error');
  }
});

// 获取分页页码
const getPageNumbers = () => {
  const pageNumbers = [];
  for (let i = 1; i <= totalPages.value; i++) {
    pageNumbers.push(i);
  }
  return pageNumbers;
};

const route = useRoute();
const router = useRouter();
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
            <i class="fas fa-clipboard-list"></i>
          工单管理
        </span>
          </div>

      <div class="content-columns">
        <!-- 左侧内容 -->
        <section class="content-left">
          <!-- 统计卡片 -->
          <div class="panel">
            <div class="panel-title">
              <i class="fas fa-chart-pie"></i>
              工单统计
              <div class="title-decoration"></div>
          </div>
            <div class="stats-grid-mini">
              <div class="stat-card-mini">
                <div class="stat-icon-mini">
                  <i class="fas fa-clipboard-list"></i>
                </div>
                <div class="stat-content-mini">
                  <div class="stat-value-mini">{{ stats.total }}</div>
                  <div class="stat-label-mini">总工单</div>
        </div>
      </div>

              <div class="stat-card-mini">
                <div class="stat-icon-mini">
                  <i class="fas fa-clock"></i>
          </div>
                <div class="stat-content-mini">
                  <div class="stat-value-mini">{{ stats.pending }}</div>
                  <div class="stat-label-mini">待处理</div>
          </div>
              </div>
              
              <div class="stat-card-mini">
                <div class="stat-icon-mini">
                  <i class="fas fa-user-cog"></i>
                </div>
                <div class="stat-content-mini">
                  <div class="stat-value-mini">{{ stats.inProgress }}</div>
                  <div class="stat-label-mini">进行中</div>
        </div>
      </div>

              <div class="stat-card-mini">
                <div class="stat-icon-mini">
                  <i class="fas fa-check-circle"></i>
                </div>
                <div class="stat-content-mini">
                  <div class="stat-value-mini">{{ stats.completed }}</div>
                  <div class="stat-label-mini">已完成</div>
                </div>
              </div>
            </div>
          </div>

          <!-- 筛选控制 -->
          <div class="panel">
            <div class="panel-title">
              <i class="fas fa-filter"></i>
              筛选控制
              <div class="title-decoration"></div>
            </div>
            <div class="filter-controls">
              <div class="search-box-mini">
            <i class="fas fa-search"></i>
            <input 
              type="text" 
                  placeholder="搜索工单..." 
              v-model="searchInput"
            >
          </div>
              <div class="filter-group-mini">
                <label>状态:</label>
                <select v-model="statusFilter" @change="applyFilters">
              <option value="">全部状态</option>
              <option value="pending">待处理</option>
              <option value="in-progress">进行中</option>
              <option value="completed">已完成</option>
              <option value="cancelled">已取消</option>
            </select>
          </div>
              <div class="filter-group-mini">
                <label>优先级:</label>
                <select v-model="priorityFilter" @change="applyFilters">
              <option value="">全部优先级</option>
                  <option value="urgent">紧急</option>
                  <option value="high">高</option>
                  <option value="medium">中</option>
                  <option value="low">低</option>
            </select>
          </div>
              <div class="filter-group-mini">
                <label>类型:</label>
                <select v-model="typeFilter" @change="applyFilters">
              <option value="">全部类型</option>
                  <option value="设备维修">设备维修</option>
                  <option value="定期巡检">定期巡检</option>
                  <option value="无人机巡逻">无人机巡逻</option>
                  <option value="紧急抢修">紧急抢修</option>
                  <option value="预防性维护">预防性维护</option>
            </select>
          </div>
              <div class="filter-item">
                <input 
                  type="text" 
                  v-model="searchInput" 
                  placeholder="搜索工单标题或描述..." 
                  @keyup.enter="searchWorkOrders"
                />
                <button @click="searchWorkOrders" class="search-btn">🔍</button>
        </div>
              <div class="filter-item">
                <button @click="clearFilters" class="clear-btn">清除筛选</button>
              </div>
              <div class="filter-actions">
                <button class="btn-mini btn-primary" @click="openCreateModal">
                  <i class="fas fa-plus"></i>
                  创建工单
                </button>
                <button class="btn-mini btn-secondary" @click="refreshData">
                  <i class="fas fa-sync-alt"></i>
                  刷新
                </button>
              </div>
            </div>
          </div>

          <!-- 操作面板 -->
          <div class="panel">
            <div class="panel-title">
              <i class="fas fa-cogs"></i>
              操作面板
              <div class="title-decoration"></div>
            </div>
            <div class="operation-controls">
              <button class="operation-btn" @click="exportData">
            <i class="fas fa-file-export"></i>
                <span>导出数据</span>
              </button>
              <button class="operation-btn" @click="refreshData">
                <i class="fas fa-sync-alt"></i>
                <span>刷新数据</span>
              </button>
              <button class="operation-btn" @click="openCreateModal">
                <i class="fas fa-plus"></i>
                <span>新建工单</span>
          </button>
        </div>
      </div>
        </section>

        <!-- 右侧内容 -->
        <section class="content-right">
      <!-- 工单列表 -->
          <div class="panel">
            <div class="panel-title">
              <i class="fas fa-list"></i>
              工单列表
              <div class="title-decoration"></div>
            </div>
            <div class="panel-subtitle">
              共 {{ pagination.total }} 个工单，当前显示 {{ workOrders.length }} 个
            </div>
            
      <div class="workorders-container">
              <!-- 加载状态 -->
              <div v-if="isLoading" class="loading-container">
                <div class="loading-spinner">
                  <i class="fas fa-spinner fa-spin"></i>
                  <span>正在加载工单数据...</span>
                </div>
              </div>
              
              <!-- 工单列表 -->
              <div v-else-if="workOrders.length > 0" class="workorders-grid">
          <div 
            v-for="order in paginatedWorkOrders" 
            :key="order.id" 
            class="workorder-card"
            @click="openDetailModal(order)"
          >
            <div class="workorder-header">
              <div class="workorder-id">{{ order.id }}</div>
              <div class="workorder-priority" :class="getPriorityClass(order.priority)">
                {{ getPriorityText(order.priority) }}
              </div>
            </div>
            <div class="workorder-content">
              <h3 class="workorder-title">{{ order.title }}</h3>
              <p class="workorder-description">{{ order.description }}</p>
              <div class="workorder-details">
                      <span class="detail-item">
                  <i class="fas fa-wind"></i>
                        {{ order.windTurbineId }}
                      </span>
                      <span class="detail-item">
                  <i class="fas fa-map-marker-alt"></i>
                        {{ order.location }}
                      </span>
                      <span class="detail-item" v-if="order.estimatedHours">
                  <i class="fas fa-clock"></i>
                        {{ order.estimatedHours }}小时
                      </span>
              </div>
              <div class="workorder-status">
                <span class="status-badge" :class="getStatusClass(order.status)">
                  {{ getStatusText(order.status) }}
                </span>
              <div v-if="order.assignedTo" class="assigned-info">
                <i class="fas fa-user"></i>
                        {{ order.assignedTo }}
                      </div>
              </div>
            </div>
            <div class="workorder-actions" @click.stop>
              <button 
                v-if="order.status === 'pending'" 
                class="action-btn assign-btn" 
                @click="openAssignModal(order)"
                title="派遣"
              >
                <i class="fas fa-user-plus"></i>
              </button>
              <button 
                v-if="order.status === 'in-progress'" 
                class="action-btn complete-btn" 
                      @click="updateProgress(order.id, 100)"
                title="完成"
              >
                <i class="fas fa-check"></i>
              </button>
              <button 
                class="action-btn delete-btn" 
                @click="deleteWorkOrder(order.id)"
                title="删除"
              >
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>
        </div>
              
              <!-- 空状态 -->
              <div v-else class="empty-state">
                <div class="empty-icon">
                  <i class="fas fa-clipboard-list"></i>
                </div>
                <div class="empty-text">
                  <h3>暂无工单数据</h3>
                  <p>点击"创建工单"按钮开始创建第一个工单</p>
                </div>
                <button @click="openCreateModal" class="empty-action-btn">
                  <i class="fas fa-plus"></i>
                  创建工单
                </button>
        </div>
      </div>

            <!-- 分页控件 -->
            <div class="pagination-container">
              <div class="pagination-info">
                <span>共 {{ pagination.total }} 条记录，第 {{ pagination.currentPage }} / {{ totalPages }} 页</span>
                <select v-model="itemsPerPage" @change="handleItemsPerPageChange" class="items-per-page">
                  <option value="12">每页 12 条</option>
                  <option value="24">每页 24 条</option>
                  <option value="48">每页 48 条</option>
                </select>
              </div>
              
              <div class="pagination-controls">
        <button 
                  @click="previousPage" 
                  :disabled="currentPage <= 1"
                  class="pagination-btn"
                >
          上一页
        </button>
                
                <span class="pagination-numbers">
          <button 
                    v-for="page in getPageNumbers()" 
            :key="page"
                    @click="handlePageChange(page)"
                    :class="['pagination-number', { active: page === currentPage }]"
          >
            {{ page }}
          </button>
                </span>
                
        <button 
                  @click="nextPage" 
                  :disabled="currentPage >= totalPages"
                  class="pagination-btn"
                >
                  下一页
        </button>
      </div>
            </div>
          </div>
        </section>
      </div>
    </main>

      <!-- 创建工单模态框 -->
    <div v-if="createWorkOrderModal" class="modal-overlay" @click="closeCreateModal">
      <div class="modal-content" @click.stop>
          <div class="modal-header">
            <h3>创建新工单</h3>
            <button class="close-btn" @click="closeCreateModal" :disabled="isSubmitting">
              <i class="fas fa-times"></i>
            </button>
          </div>
          <div class="modal-body">
          <form @submit.prevent="createWorkOrder" class="create-form">
              <div class="form-group">
                <label for="workOrderTitle">工单标题 *</label>
                <input 
                  type="text" 
                  id="workOrderTitle" 
                  placeholder="请输入工单标题" 
                  v-model="workOrderForm.title"
                  @input="clearFormError('title')"
                  :class="{ 'error': formErrors.title }"
                  maxlength="100"
                  required
                >
                <div v-if="formErrors.title" class="error-message">{{ formErrors.title }}</div>
                <div class="char-count">{{ workOrderForm.title.length }}/100</div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label for="workOrderType">工单类型 *</label>
                  <select 
                    id="workOrderType" 
                    v-model="workOrderForm.type" 
                    @change="clearFormError('type'); autoFillSkills()"
                    :class="{ 'error': formErrors.type }"
                    required
                  >
                    <option value="">请选择类型</option>
                    <option v-for="type in workOrderTypes" :key="type" :value="type">{{ type }}</option>
                  </select>
                  <div v-if="formErrors.type" class="error-message">{{ formErrors.type }}</div>
                </div>
                <div class="form-group">
                  <label for="workOrderPriority">优先级</label>
                  <select id="workOrderPriority" v-model="workOrderForm.priority">
                    <option v-for="priority in priorities" :key="priority.value" :value="priority.value">
                      {{ priority.label }}
                    </option>
                  </select>
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label for="windTurbineId">风机编号 *</label>
                  <input 
                    type="text" 
                    id="windTurbineId" 
                    placeholder="如：WT-001" 
                    v-model="workOrderForm.windTurbineId"
                    @input="clearFormError('windTurbineId')"
                    :class="{ 'error': formErrors.windTurbineId }"
                    style="text-transform: uppercase"
                    maxlength="15"
                    required
                  >
                  <div v-if="formErrors.windTurbineId" class="error-message">{{ formErrors.windTurbineId }}</div>
                  <div v-if="workOrderForm.windTurbineId && !formErrors.windTurbineId" class="field-hint">
                    状态: {{ getTurbineStatus(workOrderForm.windTurbineId) }}
                  </div>
                </div>
                <div class="form-group">
                  <label for="location">位置</label>
                  <input 
                    type="text" 
                    id="location" 
                    placeholder="请输入位置" 
                    v-model="workOrderForm.location"
                    maxlength="50"
                  >
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                <label for="reportedBy">报告人 *</label>
                <select 
                    id="reportedBy" 
                    v-model="workOrderForm.reportedBy"
                  @change="clearFormError('reportedBy')"
                  :class="{ 'error': formErrors.reportedBy }"
                  required
                >
                  <option value="">请选择报告人</option>
                  <option v-for="employee in allEmployees" :key="employee.id" :value="employee.name">
                    {{ employee.name }} - {{ employee.position }} ({{ employee.department }})
                  </option>
                </select>
                <div v-if="formErrors.reportedBy" class="error-message">{{ formErrors.reportedBy }}</div>
                </div>
              </div>
              <div class="form-group">
                <label for="description">工单描述</label>
                <textarea 
                  id="description" 
                  placeholder="请描述具体问题或任务..." 
                  rows="3"
                  v-model="workOrderForm.description"
                  @input="clearFormError('description')"
                  :class="{ 'error': formErrors.description }"
                  maxlength="500"
                ></textarea>
                <div v-if="formErrors.description" class="error-message">{{ formErrors.description }}</div>
                <div class="char-count">{{ workOrderForm.description.length }}/500</div>
              </div>
              <div class="form-group">
                <label>所需技能</label>
                <div class="checkbox-group">
                  <label v-for="skill in skillOptions" :key="skill" class="checkbox-item">
                    <input 
                      type="checkbox" 
                      :value="skill"
                      v-model="workOrderForm.requiredSkills"
                    >
                    <span class="checkmark"></span>
                    {{ skill }}
                  </label>
                </div>
                <div v-if="workOrderForm.type" class="field-hint">
                  建议技能：{{ getSuggestedSkills(workOrderForm.type).join(', ') }}
                </div>
              </div>
            <div class="form-actions">
            <button type="button" class="btn btn-secondary" @click="closeCreateModal" :disabled="isSubmitting">
              取消
            </button>
            <button 
                type="submit" 
              class="btn btn-primary" 
              :disabled="isSubmitting"
              :class="{ 'loading': isSubmitting }"
            >
              <i v-if="isSubmitting" class="fas fa-spinner fa-spin"></i>
              <i v-else class="fas fa-plus"></i>
              {{ isSubmitting ? '创建中...' : '创建工单' }}
            </button>
            </div>
          </form>
          </div>
        </div>
      </div>

      <!-- 派遣工单模态框 -->
    <div v-if="assignModal && selectedWorkOrder" class="modal-overlay" @click="closeAssignModal">
      <div class="modal-content assign-modal" @click.stop>
        <div class="assign-modal-header">
          <div class="assign-header-content">
            <div class="assign-id-badge">{{ selectedWorkOrder.id }}</div>
            <div class="assign-title-info">
              <h3>派遣工单</h3>
              <div class="assign-workorder-title">{{ selectedWorkOrder.title }}</div>
            </div>
          </div>
          <button class="assign-close-btn" @click="closeAssignModal">
              <i class="fas fa-times"></i>
            </button>
          </div>
        
        <div class="assign-modal-body">
          <div class="assign-content">
            <!-- 工单信息概览 -->
            <div class="assign-section">
              <div class="section-title">
                <i class="fas fa-info-circle"></i>
                工单信息
              </div>
              <div class="workorder-summary">
                <div class="summary-item">
                  <label><i class="fas fa-file-alt"></i>工单描述</label>
                  <span class="summary-value">{{ selectedWorkOrder.description || '暂无描述' }}</span>
                </div>
                <div class="summary-grid">
                  <div class="summary-item">
                    <label><i class="fas fa-wrench"></i>工单类型</label>
                    <span class="summary-value">{{ selectedWorkOrder.type }}</span>
                  </div>
                  <div class="summary-item">
                    <label><i class="fas fa-flag"></i>优先级</label>
                    <span class="summary-value priority-highlight" :class="getPriorityClass(selectedWorkOrder.priority)">
                      {{ getPriorityText(selectedWorkOrder.priority) }}
                    </span>
                  </div>
                  <div class="summary-item">
                    <label><i class="fas fa-wind"></i>风机编号</label>
                    <span class="summary-value turbine-highlight">{{ selectedWorkOrder.windTurbineId }}</span>
                  </div>
                  <div class="summary-item">
                    <label><i class="fas fa-user-check"></i>报告人</label>
                    <span class="summary-value">{{ selectedWorkOrder.reportedBy }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 技能要求 -->
            <div class="assign-section" v-if="selectedWorkOrder.requiredSkills && selectedWorkOrder.requiredSkills.length">
              <div class="section-title">
                <i class="fas fa-tools"></i>
                所需技能
              </div>
              <div class="required-skills-list">
                <span v-for="skill in selectedWorkOrder.requiredSkills" :key="skill" class="required-skill-tag">
                  <i class="fas fa-check-circle"></i>
                  {{ skill }}
                </span>
              </div>
            </div>

            <!-- 派遣表单 -->
            <div class="assign-section">
              <div class="section-title">
                <i class="fas fa-user-plus"></i>
                派遣设置
              </div>
              <form @submit.prevent="assignWorkOrder" class="assign-form">
              <div class="form-group">
                <label for="assignedTo">派遣人员 *</label>
                  <select 
                    id="assignedTo" 
                    v-model="assignForm.assignedTo" 
                    class="form-control"
                    required
                  >
                  <option value="">请选择人员</option>
                    <option v-for="employee in allEmployees" :key="employee.id" :value="employee.name">
                      {{ employee.name }} - {{ employee.position }} ({{ employee.department }})
                  </option>
                </select>
              </div>
                
              <div class="form-row">
                <div class="form-group">
                  <label for="estimatedStartTime">预计开始时间</label>
                  <input 
                    type="datetime-local" 
                    id="estimatedStartTime" 
                    v-model="assignForm.estimatedStartTime"
                      class="form-control"
                  >
                </div>
                <div class="form-group">
                  <label for="estimatedDuration">预计用时(小时)</label>
                  <input 
                    type="number" 
                    id="estimatedDuration" 
                    placeholder="小时" 
                    v-model="assignForm.estimatedDuration"
                      class="form-control"
                      min="0.5"
                      step="0.5"
                  >
                </div>
              </div>
                
              <div class="form-group">
                <label>所需设备</label>
                  <div class="equipment-grid">
                    <label v-for="equipment in equipmentOptions" :key="equipment" class="equipment-item">
                    <input 
                      type="checkbox" 
                      :value="equipment"
                      v-model="assignForm.equipment"
                    >
                      <span class="equipment-checkmark"></span>
                      <span class="equipment-label">{{ equipment }}</span>
                  </label>
                </div>
              </div>
                
              <div class="form-group">
                  <label for="notes">派遣备注</label>
                <textarea 
                  id="notes" 
                  placeholder="请输入派遣备注..." 
                  rows="3"
                  v-model="assignForm.notes"
                    class="form-control"
                ></textarea>
              </div>
            </form>
          </div>
        </div>
      </div>

        <div class="assign-modal-footer">
          <div class="footer-actions">
            <button 
              type="button" 
              class="btn btn-secondary" 
              @click="closeAssignModal"
              :disabled="isSubmitting"
            >
              <i class="fas fa-times"></i>
              取消
            </button>
            <button 
              type="button" 
              class="btn btn-primary" 
              @click="assignWorkOrder"
              :disabled="isSubmitting"
              :class="{ 'loading': isSubmitting }"
            >
              <i v-if="isSubmitting" class="fas fa-spinner fa-spin"></i>
              <i v-else class="fas fa-user-plus"></i>
              {{ isSubmitting ? '派遣中...' : '确认派遣' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 工单详情模态框 -->
    <div v-if="workOrderDetailModal && selectedWorkOrder" class="modal-overlay" @click="closeDetailModal">
      <div class="modal-content detail-modal" @click.stop>
        <div class="detail-modal-header">
          <div class="detail-header-content">
            <div class="detail-id-badge">{{ selectedWorkOrder.id }}</div>
            <div class="detail-title-info">
              <h3>{{ selectedWorkOrder.title }}</h3>
                <div class="detail-badges">
                <span class="detail-status-badge" :class="getStatusClass(selectedWorkOrder.status)">
                  <i class="fas fa-circle"></i>
                    {{ getStatusText(selectedWorkOrder.status) }}
                  </span>
                <span class="detail-priority-badge" :class="getPriorityClass(selectedWorkOrder.priority)">
                  <i class="fas fa-flag"></i>
                    {{ getPriorityText(selectedWorkOrder.priority) }}
                  </span>
                </div>
              </div>
          </div>
          <button class="detail-close-btn" @click="closeDetailModal">
            <i class="fas fa-times"></i>
          </button>
        </div>
        
        <div class="detail-modal-body">
          <div class="detail-content">
            <!-- 工单描述 -->
            <div class="detail-section">
              <div class="section-title">
                <i class="fas fa-file-alt"></i>
                工单描述
              </div>
              <div class="description-text">
                {{ selectedWorkOrder.description || '暂无描述' }}
              </div>
            </div>

            <!-- 详细信息 -->
            <div class="detail-section">
              <div class="section-title">
                <i class="fas fa-info-circle"></i>
                详细信息
              </div>
              <div class="info-layout">
                <div class="info-row">
                  <div class="info-group">
                    <label>工单类型</label>
                    <span class="info-value">{{ selectedWorkOrder.type }}</span>
                  </div>
                  <div class="info-group">
                    <label>风机编号</label>
                    <span class="info-value turbine-highlight">
                      <i class="fas fa-wind"></i>
                      {{ selectedWorkOrder.windTurbineId }}
                    </span>
                  </div>
                </div>
                <div class="info-row">
                  <div class="info-group">
                    <label>位置</label>
                    <span class="info-value">
                      <i class="fas fa-map-marker-alt"></i>
                      {{ selectedWorkOrder.location || '未指定' }}
                    </span>
                  </div>
                  <div class="info-group">
                    <label>预计工时</label>
                    <span class="info-value">
                      <i class="fas fa-clock"></i>
                      {{ selectedWorkOrder.estimatedHours || 0 }} 小时
                    </span>
                  </div>
                </div>
                <div class="info-row">
                  <div class="info-group">
                    <label>报告人</label>
                    <span class="info-value">
                      <i class="fas fa-user"></i>
                      {{ selectedWorkOrder.reportedBy }}
                    </span>
                  </div>
                  <div class="info-group">
                    <label>创建时间</label>
                    <span class="info-value">
                      <i class="fas fa-calendar-alt"></i>
                      {{ selectedWorkOrder.createdAt }}
                    </span>
                  </div>
                  </div>
              </div>
            </div>

            <!-- 分配信息 -->
            <div class="detail-section" v-if="selectedWorkOrder.assignedTo || selectedWorkOrder.assignedTeam">
              <div class="section-title">
                <i class="fas fa-users"></i>
                分配信息
              </div>
              <div class="info-layout">
                <div class="info-row" v-if="selectedWorkOrder.assignedTo || selectedWorkOrder.assignedTeam">
                  <div class="info-group" v-if="selectedWorkOrder.assignedTo">
                    <label>派遣人员</label>
                    <span class="info-value assigned-highlight">
                      <i class="fas fa-user"></i>
                      {{ selectedWorkOrder.assignedTo }}
                    </span>
                  </div>
                  <div class="info-group" v-if="selectedWorkOrder.assignedTeam">
                    <label>派遣小组</label>
                    <span class="info-value assigned-highlight">
                      <i class="fas fa-users"></i>
                      {{ selectedWorkOrder.assignedTeam }}
                    </span>
                  </div>
                </div>
                <div class="info-row" v-if="selectedWorkOrder.progress !== undefined">
                  <div class="info-group full-width">
                    <label>完成进度</label>
                    <div class="progress-wrapper">
                      <div class="progress-bar">
                        <div class="progress-fill" :style="{ width: selectedWorkOrder.progress + '%' }"></div>
              </div>
                      <span class="progress-text">{{ selectedWorkOrder.progress }}%</span>
              </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 技能要求 -->
            <div class="detail-section" v-if="selectedWorkOrder.requiredSkills && selectedWorkOrder.requiredSkills.length">
              <div class="section-title">
                <i class="fas fa-tools"></i>
                技能要求
              </div>
                <div class="skills-list">
                <span 
                  v-for="skill in selectedWorkOrder.requiredSkills" 
                  :key="skill" 
                  class="skill-tag"
                >
                  <i class="fas fa-check-circle"></i>
                    {{ skill }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        
        <div class="detail-modal-footer">
          <div class="footer-actions">
            <button type="button" class="btn btn-secondary" @click="closeDetailModal">
              <i class="fas fa-times"></i>
              关闭
            </button>
            <button 
              v-if="selectedWorkOrder.status === 'pending'" 
              type="button" 
              class="btn btn-primary" 
              @click="openAssignModal(selectedWorkOrder)"
            >
              <i class="fas fa-user-plus"></i>
              派遣工单
            </button>
            <button 
              v-if="selectedWorkOrder.status === 'in-progress'" 
              type="button" 
              class="btn btn-success" 
              @click="updateProgress(selectedWorkOrder.id, 100)"
            >
              <i class="fas fa-check"></i>
              标记完成
            </button>
          </div>
          </div>
        </div>
      </div>

      <!-- 通知组件 -->
      <div class="notifications-container">
        <transition-group name="notification" tag="div">
          <div 
            v-for="notification in notifications" 
            :key="notification.id"
            class="notification"
            :class="notification.type"
          >
            <div class="notification-content">
              <i class="notification-icon" :class="{
                'fas fa-check-circle': notification.type === 'success',
                'fas fa-exclamation-triangle': notification.type === 'warning',
                'fas fa-times-circle': notification.type === 'error',
                'fas fa-info-circle': notification.type === 'info'
              }"></i>
              <span class="notification-message">{{ notification.message }}</span>
            </div>
            <button class="notification-close" @click="removeNotification(notification.id)">
              <i class="fas fa-times"></i>
            </button>
          </div>
        </transition-group>
    </div>
  </div>
</template>

<style scoped>
@import '@/assets/css/ai-prediction.css';

/* 强制应用工单卡片尺寸 */
.workorder-card {
  height: 44px !important;
  min-height: 44px !important;
  max-height: 44px !important;
  padding: 10px 14px !important;
  font-size: 13px !important;
  background: #ffffff !important;
  border-radius: 6px !important;
  box-shadow: 0 1px 3px rgba(78,140,255,0.06) !important;
  border: 1px solid #e8f0ff !important;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
  overflow: hidden;
  display: flex !important;
  align-items: center !important;
  gap: 12px !important;
  width: 100% !important;
  margin-bottom: 0 !important;
}

.workorder-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 4px;
  height: 100%;
  background: linear-gradient(180deg, #4e8cff, #2563eb);
  transform: scaleY(0);
  transform-origin: top;
  transition: transform 0.3s ease;
}

.workorder-card:hover::before {
  transform: scaleY(1);
}

.workorder-card:hover {
  transform: translateX(4px);
  box-shadow: 0 4px 16px rgba(78,140,255,0.08);
  border-color: #b3d4ff;
}

.workorder-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0;
  min-width: 160px;
  background: transparent !important;
}

.workorder-id {
  font-size: 11px;
  font-weight: 600;
  color: #4e8cff;
  background: #f0f6ff;
  padding: 2px 6px;
  border-radius: 10px;
}

.workorder-priority {
  padding: 2px 6px;
  border-radius: 10px;
  font-size: 10px;
  font-weight: 500;
  white-space: nowrap;
}

.priority-low {
  background: #f3f4f6;
  color: #6b7280;
}

.priority-medium {
  background: #fef3c7;
  color: #d97706;
}

.priority-high {
  background: #fee2e2;
  color: #dc2626;
}

.priority-urgent {
  background: #fecaca;
  color: #991b1b;
}

.workorder-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  background: transparent !important;
}

.workorder-title {
  font-size: 14px !important;
  font-weight: 600;
  color: #1e293b;
  margin: 0 !important;
  line-height: 1.2;
  background: transparent !important;
}

.workorder-description {
  font-size: 12px !important;
  color: #64748b;
  margin: 0 !important;
  line-height: 1.3;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  background: transparent !important;
}

.workorder-details {
  display: flex;
  gap: 12px;
  background: transparent !important;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px !important;
  color: #8a98b3;
  background: transparent !important;
}

.detail-item i {
  font-size: 10px;
  color: #94a3b8;
}

.workorder-status {
  display: flex;
  align-items: center;
  gap: 8px;
  background: transparent !important;
}

.status-badge {
  padding: 3px 6px;
  border-radius: 10px;
  font-size: 10px;
  font-weight: 500;
  white-space: nowrap;
}

.status-pending {
  background: #e8f0ff;
  color: #4e8cff;
}

.status-in-progress {
  background: #fff7e0;
  color: #f7b500;
}

.status-completed {
  background: #e6f9f0;
  color: #1abc9c;
}

.status-cancelled {
  background: #ffe6e6;
  color: #e74c3c;
}

.assigned-info {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px !important;
  color: #6b7a99;
  background: transparent !important;
}

.assigned-info i {
  font-size: 10px;
  color: #94a3b8;
}

.workorder-actions {
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.2s ease;
  background: transparent !important;
}

.workorder-card:hover .workorder-actions {
  opacity: 1;
}

.action-btn {
  width: 28px !important;
  height: 28px !important;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px !important;
  transition: all 0.2s ease;
}

.assign-btn {
  background: #e0f2fe;
  color: #0891b2;
}

.assign-btn:hover {
  background: #0891b2;
  color: white;
}

.complete-btn {
  background: #dcfce7;
  color: #16a34a;
}

.complete-btn:hover {
  background: #16a34a;
  color: white;
}

.delete-btn {
  background: #fee2e2;
  color: #dc2626;
}

.delete-btn:hover {
  background: #dc2626;
  color: white;
}

/* 新增样式 - 与AI页面保持一致 */
.stats-grid-mini {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 16px;
}

.stat-card-mini {
  background: #f8fafc;
  border-radius: 8px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  border: 1px solid #e2e8f0;
  transition: all 0.2s ease;
}

.stat-card-mini:hover {
  background: #f1f5f9;
  border-color: #cbd5e1;
}

.stat-icon-mini {
  width: 40px;
  height: 40px;
  border-radius: 6px;
  background: linear-gradient(135deg, #4e8cff, #2563eb);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 16px;
}

.stat-content-mini {
  flex: 1;
}

.stat-value-mini {
  font-size: 20px;
  font-weight: 600;
  color: #1e293b;
  line-height: 1;
}

.stat-label-mini {
  font-size: 12px;
  color: #64748b;
  margin-top: 2px;
}

.filter-controls {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.search-box-mini {
  position: relative;
}

.search-box-mini i {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #64748b;
  font-size: 14px;
}

.search-box-mini input {
  width: 100%;
  padding: 10px 12px 10px 36px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  font-size: 14px;
  background: white;
  color: #1e293b;
  transition: all 0.2s ease;
}

.search-box-mini input:focus {
  outline: none;
  border-color: #4e8cff;
  box-shadow: 0 0 0 2px rgba(78, 140, 255, 0.1);
}

.filter-group-mini {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.filter-group-mini label {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
}

.filter-group-mini select {
  padding: 10px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  font-size: 14px;
  background: white;
  color: #1e293b;
  transition: all 0.2s ease;
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
  background-position: right 8px center;
  background-repeat: no-repeat;
  background-size: 14px;
  padding-right: 32px;
}

.filter-group-mini select:focus {
  outline: none;
  border-color: #4e8cff;
  box-shadow: 0 0 0 2px rgba(78, 140, 255, 0.1);
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%234e8cff' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
  background-position: right 8px center;
  background-repeat: no-repeat;
  background-size: 14px;
}

.filter-group-mini select:hover {
  border-color: #cbd5e1;
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%234e8cff' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
  background-position: right 8px center;
  background-repeat: no-repeat;
  background-size: 14px;
}

/* 针对Firefox和IE的特殊处理 */
.filter-group-mini select::-moz-focus-inner {
  border: 0;
}

.filter-group-mini select::-ms-expand {
  display: none;
}

/* 模态框中的选择框样式统一 */
.modal-body select {
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
  background-position: right 12px center;
  background-repeat: no-repeat;
  background-size: 16px;
  padding-right: 40px;
}

.modal-body select:focus {
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%234e8cff' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
  background-position: right 12px center;
  background-repeat: no-repeat;
  background-size: 16px;
}

.modal-body select:hover {
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%234e8cff' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
  background-position: right 12px center;
  background-repeat: no-repeat;
  background-size: 16px;
}

.modal-body select::-moz-focus-inner {
  border: 0;
}

.modal-body select::-ms-expand {
  display: none;
}

/* 确保所有其他样式的完整性 */
.filter-actions {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}

.btn-mini {
  padding: 8px 12px;
  border: none;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 6px;
}

.btn-mini.btn-primary {
  background: linear-gradient(135deg, #4e8cff, #2563eb);
  color: white;
}

.btn-mini.btn-primary:hover {
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  transform: translateY(-1px);
}

.btn-mini.btn-secondary {
  background: #f8fafc;
  color: #64748b;
  border: 1px solid #e2e8f0;
}

.btn-mini.btn-secondary:hover {
  background: #f1f5f9;
  color: #4e8cff;
  border-color: #cbd5e1;
}

.operation-controls {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.operation-btn {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 14px;
  color: #374151;
}

.operation-btn:hover {
  background: #f1f5f9;
  border-color: #cbd5e1;
  color: #4e8cff;
  transform: translateY(-1px);
}

.operation-btn i {
  font-size: 16px;
  width: 20px;
  text-align: center;
}

/* 通知系统样式 */
.notifications-container {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 2000;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.notification {
  background: white;
  border-radius: 12px;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
  border-left: 4px solid;
  padding: 16px 20px;
  min-width: 320px;
  max-width: 400px;
  display: flex;
  align-items: center;
  gap: 12px;
  backdrop-filter: blur(10px);
  animation: notificationSlideIn 0.3s ease;
}

.notification.success {
  border-left-color: #10b981;
  background: linear-gradient(135deg, #ffffff 0%, #f0fdf4 100%);
}

.notification.warning {
  border-left-color: #f59e0b;
  background: linear-gradient(135deg, #ffffff 0%, #fffbeb 100%);
}

.notification.error {
  border-left-color: #ef4444;
  background: linear-gradient(135deg, #ffffff 0%, #fef2f2 100%);
}

.notification.info {
  border-left-color: #3b82f6;
  background: linear-gradient(135deg, #ffffff 0%, #eff6ff 100%);
}

.notification-content {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10px;
}

.notification-icon {
  font-size: 18px;
  flex-shrink: 0;
}

.notification.success .notification-icon {
  color: #10b981;
}

.notification.warning .notification-icon {
  color: #f59e0b;
}

.notification.error .notification-icon {
  color: #ef4444;
}

.notification.info .notification-icon {
  color: #3b82f6;
}

.notification-message {
  color: #374151;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.4;
}

.notification-close {
  background: rgba(0, 0, 0, 0.05);
  border: none;
  color: #6b7280;
  cursor: pointer;
  padding: 6px;
  border-radius: 6px;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  flex-shrink: 0;
}

.notification-close:hover {
  background: rgba(0, 0, 0, 0.1);
  color: #374151;
  transform: scale(1.1);
}

/* 通知动画 */
@keyframes notificationSlideIn {
  from {
    opacity: 0;
    transform: translateX(100%) scale(0.9);
  }
  to {
    opacity: 1;
    transform: translateX(0) scale(1);
  }
}

.notification-enter-active,
.notification-leave-active {
  transition: all 0.3s ease;
}

.notification-enter-from {
  opacity: 0;
  transform: translateX(100%) scale(0.9);
}

.notification-leave-to {
  opacity: 0;
  transform: translateX(100%) scale(0.9);
}

/* 详情页面样式补充 */
.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
  padding: 20px;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-radius: 12px;
  border: 1px solid #e2e8f0;
}

.detail-header h2 {
  margin: 0;
  color: #1e293b;
  font-size: 24px;
  font-weight: 600;
}

.detail-badges {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.priority-badge {
  padding: 6px 12px;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 500;
  border: 1px solid;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.info-item {
  background: #fafbfc;
  padding: 16px;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  transition: all 0.2s ease;
}

.info-item:hover {
  background: white;
  border-color: #cbd5e1;
  transform: translateY(-1px);
}

.info-item label {
  display: block;
  font-size: 12px;
  color: #6b7280;
  font-weight: 500;
  margin-bottom: 6px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.info-item span {
  font-size: 14px;
  color: #1e293b;
  font-weight: 500;
}

.detail-description h4,
.detail-skills h4 {
  margin: 0 0 16px 0;
  color: #1e293b;
  font-size: 18px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}

.detail-description h4::before,
.detail-skills h4::before {
  content: '';
  width: 4px;
  height: 20px;
  background: linear-gradient(135deg, #4e8cff, #2563eb);
  border-radius: 2px;
}

.detail-description p {
  margin: 0;
  color: #64748b;
  line-height: 1.6;
  font-size: 14px;
}

.skills-list {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

/* 响应式通知 */
@media (max-width: 768px) {
  .notifications-container {
    left: 20px;
    right: 20px;
  }
  
  .notification {
    min-width: auto;
    max-width: none;
  }
  
  .info-grid {
    grid-template-columns: 1fr;
  }
  
  .detail-header {
    flex-direction: column;
    gap: 16px;
    text-align: center;
  }
  
  .detail-badges {
    justify-content: center;
  }
}

/* 滚动条样式 */
.modal-body::-webkit-scrollbar {
  width: 6px;
}

.modal-body::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 3px;
}

.modal-body::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}

.modal-body::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

/* 加载状态优化 */
.btn-primary.loading {
  position: relative;
  overflow: hidden;
}

.btn-primary.loading::after {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  animation: shimmer 1.5s infinite;
}

@keyframes shimmer {
  0% {
    left: -100%;
  }
  100% {
    left: 100%;
  }
}

/* 表单聚焦状态增强 */
.form-group:focus-within label {
  color: #4e8cff;
  transform: translateY(-1px);
  transition: all 0.2s ease;
}


/* 工单信息卡片增强 */
.workorder-info {
  position: relative;
  overflow: hidden;
}

.workorder-info::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #4e8cff, #2563eb, #1d4ed8);
}

/* 技能标签悬停效果 */
.skill-tag {
  position: relative;
  overflow: hidden;
}

.skill-tag::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
  transition: left 0.5s ease;
}

.skill-tag:hover::before {
  left: 100%;
}

/* 恢复重要的表单样式 */
.form-group {
  margin-bottom: 24px;
  position: relative;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  color: #374151;
  font-size: 14px;
  font-weight: 500;
  letter-spacing: 0.025em;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 12px 16px;
  border: 2px solid #e2e8f0;
  border-radius: 10px;
  font-size: 14px;
  color: #1e293b;
  background: #fafbfc;
  transition: all 0.3s ease;
  box-sizing: border-box;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #4e8cff;
  background: white;
  box-shadow: 0 0 0 4px rgba(78, 140, 255, 0.1);
  transform: translateY(-1px);
}

.form-group input:hover,
.form-group select:hover,
.form-group textarea:hover {
  border-color: #cbd5e1;
  background: white;
}

.form-group input.error,
.form-group select.error,
.form-group textarea.error {
  border-color: #ef4444;
  background: #fef2f2;
  box-shadow: 0 0 0 4px rgba(239, 68, 68, 0.1);
}

.form-group textarea {
  resize: vertical;
  min-height: 90px;
  font-family: inherit;
  line-height: 1.5;
}

/* 表单行布局 */
.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 24px;
}

.form-row .form-group {
  margin-bottom: 0;
}

/* 字符计数样式 */
.char-count {
  position: absolute;
  right: 12px;
  bottom: -20px;
  font-size: 11px;
  color: #94a3b8;
  background: white;
  padding: 2px 4px;
  border-radius: 4px;
}

/* 错误消息样式 */
.error-message {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #ef4444;
  font-size: 12px;
  margin-top: 6px;
  padding: 6px 12px;
  background: #fef2f2;
  border-radius: 6px;
  border-left: 3px solid #ef4444;
  animation: errorSlideIn 0.3s ease;
}

.error-message::before {
  content: '⚠';
  font-size: 14px;
}

/* 字段提示样式 */
.field-hint {
  color: #6b7280;
  font-size: 12px;
  margin-top: 6px;
  padding: 6px 12px;
  background: #f8fafc;
  border-radius: 6px;
  border-left: 3px solid #4e8cff;
  display: flex;
  align-items: center;
  gap: 6px;
}

.field-hint::before {
  content: '💡';
  font-size: 12px;
}

/* 复选框组样式 */
.checkbox-group {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px;
  margin-top: 12px;
  padding: 20px;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-radius: 12px;
  border: 1px solid #e2e8f0;
}

.checkbox-item {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  padding: 14px 16px;
  border-radius: 10px;
  transition: all 0.3s ease;
  user-select: none;
  background: white;
  border: 2px solid #e2e8f0;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.02);
  position: relative;
  overflow: hidden;
}

.checkbox-item::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 4px;
  height: 100%;
  background: linear-gradient(180deg, #4e8cff, #2563eb);
  transform: scaleY(0);
  transform-origin: top;
  transition: transform 0.3s ease;
}

.checkbox-item:hover {
  background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
  border-color: #4e8cff;
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(78, 140, 255, 0.15);
}

.checkbox-item:hover::before {
  transform: scaleY(1);
}

.checkbox-item input[type="checkbox"] {
  appearance: none;
  width: 20px;
  height: 20px;
  border: 2px solid #cbd5e1;
  border-radius: 6px;
  background: white;
  position: relative;
  cursor: pointer;
  transition: all 0.3s ease;
  flex-shrink: 0;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.05);
}

.checkbox-item:hover input[type="checkbox"] {
  border-color: #4e8cff;
  box-shadow: 0 0 0 3px rgba(78, 140, 255, 0.1);
}

.checkbox-item input[type="checkbox"]:checked {
  background: linear-gradient(135deg, #4e8cff, #2563eb);
  border-color: #2563eb;
  transform: scale(1.1);
  box-shadow: 0 4px 12px rgba(78, 140, 255, 0.3);
}

.checkbox-item input[type="checkbox"]:checked::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 6px;
  width: 6px;
  height: 10px;
  border: solid white;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
  animation: skillCheckmark 0.3s ease;
}

@keyframes skillCheckmark {
  0% {
    opacity: 0;
    transform: rotate(45deg) scale(0.5);
  }
  50% {
    opacity: 1;
    transform: rotate(45deg) scale(1.2);
  }
  100% {
    opacity: 1;
    transform: rotate(45deg) scale(1);
  }
}

.checkbox-item input[type="checkbox"]:checked ~ span {
  color: #2563eb;
  font-weight: 600;
}

.checkbox-item span {
  font-size: 14px;
  color: #374151;
  font-weight: 500;
  transition: all 0.3s ease;
  line-height: 1.4;
}

.checkbox-item:hover span {
  color: #4e8cff;
}

/* 选中状态的技能项样式 */
.checkbox-item:has(input[type="checkbox"]:checked) {
  background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
  border-color: #4e8cff;
  box-shadow: 0 4px 12px rgba(78, 140, 255, 0.2);
}

.checkbox-item:has(input[type="checkbox"]:checked)::before {
  transform: scaleY(1);
}

/* 表单操作按钮样式 */
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid #e2e8f0;
}

.form-actions .btn {
  padding: 12px 24px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s ease;
  border: none;
  cursor: pointer;
  min-width: 120px;
  justify-content: center;
}

.form-actions .btn-secondary {
  background: #f1f5f9;
  color: #64748b;
  border: 1px solid #e2e8f0;
}

.form-actions .btn-secondary:hover {
  background: #e2e8f0;
  color: #475569;
  transform: translateY(-1px);
}

.form-actions .btn-primary {
  background: linear-gradient(135deg, #4e8cff, #2563eb);
  color: white;
  box-shadow: 0 4px 12px rgba(78, 140, 255, 0.3);
}

.form-actions .btn-primary:hover {
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(78, 140, 255, 0.4);
}

.form-actions .btn-primary:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none;
}

.form-actions .btn-primary.loading {
  background: linear-gradient(135deg, #94a3b8, #64748b);
  cursor: not-allowed;
}

.form-actions .btn i {
  font-size: 14px;
}

.form-actions .btn .fa-spinner {
  animation: spin 1s linear infinite;
}

/* 必填字段标识 */
.form-group label[for] {
  position: relative;
}

.form-group:has(input[required]) label::after,
.form-group:has(select[required]) label::after {
  content: ' *';
  color: #ef4444;
  font-weight: 600;
}

/* 工单详情样式 */
.workorder-info {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 24px;
  border: 1px solid #e2e8f0;
}

.workorder-info h4 {
  margin: 0 0 12px 0;
  color: #1e293b;
  font-size: 18px;
  font-weight: 600;
}

.workorder-info p {
  margin: 0 0 16px 0;
  color: #64748b;
  font-size: 14px;
  line-height: 1.6;
}

.required-skills {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.required-skills strong {
  color: #374151;
  font-size: 14px;
}

.skill-tag {
  background: linear-gradient(135deg, #e0f2fe, #bae6fd);
  color: #0891b2;
  padding: 6px 12px;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 500;
  border: 1px solid #bae6fd;
  transition: all 0.2s ease;
}

.skill-tag:hover {
  background: linear-gradient(135deg, #bae6fd, #7dd3fc);
  transform: translateY(-1px);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .modal-content {
    width: 95%;
    max-height: 95vh;
  }
  
  .modal-header {
    padding: 20px;
  }
  
  .create-form {
    padding: 20px;
  }
  
  .form-row {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  .checkbox-group {
    grid-template-columns: 1fr;
  }
  
  .form-actions {
    flex-direction: column;
    gap: 8px;
  }
  
  .form-actions .btn {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .modal-header h3 {
    font-size: 18px;
  }
  
  .form-group input,
  .form-group select,
  .form-group textarea {
    padding: 10px 14px;
    font-size: 16px; /* 防止iOS缩放 */
  }
}

/* 分页控件样式 */
.pagination-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20px;
  padding: 10px;
  background: #f8fafc;
  border-radius: 10px;
}

.pagination-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 10px;
}

.pagination-btn {
  padding: 8px 12px;
  border: none;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 6px;
}

.pagination-btn:hover {
  background: #e2e8f0;
}

.pagination-btn.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-numbers {
  display: flex;
  align-items: center;
  gap: 10px;
}

.pagination-number {
  padding: 8px 12px;
  border: none;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 6px;
}

.pagination-number.active {
  background: #4e8cff;
  color: white;
}

.items-per-page {
  padding: 8px 12px;
  border: none;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 6px;
}

/* 加载状态样式 */
.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 300px;
  background: #f8fafc;
  border-radius: 12px;
  margin: 20px 0;
}

.loading-spinner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  color: #6b7280;
}

.loading-spinner i {
  font-size: 24px;
  color: #4e8cff;
}

.loading-spinner span {
  font-size: 14px;
  font-weight: 500;
}

/* 空状态样式 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  background: #f8fafc;
  border-radius: 12px;
  margin: 20px 0;
  padding: 40px;
  text-align: center;
}

.empty-icon {
  font-size: 48px;
  color: #cbd5e1;
  margin-bottom: 20px;
}

.empty-text h3 {
  color: #374151;
  margin-bottom: 8px;
  font-size: 18px;
  font-weight: 600;
}

.empty-text p {
  color: #6b7280;
  margin-bottom: 24px;
  font-size: 14px;
}

.empty-action-btn {
  padding: 12px 24px;
  background: linear-gradient(135deg, #4e8cff, #3b82f6);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 8px;
}

.empty-action-btn:hover {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

/* 工单详情模态框样式 */
.detail-modal {
  max-width: 800px !important;
  width: 90% !important;
  max-height: 90vh !important;
  border-radius: 20px !important;
  overflow: hidden;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.15) !important;
  background: white;
  display: flex;
  flex-direction: column;
}

.detail-modal-header {
  background: linear-gradient(135deg, #4e8cff 0%, #2563eb 100%);
  padding: 24px 32px;
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  position: relative;
}

.detail-header-content {
  display: flex;
  align-items: center;
  gap: 20px;
  flex: 1;
}

.detail-id-badge {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.5px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  white-space: nowrap;
  backdrop-filter: blur(10px);
}

.detail-title-info {
  flex: 1;
}

.detail-title-info h3 {
  margin: 0 0 12px 0;
  color: white;
  font-size: 22px;
  font-weight: 600;
  line-height: 1.3;
}

.detail-badges {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.detail-status-badge,
.detail-priority-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
  background: rgba(255, 255, 255, 0.15);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
  backdrop-filter: blur(10px);
}

.detail-status-badge i,
.detail-priority-badge i {
  font-size: 8px;
}

.detail-close-btn {
  width: 40px;
  height: 40px;
  border: none;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.1);
  color: white;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.detail-close-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: scale(1.05);
}

.detail-modal-body {
  flex: 1;
  padding: 0;
  overflow-y: auto;
}

.detail-content {
  padding: 32px;
}

.detail-section {
  margin-bottom: 32px;
}

.detail-section:last-child {
  margin-bottom: 0;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
  color: #1e293b;
  font-size: 18px;
  font-weight: 600;
  padding-bottom: 12px;
  border-bottom: 2px solid #e2e8f0;
}

.section-title i {
  color: #4e8cff;
  font-size: 16px;
}

.description-text {
  color: #64748b;
  font-size: 15px;
  line-height: 1.7;
  padding: 20px;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-radius: 12px;
  border: 1px solid #e2e8f0; /* 替换 border-left */
  min-height: 60px;
  margin-top: 4px;
}

.info-layout {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.info-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  align-items: start;
}

.info-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.info-group.full-width {
  grid-column: 1 / -1;
}

.info-group label {
  color: #6b7280;
  font-size: 13px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.info-value {
  color: #1e293b;
  font-size: 15px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  transition: all 0.2s ease;
}

.info-value:hover {
  background: white;
  border-color: #cbd5e1;
}

.info-value i {
  color: #94a3b8;
  font-size: 14px;
}

.info-value.turbine-highlight {
  color: #4e8cff;
  font-weight: 600;
  background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
  border-color: #bfdbfe;
}

.info-value.turbine-highlight i {
  color: #4e8cff;
}

.info-value.assigned-highlight {
  color: #16a34a;
  background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
  border-color: #bbf7d0;
}

.info-value.assigned-highlight i {
  color: #16a34a;
}

.progress-wrapper {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 16px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.progress-bar {
  flex: 1;
  height: 10px;
  background: #e2e8f0;
  border-radius: 5px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #4e8cff, #2563eb);
  transition: width 0.3s ease;
  border-radius: 5px;
}

.progress-text {
  color: #1e293b;
  font-size: 14px;
  font-weight: 600;
  min-width: 40px;
}

.skills-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 4px;
}

.skill-tag {
  display: flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(135deg, #e0f2fe, #bae6fd);
  color: #0891b2;
  padding: 10px 16px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
  border: 1px solid #bae6fd;
  transition: all 0.2s ease;
}

.skill-tag:hover {
  background: linear-gradient(135deg, #bae6fd, #7dd3fc);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(8, 145, 178, 0.2);
}

.skill-tag i {
  font-size: 12px;
  color: #0891b2;
}

.detail-modal-footer {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  padding: 24px 32px;
  border-top: 1px solid #e2e8f0;
}

.footer-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.footer-actions .btn {
  padding: 12px 24px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s ease;
  border: none;
  cursor: pointer;
  min-width: 120px;
  justify-content: center;
}

.footer-actions .btn-secondary {
  background: #f1f5f9;
  color: #64748b;
  border: 1px solid #e2e8f0;
}

.footer-actions .btn-secondary:hover {
  background: #e2e8f0;
  color: #475569;
  transform: translateY(-1px);
}

.footer-actions .btn-primary {
  background: linear-gradient(135deg, #4e8cff, #2563eb);
  color: white;
  box-shadow: 0 4px 12px rgba(78, 140, 255, 0.3);
}

.footer-actions .btn-primary:hover {
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(78, 140, 255, 0.4);
}

.footer-actions .btn-success {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
}

.footer-actions .btn-success:hover {
  background: linear-gradient(135deg, #059669, #047857);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(16, 185, 129, 0.4);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .detail-modal {
    width: 95% !important;
    max-height: 95vh !important;
  }
  
  .detail-modal-header {
    padding: 20px;
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .detail-header-content {
    width: 100%;
    flex-direction: column;
    gap: 16px;
  }
  
  .detail-close-btn {
    position: absolute;
    top: 16px;
    right: 16px;
  }
  
  .detail-content {
    padding: 24px;
  }
  
  .info-row {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  .detail-modal-footer {
    padding: 16px 20px;
  }
  
  .footer-actions {
    flex-direction: column;
    gap: 8px;
  }
  
  .footer-actions .btn {
    width: 100%;
  }
  
  .detail-title-info h3 {
    font-size: 20px;
  }
  
  .section-title {
    font-size: 16px;
  }
}

@media (max-width: 480px) {
  .detail-modal {
    width: 100% !important;
    height: 100vh !important;
    max-height: 100vh !important;
    border-radius: 0 !important;
  }
  
  .detail-badges {
    flex-direction: column;
    gap: 6px;
  }
  
  .skills-container {
    gap: 6px;
  }
  
  .skill-chip {
    font-size: 11px;
    padding: 6px 10px;
  }
}

/* 派遣工单模态框样式 */
.assign-modal {
  max-width: 700px !important;
  width: 90% !important;
  max-height: 90vh !important;
  border-radius: 20px !important;
  overflow: hidden;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.15) !important;
  background: white;
  display: flex;
  flex-direction: column;
}

.assign-modal-header {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  padding: 24px 32px;
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  position: relative;
}

.assign-header-content {
  display: flex;
  align-items: center;
  gap: 20px;
  flex: 1;
}

.assign-id-badge {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.5px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  white-space: nowrap;
  backdrop-filter: blur(10px);
}

.assign-title-info {
  flex: 1;
}

.assign-title-info h3 {
  margin: 0 0 8px 0;
  color: white;
  font-size: 22px;
  font-weight: 600;
  line-height: 1.3;
}

.assign-workorder-title {
  color: rgba(255, 255, 255, 0.9);
  font-size: 14px;
  font-weight: 500;
}

.assign-close-btn {
  width: 40px;
  height: 40px;
  border: none;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.1);
  color: white;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.assign-close-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: scale(1.05);
}

.assign-modal-body {
  flex: 1;
  padding: 0;
  overflow-y: auto;
}

.assign-content {
  padding: 32px;
}

.assign-section {
  margin-bottom: 32px;
}

.assign-section:last-child {
  margin-bottom: 0;
}

.workorder-summary {
  background: #ffffff;
  border-radius: 12px;
  padding: 24px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
  margin-top: 4px;
}

.summary-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 0;
}

.summary-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-top: 16px;
}

.summary-grid .summary-item {
  background-color: #f9fafb;
  padding: 16px;
  border-radius: 8px;
  border: 1px solid #f3f4f6;
}

.summary-item label {
  color: #4b5563;
  font-size: 14px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 8px;
  text-transform: none;
  letter-spacing: normal;
}

.summary-item label i {
  color: #6b7280;
  width: 16px;
  text-align: center;
  font-size: 14px;
}

.summary-value {
  color: #1f2937;
  font-size: 15px;
  font-weight: 600;
  padding-left: 24px;
}

.summary-value.priority-highlight {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  display: inline-block;
  width: fit-content;
  padding-left: 8px;
}

.summary-value.priority-highlight.priority-urgent {
  background: linear-gradient(135deg, #fecaca, #fca5a5);
  color: #991b1b;
}

.summary-value.priority-highlight.priority-high {
  background: linear-gradient(135deg, #fed7d7, #feb2b2);
  color: #dc2626;
}

.summary-value.priority-highlight.priority-medium {
  background: linear-gradient(135deg, #fef3c7, #fde68a);
  color: #d97706;
}

.summary-value.priority-highlight.priority-low {
  background: linear-gradient(135deg, #f3f4f6, #e5e7eb);
  color: #6b7280;
}

.summary-value.turbine-highlight {
  color: #2563eb;
  font-weight: 600;
}

@media (max-width: 768px) {
  .summary-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }
}

.required-skills-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 4px;
}

.required-skill-tag {
  display: flex;
  align-items: center;
  gap: 6px;
  background: linear-gradient(135deg, #fef3c7, #fde68a);
  color: #d97706;
  padding: 8px 12px;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 500;
  border: 1px solid #fde68a;
}

.required-skill-tag i {
  font-size: 10px;
  color: #d97706;
}

.assign-form {
  margin-top: 4px;
}

.assign-form .form-group {
  margin-bottom: 24px;
}

.assign-form .form-group label {
  display: block;
  margin-bottom: 8px;
  color: #374151;
  font-size: 14px;
  font-weight: 500;
  letter-spacing: 0.025em;
}

.assign-form .form-control {
  width: 100%;
  padding: 12px 16px;
  border: 2px solid #e2e8f0;
  border-radius: 10px;
  font-size: 14px;
  color: #1e293b;
  background: #fafbfc;
  transition: all 0.3s ease;
  box-sizing: border-box;
}

.assign-form .form-control:focus {
  outline: none;
  border-color: #10b981;
  background: white;
  box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.1);
  transform: translateY(-1px);
}

.assign-form .form-control:hover {
  border-color: #cbd5e1;
  background: white;
}

.assign-form .form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 24px;
}

.assign-form .form-row .form-group {
  margin-bottom: 0;
}

.assign-form textarea.form-control {
  resize: vertical;
  min-height: 90px;
  font-family: inherit;
  line-height: 1.5;
}

.equipment-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px;
  margin-top: 12px;
  padding: 20px;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-radius: 12px;
  border: 1px solid #e2e8f0;
}

.equipment-item {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  padding: 14px 16px;
  border-radius: 10px;
  transition: all 0.3s ease;
  user-select: none;
  background: white;
  border: 2px solid #e2e8f0;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.02);
  position: relative;
  overflow: hidden;
}

.equipment-item::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 4px;
  height: 100%;
  background: linear-gradient(180deg, #10b981, #059669);
  transform: scaleY(0);
  transform-origin: top;
  transition: transform 0.3s ease;
}

.equipment-item:hover {
  background: linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%);
  border-color: #10b981;
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(16, 185, 129, 0.15);
}

.equipment-item:hover::before {
  transform: scaleY(1);
}

.equipment-item input[type="checkbox"] {
  display: none;
}

.equipment-checkmark {
  width: 20px;
  height: 20px;
  border: 2px solid #cbd5e1;
  border-radius: 6px;
  background: white;
  position: relative;
  transition: all 0.3s ease;
  flex-shrink: 0;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.05);
}

.equipment-item:hover .equipment-checkmark {
  border-color: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
}

.equipment-item input[type="checkbox"]:checked + .equipment-checkmark {
  background: linear-gradient(135deg, #10b981, #059669);
  border-color: #059669;
  transform: scale(1.1);
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
}

.equipment-item input[type="checkbox"]:checked + .equipment-checkmark::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 6px;
  width: 6px;
  height: 10px;
  border: solid white;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
  animation: checkmark 0.3s ease;
}

@keyframes checkmark {
  0% {
    opacity: 0;
    transform: rotate(45deg) scale(0.5);
  }
  50% {
    opacity: 1;
    transform: rotate(45deg) scale(1.2);
  }
  100% {
    opacity: 1;
    transform: rotate(45deg) scale(1);
  }
}

.equipment-item input[type="checkbox"]:checked ~ .equipment-label {
  color: #059669;
  font-weight: 600;
}

.equipment-label {
  font-size: 14px;
  color: #374151;
  font-weight: 500;
  transition: all 0.3s ease;
  line-height: 1.4;
}

.equipment-item:hover .equipment-label {
  color: #10b981;
}

/* 选中状态的设备项样式 */
.equipment-item:has(input[type="checkbox"]:checked) {
  background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%);
  border-color: #10b981;
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.2);
}

.equipment-item:has(input[type="checkbox"]:checked)::before {
  transform: scaleY(1);
}

.assign-modal-footer {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  padding: 24px 32px;
  border-top: 1px solid #e2e8f0;
}

.assign-modal-footer .footer-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.assign-modal-footer .btn {
  padding: 12px 24px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s ease;
  border: none;
  cursor: pointer;
  min-width: 120px;
  justify-content: center;
}

.assign-modal-footer .btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.assign-modal-footer .btn-secondary {
  background: #f1f5f9;
  color: #64748b;
  border: 1px solid #e2e8f0;
}

.assign-modal-footer .btn-secondary:hover:not(:disabled) {
  background: #e2e8f0;
  color: #475569;
  transform: translateY(-1px);
}

.assign-modal-footer .btn-primary {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
}

.assign-modal-footer .btn-primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #059669, #047857);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(16, 185, 129, 0.4);
}

.assign-modal-footer .btn-primary.loading {
  background: linear-gradient(135deg, #94a3b8, #64748b);
  cursor: not-allowed;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .assign-modal {
    width: 95% !important;
    max-height: 95vh !important;
  }
  
  .assign-modal-header {
    padding: 20px;
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .assign-header-content {
    width: 100%;
    flex-direction: column;
    gap: 16px;
  }
  
  .assign-close-btn {
    position: absolute;
    top: 16px;
    right: 16px;
  }
  
  .assign-content {
    padding: 24px;
  }
  
  .assign-form .form-row {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  .summary-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  
  .equipment-grid {
    grid-template-columns: 1fr;
  }
  
  .assign-modal-footer {
    padding: 16px 20px;
  }
  
  .assign-modal-footer .footer-actions {
    flex-direction: column;
    gap: 8px;
  }
  
  .assign-modal-footer .btn {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .assign-modal {
    width: 100% !important;
    height: 100vh !important;
    max-height: 100vh !important;
    border-radius: 0 !important;
  }
  
  .assign-content {
    padding: 20px;
  }
  
  .assign-section {
    margin-bottom: 24px;
  }
  
  .required-skills-list {
    gap: 6px;
  }
  
  .required-skill-tag {
    font-size: 11px;
    padding: 6px 10px;
  }
}
</style> 