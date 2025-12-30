<template>
  <view class="tasks-container">
    <!-- 搜索和筛选 -->
    <view class="search-section">
      <view class="search-bar">
        <text class="search-icon">🔍</text>
        <input 
          v-model="searchKeyword" 
          placeholder="搜索任务..." 
          @input="handleSearch"
          class="search-input"
        />
      </view>
      <view class="filter-tabs">
        <text 
          class="filter-tab" 
          :class="{ active: currentFilter === filter.value }"
          v-for="filter in filterOptions" 
          :key="filter.value"
          @click="setFilter(filter.value)"
        >
          {{ filter.label }}
        </text>
      </view>
    </view>

    <!-- 任务列表 -->
    <view class="task-list">
      <view 
        class="task-card" 
        v-for="task in filteredTasks" 
        :key="task.id"
        @click="goToTaskDetail(task)"
      >
        <view class="task-header">
          <view class="task-priority" :class="'priority-' + task.priority"></view>
          <view class="task-title-section">
            <text class="task-title">{{ task.title }}</text>
            <text class="task-id">#{{ task.id }}</text>
          </view>
          <view class="task-status" :class="'status-' + task.status">
            <text>{{ task.statusText }}</text>
          </view>
        </view>
        
        <view class="task-content">
          <view class="task-info">
            <text class="info-label">📍</text>
            <text class="info-text">{{ task.location }}</text>
          </view>
          <view class="task-info">
            <text class="info-label">⏰</text>
            <text class="info-text">{{ task.plannedTime }}</text>
          </view>
          <view class="task-info">
            <text class="info-label">👤</text>
            <text class="info-text">{{ task.assignee }}</text>
          </view>
        </view>
        
        <view class="task-actions">
          <button 
            class="action-btn start-btn" 
            v-if="task.status === 'pending'"
            @click.stop="startTask(task)"
          >
            开始任务
          </button>
          <button 
            class="action-btn complete-btn" 
            v-if="task.status === 'in-progress'"
            @click.stop="completeTask(task)"
          >
            完成任务
          </button>
          <button 
            class="action-btn detail-btn"
            @click.stop="goToTaskDetail(task)"
          >
            查看详情
          </button>
        </view>
      </view>
    </view>

    <!-- 空状态 -->
    <view class="empty-state" v-if="filteredTasks.length === 0">
      <text class="empty-icon">📋</text>
      <text class="empty-title">暂无任务</text>
      <text class="empty-desc">当前筛选条件下没有找到任务</text>
    </view>

    <!-- 浮动添加按钮 -->
    <view class="fab" @click="addTask">
      <text class="fab-icon">+</text>
    </view>
  </view>
</template>

<script>
import Navigation from '@/utils/navigation.js'

