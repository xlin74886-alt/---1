<template>
 
    <header class="alarm-header">
      <h1 class="alarm-title">
        <i class="fas fa-exclamation-triangle"></i>
        告警管理中心
      </h1>
      <button class="btn btn-primary" @click="openCreateModal">
        <i class="fas fa-plus"></i> 新建告警
      </button>
    </header>

    <div class="alarm-main-content">
      <!-- Left Panel -->
      <aside class="alarm-left-panel">
        <div class="alarm-panel">
          <div class="panel-header">
            <h2 class="panel-title"><i class="fas fa-chart-pie"></i>告警统计</h2>
          </div>
          <div class="stats-grid">
            <div class="stat-item">
              <div class="stat-value">{{ stats.total }}</div>
              <div class="stat-label">总告警</div>
            </div>
            <div class="stat-item">
              <div class="stat-value" style="color: #ef4444;">{{ stats.pending }}</div>
              <div class="stat-label">待处理</div>
            </div>
            <div class="stat-item">
              <div class="stat-value" style="color: #f59e0b;">{{ stats.inProgress }}</div>
              <div class="stat-label">处理中</div>
            </div>
            <div class="stat-item">
              <div class="stat-value" style="color: #10b981;">{{ stats.resolved }}</div>
              <div class="stat-label">已解决</div>
            </div>
          </div>
        </div>

        <div class="alarm-panel">
          <div class="panel-header">
            <h2 class="panel-title"><i class="fas fa-filter"></i>筛选器</h2>
          </div>
          <div class="filter-group">
            <label>告警级别</label>
            <select v-model="filters.level">
              <option value="">全部</option>
              <option value="urgent">紧急</option>
              <option value="important">重要</option>
              <option value="general">一般</option>
            </select>
          </div>
          <div class="filter-group">
            <label>告警状态</label>
            <select v-model="filters.status">
              <option value="">全部</option>
              <option value="pending">待处理</option>
              <option value="in-progress">处理中</option>
              <option value="resolved">已解决</option>
            </select>
          </div>
          <div class="filter-group">
            <label>风机编号</label>
            <input type="text" v-model="filters.turbineId" placeholder="例如：F01" />
          </div>
          <div class="filter-actions">
            <button class="btn btn-primary" @click="applyFilters">应用筛选</button>
            <button class="btn btn-secondary" @click="resetFilters">重置</button>
          </div>
        </div>
      </aside>

      <!-- Right Panel -->
      <main class="alarm-right-panel">
        <div class="alarm-panel">
          <div class="panel-header">
            <h2 class="panel-title"><i class="fas fa-list-ul"></i>告警列表</h2>
            <div class="list-info">
              共 {{ filteredAlarms.length }} 条记录
              <span v-if="totalPages > 1" class="page-info">
                (第{{ (currentPage - 1) * pageSize + 1 }}-{{ Math.min(currentPage * pageSize, filteredAlarms.length) }}条)
              </span>
            </div>
          </div>
          <div class="alarm-list-container">
            <div
              v-for="alarm in paginatedAlarms"
              :key="alarm.id"
              class="alarm-card"
              :class="'level-' + alarm.level"
              @click="openDetailModal(alarm)"
            >
              <div class="alarm-icon">
                <i :class="alarm.icon"></i>
              </div>
              <div class="alarm-details">
                <h3 class="alarm-card-title">{{ alarm.title }}</h3>
                <div class="alarm-meta">
                  <span><i class="fas fa-wind"></i>{{ alarm.turbineId }}</span>
                  <span><i class="far fa-clock"></i>{{ formatTime(alarm.timestamp) }}</span>
                </div>
              </div>
              <div class="alarm-status">
                <span class="status-badge" :class="alarm.status">{{ alarm.statusText }}</span>
                <div class="alarm-actions">
                  <button @click.stop="resolveAlarm(alarm)" class="action-btn resolve-btn" title="快速解决">
                    <i class="fas fa-check"></i>
                  </button>
                  <button @click.stop="deleteAlarm(alarm)" class="action-btn delete-btn" title="删除告警">
                    <i class="fas fa-trash"></i>
                  </button>
                </div>
              </div>
            </div>
            <div v-if="filteredAlarms.length === 0" style="text-align: center; color: #9ca3af; padding: 40px;">
              暂无匹配的告警记录
            </div>
          </div>
          
          <!-- 分页组件 -->
          <div v-if="totalPages > 1" class="pagination-container">
            <div class="pagination-info">
              显示第 {{ (currentPage - 1) * pageSize + 1 }}-{{ Math.min(currentPage * pageSize, filteredAlarms.length) }} 项，共 {{ filteredAlarms.length }} 项
            </div>
            <div class="pagination-controls">
              <button 
                class="pagination-btn"
                :class="{ disabled: currentPage === 1 }"
                @click="goToPage(1)" 
                :disabled="currentPage === 1"
                title="首页"
              >
                <i class="fas fa-angle-double-left"></i>
              </button>
              
              <button 
                class="pagination-btn"
                :class="{ disabled: currentPage === 1 }"
                @click="goToPrevPage" 
                :disabled="currentPage === 1"
                title="上一页"
              >
                <i class="fas fa-angle-left"></i>
              </button>
              
              <!-- 页码按钮 -->
              <template v-for="page in getVisiblePages()" :key="page">
                <button 
                  v-if="page !== '...'"
                  class="pagination-btn page-number"
                  :class="{ active: page === currentPage }"
                  @click="goToPage(page)"
                >
                  {{ page }}
                </button>
                <span v-else class="pagination-ellipsis">...</span>
              </template>
              
              <button 
                class="pagination-btn"
                :class="{ disabled: currentPage === totalPages }"
                @click="goToNextPage" 
                :disabled="currentPage === totalPages"
                title="下一页"
              >
                <i class="fas fa-angle-right"></i>
              </button>
              
              <button 
                class="pagination-btn"
                :class="{ disabled: currentPage === totalPages }"
                @click="goToPage(totalPages)" 
                :disabled="currentPage === totalPages"
                title="末页"
              >
                <i class="fas fa-angle-double-right"></i>
              </button>
            </div>
            
            <!-- 页面跳转 -->
            <div class="pagination-jump">
              <span>跳转到</span>
              <input 
                type="number" 
                v-model="jumpPage" 
                @keyup.enter="handlePageJump"
                :min="1" 
                :max="totalPages"
                class="page-input"
              />
              <span>页</span>
              <button class="btn btn-secondary btn-sm" @click="handlePageJump">确定</button>
            </div>
          </div>
        </div>
      </main>
    </div>

    <!-- Create/Detail Modal -->
    <div v-if="showModal" class="modal-overlay" @click="closeModal">
      <div class="modal-content" @click.stop>
        <header class="modal-header">
          <h2 class="modal-title">{{ isEditing ? '告警详情' : '新建告警' }}</h2>
          <button class="modal-close" @click="closeModal">&times;</button>
        </header>
        <div class="modal-body">
          <div class="form-row">
            <div class="form-group">
              <label>告警标题</label>
              <input type="text" v-model="activeAlarm.title" :disabled="isEditing" />
            </div>
            <div class="form-group">
              <label>风机编号</label>
              <input type="text" v-model="activeAlarm.turbineId" :disabled="isEditing" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>告警级别</label>
              <select v-model="activeAlarm.level" :disabled="isEditing">
                <option value="urgent">紧急</option>
                <option value="important">重要</option>
                <option value="general">一般</option>
              </select>
            </div>
            <div class="form-group">
              <label>状态</label>
              <select v-model="activeAlarm.status" :disabled="!isEditing">
                 <option value="pending">待处理</option>
                 <option value="in-progress">处理中</option>
                 <option value="resolved">已解决</option>
              </select>
            </div>
          </div>
          <div v-if="isEditing" class="form-group full-width">
            <label>告警描述</label>
            <textarea rows="4" v-model="activeAlarm.description"></textarea>
          </div>
          <div class="form-group full-width" v-if="isEditing">
            <label>完成进度: {{ activeAlarm.progress || 0 }}%</label>
            <input type="range" v-model="activeAlarm.progress" min="0" max="100" step="10" :disabled="activeAlarm.status==='resolved'" />
          </div>
        </div>
        <footer class="modal-footer">
          <button class="btn btn-secondary" @click="closeModal">取消</button>
          <button class="btn btn-primary" @click="saveAlarm">{{ isEditing ? '保存' : '创建告警' }}</button>
          <button v-if="isEditing && activeAlarm.status!=='resolved'" class="btn btn-secondary" @click="markCompleted">标记为已完成</button>
          <button v-if="isEditing" class="btn btn-danger" @click="confirmDeleteFromModal">删除告警</button>
        </footer>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteModal" class="modal-overlay" @click="closeDeleteModal">
      <div class="modal-content delete-modal" @click.stop>
        <header class="modal-header">
          <h2 class="modal-title">
            <i class="fas fa-exclamation-triangle" style="color: #ef4444;"></i>
            确认删除告警
          </h2>
          <button class="modal-close" @click="closeDeleteModal">&times;</button>
        </header>
        <div class="modal-body">
          <p>您确定要删除以下告警吗？此操作不可撤销。</p>
          <div class="delete-alarm-info">
            <div class="info-item">
              <span class="label">告警标题：</span>
              <span class="value">{{ deleteTarget?.title }}</span>
            </div>
            <div class="info-item">
              <span class="label">风机编号：</span>
              <span class="value">{{ deleteTarget?.turbineId }}</span>
            </div>
            <div class="info-item">
              <span class="label">告警时间：</span>
              <span class="value">{{ formatTime(deleteTarget?.timestamp) }}</span>
            </div>
            <div class="info-item">
              <span class="label">告警级别：</span>
              <span class="value level-badge" :class="deleteTarget?.level">
                {{ getLevelText(deleteTarget?.level) }}
              </span>
            </div>
          </div>
        </div>
        <footer class="modal-footer">
          <button class="btn btn-secondary" @click="closeDeleteModal">取消</button>
          <button class="btn btn-danger" @click="confirmDelete" :disabled="isDeleting">
            <i v-if="isDeleting" class="fas fa-spinner fa-spin"></i>
            <i v-else class="fas fa-trash"></i>
            {{ isDeleting ? '删除中...' : '确认删除' }}
          </button>
        </footer>
      </div>
    </div>

