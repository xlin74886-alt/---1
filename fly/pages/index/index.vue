<template>
  <view class="index-container">
    <!-- 顶部用户信息 -->
    <view class="header-section">
      <view class="user-info">
        <image class="avatar" :src="userInfo.avatar" mode="aspectFill"></image>
        <view class="user-details">
          <text class="greeting">{{ greeting }}</text>
          <text class="username">{{ userInfo.name }}</text>
          <text class="position">{{ userInfo.position }}</text>
        </view>
        <view class="weather-info">
          <text class="weather">{{ weather.temp }}°C</text>
          <text class="weather-desc">{{ weather.desc }}</text>
        </view>
      </view>
    </view>
    
    <!-- 快捷功能 -->
    <view class="quick-actions">
      <view class="action-grid">
        <view 
          class="action-item" 
          v-for="(action, index) in quickActions" 
          :key="index"
          @click="handleQuickAction(action)"
        >
          <view class="action-icon" :style="{ background: action.color }">
            <text class="icon">{{ action.icon }}</text>
          </view>
          <text class="action-text">{{ action.title }}</text>
          <text class="action-count" v-if="action.count">{{ action.count }}</text>
        </view>
      </view>
    </view>
    
    <!-- 今日概览 -->
    <view class="overview-section">
      <view class="section-header">
        <text class="section-title">今日概览</text>
        <text class="section-date">{{ currentDate }}</text>
      </view>
      
      <view class="overview-cards">
        <view class="overview-card" v-for="(item, index) in overviewData" :key="index">
          <view class="card-header">
            <text class="card-title">{{ item.title }}</text>
            <text class="card-icon">{{ item.icon }}</text>
          </view>
          <view class="card-content">
            <text class="card-number">{{ item.value }}</text>
            <text class="card-unit">{{ item.unit }}</text>
          </view>
          <view class="card-footer">
            <text class="card-trend" :class="item.trend > 0 ? 'positive' : 'negative'">
              {{ item.trend > 0 ? '+' : '' }}{{ item.trend }}%
            </text>
            <text class="card-desc">较昨日</text>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 待办任务 -->
    <view class="tasks-section">
      <view class="section-header">
        <text class="section-title">待办任务</text>
        <text class="more-btn" @click="goToTasks">查看全部</text>
      </view>
      
      <view class="task-list">
        <view 
          class="task-item" 
          v-for="task in todayTasks" 
          :key="task.id"
          @click="goToTaskDetail(task)"
        >
          <view class="task-priority" :class="'priority-' + task.priority"></view>
          <view class="task-content">
            <text class="task-title">{{ task.title }}</text>
            <text class="task-location">{{ task.location }}</text>
            <view class="task-meta">
              <text class="task-time">{{ task.plannedTime }}</text>
              <text class="task-status" :class="'status-' + task.status">{{ task.statusText }}</text>
            </view>
          </view>
          <view class="task-action">
            <text class="arrow">▶</text>
          </view>
        </view>
      </view>
      
      <view class="empty-state" v-if="todayTasks.length === 0">
        <text class="empty-icon">📋</text>
        <text class="empty-text">今日暂无待办任务</text>
      </view>
    </view>
    
    <!-- 消息通知 -->
    <view class="messages-section">
      <view class="section-header">
        <text class="section-title">最新消息</text>
        <text class="more-btn" @click="goToMessages">查看全部</text>
      </view>
      
      <view class="message-list">
        <view 
          class="message-item" 
          v-for="message in recentMessages" 
          :key="message.id"
          @click="handleMessage(message)"
        >
          <view class="message-dot" :class="{ unread: !message.read }"></view>
          <view class="message-content">
            <text class="message-title">{{ message.title }}</text>
            <text class="message-time">{{ message.time }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import Navigation from '@/utils/navigation.js'

export default {
  data() {
    return {
      userInfo: {},
      currentDate: '',
      greeting: '',
      weather: {
        temp: 22,
        desc: '晴'
      },
      quickActions: [
        { title: '待办任务', icon: '📋', color: '#3498db', count: 5, action: 'tasks' },
        { title: '紧急维修', icon: '🔧', color: '#e74c3c', count: 2, action: 'urgent' },
        { title: '设备巡检', icon: '🔍', color: '#27ae60', count: 3, action: 'inspection' },
        { title: '工作报告', icon: '📄', color: '#f39c12', count: '', action: 'report' }
      ],
      overviewData: [
        { title: '完成任务', value: 8, unit: '项', trend: 25, icon: '✅' },
        { title: '设备数量', value: 15, unit: '台', trend: 0, icon: '⚙️' },
        { title: '工作时长', value: 6.5, unit: '小时', trend: -5, icon: '⏰' },
        { title: '故障率', value: 2.1, unit: '%', trend: -12, icon: '⚠️' }
      ],
      todayTasks: [],
      recentMessages: []
    }
  },
  
  onLoad() {
    this.initPage()
  },
  
  onShow() {
    this.checkLoginStatus()
    this.loadTodayTasks()
    this.loadRecentMessages()
    this.updateQuickActionsCount()
  },
  
  // 下拉刷新
  onPullDownRefresh() {
    this.refreshData()
  },
  
  // 上拉加载
  onReachBottom() {
    this.loadMoreTasks()
  },
  
  methods: {
    // 初始化页面
    initPage() {
      this.setCurrentDate()
      this.setGreeting()
      this.loadUserInfo()
    },
    
    // 检查登录状态
    checkLoginStatus() {
      const isLogin = uni.getStorageSync('isLogin')
      if (!isLogin) {
        Navigation.goToLogin()
      }
    },
    
    // 加载用户信息
    loadUserInfo() {
      const userInfo = uni.getStorageSync('userInfo')
      if (userInfo) {
        this.userInfo = userInfo
      } else {
        // 默认用户信息
        this.userInfo = {
          name: '张工程师',
          position: '维护工程师',
          avatar: '/static/default-avatar.png'
        }
      }
    },
    
    // 设置当前日期
    setCurrentDate() {
      const now = new Date()
      const year = now.getFullYear()
      const month = String(now.getMonth() + 1).padStart(2, '0')
      const day = String(now.getDate()).padStart(2, '0')
      this.currentDate = `${year}年${month}月${day}日`
    },
    
    // 设置问候语
    setGreeting() {
      const hour = new Date().getHours()
      if (hour < 6) {
        this.greeting = '深夜好'
      } else if (hour < 9) {
        this.greeting = '早上好'
      } else if (hour < 12) {
        this.greeting = '上午好'
      } else if (hour < 14) {
        this.greeting = '中午好'
      } else if (hour < 17) {
        this.greeting = '下午好'
      } else if (hour < 19) {
        this.greeting = '傍晚好'
      } else {
        this.greeting = '晚上好'
      }
    },
    
    // 刷新数据
    refreshData() {
      Promise.all([
        this.loadTodayTasks(),
        this.loadRecentMessages(),
        this.updateQuickActionsCount()
      ]).then(() => {
        uni.stopPullDownRefresh()
        uni.showToast({
          title: '刷新成功',
          icon: 'success'
        })
      }).catch(() => {
        uni.stopPullDownRefresh()
        uni.showToast({
          title: '刷新失败',
          icon: 'none'
        })
      })
    },
    
    // 加载今日任务
    loadTodayTasks() {
      return new Promise((resolve) => {
        // 模拟异步请求
        setTimeout(() => {
          this.todayTasks = [
            {
              id: 1,
              title: 'A01号风机齿轮箱检修',
              location: 'A区 01号风机',
              plannedTime: '09:00-11:00',
              status: 'pending',
              statusText: '待执行',
              priority: 'high'
            },
            {
              id: 2,
              title: 'B05号风机定期维护',
              location: 'B区 05号风机',
              plannedTime: '14:00-16:00',
              status: 'in-progress',
              statusText: '进行中',
              priority: 'medium'
            },
            {
              id: 3,
              title: 'C区巡检任务',
              location: 'C区 全区域',
              plannedTime: '16:30-17:30',
              status: 'pending',
              statusText: '待执行',
              priority: 'low'
            }
          ]
          resolve()
        }, 500)
      })
    },
    
    // 加载更多任务
    loadMoreTasks() {
      // 模拟加载更多数据
      uni.showToast({
        title: '暂无更多数据',
        icon: 'none'
      })
    },
    
    // 加载最新消息
    loadRecentMessages() {
      return new Promise((resolve) => {
        setTimeout(() => {
          this.recentMessages = [
            {
              id: 1,
              title: 'A01号风机异常报警',
              time: '10分钟前',
              read: false
            },
            {
              id: 2,
              title: '周维护计划已更新',
              time: '1小时前',
              read: true
            },
            {
              id: 3,
              title: '系统维护通知',
              time: '2小时前',
              read: true
            }
          ]
          resolve()
        }, 300)
      })
    },
    
    // 更新快捷操作计数
    updateQuickActionsCount() {
      return new Promise((resolve) => {
        setTimeout(() => {
          // 更新任务数量
          const pendingTasksCount = this.todayTasks.filter(task => task.status === 'pending').length
          const urgentTasksCount = this.todayTasks.filter(task => task.priority === 'high').length
          const inspectionTasksCount = this.todayTasks.filter(task => task.title.includes('巡检')).length
          
          this.quickActions[0].count = pendingTasksCount
          this.quickActions[1].count = urgentTasksCount
          this.quickActions[2].count = inspectionTasksCount
          
          resolve()
        }, 200)
      })
    },
    
    // 处理快捷操作
    handleQuickAction(action) {
      switch (action.action) {
        case 'tasks':
          Navigation.goToTasks()
          break
        case 'urgent':
          Navigation.goToTasks('urgent')
          break
        case 'inspection':
          Navigation.goToTasks('inspection')
          break
        case 'report':
          this.showComingSoon('工作报告')
          break
      }
    },
    
    // 跳转到任务页面
    goToTasks() {
      Navigation.goToTasks()
    },
    
    // 跳转到任务详情
    goToTaskDetail(task) {
      Navigation.goToTaskDetail(task.id)
    },
    
    // 跳转到消息页面
    goToMessages() {
      Navigation.goToMessages()
    },
    
    // 处理消息点击
    handleMessage(message) {
      // 标记为已读
      message.read = true
      
      // 根据消息类型进行不同处理
      if (message.title.includes('报警')) {
        // 跳转到相关任务或设备详情
        Navigation.goWithParams('/pages/windfield/windfield', {
          alertId: message.id
        })
      } else if (message.title.includes('计划')) {
        // 跳转到任务页面
        Navigation.goToTasks()
      } else {
        // 显示消息详情
        uni.showModal({
          title: message.title,
          content: '这是一个系统消息详情。',
          confirmText: '知道了'
        })
      }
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
    
    // 跳转到个人中心
    goToProfile() {
      Navigation.goToProfile()
    },
    
    // 跳转到设置
    goToSettings() {
      Navigation.goToSettings()
    }
  }
}
</script>

<style lang="scss" scoped>
.index-container {
  background: #f8f9fa;
  min-height: 100vh;
}

.header-section {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 40rpx 30rpx 60rpx;
  color: white;
  
  .user-info {
    display: flex;
    align-items: center;
    
    .avatar {
      width: 100rpx;
      height: 100rpx;
      border-radius: 50%;
      margin-right: 30rpx;
      border: 4rpx solid rgba(255, 255, 255, 0.3);
    }
    
    .user-details {
      flex: 1;
      
      .greeting {
        display: block;
        font-size: 28rpx;
        opacity: 0.9;
        margin-bottom: 8rpx;
      }
      
      .username {
        display: block;
        font-size: 36rpx;
        font-weight: bold;
        margin-bottom: 8rpx;
      }
      
      .position {
        font-size: 24rpx;
        opacity: 0.8;
      }
    }
    
    .weather-info {
      text-align: right;
      
      .weather {
        display: block;
        font-size: 32rpx;
        font-weight: bold;
        margin-bottom: 8rpx;
      }
      
      .weather-desc {
        font-size: 24rpx;
        opacity: 0.8;
      }
    }
  }
}

.quick-actions {
  margin: -30rpx 30rpx 30rpx;
  
  .action-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20rpx;
    background: white;
    padding: 40rpx 20rpx;
    border-radius: 20rpx;
    box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.1);
    
    .action-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      position: relative;
      
      .action-icon {
        width: 80rpx;
        height: 80rpx;
        border-radius: 16rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 16rpx;
        
        .icon {
          font-size: 36rpx;
        }
      }
      
      .action-text {
        font-size: 24rpx;
        color: #333;
        text-align: center;
      }
      
      .action-count {
        position: absolute;
        top: -8rpx;
        right: 8rpx;
        background: #e74c3c;
        color: white;
        font-size: 20rpx;
        padding: 4rpx 8rpx;
        border-radius: 16rpx;
        min-width: 32rpx;
        text-align: center;
      }
    }
  }
}

