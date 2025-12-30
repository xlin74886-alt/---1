<template>
  
    <header class="notification-header">
      <h1 class="notification-title">
        <i class="fas fa-bullhorn"></i>
        消息中心
      </h1>
      <button class="btn btn-primary" @click="openCreateModal">
        <i class="fas fa-plus"></i> 
        {{ activeTab === 'notifications' ? '新建通告' : '新建报修' }}
      </button>
    </header>

    <div class="notification-main-content">
      <!-- Left Panel -->
      <aside class="notification-left-panel">
        <div class="notification-panel">
          <div class="panel-header">
            <h2 class="panel-title"><i class="fas fa-chart-pie"></i>消息统计</h2>
          </div>
          <div class="stats-grid">
            <div class="stat-item">
              <div class="stat-icon"><i class="fas fa-bullhorn"></i></div>
              <div>
                <div class="stat-value">{{ stats.announcements }}</div>
                <div class="stat-label">通告</div>
              </div>
            </div>
            <div class="stat-item">
              <div class="stat-icon" style="color: #ef4444;"><i class="fas fa-wrench"></i></div>
              <div>
                <div class="stat-value" style="color: #ef4444;">{{ stats.repairs }}</div>
                <div class="stat-label">报修</div>
              </div>
            </div>
          </div>
        </div>

        <div class="tab-switcher">
          <button 
            class="tab-button" 
            :class="{ active: activeTab === 'notifications' }" 
            @click="activeTab = 'notifications'">
            <i class="fas fa-bullhorn"></i>
            <span>通告</span>
          </button>
          <button 
            class="tab-button" 
            :class="{ active: activeTab === 'repairs' }" 
            @click="activeTab = 'repairs'">
            <i class="fas fa-wrench"></i>
            <span>报修</span>
          </button>
        </div>

        <div class="notification-panel">
          <div class="panel-header">
            <h2 class="panel-title"><i class="fas fa-filter"></i>筛选器</h2>
          </div>
          <div class="filter-group">
            <label>消息类型</label>
            <select v-model="pagination.type" @change="fetchNotifications">
              <option value="">全部</option>
              <option value="重要">重要通告</option>
              <option value="普通">普通通告</option>
            </select>
          </div>
        </div>
      </aside>

      <!-- Right Panel -->
      <main class="notification-right-panel">
        <div class="notification-panel">
          <div class="panel-header">
            <h2 class="panel-title"><i class="fas fa-list-ul"></i>消息列表</h2>
          </div>
          <div class="notification-list-container">
            <div v-if="filteredNotifications.length === 0" style="text-align: center; color: #9ca3af; padding: 40px;">
              暂无匹配的消息
            </div>
            <div
              v-for="item in filteredNotifications"
              :key="item.id"
              class="notification-card"
              :class="'type-' + (item.type || item.priority)"
              @click="openDetailModal(item)"
            >
              <div class="notification-icon">
                <i :class="item.icon"></i>
              </div>
              <div class="notification-details">
                <h3 class="notification-card-title">{{ item.title }}</h3>
                <div class="notification-meta">
                  <!-- 通告特定信息 -->
                  <template v-if="activeTab === 'notifications'">
                    <span v-if="item.author"><i class="fas fa-user"></i>{{ item.author }}</span>
                    <span><i class="far fa-clock"></i>{{ formatTime(item.date) }}</span>
                  </template>
                  <!-- 报修特定信息 -->
                  <template v-else>
                    <span v-if="item.turbine_id"><i class="fas fa-wind"></i>{{ item.turbine_id }}</span>
                    <span v-if="item.reporter"><i class="fas fa-user"></i>{{ item.reporter }}</span>
                    <span><i class="far fa-clock"></i>{{ formatTime(item.report_time) }}</span>
                  </template>
                </div>
              </div>
            </div>
          </div>
          
          <!-- 分页控件 (仅在报修tab显示) -->
          <div v-if="activeTab === 'repairs' && totalPages > 1" class="pagination-container">
            <div class="pagination-info">
              显示第 {{ (currentPage - 1) * pageSize + 1 }}-{{ Math.min(currentPage * pageSize, totalCount) }} 项，共 {{ totalCount }} 项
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
          </div>
        </div>
      </main>
    </div>

    <!-- Create Modal -->
    <div v-if="showCreateModal" class="modal-overlay" @click="closeCreateModal">
      <div class="modal-content" @click.stop>
        <header class="modal-header">
          <h2 class="modal-title">{{ activeTab === 'notifications' ? '新建通告' : '新建报修' }}</h2>
          <button class="modal-close" @click="closeCreateModal">&times;</button>
        </header>
        <div class="modal-body">
            <!-- 通告表单 -->
            <template v-if="activeTab === 'notifications'">
              <div class="form-group">
                  <label>通告标题</label>
                  <input type="text" v-model="newAnnouncement.title" placeholder="请输入标题"/>
              </div>
              <div class="form-group">
                  <label>通告内容</label>
                  <textarea rows="5" v-model="newAnnouncement.content" placeholder="请输入内容..."></textarea>
              </div>
              <div class="form-group">
                  <label>发布时间</label>
                  <input type="text" v-model="newAnnouncement.date" placeholder="自动生成或手动填写" readonly />
              </div>
              <div class="form-group">
                  <label>发布人</label>
                  <select v-model="newAnnouncement.author" style="height: 40px; min-width: 120px; font-size: 16px;">
                    <option value="">请选择发布人</option>
                    <option v-for="emp in employeeList" :key="emp.id" :value="emp.name">{{ emp.name }}</option>
                  </select>
              </div>
              <div class="form-group">
                  <label>类型</label>
                  <select v-model="newAnnouncement.type" style="height: 40px; min-width: 120px; font-size: 16px;">
                    <option value="普通">普通</option>
                    <option value="重要">重要</option>
                  </select>
              </div>
            </template>

            <!-- 报修表单 -->
            <template v-else>
               <div class="form-group">
                  <label>报修标题</label>
                  <input type="text" v-model="newRepair.main_problem" placeholder="简要描述问题" required/>
              </div>
               <div class="form-group">
                  <label>关联风机</label>
                  <input type="text" v-model="newRepair.turbine_id" placeholder="例如: F01" required/>
              </div>
              
              <!-- 图片上传 -->
              <div class="form-group">
                <label>问题图片</label>
                <div class="image-upload-container">
                  <input 
                    type="file" 
                    ref="imageInput"
                    @change="handleImageSelect"
                    accept="image/*"
                    class="image-input"
                    id="imageUpload"
                  />
                  <label for="imageUpload" class="image-upload-btn">
                    <i class="fas fa-camera"></i>
                    选择图片
                  </label>
                  
                  <!-- 图片预览 -->
                  <div v-if="imagePreview" class="image-preview">
                    <img :src="imagePreview" alt="预览图片" class="preview-img" />
                    <button type="button" @click="removeImage" class="remove-image-btn">
                      <i class="fas fa-times"></i>
                    </button>
                  </div>
                  
                  <!-- 上传进度 -->
                  <div v-if="imageUploading" class="upload-progress">
                    <div class="progress-bar">
                      <div class="progress-fill"></div>
                    </div>
                    <span class="progress-text">正在上传...</span>
                  </div>
                </div>
              </div>
              
              <div class="form-group">
                  <label>问题描述</label>
                  <textarea rows="5" v-model="newRepair.problem_description" placeholder="详细描述问题现象..." required></textarea>
              </div>
              <div class="form-group">
                  <label>上报人</label>
                  <select v-model="newRepair.reporter" style="height: 40px; min-width: 120px; font-size: 16px;" required>
                    <option value="">请选择上报人</option>
                    <option v-for="emp in employeeList" :key="emp.id" :value="emp.name">{{ emp.name }}</option>
                  </select>
              </div>
              <div class="form-group">
                  <label>优先级</label>
                  <select v-model="newRepair.priority" style="height: 40px; min-width: 120px; font-size: 16px;">
                    <option value="低">低</option>
                    <option value="中">中</option>
                    <option value="高">高</option>
                    <option value="紧急">紧急</option>
                  </select>
              </div>
            </template>
        </div>
        <footer class="modal-footer">
          <button class="btn btn-secondary" @click="closeCreateModal">取消</button>
          <button class="btn btn-primary" @click="createItem">
            {{ activeTab === 'notifications' ? '发布通告' : '提交报修' }}
          </button>
        </footer>
      </div>
    </div>
    
    <!-- Detail Modal -->
    <div v-if="showDetailModal" class="modal-overlay" @click="closeDetailModal">
      <div class="modal-content" @click.stop>
        <header class="modal-header">
          <i class="icon-type" :class="activeNotification.icon"></i>
          <h2 class="modal-title">
            {{ activeTab === 'notifications' ? '通告详情' : '维修记录详情' }}
          </h2>
          <button class="modal-close" @click="closeDetailModal">&times;</button>
        </header>
        <div class="modal-body">
          <!-- 通告详情 -->
          <template v-if="activeTab === 'notifications'">
            <h3>{{ activeNotification.title }}</h3>
            <div class="detail-meta">
              <span v-if="activeNotification.author"><i class="fas fa-user"></i> 发布人: {{ activeNotification.author }}</span>
              <span><i class="far fa-clock"></i> 时间: {{ formatTime(activeNotification.date) }}</span>
              <span v-if="activeNotification.type"><i class="fas fa-tag"></i> 类型: {{ activeNotification.type }}</span>
            </div>
            <p class="detail-content">{{ activeNotification.content }}</p>
          </template>
          
          <!-- 维修记录详情 -->
          <template v-else>
            <h3>{{ activeNotification.main_problem || activeNotification.title }}</h3>
            <div class="detail-meta">
              <span v-if="activeNotification.turbine_id"><i class="fas fa-wind"></i> 风机编号: {{ activeNotification.turbine_id }}</span>
              <span v-if="activeNotification.reporter"><i class="fas fa-user"></i> 上报人: {{ activeNotification.reporter }}</span>
              <span><i class="far fa-clock"></i> 上报时间: {{ formatTime(activeNotification.report_time || activeNotification.date) }}</span>
              <span v-if="activeNotification.priority"><i class="fas fa-exclamation-triangle"></i> 优先级: {{ activeNotification.priority }}</span>
              <span v-if="activeNotification.status"><i class="fas fa-info-circle"></i> 状态: {{ activeNotification.status }}</span>
            </div>
            
            <!-- 问题图片 -->
            <div v-if="activeNotification.image_url" class="detail-image">
              <h4>问题图片</h4>
              <img :src="activeNotification.image_url" alt="问题图片" class="detail-img" />
            </div>
            
            <!-- 问题描述 -->
            <div v-if="activeNotification.problem_description" class="detail-description">
              <h4>问题描述</h4>
              <p class="detail-content">{{ activeNotification.problem_description }}</p>
            </div>
          </template>
        </div>
        <footer class="modal-footer">
          <button class="btn btn-primary" @click="closeDetailModal">关闭</button>
        </footer>
      </div>
    </div>
  
