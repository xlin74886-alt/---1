<script setup>
import { ref, onMounted, computed } from 'vue';
// 导入新的样式文件
import '@/assets/css/people-management.css';
// 导入员工管理API
import { employeeAPI } from '@/api/windFarm.js';

// 响应式数据
const searchInput = ref('');
const departmentFilter = ref('');
const roleFilter = ref('');
const statusFilter = ref('');
const currentView = ref('grid'); // 'grid' or 'list'
const currentPage = ref(1);
const itemsPerPage = ref(12);

// 加载状态
const loading = ref({
  employees: false,
  operation: false
});

// 模态框状态
const addPersonModal = ref(false);
const editPersonModal = ref(false);
const personDetailModal = ref(false);
const selectedPerson = ref(null);

// 表单验证状态
const formErrors = ref({});
const isSubmitting = ref(false);

// 表单数据
const personForm = ref({
  id: null,
  name: '',
  email: '',
  phone: '',
  position: '',
  salary: '',
  status: 'active',
  address: '',
  password: ''
});

// 统计数据
const stats = ref([
  { icon: 'fas fa-users', value: 0, label: '总员工数', color: '#3b82f6' },
  { icon: 'fas fa-user-check', value: 0, label: '在职员工', color: '#10b981' },
  { icon: 'fas fa-user-plus', value: 0, label: '本月新增', color: '#f59e0b' },
  { icon: 'fas fa-user-clock', value: 0, label: '待入职', color: '#8b5cf6' }
]);

// 职位列表
const positions = ref([
  '部门经理', '工程师', '高级工程师', '助理工程师', '技术专家', 
  '项目经理', '运维工程师', '测试工程师', '产品经理', '设计师', '实习生'
]);

// 人员数据
const people = ref([]);
const totalCount = ref(0);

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

// 标准化状态值的函数
const normalizeStatus = (status) => {
  if (status === true || status === 'active') return 'active';
  if (status === false || status === 'inactive') return 'inactive';
  if (status === 'pending') return 'pending';
  return 'active'; // 默认为在职
};