export default {
  data() {
    return {
      searchKeyword: '',
      currentFilter: 'all',
      filterOptions: [
        { label: '全部', value: 'all' },
        { label: '待执行', value: 'pending' },
        { label: '进行中', value: 'in-progress' },
        { label: '已完成', value: 'completed' },
        { label: '紧急', value: 'urgent' },
        { label: '巡检', value: 'inspection' }
      ],
      allTasks: [],
      isLoading: false
    }
  },
  
  computed: {
    filteredTasks() {
      let tasks = this.allTasks
      
      // 搜索过滤
      if (this.searchKeyword) {
        tasks = tasks.filter(task => 
          task.title.includes(this.searchKeyword) || 
          task.location.includes(this.searchKeyword) ||
          task.assignee.includes(this.searchKeyword)
        )
      }
      
      // 状态过滤
      if (this.currentFilter !== 'all') {
        if (this.currentFilter === 'urgent') {
          tasks = tasks.filter(task => task.priority === 'high')
        } else if (this.currentFilter === 'inspection') {
          tasks = tasks.filter(task => task.title.includes('巡检'))
        } else {
          tasks = tasks.filter(task => task.status === this.currentFilter)
        }
      }
      
      // 按优先级和时间排序
      return tasks.sort((a, b) => {
        const priorityOrder = { high: 3, medium: 2, low: 1 }
        const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority]
        if (priorityDiff !== 0) return priorityDiff
        
        return new Date(a.plannedTime) - new Date(b.plannedTime)
      })
    }
  },
  
  onLoad(options) {
    // 处理从首页传递的筛选参数
    if (options.filter) {
      this.currentFilter = options.filter
    }
    this.loadTasks()
  },
  
  onShow() {
    this.loadTasks()
  },
  
  // 下拉刷新
  onPullDownRefresh() {
    this.refreshTasks()
  },
  
  methods: {
    // 加载任务数据
    loadTasks() {
      if (this.isLoading) return
      
      this.isLoading = true
      // 模拟异步请求
      setTimeout(() => {
        this.allTasks = [
          {
            id: 1,
            title: 'A01号风机齿轮箱检修',
            location: 'A区 01号风机',
            plannedTime: '2024-01-15 09:00-11:00',
            assignee: '张三',
            status: 'pending',
            statusText: '待执行',
            priority: 'high',
            description: '齿轮箱出现异响，需要进行全面检修',
            estimatedDuration: '2小时',
            equipment: 'A01号风机',
            taskType: 'maintenance'
          },
          {
            id: 2,
            title: 'B05号风机定期维护',
            location: 'B区 05号风机',
            plannedTime: '2024-01-15 14:00-16:00',
            assignee: '李四',
            status: 'in-progress',
            statusText: '进行中',
            priority: 'medium',
            description: '定期维护，更换润滑油，检查各部件',
            estimatedDuration: '2小时',
            equipment: 'B05号风机',
            taskType: 'maintenance'
          },
          {
            id: 3,
            title: 'C区巡检任务',
            location: 'C区 全区域',
            plannedTime: '2024-01-15 16:30-17:30',
            assignee: '王五',
            status: 'pending',
            statusText: '待执行',
            priority: 'low',
            description: '日常巡检，记录设备运行状态',
            estimatedDuration: '1小时',
            equipment: 'C区全部风机',
            taskType: 'inspection'
          },
          {
            id: 4,
            title: 'D03号风机叶片检修',
            location: 'D区 03号风机',
            plannedTime: '2024-01-16 08:00-12:00',
            assignee: '赵六',
            status: 'completed',
            statusText: '已完成',
            priority: 'high',
            description: '叶片损伤修复，已完成检修',
            estimatedDuration: '4小时',
            equipment: 'D03号风机',
            taskType: 'repair'
          },
          {
            id: 5,
            title: 'E区风机紧急维修',
            location: 'E区 02号风机',
            plannedTime: '2024-01-15 20:00-22:00',
            assignee: '钱七',
            status: 'pending',
            statusText: '待执行',
            priority: 'high',
            description: '紧急故障维修，发电机异常',
            estimatedDuration: '2小时',
            equipment: 'E02号风机',
            taskType: 'urgent'
          }
        ]
        this.isLoading = false
      }, 800)
    },
    
    // 刷新任务
    refreshTasks() {
      this.loadTasks()
      setTimeout(() => {
        uni.stopPullDownRefresh()
        uni.showToast({
          title: '刷新成功',
          icon: 'success'
        })
      }, 1000)
    },
    
    // 设置筛选条件
    setFilter(filter) {
      this.currentFilter = filter
      // 触发触觉反馈
      uni.vibrateShort()
    },
    
    // 搜索处理
    handleSearch() {
      // 实时搜索，通过computed自动处理
      // 可以在这里添加防抖逻辑
    },
    
    // 开始任务
    startTask(task) {
      uni.showModal({
        title: '确认开始任务',
        content: `确定要开始执行"${task.title}"吗？`,
        success: (res) => {
          if (res.confirm) {
            task.status = 'in-progress'
            task.statusText = '进行中'
            // 更新本地存储
            this.updateTaskInStorage(task)
            uni.showToast({
              title: '任务已开始',
              icon: 'success'
            })
            // 触觉反馈
            uni.vibrateShort()
          }
        }
      })
    },
    
    // 完成任务
    completeTask(task) {
      uni.showModal({
        title: '确认完成任务',
        content: `确定已完成"${task.title}"吗？`,
        success: (res) => {
          if (res.confirm) {
            task.status = 'completed'
            task.statusText = '已完成'
            task.completedTime = new Date().toISOString()
            // 更新本地存储
            this.updateTaskInStorage(task)
            uni.showToast({
              title: '任务已完成',
              icon: 'success'
            })
            // 触觉反馈
            uni.vibrateShort()
          }
        }
      })
    },
    
    // 更新任务到本地存储
    updateTaskInStorage(task) {
      try {
        let storedTasks = uni.getStorageSync('tasks') || []
        const index = storedTasks.findIndex(t => t.id === task.id)
        if (index >= 0) {
          storedTasks[index] = { ...task }
        } else {
          storedTasks.push({ ...task })
        }
        uni.setStorageSync('tasks', storedTasks)
      } catch (error) {
        console.error('更新任务存储失败:', error)
      }
    },
    
    // 跳转到任务详情
    goToTaskDetail(task) {
      Navigation.goToTaskDetail(task.id)
    },
    
    // 添加任务
    addTask() {
      uni.showActionSheet({
        itemList: ['创建维护任务', '创建巡检任务', '创建紧急任务'],
        success: (res) => {
          const taskTypes = ['maintenance', 'inspection', 'urgent']
          const taskType = taskTypes[res.tapIndex]
          this.showComingSoon(`创建${['维护', '巡检', '紧急'][res.tapIndex]}任务`)
        }
      })
    },
    
    // 显示功能开发中提示
    showComingSoon(feature) {
      uni.showModal({
        title: '功能开发中',
        content: `${feature}功能正在开发中，敬请期待！`,
        showCancel: false,
        confirmText: '知道了'
      })
    },
    
    // 跳转到首页
    goToHome() {
      Navigation.goHome()
    },
    
    // 跳转到消息页面
    goToMessages() {
      Navigation.goToMessages()
    },
    
    // 跳转到个人中心
    goToProfile() {
      Navigation.goToProfile()
    }
  }
}
</script>