.overview-section, .tasks-section, .messages-section {
  margin: 30rpx;
  
  .section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20rpx;
    
    .section-title {
      font-size: 32rpx;
      font-weight: bold;
      color: #333;
    }
    
    .section-date {
      font-size: 24rpx;
      color: #666;
    }
    
    .more-btn {
      font-size: 26rpx;
      color: #3498db;
    }
  }
}

.overview-cards {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20rpx;
  
  .overview-card {
    background: white;
    padding: 30rpx;
    border-radius: 16rpx;
    box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.1);
    
    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 20rpx;
      
      .card-title {
        font-size: 26rpx;
        color: #666;
      }
      
      .card-icon {
        font-size: 24rpx;
      }
    }
    
    .card-content {
      display: flex;
      align-items: baseline;
      margin-bottom: 20rpx;
      
      .card-number {
        font-size: 48rpx;
        font-weight: bold;
        color: #333;
      }
      
      .card-unit {
        font-size: 24rpx;
        color: #666;
        margin-left: 8rpx;
      }
    }
    
    .card-footer {
      display: flex;
      align-items: center;
      
      .card-trend {
        font-size: 24rpx;
        margin-right: 8rpx;
        
        &.positive {
          color: #27ae60;
        }
        
        &.negative {
          color: #e74c3c;
        }
      }
      
      .card-desc {
        font-size: 24rpx;
        color: #999;
      }
    }
  }
}