// 获取所有员工数据
const fetchEmployees = async () => {
  loading.value.employees = true;
  try {
    const response = await employeeAPI.getAll();
    
    if (response.success) {
      people.value = response.data.map(employee => ({
        ...employee,
        // 为兼容现有UI，添加一些字段映射
        department: employee.position, // 临时映射
        role: employee.position,
        status: normalizeStatus(employee.status), // 标准化状态值
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(employee.name)}&background=3b82f6&color=fff`
      }));
      totalCount.value = response.count;
      
      // 更新统计数据
      updateStats();
      
      console.log('📊 员工状态分布:', people.value.map(p => ({ name: p.name, status: p.status })));
      showNotification(`成功加载 ${response.count} 名员工`, 'success');
    } else {
      throw new Error('获取员工数据失败');
    }
  } catch (error) {
    console.error('❌ 获取员工数据失败:', error);
    showNotification('获取员工数据失败: ' + error.message, 'error');
    
    // 使用模拟数据作为后备
    people.value = getDefaultEmployees();
    updateStats();
  } finally {
    loading.value.employees = false;
  }
};

// 更新统计数据
const updateStats = () => {
  const total = people.value.length;
  const active = people.value.filter(p => p.status === 'active').length;
  const pending = people.value.filter(p => p.status === 'pending').length;
  const inactive = people.value.filter(p => p.status === 'inactive').length;
  const thisMonth = people.value.filter(p => {
    // 简单的本月新增计算
    const hireDate = new Date(p.hireDate || Date.now());
    const now = new Date();
    return hireDate.getMonth() === now.getMonth() && hireDate.getFullYear() === now.getFullYear();
  }).length;
  
  stats.value[0].value = total;
  stats.value[1].value = active;
  stats.value[2].value = thisMonth;
  stats.value[3].value = pending;
  
  // 调试信息
  };

// 获取默认员工数据（后备数据）
const getDefaultEmployees = () => {
  return [
  {
    id: 1,
    name: '张三',
    email: 'zhangsan@company.com',
    phone: '138-8888-8888',
      position: '高级工程师',
      salary: 15000,
    status: 'active',
      address: '北京市朝阳区',
      avatar: 'https://ui-avatars.com/api/?name=张三&background=3b82f6&color=fff'
  },
  {
    id: 2,
    name: '李四',
    email: 'lisi@company.com',
    phone: '139-9999-9999',
      position: '部门经理',
      salary: 20000,
    status: 'active',
      address: '上海市浦东新区',
      avatar: 'https://ui-avatars.com/api/?name=李四&background=10b981&color=fff'
    }
  ];
};

// 创建新员工
const createEmployee = async () => {
  if (isSubmitting.value) return;
  
  // 表单验证
  if (!validateForm()) {
    showNotification('请检查表单输入', 'error');
    return;
  }
  
  isSubmitting.value = true;
  loading.value.operation = true;
  
  try {
    const employeeData = {
      name: personForm.value.name.trim(),
      email: personForm.value.email.trim(),
      phone: personForm.value.phone.trim(),
      position: personForm.value.position,
      salary: Number(personForm.value.salary),
      password: personForm.value.password,
      status: personForm.value.status === 'active',
      address: personForm.value.address.trim()
    };
    
    const response = await employeeAPI.create(employeeData);
    
    if (response.success) {
      showNotification('员工创建成功!', 'success');
      
      // 重新获取员工列表
      await fetchEmployees();
      
      // 关闭模态框
      closeAddModal();
    } else {
      throw new Error('创建员工失败');
    }
  } catch (error) {
    console.error('❌ 创建员工失败:', error);
    showNotification('创建员工失败: ' + error.message, 'error');
  } finally {
    isSubmitting.value = false;
    loading.value.operation = false;
  }
};

// 更新员工信息
const updateEmployee = async () => {
  if (isSubmitting.value) return;
  
  // 表单验证
  if (!validateForm()) {
    showNotification('请检查表单输入', 'error');
    return;
  }
  
  isSubmitting.value = true;
  loading.value.operation = true;
  
  try {
    const employeeData = {
      name: personForm.value.name.trim(),
      email: personForm.value.email.trim(),
      phone: personForm.value.phone.trim(),
      position: personForm.value.position,
      salary: Number(personForm.value.salary),
      status: personForm.value.status === 'active',
      address: personForm.value.address.trim()
    };
    
    // 如果有新密码，添加到更新数据中
    if (personForm.value.password && personForm.value.password.trim()) {
      employeeData.password = personForm.value.password;
    }
    
    const response = await employeeAPI.update(personForm.value.id, employeeData);
    
    if (response.success) {
      showNotification('员工信息更新成功!', 'success');
      
      // 重新获取员工列表
      await fetchEmployees();
      
      // 关闭模态框
      closeEditModal();
    } else {
      throw new Error('更新员工失败');
    }
  } catch (error) {
    console.error('❌ 更新员工失败:', error);
    showNotification('更新员工失败: ' + error.message, 'error');
  } finally {
    isSubmitting.value = false;
    loading.value.operation = false;
  }
};

// 删除员工
const deleteEmployee = async (employeeId) => {
  if (!confirm('确定要删除这名员工吗？此操作不可撤销。')) {
    return;
  }
  
  loading.value.operation = true;
  
  try {
    const response = await employeeAPI.delete(employeeId);
    
    if (response.success) {
      showNotification('员工删除成功!', 'success');
      
      // 重新获取员工列表
      await fetchEmployees();
    } else {
      throw new Error('删除员工失败');
    }
  } catch (error) {
    console.error('❌ 删除员工失败:', error);
    showNotification('删除员工失败: ' + error.message, 'error');
  } finally {
    loading.value.operation = false;
  }
};

// 表单验证
const validateForm = () => {
  const errors = {};
  
  // 验证姓名
  if (!personForm.value.name.trim()) {
    errors.name = '请输入姓名';
  } else if (personForm.value.name.length > 50) {
    errors.name = '姓名不能超过50个字符';
  }
  
  // 验证邮箱
  if (!personForm.value.email.trim()) {
    errors.email = '请输入邮箱';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personForm.value.email)) {
    errors.email = '请输入有效的邮箱地址';
  }
  
  // 验证手机号
  if (!personForm.value.phone.trim()) {
    errors.phone = '请输入手机号';
  } else if (!/^1[3-9]\d{9}$/.test(personForm.value.phone.replace(/[-\s]/g, ''))) {
    errors.phone = '请输入有效的手机号';
  }
  
  // 验证职位
  if (!personForm.value.position) {
    errors.position = '请选择职位';
  }
  
  // 验证薪资
  if (!personForm.value.salary) {
    errors.salary = '请输入薪资';
  } else if (isNaN(personForm.value.salary) || Number(personForm.value.salary) <= 0) {
    errors.salary = '请输入有效的薪资金额';
  }
  
  // 验证密码（仅在新增时必填，编辑时可选）
  if (!personForm.value.id && !personForm.value.password) {
    errors.password = '请输入密码';
  } else if (personForm.value.password && personForm.value.password.length < 6) {
    errors.password = '密码至少6位';
  }
  
  formErrors.value = errors;
  return Object.keys(errors).length === 0;
};

// 清除表单错误
const clearFormError = (field) => {
  if (formErrors.value[field]) {
    delete formErrors.value[field];
  }
};

// 清除所有错误
const clearErrors = () => {
  formErrors.value = {};
};

// 重置表单
const resetForm = () => {
  personForm.value = {
    id: null,
    name: '',
    email: '',
    phone: '',
    position: '',
    salary: '',
    status: 'active',
    address: '',
    password: ''
  };
};

// 计算属性
const filteredPeople = computed(() => {
  return people.value.filter(person => {
    const matchesSearch = !searchInput.value || 
      person.name.toLowerCase().includes(searchInput.value.toLowerCase()) ||
      person.email.toLowerCase().includes(searchInput.value.toLowerCase()) ||
      person.phone.includes(searchInput.value);
    
    const matchesDepartment = !departmentFilter.value || person.position === departmentFilter.value;
    const matchesRole = !roleFilter.value || person.position === roleFilter.value;
    const matchesStatus = !statusFilter.value || person.status === statusFilter.value;
    
    return matchesSearch && matchesDepartment && matchesRole && matchesStatus;
  });
});

const paginatedPeople = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value;
  const end = start + itemsPerPage.value;
  return filteredPeople.value.slice(start, end);
});

const totalPages = computed(() => {
  return Math.ceil(filteredPeople.value.length / itemsPerPage.value);
});

// 方法
const openAddModal = () => {
  resetForm();
  clearErrors();
  addPersonModal.value = true;
  // 聚焦到第一个输入框
  setTimeout(() => {
    const firstInput = document.getElementById('name');
    if (firstInput) firstInput.focus();
  }, 100);
};

const closeAddModal = () => {
  addPersonModal.value = false;
  resetForm();
  clearErrors();
};

const openEditModal = (person) => {
  selectedPerson.value = person;
  personForm.value = {
    id: person.id,
    name: person.name,
    email: person.email,
    phone: person.phone,
    position: person.position,
    salary: person.salary,
    status: normalizeStatus(person.status), // 标准化状态值
    address: person.address || '',
    password: '' // 编辑时密码为空
  };
  clearErrors();
  editPersonModal.value = true;
  
  // 调试信息
  console.log('🔧 编辑员工信息:', {
    原始状态: person.status,
    标准化状态: normalizeStatus(person.status),
    表单状态: personForm.value.status
  });
};

const closeEditModal = () => {
  editPersonModal.value = false;
  selectedPerson.value = null;
  resetForm();
  clearErrors();
};

const openDetailModal = (person) => {
  selectedPerson.value = person;
  personDetailModal.value = true;
};

const closeDetailModal = () => {
  personDetailModal.value = false;
  selectedPerson.value = null;
};

const refreshData = () => {
  fetchEmployees();
};

const exportData = () => {
  showNotification('导出功能开发中...', 'info');
};

const setView = (view) => {
  currentView.value = view;
};

const goToPage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page;
  }
};

const getStatusText = (status) => {
  const statusMap = {
    true: '在职',
    false: '离职',
    'active': '在职',
    'inactive': '离职',
    'pending': '待入职'
  };
  return statusMap[status] || '未知';
};

const getStatusClass = (status) => {
  if (status === true || status === 'active') return 'status-active';
  if (status === false || status === 'inactive') return 'status-inactive';
  if (status === 'pending') return 'status-pending';
  return 'status-unknown';
};

// 复制到剪贴板
const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    showNotification('已复制到剪贴板', 'success', 2000);
  } catch (error) {
    console.error('复制失败:', error);
    showNotification('复制失败', 'error', 2000);
  }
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
  
  // 获取员工数据
  await fetchEmployees();
  
  });
</script>

<template>
  <div class="people-management">
    <h1 class="page-title">
      <i class="fas fa-users-cog"></i>
      人员管理
    </h1>
    <div class="people-main-content">
      <!-- 左侧面板 -->
      <div class="left-panel">
        <!-- 统计信息 -->
        <div class="panel">
          <h2 class="panel-title"><i class="fas fa-chart-pie"></i>数据概览</h2>
    <div class="stats-grid">
      <div v-for="stat in stats" :key="stat.label" class="stat-card">
              <div class="stat-icon" :style="{ backgroundColor: stat.color }">
          <i :class="stat.icon"></i>
        </div>
              <div class="stat-info">
          <div class="stat-value">{{ stat.value }}</div>
          <div class="stat-label">{{ stat.label }}</div>
              </div>
        </div>
      </div>
    </div>

        <!-- 筛选器 -->
        <div class="panel filters">
          <h2 class="panel-title"><i class="fas fa-filter"></i>筛选与搜索</h2>
        <div class="search-box">
          <i class="fas fa-search"></i>
            <input type="text" v-model="searchInput" placeholder="搜索员工姓名...">
        </div>
        <div class="filter-group">
            <label>职位:</label>
          <select v-model="roleFilter">
              <option value="">全部职位</option>
              <option v-for="pos in positions" :key="pos" :value="pos">{{ pos }}</option>
          </select>
        </div>
        <div class="filter-group">
            <label>状态:</label>
          <select v-model="statusFilter">
              <option value="">所有状态</option>
            <option value="active">在职</option>
            <option value="inactive">离职</option>
              <option value="pending">待入职</option>
          </select>
        </div>
      </div>
    </div>

      <!-- 右侧主区域 -->
      <div class="right-panel">
        <div class="right-panel-header">
          <div class="total-count">共 {{ totalCount }} 名员工</div>
          <div class="view-controls">
            <button @click="currentView = 'grid'" :class="{ active: currentView === 'grid' }"><i class="fas fa-th-large"></i></button>
            <button @click="currentView = 'list'" :class="{ active: currentView === 'list' }"><i class="fas fa-bars"></i></button>
            <button @click="addPersonModal = true"><i class="fas fa-plus"></i> 新增员工</button>
            </div>
          </div>
        <div class="people-content">
          <!-- 网格视图 -->
          <div v-if="currentView === 'grid'" class="people-grid">
            <div v-for="person in people" :key="person.id" class="person-card" @click="openDetailModal(person)">
              <img :src="person.avatar" :alt="person.name" class="person-avatar">
              <div class="person-name">{{ person.name }}</div>
              <div class="person-position">{{ person.position }}</div>
            <div class="person-contact">
                <span><i class="fas fa-envelope"></i> {{ person.email }}</span>
            </div>
          </div>
          </div>
          <!-- 列表视图 (这里可以之后实现) -->
          <div v-if="currentView === 'list'">
             <!-- 列表视图的HTML结构 -->
        </div>
      </div>
        <div class="pagination">
          <button :disabled="currentPage <= 1" @click="currentPage--">上一页</button>
          <span>第 {{ currentPage }} 页</span>
          <button @click="currentPage++">下一页</button>
    </div>
      </div>
    </div>

    <!-- 所有模态框 -->
    <div v-if="addPersonModal || editPersonModal || personDetailModal" class="modal-overlay" @click.self="addPersonModal ? closeAddModal() : (editPersonModal ? closeEditModal() : closeDetailModal())">
      <!-- 新增/编辑员工模态框 -->
      <div v-if="addPersonModal || editPersonModal" class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>
            <i :class="personForm.id ? 'fas fa-user-edit' : 'fas fa-user-plus'"></i>
            {{ personForm.id ? '编辑员工信息' : '添加新员工' }}
          </h3>
          <button class="close-btn" @click="personForm.id ? closeEditModal() : closeAddModal()" :disabled="isSubmitting">&times;</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="personForm.id ? updateEmployee() : createEmployee()">
            <div class="form-row">
              <div class="form-group">
                <label for="name">姓名</label>
                <input id="name" type="text" v-model="personForm.name" :class="{'error': formErrors.name}" :disabled="isSubmitting" required>
                <div v-if="formErrors.name" class="error-message">{{ formErrors.name }}</div>
              </div>
              <div class="form-group">
                <label for="email">邮箱</label>
                <input id="email" type="email" v-model="personForm.email" :class="{'error': formErrors.email}" :disabled="isSubmitting" required>
                <div v-if="formErrors.email" class="error-message">{{ formErrors.email }}</div>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                    <label for="phone">电话</label>
                    <input id="phone" type="tel" v-model="personForm.phone" :class="{'error': formErrors.phone}" :disabled="isSubmitting" required>
                    <div v-if="formErrors.phone" class="error-message">{{ formErrors.phone }}</div>
              </div>
              <div class="form-group">
                    <label for="position">职位</label>
                    <select id="position" v-model="personForm.position" :class="{'error': formErrors.position}" :disabled="isSubmitting" required>
                  <option value="">请选择职位</option>
                        <option v-for="pos in positions" :key="pos" :value="pos">{{ pos }}</option>
                </select>
                    <div v-if="formErrors.position" class="error-message">{{ formErrors.position }}</div>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                    <label for="salary">薪资</label>
                    <input id="salary" type="number" v-model="personForm.salary" :class="{'error': formErrors.salary}" :disabled="isSubmitting" min="0" required>
                    <div v-if="formErrors.salary" class="error-message">{{ formErrors.salary }}</div>
              </div>
              <div class="form-group">
                    <label for="status">状态</label>
                    <select id="status" v-model="personForm.status" :disabled="isSubmitting">
                  <option value="active">在职</option>
                  <option value="pending">待入职</option>
                  <option value="inactive">离职</option>
                </select>
              </div>
            </div>
            <div class="form-group full-width">
                <label for="address">地址</label>
                <input id="address" type="text" v-model="personForm.address" :disabled="isSubmitting">
              </div>
            <div class="form-group full-width">
                <label for="password">密码</label>
                <input id="password" type="password" v-model="personForm.password" :placeholder="personForm.id ? '留空则不修改' : '请输入密码'" :class="{'error': formErrors.password}" :disabled="isSubmitting">
                <div v-if="formErrors.password" class="error-message">{{ formErrors.password }}</div>
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="personForm.id ? closeEditModal() : closeAddModal()" :disabled="isSubmitting">取消</button>
          <button class="btn-primary" @click="personForm.id ? updateEmployee() : createEmployee()" :disabled="isSubmitting">
            <i v-if="isSubmitting" class="fas fa-spinner fa-spin"></i>
            {{ personForm.id ? '保存修改' : '确认添加' }}
          </button>
      </div>
    </div>

      <!-- 员工详情模态框 -->
      <div v-if="personDetailModal && selectedPerson" class="modal-content person-detail-modal" @click.stop>
        <div class="modal-header">
            <h3><i class="fas fa-user-circle"></i> 员工详情</h3>
            <button class="close-btn" @click="closeDetailModal">&times;</button>
        </div>
        <div class="modal-body">
            <div class="detail-header">
                <img :src="selectedPerson.avatar" alt="avatar" class="detail-avatar"/>
                <div class="detail-info">
                    <h2 class="detail-name">{{ selectedPerson.name }}</h2>
                    <p class="detail-position">{{ selectedPerson.position }}</p>
                    <p class="detail-status" :class="getStatusClass(selectedPerson.status)">{{ getStatusText(selectedPerson.status) }}</p>
                </div>
              </div>
            <div class="detail-grid">
                <div class="detail-item"><label><i class="fas fa-envelope"></i> 邮箱</label><span>{{ selectedPerson.email }}</span></div>
                <div class="detail-item"><label><i class="fas fa-phone"></i> 电话</label><span>{{ selectedPerson.phone }}</span></div>
                <div class="detail-item"><label><i class="fas fa-dollar-sign"></i> 薪资</label><span>¥{{ selectedPerson.salary?.toLocaleString() || '保密' }}</span></div>
                <div class="detail-item"><label><i class="fas fa-calendar-alt"></i> 入职日期</label><span>{{ selectedPerson.hireDate || 'N/A' }}</span></div>
                <div class="detail-item full-width"><label><i class="fas fa-map-marker-alt"></i> 地址</label><span>{{ selectedPerson.address || 'N/A' }}</span></div>
                </div>
        </div>
        <div class="modal-footer">
            <button class="btn-secondary" @click="closeDetailModal">关闭</button>
            <button class="btn-primary" @click="openEditModal(selectedPerson)">编辑</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 移除或注释掉此处的旧样式，因为它们已经移到 people-management.css 中 */
</style> 