<style lang="scss" scoped>
.tasks-container {
  background: #f8f9fa;
  min-height: 100vh;
  padding-bottom: 120rpx;
}

.search-section {
  background: white;
  padding: 30rpx;
  margin-bottom: 20rpx;
  
  .search-bar {
    display: flex;
    align-items: center;
    background: #f8f9fa;
    border-radius: 16rpx;
    padding: 20rpx;
    margin-bottom: 30rpx;
    
    .search-icon {
      margin-right: 20rpx;
      font-size: 32rpx;
      color: #666;
    }
    
    .search-input {
      flex: 1;
      font-size: 28rpx;
      color: #333;
    }
  }
  
  .filter-tabs {
    display: flex;
    gap: 20rpx;
    
    .filter-tab {
      padding: 16rpx 32rpx;
      background: #f8f9fa;
      border-radius: 32rpx;
      font-size: 26rpx;
      color: #666;
      transition: all 0.3s;
      
      &.active {
        background: #3498db;
        color: white;
      }
    }
  }
}

.task-list {
  padding: 0 30rpx;
}

.task-card {
  background: white;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.1);
  
  .task-header {
    display: flex;
    align-items: flex-start;
    margin-bottom: 20rpx;
    
    .task-priority {
      width: 8rpx;
      height: 60rpx;
      border-radius: 4rpx;
      margin-right: 20rpx;
      margin-top: 8rpx;
      
      &.priority-high {
        background: #e74c3c;
      }
      
      &.priority-medium {
        background: #f39c12;
      }
      
      &.priority-low {
        background: #27ae60;
      }
    }
    
    .task-title-section {
      flex: 1;
      
      .task-title {
        display: block;
        font-size: 32rpx;
        font-weight: bold;
        color: #333;
        margin-bottom: 8rpx;
      }
      
      .task-id {
        font-size: 24rpx;
        color: #999;
      }
    }
    
    .task-status {
      padding: 8rpx 16rpx;
      border-radius: 16rpx;
      font-size: 24rpx;
      
      &.status-pending {
        background: #fff3cd;
        color: #856404;
      }
      
      &.status-in-progress {
        background: #d1ecf1;
        color: #0c5460;
      }
      
      &.status-completed {
        background: #d4edda;
        color: #155724;
      }
    }
  }
  
  .task-content {
    margin-bottom: 20rpx;
    
    .task-info {
      display: flex;
      align-items: center;
      margin-bottom: 12rpx;
      
      .info-label {
        margin-right: 16rpx;
        font-size: 24rpx;
      }
      
      .info-text {
        font-size: 26rpx;
        color: #666;
      }
    }
  }
  
  .task-actions {
    display: flex;
    gap: 20rpx;
    
    .action-btn {
      padding: 16rpx 32rpx;
      border-radius: 8rpx;
      font-size: 24rpx;
      border: none;
      
      &.start-btn {
        background: #27ae60;
        color: white;
      }
      
      &.complete-btn {
        background: #3498db;
        color: white;
      }
      
      &.detail-btn {
        background: #f8f9fa;
        color: #666;
      }
    }
  }
}

.empty-state {
  text-align: center;
  padding: 120rpx 40rpx;
  
  .empty-icon {
    display: block;
    font-size: 120rpx;
    margin-bottom: 30rpx;
    opacity: 0.5;
  }
  
  .empty-title {
    display: block;
    font-size: 32rpx;
    color: #333;
    margin-bottom: 16rpx;
  }
  
  .empty-desc {
    font-size: 26rpx;
    color: #999;
  }
}

.fab {
  position: fixed;
  bottom: 120rpx;
  right: 40rpx;
  width: 112rpx;
  height: 112rpx;
  background: #3498db;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8rpx 24rpx rgba(52, 152, 219, 0.4);
  z-index: 100;
  
  .fab-icon {
    font-size: 48rpx;
    color: white;
    font-weight: bold;
  }
}
</style> 