</template>

<script>
import { ref, reactive, computed, onMounted, watch } from 'vue';
import '@/assets/css/alarm.css';
import { alertsAPI } from '@/api/windFarm.js'

// 开发环境下将 alertsAPI 暴露到全局，方便在浏览器控制台调试
if (import.meta.env && import.meta.env.DEV) {
  window.alertsAPI = alertsAPI
}

export default {
  name: 'AlarmManagement',
  setup() {
    const alarms = ref([]);
    const stats = reactive({ total: 0, pending: 0, inProgress: 0, resolved: 0 });
    const filters = reactive({ level: '', status: '', turbineId: '' });
    const showModal = ref(false);
    const isEditing = ref(false);
    const activeAlarm = ref({});
    
    // 删除功能相关状态
    const showDeleteModal = ref(false);
    const deleteTarget = ref(null);
    const isDeleting = ref(false);

    // 分页相关状态
    const currentPage = ref(1);
    const pageSize = ref(6); // 每页显示6个告警
    
    const alarmIcons = {
      urgent: 'fas fa-bomb',
      important: 'fas fa-fire',
      general: 'fas fa-tools',
      info: 'fas fa-info-circle',
    };

    const statusTexts = {
      pending: '待处理',
      'in-progress': '处理中',
      resolved: '已解决'
    };
    
    // mapping dictionaries
    const levelCNtoKey = { '紧急': 'urgent', '重要': 'important', '一般': 'general', '提示': 'info' }
    const levelKeyToCN = { urgent: '紧急', important: '重要', general: '一般', info: '提示' }
    
    // 在setup内部reactive定义之后添加
    // 统计告警数量
    const calculateStats = () => {
      stats.total = alarms.value.length
      stats.pending = alarms.value.filter(a => a.status === 'pending').length
      stats.inProgress = alarms.value.filter(a => a.status === 'in-progress').length
      stats.resolved = alarms.value.filter(a => a.status === 'resolved').length
    }

    // 从后端加载告警
    const loadAlarms = async () => {
      try {
        const res = await alertsAPI.getAll();
        console.log('🚨 [loadAlarms] 原始响应:', res)

        // 兼容多种后端返回结构
        let list = []
        if (Array.isArray(res)) {
          list = res
        } else if (Array.isArray(res.alerts)) {
          list = res.alerts
        } else if (Array.isArray(res.data)) {
          list = res.data
        } else {
          console.warn('⚠️ 未识别的告警列表格式, 默认使用空数组')
          list = []
        }
        alarms.value = list.map(a => {
          const keyLevel = levelCNtoKey[a.alert_level] || 'general'
          return {
            id: a.id,
            title: a.alert_type || '未分类告警',   // UI显示标题
            turbineId: a.turbine_id,
            level: keyLevel,
            icon: alarmIcons[keyLevel] || 'fas fa-question-circle',
            status: a.is_resolved ? 'resolved' : 'pending',
            statusText: a.is_resolved ? '已解决' : '待处理',
            timestamp: a.alert_time,
            description: a.description,
            progress: a.is_resolved ? 100 : 0
          }
        })
        calculateStats();
      } catch(err) {
        console.error('加载告警失败，使用本地模拟数据', err);
      }
    };

    onMounted(() => {
      loadAlarms();
    });

    const filteredAlarms = computed(() => {
      return alarms.value.filter(alarm => {
        const levelMatch = filters.level ? alarm.level === filters.level : true;
        const statusMatch = filters.status ? alarm.status === filters.status : true;
        const turbineMatch = filters.turbineId ? alarm.turbineId.includes(filters.turbineId.toUpperCase()) : true;
        return levelMatch && statusMatch && turbineMatch;
      });
    });

    // 分页相关计算属性
    const totalPages = computed(() => {
      return Math.ceil(filteredAlarms.value.length / pageSize.value);
    });

    const paginatedAlarms = computed(() => {
      const start = (currentPage.value - 1) * pageSize.value;
      const end = start + pageSize.value;
      return filteredAlarms.value.slice(start, end);
    });

    // 分页方法
    const goToPage = (page) => {
      if (page >= 1 && page <= totalPages.value) {
        currentPage.value = page;
      }
    };

    const goToPrevPage = () => {
      if (currentPage.value > 1) {
        currentPage.value--;
      }
    };

    const goToNextPage = () => {
      if (currentPage.value < totalPages.value) {
        currentPage.value++;
      }
    };

    // 重置分页到第一页（用于筛选后）
    const resetPagination = () => {
      currentPage.value = 1;
    };

    const applyFilters = () => {
      // 在实际应用中，这里会调用API
      resetPagination(); // 筛选后重置分页到第一页
    };

    const resetFilters = () => {
      filters.level = '';
      filters.status = '';
      filters.turbineId = '';
      resetPagination(); // 重置筛选条件后重置分页到第一页
    };

    const openCreateModal = () => {
      isEditing.value = false;
      activeAlarm.value = { title: '', turbineId: '', level: 'general', status: 'pending', description: '', progress: 0 };
      showModal.value = true;
    };

    const openDetailModal = (alarm) => {
      isEditing.value = true;
      activeAlarm.value = { progress: alarm.progress||0, ...alarm };
      showModal.value = true;
    };

    const closeModal = () => {
      showModal.value = false;
    };

    const saveAlarm = async () => {
      if (isEditing.value) {
        // 只能修改 is_resolved / description（README约定）
        await alertsAPI.update(activeAlarm.value.id, {
          is_resolved: activeAlarm.value.status === 'resolved',
          description: activeAlarm.value.description
        })
      } else {
        // 创建新告警（必填 turbine_id, alert_type, alert_time）
        await alertsAPI.create({
          turbine_id: activeAlarm.value.turbineId,
          alert_type: activeAlarm.value.title || activeAlarm.value.alertType || '未命名告警',
          alert_level: levelKeyToCN[activeAlarm.value.level] || '重要',
          alert_time: new Date().toISOString(),
          description: activeAlarm.value.description
        })
      }
      await loadAlarms();
      calculateStats();
      closeModal();
    };
    
    const resolveAlarm = (alarm) => {
      alertsAPI.resolve(alarm.id, '前端快速解决').then(loadAlarms)
    }

    const markCompleted = () => {
      alertsAPI.resolve(activeAlarm.value.id, '前端标记完成').then(() => {
        loadAlarms();
        closeModal();
      });
    };

    // 删除功能相关方法
    const deleteAlarm = (alarm) => {
      deleteTarget.value = alarm;
      showDeleteModal.value = true;
    };

    const closeDeleteModal = () => {
      showDeleteModal.value = false;
      deleteTarget.value = null;
    };

    const confirmDelete = async () => {
      if (!deleteTarget.value) return;
      
      isDeleting.value = true;
      try {
        console.log('🗑️ 正在删除告警:', deleteTarget.value.id);
        await alertsAPI.delete(deleteTarget.value.id);
        console.log('✅ 告警删除成功');
        
        // 重新加载数据
        await loadAlarms();
        calculateStats();
        
        // 检查当前页是否还有数据，如果没有则跳转到前一页
        if (paginatedAlarms.value.length === 0 && currentPage.value > 1) {
          goToPrevPage();
        }
        
        // 关闭删除确认对话框
        closeDeleteModal();
        
        // 如果删除的是当前在详情窗口中显示的告警，也要关闭详情窗口
        if (showModal.value && activeAlarm.value.id === deleteTarget.value.id) {
          closeModal();
        }
        
        alert('告警删除成功！');
      } catch (err) {
        console.error('❌ 删除告警失败:', err);
        alert('删除告警失败，请稍后再试。错误信息：' + (err.message || '未知错误'));
      } finally {
        isDeleting.value = false;
      }
    };

    const confirmDeleteFromModal = () => {
      deleteTarget.value = activeAlarm.value;
      showDeleteModal.value = true;
    };
    
    const formatTime = (isoString) => {
        if (!isoString) return '未知时间';
        const date = new Date(isoString);
        return date.toLocaleString('zh-CN', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    };

    const getLevelText = (levelKey) => {
      return levelKeyToCN[levelKey] || levelKey;
    };

    // 获取可见的页码数组
    const getVisiblePages = () => {
      const pages = [];
      const total = totalPages.value;
      const current = currentPage.value;
      
      if (total <= 7) {
        // 总页数少于等于7页，显示所有页码
        for (let i = 1; i <= total; i++) {
          pages.push(i);
        }
      } else {
        // 总页数大于7页，显示部分页码
        if (current <= 4) {
          // 当前页在前4页
          for (let i = 1; i <= 5; i++) {
            pages.push(i);
          }
          pages.push('...');
          pages.push(total);
        } else if (current >= total - 3) {
          // 当前页在后4页
          pages.push(1);
          pages.push('...');
          for (let i = total - 4; i <= total; i++) {
            pages.push(i);
          }
        } else {
          // 当前页在中间
          pages.push(1);
          pages.push('...');
          for (let i = current - 1; i <= current + 1; i++) {
            pages.push(i);
          }
          pages.push('...');
          pages.push(total);
        }
      }
      
      return pages;
    };

    // 页面跳转
    const jumpPage = ref(currentPage.value);
    const handlePageJump = () => {
      const page = parseInt(jumpPage.value, 10);
      if (page >= 1 && page <= totalPages.value) {
        goToPage(page);
      } else {
        alert('请输入有效的页码');
        jumpPage.value = currentPage.value; // 保持当前页码不变
      }
    };

    watch(filters, () => {
      resetPagination();
    }, { deep: true });

    // 同步跳转页码输入框的值
    watch(currentPage, (newPage) => {
      jumpPage.value = newPage;
    });

    return {
      alarms,
      stats,
      filters,
      showModal,
      isEditing,
      activeAlarm,
      filteredAlarms,
      applyFilters,
      resetFilters,
      openCreateModal,
      openDetailModal,
      closeModal,
      saveAlarm,
      resolveAlarm,
      markCompleted,
      formatTime,
      // 删除功能
      deleteAlarm,
      showDeleteModal,
      closeDeleteModal,
      confirmDelete,
      confirmDeleteFromModal,
      deleteTarget,
      isDeleting,
      getLevelText,
      // 分页功能
      currentPage,
      pageSize,
      totalPages,
      paginatedAlarms,
      goToPage,
      goToPrevPage,
      goToNextPage,
      resetPagination,
      // 新增分页组件相关
      getVisiblePages,
      jumpPage,
      handlePageJump,
    };
  },
};
</script> 