.task-list, .message-list {
  background: white;
  border-radius: 16rpx;
  overflow: hidden;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.1);
}

.task-item {
  display: flex;
  align-items: center;
  padding: 30rpx;
  border-bottom: 1px solid #f5f5f5;
  
  &:last-child {
    border-bottom: none;
  }
  
  .task-priority {
    width: 8rpx;
    height: 100rpx;
    border-radius: 4rpx;
    margin-right: 20rpx;
    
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
  
  .task-content {
    flex: 1;
    
    .task-title {
      display: block;
      font-size: 30rpx;
      font-weight: bold;
      color: #333;
      margin-bottom: 8rpx;
    }
    
    .task-location {
      display: block;
      font-size: 26rpx;
      color: #666;
      margin-bottom: 12rpx;
    }
    
    .task-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      
      .task-time {
        font-size: 24rpx;
        color: #999;
      }
      
      .task-status {
        font-size: 24rpx;
        padding: 4rpx 12rpx;
        border-radius: 12rpx;
        
        &.status-pending {
          background: #ffeaa7;
          color: #fdcb6e;
        }
        
        &.status-in-progress {
          background: #a7f3d0;
          color: #059669;
        }
        
        &.status-completed {
          background: #dbeafe;
          color: #2563eb;
        }
      }
    }
  }
  
  .task-action {
    margin-left: 20rpx;
    
    .arrow {
      font-size: 24rpx;
      color: #ccc;
    }
  }
}

.message-item {
  display: flex;
  align-items: center;
  padding: 30rpx;
  border-bottom: 1px solid #f5f5f5;
  
  &:last-child {
    border-bottom: none;
  }
  
  .message-dot {
    width: 16rpx;
    height: 16rpx;
    border-radius: 50%;
    background: #ddd;
    margin-right: 20rpx;
    
    &.unread {
      background: #e74c3c;
    }
  }
  
  .message-content {
    flex: 1;
    
    .message-title {
      display: block;
      font-size: 28rpx;
      color: #333;
      margin-bottom: 8rpx;
    }
    
    .message-time {
      font-size: 24rpx;
      color: #999;
    }
  }
}

.empty-state {
  text-align: center;
  padding: 80rpx 40rpx;
  background: white;
  border-radius: 16rpx;
  
  .empty-icon {
    display: block;
    font-size: 80rpx;
    margin-bottom: 20rpx;
    opacity: 0.5;
  }
  
  .empty-text {
    font-size: 28rpx;
    color: #999;
  }
}
</style> 