</template>

<script>
import { ref, reactive, computed, onMounted, watch } from 'vue';
import { notificationsAPI, employeeAPI, repairsAPI, maintenanceReportsAPI } from '@/api/windFarm.js';
import '@/assets/css/notification.css';

export default {
  name: 'NotificationManagement',
  setup() {
    const activeTab = ref('notifications'); // 'notifications' or 'repairs'
    const notifications = ref([]);
    const repairs = ref([]); // 新增：用于存放报修数据
    const maintenanceReports = ref([]); // 维修上报记录
    const stats = reactive({ announcements: 0, repairs: 0, total: 0 });
    const filters = reactive({ type: '' });
    const showDetailModal = ref(false);
    const showCreateModal = ref(false);
    const activeNotification = ref({});
    const newAnnouncement = ref({ title: '', content: '', date: '', author: '', type: '普通' });
    const newRepair = ref({ 
      main_problem: '', 
      turbine_id: '', 
      problem_description: '', 
      reporter: '', 
      priority: '中',
      image_url: '',
      status: '待处理'
    });
    const employeeList = ref([]);

    // 图片上传相关状态
    const selectedImage = ref(null);
    const imagePreview = ref(null);
    const imageUploading = ref(false);
    
    // 分页状态
    const currentPage = ref(1);
    const pageSize = ref(6); // 每页显示6条记录
    const totalPages = ref(1);
    const totalCount = ref(0);

    const formatTime = (timeStr) => {
      if (!timeStr) return '未知时间';
      const date = new Date(timeStr);
      if (isNaN(date.getTime())) {
        return '无效时间';
      }
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      return `${year}-${month}-${day} ${hours}:${minutes}`;
    };

    // 图片上传相关方法
    const handleImageSelect = (event) => {
      const file = event.target.files[0];
      if (file) {
        // 验证文件类型
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/bmp', 'image/webp'];
        if (!allowedTypes.includes(file.type)) {
          alert('请选择支持的图片格式 (JPG, PNG, GIF, BMP, WebP)');
          return;
        }
        
        // 验证文件大小 (10MB)
        if (file.size > 10 * 1024 * 1024) {
          alert('图片大小不能超过10MB');
          return;
        }
        
        selectedImage.value = file;
        
        // 创建预览
        const reader = new FileReader();
        reader.onload = (e) => {
          imagePreview.value = e.target.result;
        };
        reader.readAsDataURL(file);
      }
    };

    const removeImage = () => {
      selectedImage.value = null;
      imagePreview.value = null;
      newRepair.value.image_url = '';
      // 清空文件输入框
      const imageInput = document.getElementById('imageUpload');
      if (imageInput) {
        imageInput.value = '';
      }
    };

    const uploadImage = async () => {
      if (!selectedImage.value) return null;
      
      imageUploading.value = true;
      try {
        console.log('🖼️ 正在上传图片...');
        const result = await maintenanceReportsAPI.uploadImage(selectedImage.value);
        
        if (result.success) {
          console.log('✅ 图片上传成功:', result.image_url);
          newRepair.value.image_url = result.image_url;
          return result.image_url;
        } else {
          throw new Error(result.message || '图片上传失败');
        }
      } catch (error) {
        console.error('❌ 图片上传失败:', error);
        alert('图片上传失败: ' + error.message);
        return null;
      } finally {
        imageUploading.value = false;
      }
    };

    const notificationIcons = {
      announcement: 'fas fa-bullhorn',
      repair: 'fas fa-wrench',
    };
    
    const mockNotifications = [
        { id: 1, title: '关于系统v2.5版本上线的通告', type: 'announcement', author: '系统管理员', timestamp: '2024-07-26T10:00:00Z', content: '系统已于今日凌晨更新至v2.5版本，优化了AI预测算法性能。' },
        { id: 2, title: 'F20号风机塔筒连接处异响', type: 'repair', author: '王工', timestamp: '2024-07-26T11:00:00Z', content: '巡检员“王工”通过手机端上报：F20风机在7-8m/s风速下，塔筒连接处有明显金属摩擦声，请求检修。' },
        { id: 3, title: '国庆节放假安排', type: 'announcement', author: '行政部', timestamp: '2024-07-25T16:00:00Z', content: '根据国家规定，国庆节放假时间为10月1日至10月7日，请各部门安排好值班人员。' },
    ];

    // 公告分页与筛选参数
    const pagination = reactive({
      page: 1,
      per_page: 10,
      type: '',
      author: ''
    });

    const calculateStats = () => {
      stats.announcements = notifications.value.filter(n => n.type === 'announcement').length;
      stats.repairs = notifications.value.filter(n => n.type === 'repair').length;
    };

    // 获取公告列表，适配后端返回 { notifications: [...], count, ... }
    const fetchNotifications = async () => {
      try {
        const params = {
          page: pagination.page,
          per_page: pagination.per_page,
        };
        if (pagination.type) params.type = pagination.type;
        if (pagination.author) params.author = pagination.author;
        
        const res = await notificationsAPI.getAll(params);
        console.log('[API Response for notifications]', JSON.stringify(res, null, 2));
        
        // 兼容后端返回 { notifications: [...], ... }
        const list = Array.isArray(res.notifications) ? res.notifications : [];
        notifications.value = list.map(n => ({
        ...n,
          icon: notificationIcons[n.type] || notificationIcons.announcement,
      }));
        // 可选：处理分页信息
        stats.announcements = res.count || 0;
        pagination.count = res.count || 0;
        pagination.pages = res.pages || 1;
      } catch (e) {
        notifications.value = [];
        stats.announcements = 0;
      }
    };

    // 新增：获取报修列表
    const fetchRepairs = async () => {
      try {
        const params = {
          page: currentPage.value,
          per_page: pageSize.value,
        };
        // 如果有筛选条件可以加在这里
        console.log('🔧 正在获取维修上报记录...', params);
        
        const res = await maintenanceReportsAPI.getAll(params);
        console.log('📋 维修上报记录响应:', res);
        
        if (res.success) {
          const reports = res.reports || [];
          maintenanceReports.value = reports.map(r => ({
            ...r,
            icon: notificationIcons.repair,
            title: r.main_problem,
            date: r.report_time,
            type: 'repair'
          }));
          
          // 更新分页信息
          if (res.pagination) {
            totalPages.value = res.pagination.pages || 1;
            totalCount.value = res.pagination.total || 0;
          }
          
          // 更新统计信息
          if (res.summary) {
            stats.repairs = res.summary.total_count || reports.length;
          } else {
            stats.repairs = reports.length;
          }
        } else {
          throw new Error(res.message || '获取维修记录失败');
        }
      } catch (e) {
        console.error('❌ 获取维修记录失败:', e);
        maintenanceReports.value = [];
        stats.repairs = 0;
        totalPages.value = 1;
        totalCount.value = 0;
      }
    };


    onMounted(async () => {
      await fetchNotifications();
      await fetchRepairs(); // 同时获取报修数据
      // 获取员工列表
      try {
        const res = await employeeAPI.getAll();
        if (res.success) {
          employeeList.value = res.data;
        }
      } catch (e) {
        employeeList.value = [];
      }
    });

    const filteredNotifications = computed(() => {
      if (activeTab.value === 'notifications') {
        return notifications.value.filter(n => filters.type ? n.type === filters.type : true);
      }
      // 当前为报修tab时，返回报修列表
      return maintenanceReports.value;
    });

    const openDetailModal = (item) => {
      activeNotification.value = item;
      showDetailModal.value = true;
    };
    
    const closeDetailModal = () => {
        showDetailModal.value = false;
    }

    const openCreateModal = () => {
      // 自动生成当前时间
      const now = new Date();
      const pad = n => n < 10 ? '0' + n : n;
      const formatDate = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
      
      if (activeTab.value === 'notifications') {
        newAnnouncement.value = {
          title: '',
          content: '',
          date: formatDate(now),
          author: '',
          type: '普通',
        };
      } else {
        // 重置报修表单
        newRepair.value = {
          main_problem: '',
          turbine_id: '',
          problem_description: '',
          reporter: '',
          priority: '中',
          image_url: '',
          status: '待处理',
          report_time: formatDate(now),
        };
        
        // 重置图片上传状态
        selectedImage.value = null;
        imagePreview.value = null;
        imageUploading.value = false;
        
        // 清空文件输入框
        setTimeout(() => {
          const imageInput = document.getElementById('imageUpload');
          if (imageInput) {
            imageInput.value = '';
          }
        }, 100);
      }
      showCreateModal.value = true;
    };

    const closeCreateModal = () => {
      showCreateModal.value = false;
    }

    const createItem = async () => {
      if (activeTab.value === 'notifications') {
        await createAnnouncement();
      } else {
        await createRepair();
      }
    };

    const createAnnouncement = async () => {
      try {
        const res = await notificationsAPI.create(newAnnouncement.value);
        if (res && (res.notification || res.message)) {
            await fetchNotifications();
            closeCreateModal();
        } else {
            console.error('新建通告失败:', res);
        }
      } catch (error) {
        console.error('新建通告异常:', error);
      }
    };

    const createRepair = async () => {
      try {
        // 验证必填字段
        if (!newRepair.value.main_problem || !newRepair.value.turbine_id || 
            !newRepair.value.problem_description || !newRepair.value.reporter) {
          alert('请填写所有必填字段');
          return;
        }
        
        console.log('🔧 正在创建维修上报记录...');
        
        // 如果有选择图片，先上传图片
        if (selectedImage.value) {
          const imageUrl = await uploadImage();
          if (!imageUrl) {
            alert('图片上传失败，请重试');
            return;
          }
        }
        
        // 准备数据
        const repairData = {
          turbine_id: newRepair.value.turbine_id,
          main_problem: newRepair.value.main_problem,
          problem_description: newRepair.value.problem_description,
          reporter: newRepair.value.reporter,
          priority: newRepair.value.priority,
          status: newRepair.value.status
        };
        
        // 如果有图片URL，添加到数据中
        if (newRepair.value.image_url) {
          repairData.image_url = newRepair.value.image_url;
        }
        
        console.log('📝 提交维修记录数据:', repairData);
        
        const res = await maintenanceReportsAPI.create(repairData);
        console.log('✅ 创建维修记录响应:', res);
        
        if (res.success) {
          console.log('✅ 维修记录创建成功');
          await fetchRepairs();
          closeCreateModal();
          alert('维修记录创建成功！');
        } else {
          throw new Error(res.message || '创建维修记录失败');
        }
      } catch (error) {
        console.error('❌ 创建维修记录异常:', error);
        alert('创建维修记录失败: ' + error.message);
      }
    };
    
    // 监听 activeTab 变化，当切换时重新获取数据
    watch(activeTab, (newTab) => {
      currentPage.value = 1; // 重置页码
      if (newTab === 'notifications') {
        fetchNotifications();
      } else if (newTab === 'repairs') {
        fetchRepairs();
      }
    });

    // 分页相关方法
    const goToPage = (page) => {
      if (page >= 1 && page <= totalPages.value) {
        currentPage.value = page;
        if (activeTab.value === 'repairs') {
          fetchRepairs();
        }
      }
    };

    const goToPrevPage = () => {
      if (currentPage.value > 1) {
        currentPage.value--;
        if (activeTab.value === 'repairs') {
          fetchRepairs();
        }
      }
    };

    const goToNextPage = () => {
      if (currentPage.value < totalPages.value) {
        currentPage.value++;
        if (activeTab.value === 'repairs') {
          fetchRepairs();
        }
      }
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

    return {
      activeTab,
      notifications,
      repairs,
      maintenanceReports,
      stats,
      filters,
      showDetailModal,
      showCreateModal,
      activeNotification,
      newAnnouncement,
      newRepair,
      employeeList,
      filteredNotifications,
      openDetailModal,
      closeDetailModal,
      openCreateModal,
      closeCreateModal,
      createItem,
      formatTime, // 导出formatTime
      pagination,
      fetchNotifications,
      
      // 图片上传相关
      selectedImage,
      imagePreview,
      imageUploading,
      handleImageSelect,
      removeImage,
      uploadImage,
      
      // 分页相关
      currentPage,
      pageSize,
      totalPages,
      totalCount,
      goToPage,
      goToPrevPage,
      goToNextPage,
      getVisiblePages,
    };
  },
};
</script>

<style scoped>
.type-重要 {
  border-left: 6px solid #e53935;
  background: #fff5f5;
}
.type-普通 {
  border-left: 6px solid #4caf50;
  background: #f8fff8;
}

.tab-switcher {
  display: flex;
  margin-bottom: 20px;
  border-radius: 8px;
  background-color: #f3f4f6; /* 更柔和的背景色 */
  padding: 5px;
  border: 1px solid #e5e7eb;
}

.tab-button {
  flex: 1;
  padding: 10px 15px;
  border: none;
  background-color: transparent;
  color: #4b5563;
  font-weight: 600;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.tab-button.active {
  background-color: #ffffff;
  color: #3b82f6; /* 主题蓝色 */
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.tab-button:not(.active):hover {
  background-color: #e5e7eb;
}
</style>
