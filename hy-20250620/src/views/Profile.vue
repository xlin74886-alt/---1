<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { employeeAPI } from '@/api/windFarm.js'

const router = useRouter()

// 登录会话信息
const loginSession = ref({
  loginTime: null,
  sessionType: '', // 'remember' 或 'session'
  userAgent: '',
  ipAddress: '本地访问',
  isRemembered: false
})

// 响应式数据 - 从登录信息中获取
const currentUser = ref({
  id: null,
  name: '未知用户',
  username: '',
  email: '',
  phone: '',
  department: '技术部',
  role: '用户',
  employeeId: '',
  hireDate: new Date().toISOString().split('T')[0],
  avatar: '',
  location: '未设置',
  bio: '暂无个人简介',
  status: 'online',
  salary: 0,
  address: ''
})

// 从存储中加载用户信息
const loadUserInfo = async () => {
  try {
    // 检查是否有记住的登录信息
    let userInfo = localStorage.getItem('userInfo')
    let token = localStorage.getItem('userToken')
    let isRemembered = true

    // 如果没有记住的信息，检查会话存储
    if (!userInfo || !token) {
      userInfo = sessionStorage.getItem('userInfo')
      token = sessionStorage.getItem('userToken')
      isRemembered = false
    }

    if (userInfo && token) {
      const userData = JSON.parse(userInfo)
      
      // 如果有用户ID，尝试从API获取最新信息
      if (userData.id) {
        try {
          const result = await employeeAPI.getById(userData.id);
          if (result.success) {
            const employee = result.data;
            
            // 使用API返回的最新数据更新用户信息
            currentUser.value = {
              id: employee.id || userData.id,
              name: employee.name || userData.name || '未知用户',
              username: employee.phone || userData.username || userData.phone || '',
              email: employee.email || userData.email || `${employee.phone}@company.com`,
              phone: employee.phone || userData.phone || '未设置',
              department: userData.department || '技术部',
              role: employee.position || userData.role || '员工',
              employeeId: userData.employeeId || `EMP${String(employee.id || userData.id || 1).padStart(3, '0')}`,
              hireDate: employee.created_at ? employee.created_at.split('T')[0] : userData.hireDate || '2024-01-01',
              avatar: userData.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(employee.name || userData.name || '用户')}&background=4e8cff&color=fff&size=120`,
              location: employee.address || userData.location || '未设置',
              bio: userData.bio || `${employee.name}，${employee.position || '系统用户'}`,
              status: employee.status ? 'online' : 'offline',
              salary: employee.salary || userData.salary || 0,
              address: employee.address || userData.address || ''
            }
            
            // 更新存储中的用户信息
            const updatedUserInfo = { ...userData, ...currentUser.value };
            if (isRemembered) {
              localStorage.setItem('userInfo', JSON.stringify(updatedUserInfo));
            } else {
              sessionStorage.setItem('userInfo', JSON.stringify(updatedUserInfo));
            }
            
            console.log('✅ 从API成功获取最新用户信息');
          } else {
            console.warn('⚠️ 无法从API获取用户信息，使用缓存数据:', result.message);
            // 使用缓存的用户数据
            updateUserFromCache(userData);
          }
        } catch (apiError) {
          console.warn('⚠️ API调用失败，使用缓存数据:', apiError);
          // 使用缓存的用户数据
          updateUserFromCache(userData);
        }
      } else {
        // 没有用户ID，使用缓存数据
        updateUserFromCache(userData);
      }

      // 更新登录会话信息
      loginSession.value = {
        loginTime: new Date(parseInt(token.split('-').pop()) || Date.now()),
        sessionType: isRemembered ? '记住登录' : '会话登录',
        userAgent: navigator.userAgent.split(' ')[0] || 'Unknown',
        ipAddress: '本地访问',
        isRemembered: isRemembered
      }
    } else {
      // 没有登录信息，跳转到登录页
      router.push('/login')
    }
  } catch (error) {
    console.error('加载用户信息失败:', error)
    router.push('/login')
  }
}

// 使用缓存数据更新用户信息
const updateUserFromCache = (userData) => {
  currentUser.value = {
    id: userData.id || 1,
    name: userData.name || userData.username || '未知用户',
    username: userData.username || '',
    email: userData.email || `${userData.username}@company.com`,
    phone: userData.phone || '未设置',
    department: userData.department || '技术部',
    role: userData.role || '用户',
    employeeId: userData.employeeId || `EMP${String(userData.id || 1).padStart(3, '0')}`,
    hireDate: userData.hireDate || '2024-01-01',
    avatar: userData.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.name || userData.username || '用户')}&background=4e8cff&color=fff&size=120`,
    location: userData.location || '未设置',
    bio: userData.bio || `${userData.name || userData.username}，${userData.role || '系统用户'}`,
    status: 'online',
    salary: userData.salary || 0,
    address: userData.address || ''
  }
}

// 工作统计数据
const workStats = ref([
  {
    title: '本月任务',
    value: 18,
    unit: '个',
    icon: 'fas fa-tasks',
    color: '#4e8cff',
    trend: 'up',
    change: '+3'
  },
  {
    title: '完成项目',
    value: 25,
    unit: '个',
    icon: 'fas fa-check-circle',
    color: '#52c41a',
    trend: 'up',
    change: '+2'
  },
  {
    title: '工作时长',
    value: 160,
    unit: '小时',
    icon: 'fas fa-clock',
    color: '#f7b500',
    trend: 'stable',
    change: '0'
  },
  {
    title: '系统评分',
    value: 96,
    unit: '分',
    icon: 'fas fa-star',
    color: '#ff7d4e',
    trend: 'up',
    change: '+5'
  }
])

// 动态生成最近活动（基于用户信息）
const recentActivities = computed(() => [
  {
    id: 1,
    type: 'login',
    title: '用户登录',
    description: `${currentUser.value.name} 于 ${formatTime(loginSession.value.loginTime)} 登录系统`,
    time: getRelativeTime(loginSession.value.loginTime),
    icon: 'fas fa-sign-in-alt',
    color: '#52c41a'
  },
  {
    id: 2,
    type: 'task',
    title: '完成风机数据分析',
    description: '成功完成了本月的设备运行数据分析任务',
    time: '2小时前',
    icon: 'fas fa-chart-line',
    color: '#4e8cff'
  },
  {
    id: 3,
    type: 'system',
    title: '系统维护通知',
    description: '参与了监控系统的例行维护工作',
    time: '1天前',
    icon: 'fas fa-cog',
    color: '#34c7be'
  },
  {
    id: 4,
    type: 'meeting',
    title: '技术评审会议',
    description: '参加了新功能的技术评审会议',
    time: '2天前',
    icon: 'fas fa-users',
    color: '#f7b500'
  }
])

// 快捷功能
const quickActions = ref([
  {
    title: '我的任务',
    description: '查看和管理我的工作任务',
    icon: 'fas fa-clipboard-list',
    color: '#4e8cff',
    count: 5,
    route: '/tasks'
  },
  {
    title: '工作报告',
    description: '查看我的工作报告和统计',
    icon: 'fas fa-file-alt',
    color: '#52c41a',
    count: 12,
    route: '/reports'
  },
  {
    title: '团队协作',
    description: '与团队成员进行协作',
    icon: 'fas fa-users',
    color: '#f7b500',
    count: 8,
    route: '/team'
  },
  {
    title: '系统设置',
    description: '个人账户和偏好设置',
    icon: 'fas fa-cog',
    color: '#8b5cf6',
    count: 0,
    route: '/settings'
  }
])

// 技能标签
const skills = ref([
  { name: 'Vue.js', level: 95, color: '#4fc08d' },
  { name: 'JavaScript', level: 92, color: '#f7df1e' },
  { name: '数据分析', level: 88, color: '#4e8cff' },
  { name: 'Python', level: 85, color: '#3776ab' },
  { name: '项目管理', level: 90, color: '#ff6b6b' },
  { name: '系统架构', level: 82, color: '#a855f7' }
])

// 当前时间
const currentTime = ref(new Date())

// 计算属性
const workingDays = computed(() => {
  const hireDate = new Date(currentUser.value.hireDate)
  const now = new Date()
  const diffTime = Math.abs(now - hireDate)
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
})

const greeting = computed(() => {
  const hour = currentTime.value.getHours()
  if (hour < 12) return '早上好'
  if (hour < 18) return '下午好'
  return '晚上好'
})

const sessionDuration = computed(() => {
  if (!loginSession.value.loginTime) return '未知'
  const now = new Date()
  const loginTime = new Date(loginSession.value.loginTime)
  const diff = now - loginTime
  
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  
  if (hours > 0) {
    return `${hours}小时${minutes}分钟`
  }
  return `${minutes}分钟`
})

// 工具函数
const formatTime = (date) => {
  if (!date) return '未知'
  return new Date(date).toLocaleString('zh-CN')
}

const getRelativeTime = (date) => {
  if (!date) return '未知'
  const now = new Date()
  const diffTime = now - new Date(date)
  const minutes = Math.floor(diffTime / (1000 * 60))
  const hours = Math.floor(diffTime / (1000 * 60 * 60))
  const days = Math.floor(diffTime / (1000 * 60 * 60 * 24))
  
  if (days > 0) return `${days}天前`
  if (hours > 0) return `${hours}小时前`
  if (minutes > 0) return `${minutes}分钟前`
  return '刚刚'
}

// 方法
const updateProfile = () => {
  console.log('更新个人资料')
}

const viewFullStats = () => {
  console.log('查看完整统计')
}

const handleQuickAction = (action) => {
  console.log('快捷操作:', action.title)
}

const refreshData = () => {
  console.log('刷新数据')
  loadUserInfo() // 重新加载用户信息
}

// 退出登录功能
const logout = () => {
  if (confirm('确定要退出登录吗？')) {
    // 清除本地存储的用户信息
    localStorage.removeItem('userToken')
    localStorage.removeItem('userInfo')
    sessionStorage.removeItem('userToken')
    sessionStorage.removeItem('userInfo')

    // 显示退出成功消息
    alert('退出登录成功！')

    // 跳转到登录页面
    router.push('/login')
  }
}

// 生命周期
onMounted(() => {
  console.log('个人主页已加载')
  
  // 加载用户信息
  loadUserInfo()
  
  // 更新时间
  setInterval(() => {
    currentTime.value = new Date()
  }, 60000)
})
</script>

<template>
  <div class="profile-container">
    <!-- 个人信息头部 -->
    <div class="profile-header">
      <div class="profile-banner">
        <div class="profile-avatar-section">
          <div class="profile-avatar">
            <img :src="currentUser.avatar" :alt="currentUser.name" />
            <div class="status-indicator" :class="currentUser.status">
              <i class="fas fa-circle"></i>
            </div>
          </div>
          <div class="profile-basic-info">
            <h1 class="profile-name">{{ greeting }}，{{ currentUser.name }}</h1>
            <p class="profile-role">{{ currentUser.role }} · {{ currentUser.department }}</p>
            <p class="profile-id">工号：{{ currentUser.employeeId }} | 用户名：{{ currentUser.username }}</p>
            <div class="profile-meta">
              <span class="meta-item">
                <i class="fas fa-calendar"></i>
                入职 {{ workingDays }} 天
              </span>
              <span class="meta-item">
                <i class="fas fa-map-marker-alt"></i>
                {{ currentUser.location }}
              </span>
              <span class="meta-item">
                <i class="fas fa-clock"></i>
                在线 {{ sessionDuration }}
              </span>
            </div>
          </div>
        </div>
        <div class="profile-actions">
          <button class="btn btn-primary" @click="updateProfile">
            <i class="fas fa-edit"></i>
            编辑资料
          </button>
          <button class="btn btn-secondary" @click="viewFullStats">
            <i class="fas fa-chart-bar"></i>
            详细统计
          </button>
          <button class="btn btn-logout" @click="logout">
            <i class="fas fa-sign-out-alt"></i>
            退出登录
          </button>
        </div>
      </div>
    </div>

    <!-- 主要内容区域 -->
    <div class="profile-content">
      <!-- 左侧主要内容 -->
      <div class="profile-main">
        <!-- 工作统计 -->
        <section class="stats-section">
          <div class="section-header">
            <h2>
              <i class="fas fa-chart-line"></i>
              工作统计
            </h2>
            <button class="refresh-btn" @click="refreshData">
              <i class="fas fa-sync-alt"></i>
              刷新
            </button>
          </div>
          <div class="stats-grid">
            <div v-for="stat in workStats" :key="stat.title" class="stat-card">
              <div class="stat-icon" :style="{ backgroundColor: stat.color }">
                <i :class="stat.icon"></i>
              </div>
              <div class="stat-content">
                <div class="stat-value">
                  {{ stat.value }}
                  <span class="stat-unit">{{ stat.unit }}</span>
                </div>
                <div class="stat-title">{{ stat.title }}</div>
                <div class="stat-trend" :class="stat.trend">
                  <i :class="stat.trend === 'up' ? 'fas fa-arrow-up' : stat.trend === 'down' ? 'fas fa-arrow-down' : 'fas fa-minus'"></i>
                  {{ stat.change }}
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- 快捷功能 -->
        <section class="quick-actions-section">
          <div class="section-header">
            <h2>
              <i class="fas fa-bolt"></i>
              快捷功能
            </h2>
          </div>
          <div class="quick-actions-grid">
            <div
              v-for="action in quickActions"
              :key="action.title"
              class="quick-action-card"
              @click="handleQuickAction(action)"
            >
              <div class="action-icon" :style="{ backgroundColor: action.color }">
                <i :class="action.icon"></i>
                <span v-if="action.count > 0" class="action-badge">{{ action.count }}</span>
              </div>
              <div class="action-content">
                <h3 class="action-title">{{ action.title }}</h3>
                <p class="action-description">{{ action.description }}</p>
              </div>
              <div class="action-arrow">
                <i class="fas fa-chevron-right"></i>
              </div>
            </div>
          </div>
        </section>

        <!-- 最近活动 -->
        <section class="activities-section">
          <div class="section-header">
            <h2>
              <i class="fas fa-history"></i>
              最近活动
            </h2>
          </div>
          <div class="activities-list">
            <div v-for="activity in recentActivities" :key="activity.id" class="activity-item">
              <div class="activity-icon" :style="{ backgroundColor: activity.color }">
                <i :class="activity.icon"></i>
              </div>
              <div class="activity-content">
                <h4 class="activity-title">{{ activity.title }}</h4>
                <p class="activity-description">{{ activity.description }}</p>
                <span class="activity-time">{{ activity.time }}</span>
              </div>
            </div>
          </div>
        </section>
      </div>

      <!-- 右侧边栏 -->
      <div class="profile-sidebar">
        <!-- 登录会话信息 -->
        <section class="session-info-section">
          <div class="section-header">
            <h3>
              <i class="fas fa-shield-alt"></i>
              会话信息
            </h3>
          </div>
          <div class="session-info-card">
            <div class="info-item">
              <label>登录时间</label>
              <span>{{ formatTime(loginSession.loginTime) }}</span>
            </div>
            <div class="info-item">
              <label>会话类型</label>
              <span class="session-type" :class="{ 'remembered': loginSession.isRemembered }">
                <i :class="loginSession.isRemembered ? 'fas fa-bookmark' : 'fas fa-clock'"></i>
                {{ loginSession.sessionType }}
              </span>
            </div>
            <div class="info-item">
              <label>在线时长</label>
              <span>{{ sessionDuration }}</span>
            </div>
            <div class="info-item">
              <label>访问方式</label>
              <span>{{ loginSession.ipAddress }}</span>
            </div>
            <div class="info-item">
              <label>浏览器</label>
              <span>{{ loginSession.userAgent }}</span>
            </div>
          </div>
        </section>

        <!-- 个人详细信息 -->
        <section class="detail-info-section">
          <div class="section-header">
            <h3>
              <i class="fas fa-user"></i>
              个人信息
            </h3>
          </div>
          <div class="detail-info-card">
            <div class="info-item">
              <label>员工ID</label>
              <span>{{ currentUser.id }}</span>
            </div>
            <div class="info-item">
              <label>邮箱</label>
              <span>{{ currentUser.email }}</span>
            </div>
            <div class="info-item">
              <label>电话</label>
              <span>{{ currentUser.phone }}</span>
            </div>
            <div class="info-item">
              <label>职位</label>
              <span>{{ currentUser.role }}</span>
            </div>
            <div class="info-item">
              <label>薪资</label>
              <span class="salary-info">
                <i class="fas fa-dollar-sign"></i>
                {{ currentUser.salary ? currentUser.salary.toLocaleString() : '未设置' }} 元
              </span>
            </div>
            <div class="info-item">
              <label>地址</label>
              <span>{{ currentUser.address || '未设置' }}</span>
            </div>
            <div class="info-item">
              <label>入职日期</label>
              <span>{{ currentUser.hireDate }}</span>
            </div>
            <div class="info-item">
              <label>个人简介</label>
              <span class="bio">{{ currentUser.bio }}</span>
            </div>
            <div class="info-item">
              <label>账户状态</label>
              <span class="status-badge" :class="{ 'active': currentUser.status === 'online' }">
                <i :class="currentUser.status === 'online' ? 'fas fa-check-circle' : 'fas fa-times-circle'"></i>
                {{ currentUser.status === 'online' ? '正常' : '禁用' }}
              </span>
            </div>
          </div>
        </section>

        <!-- 技能标签 -->
        <section class="skills-section">
          <div class="section-header">
            <h3>
              <i class="fas fa-code"></i>
              专业技能
            </h3>
          </div>
          <div class="skills-card">
            <div v-for="skill in skills" :key="skill.name" class="skill-item">
              <div class="skill-info">
                <span class="skill-name">{{ skill.name }}</span>
                <span class="skill-level">{{ skill.level }}%</span>
              </div>
              <div class="skill-progress">
                <div 
                  class="skill-progress-bar" 
                  :style="{ width: skill.level + '%', backgroundColor: skill.color }"
                ></div>
              </div>
            </div>
          </div>
        </section>

        <!-- 快速操作 -->
        <section class="quick-operations-section">
          <div class="section-header">
            <h3>
              <i class="fas fa-tools"></i>
              快速操作
            </h3>
          </div>
          <div class="quick-operations-card">
            <button class="operation-btn operation-btn-primary" @click="updateProfile">
              <i class="fas fa-user-edit"></i>
              修改密码
            </button>
            <button class="operation-btn operation-btn-secondary" @click="viewFullStats">
              <i class="fas fa-download"></i>
              导出数据
            </button>
            <button class="operation-btn operation-btn-danger" @click="logout">
              <i class="fas fa-sign-out-alt"></i>
              安全退出
            </button>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 简洁版个人主页 - 符合fan.css风格 */
.profile-container {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 0;
}

/* 个人信息头部 */
.profile-header {
  background: linear-gradient(135deg, #4e8cff 0%, #34c7be 100%);
  padding: 40px 24px;
  color: white;
  position: relative;
}

.profile-banner {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.profile-avatar-section {
  display: flex;
  align-items: center;
  gap: 24px;
}

.profile-avatar {
  position: relative;
}

.profile-avatar img {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  border: 3px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.status-indicator {
  position: absolute;
  bottom: 6px;
  right: 6px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 2px solid white;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
}

.status-indicator.online {
  background: #52c41a;
  color: white;
}

.status-indicator.offline {
  background: #8c8c8c;
  color: white;
}

.profile-basic-info {
  flex: 1;
}

.profile-name {
  font-size: 28px;
  font-weight: 700;
  margin: 0 0 8px 0;
  color: white;
}

.profile-role {
  font-size: 16px;
  margin: 0 0 4px 0;
  opacity: 0.9;
}

.profile-id {
  font-size: 14px;
  margin: 0 0 16px 0;
  opacity: 0.8;
}

.profile-meta {
  display: flex;
  gap: 24px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  opacity: 0.9;
}

.profile-actions {
  display: flex;
  gap: 12px;
}

.btn {
  padding: 10px 20px;
  border-radius: 6px;
  border: none;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-primary {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.btn-primary:hover {
  background: rgba(255, 255, 255, 0.3);
}

.btn-secondary {
  background: transparent;
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.btn-secondary:hover {
  background: rgba(255, 255, 255, 0.1);
}

.btn-logout {
  background: transparent;
  color: white;
  border: none;
  cursor: pointer;
  padding: 0;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.2s ease;
}

.btn-logout:hover {
  color: rgba(255, 255, 255, 0.8);
}

/* 主要内容区域 */
.profile-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 24px;
}

.profile-main {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.profile-sidebar {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* 章节样式 */
section {
  background: white;
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(78, 140, 255, 0.04);
  border: 1px solid #f0f6ff;
  overflow: hidden;
}

.section-header {
  padding: 16px 20px;
  border-bottom: 1px solid #f0f6ff;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #f5f8ff;
}

.section-header h2,
.section-header h3 {
  font-size: 16px;
  font-weight: 700;
  color: #222a36;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.section-header i {
  font-size: 18px;
  color: #4e8cff;
}

.refresh-btn {
  background: none;
  border: none;
  color: #6b7a99;
  cursor: pointer;
  padding: 6px;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.refresh-btn:hover {
  background: #f0f6ff;
  color: #4e8cff;
}

/* 统计卡片 */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px;
  padding: 20px;
}

.stat-card {
  background: #f5f8ff;
  border-radius: 8px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  transition: all 0.2s ease;
  border: 1px solid #e8f0ff;
}

.stat-card:hover {
  box-shadow: 0 2px 8px rgba(78, 140, 255, 0.08);
}

.stat-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 18px;
  flex-shrink: 0;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 20px;
  font-weight: bold;
  color: #222a36;
  line-height: 1;
  margin-bottom: 4px;
}

.stat-unit {
  font-size: 12px;
  font-weight: 500;
  color: #8a98b3;
  margin-left: 2px;
}

.stat-title {
  font-size: 13px;
  color: #6b7a99;
  margin-bottom: 6px;
}

.stat-trend {
  font-size: 12px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 4px;
}

.stat-trend.up { color: #52c41a; }
.stat-trend.down { color: #ff4e4e; }
.stat-trend.stable { color: #8a98b3; }

/* 快捷功能 */
.quick-actions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
  padding: 20px;
}

.quick-action-card {
  background: white;
  border-radius: 8px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid #f0f6ff;
}

.quick-action-card:hover {
  background: #f5f8ff;
  box-shadow: 0 2px 8px rgba(78, 140, 255, 0.08);
}

.action-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 18px;
  position: relative;
  flex-shrink: 0;
}

.action-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  background: #ff4e4e;
  color: white;
  font-size: 10px;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 8px;
  min-width: 16px;
  text-align: center;
}

.action-content {
  flex: 1;
}

.action-title {
  font-size: 14px;
  font-weight: 600;
  color: #222a36;
  margin: 0 0 4px 0;
}

.action-description {
  font-size: 13px;
  color: #6b7a99;
  margin: 0;
  line-height: 1.4;
}

.action-arrow {
  color: #d0d8e8;
  font-size: 14px;
  transition: all 0.2s ease;
}

.quick-action-card:hover .action-arrow {
  color: #4e8cff;
}

/* 活动列表 */
.activities-list {
  padding: 20px;
}

.activity-item {
  display: flex;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid #f5f8ff;
}

.activity-item:last-child {
  border-bottom: none;
}

.activity-icon {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 14px;
  flex-shrink: 0;
}

.activity-content {
  flex: 1;
}

.activity-title {
  font-size: 14px;
  font-weight: 600;
  color: #222a36;
  margin: 0 0 4px 0;
}

.activity-description {
  font-size: 13px;
  color: #6b7a99;
  margin: 0 0 6px 0;
  line-height: 1.4;
}

.activity-time {
  font-size: 12px;
  color: #8a98b3;
}

/* 侧边栏卡片 */
.detail-info-card,
.skills-card,
.calendar-card {
  padding: 16px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 16px;
}

.info-item:last-child {
  margin-bottom: 0;
}

.info-item label {
  font-size: 12px;
  font-weight: 600;
  color: #8a98b3;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.info-item span {
  font-size: 14px;
  color: #222a36;
}

.info-item .bio {
  line-height: 1.5;
  color: #6b7a99;
}

/* 薪资信息样式 */
.info-item .salary-info {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  font-weight: 600;
  color: #222a36;
}

.info-item .salary-info i {
  color: #52c41a;
  font-size: 12px;
}

/* 状态徽章样式 */
.info-item .status-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 13px;
  font-weight: 600;
  background: #fff2f0;
  color: #ff4d4f;
  border: 1px solid #ffccc7;
  width: fit-content;
}

.info-item .status-badge.active {
  background: #f6ffed;
  color: #52c41a;
  border-color: #b7eb8f;
}

.info-item .status-badge i {
  font-size: 12px;
}

/* 技能进度条 */
.skill-item {
  margin-bottom: 16px;
}

.skill-item:last-child {
  margin-bottom: 0;
}

.skill-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.skill-name {
  font-size: 14px;
  font-weight: 600;
  color: #222a36;
}

.skill-level {
  font-size: 12px;
  font-weight: 600;
  color: #8a98b3;
}

.skill-progress {
  height: 6px;
  background: #f5f8ff;
  border-radius: 3px;
  overflow: hidden;
}

.skill-progress-bar {
  height: 100%;
  border-radius: 3px;
  transition: width 0.3s ease;
}

/* 会话信息样式 */
.session-info-section {
  margin-bottom: 24px;
}

.session-info-card {
  padding: 16px;
}

.session-type {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 13px;
  font-weight: 600;
  background: #f0f6ff;
  color: #4e8cff;
  border: 1px solid #e1ecf4;
}

.session-type.remembered {
  background: #f0f9ff;
  color: #0369a1;
  border-color: #bae6fd;
}

.session-type i {
  font-size: 12px;
}

/* 考勤汇总 */
.calendar-summary {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #f5f8ff;
  border-radius: 6px;
  border-left: 3px solid #4e8cff;
}

.summary-label {
  font-size: 13px;
  color: #6b7a99;
}

.summary-value {
  font-size: 14px;
  font-weight: 600;
  color: #222a36;
}

/* 快速操作按钮 */
.quick-operations-card {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.operation-btn {
  width: 100%;
  padding: 12px 16px;
  border-radius: 6px;
  border: none;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 8px;
  justify-content: flex-start;
}

.operation-btn i {
  font-size: 14px;
  width: 16px;
  text-align: center;
}

.operation-btn-primary {
  background: #4e8cff;
  color: white;
  border: 1px solid #4e8cff;
}

.operation-btn-primary:hover {
  background: #3b7bef;
  box-shadow: 0 2px 8px rgba(78, 140, 255, 0.2);
}

.operation-btn-secondary {
  background: #34c7be;
  color: white;
  border: 1px solid #34c7be;
}

.operation-btn-secondary:hover {
  background: #2bb5ac;
  box-shadow: 0 2px 8px rgba(52, 199, 190, 0.2);
}

.operation-btn-danger {
  background: #ff4e4e;
  color: white;
  border: 1px solid #ff4e4e;
}

.operation-btn-danger:hover {
  background: #ef3e3e;
  box-shadow: 0 2px 8px rgba(255, 78, 78, 0.2);
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .profile-content {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  .profile-sidebar {
    order: -1;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .profile-container {
    padding: 16px;
  }
  
  .profile-banner {
    flex-direction: column;
    text-align: center;
    gap: 20px;
  }
  
  .profile-avatar-section {
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 16px;
  }
  
  .profile-meta {
    flex-direction: column;
    gap: 8px;
  }
  
  .profile-actions {
    justify-content: center;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .quick-actions-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .profile-header {
    padding: 24px 16px;
  }
  
  .profile-content {
    padding: 16px;
  }
  
  .btn {
    padding: 8px 16px;
    font-size: 13px;
  }
}
</style> 