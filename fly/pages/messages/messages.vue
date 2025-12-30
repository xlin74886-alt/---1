<template>
  <view class="messages-container">
    <!-- 消息分类标签 -->
    <view class="message-tabs">
      <text 
        class="tab-item" 
        :class="{ active: currentTab === tab.value }"
        v-for="tab in messageTabs" 
        :key="tab.value"
        @click="switchTab(tab.value)"
      >
        {{ tab.label }}
        <text class="tab-badge" v-if="tab.count > 0">{{ tab.count }}</text>
      </text>
    </view>

    <!-- 消息列表 -->
    <view class="message-list">
      <view 
        class="message-item" 
        v-for="message in filteredMessages" 
        :key="message.id"
        @click="openMessage(message)"
      >
        <view class="message-icon" :class="'type-' + message.type">
          <text>{{ getMessageIcon(message.type) }}</text>
        </view>
        
        <view class="message-content">
          <view class="message-header">
            <text class="message-title">{{ message.title }}</text>
            <view class="message-status">
              <text class="message-time">{{ message.time }}</text>
              <view class="unread-dot" v-if="!message.read"></view>
            </view>
          </view>
          
          <text class="message-summary">{{ message.summary }}</text>
          
          <view class="message-meta">
            <text class="message-sender">{{ message.sender }}</text>
            <text class="message-priority" :class="'priority-' + message.priority">
              {{ getPriorityText(message.priority) }}
            </text>
          </view>
        </view>
      </view>
    </view>

    <!-- 空状态 -->
    <view class="empty-state" v-if="filteredMessages.length === 0">
      <text class="empty-icon">📨</text>
      <text class="empty-title">暂无消息</text>
      <text class="empty-desc">当前分类下没有消息</text>
    </view>

    <!-- 底部操作栏 -->
    <view class="bottom-actions">
      <button class="action-btn" @click="markAllAsRead">全部标记为已读</button>
      <button class="action-btn" @click="clearRead">清除已读消息</button>
    </view>
  </view>
</template>

<script>
import Navigation from '@/utils/navigation.js'

export default {
  data() {
    return {
      currentTab: 'all',
      messageTabs: [
        { label: '全部', value: 'all', count: 0 },
        { label: '系统通知', value: 'system', count: 2 },
        { label: '任务提醒', value: 'task', count: 3 },
        { label: '故障报警', value: 'alarm', count: 1 },
        { label: '维护通知', value: 'maintenance', count: 0 }
      ],
      allMessages: [],
      isLoading: false
    }
  },
  
  computed: {
    filteredMessages() {
      let messages = this.allMessages
      if (this.currentTab !== 'all') {
        messages = messages.filter(message => message.type === this.currentTab)
      }
      // 按时间和是否已读排序
      return messages.sort((a, b) => {
        if (a.read !== b.read) {
          return a.read ? 1 : -1 // 未读消息在前
        }
        return new Date(b.timestamp) - new Date(a.timestamp) // 时间倒序
      })
    }
  },
  
  onLoad() {
    this.loadMessages()
  },
  
  onShow() {
    this.loadMessages()
  },
  
  // 下拉刷新
  onPullDownRefresh() {
    this.refreshMessages()
  },
  
  methods: {
    // 加载消息数据
    loadMessages() {
      if (this.isLoading) return
      
      this.isLoading = true
      // 模拟异步请求
      setTimeout(() => {
        const now = new Date()
        this.allMessages = [
          {
            id: 1,
            type: 'alarm',
            title: 'A01号风机异常报警',
            summary: '风机转速异常，请立即前往现场检查',
            sender: '系统监控',
            time: '10分钟前',
            timestamp: new Date(now.getTime() - 10 * 60 * 1000).toISOString(),
            priority: 'high',
            read: false,
            content: 'A01号风机在运行过程中出现转速异常，当前转速为15RPM，低于正常范围(18-22RPM)。建议立即前往现场检查风机运行状态，排查可能的故障原因。',
            relatedTask: null,
            actionRequired: true
          },
          {
            id: 2,
            type: 'task',
            title: '今日维护任务提醒',
            summary: '您有3个待完成的维护任务',
            sender: '任务管理系统',
            time: '30分钟前',
            timestamp: new Date(now.getTime() - 30 * 60 * 1000).toISOString(),
            priority: 'medium',
            read: false,
            content: '今日安排的维护任务：\n1. A01号风机齿轮箱检修 (09:00-11:00)\n2. B05号风机定期维护 (14:00-16:00)\n3. C区巡检任务 (16:30-17:30)\n请按时完成各项任务。',
            relatedTask: 'tasks',
            actionRequired: false
          },
          {
            id: 3,
            type: 'system',
            title: '周维护计划已更新',
            summary: '本周维护计划有调整，请查看最新安排',
            sender: '计划管理员',
            time: '1小时前',
            timestamp: new Date(now.getTime() - 60 * 60 * 1000).toISOString(),
            priority: 'medium',
            read: true,
            content: '本周维护计划已更新，主要变化：\n1. 周三增加D区全面巡检\n2. 周五A区维护时间调整至下午\n3. 新增紧急维修备用时间段\n请及时关注计划变化。',
            relatedTask: 'tasks',
            actionRequired: false
          },
          {
            id: 4,
            type: 'task',
            title: '任务完成确认',
            summary: 'B03号风机维护已完成，请确认',
            sender: '张三',
            time: '2小时前',
            timestamp: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
            priority: 'low',
            read: true,
            content: 'B03号风机定期维护已完成，主要工作内容：\n1. 更换润滑油\n2. 检查齿轮箱运行状态\n3. 清洁风机叶片\n4. 检查电气系统\n所有项目均正常，请审核确认。',
            relatedTask: null,
            actionRequired: false
          },
          {
            id: 5,
            type: 'system',
            title: '系统维护通知',
            summary: '系统将于今晚22:00-24:00进行维护',
            sender: '系统管理员',
            time: '3小时前',
            timestamp: new Date(now.getTime() - 3 * 60 * 60 * 1000).toISOString(),
            priority: 'low',
            read: true,
            content: '为保证系统稳定运行，计划于今晚22:00-24:00进行系统维护升级。维护期间可能影响部分功能使用，建议提前做好相关准备工作。',
            relatedTask: null,
            actionRequired: false
          },
          {
            id: 6,
            type: 'task',
            title: '紧急任务分配',
            summary: 'C05号风机需要紧急检修',
            sender: '调度中心',
            time: '4小时前',
            timestamp: new Date(now.getTime() - 4 * 60 * 60 * 1000).toISOString(),
            priority: 'high',
            read: false,
            content: 'C05号风机出现异常声响，需要紧急检修。已安排李四工程师负责此次检修工作，预计用时2小时。请做好安全防护措施。',
            relatedTask: 'urgent',
            actionRequired: true
          }
        ]
        
        this.updateTabCounts()
        this.isLoading = false
      }, 800)
    },
    
    // 刷新消息
    refreshMessages() {
      this.loadMessages()
      setTimeout(() => {
        uni.stopPullDownRefresh()
        uni.showToast({
          title: '刷新成功',
          icon: 'success'
        })
      }, 1000)
    },
    
    // 更新标签计数
    updateTabCounts() {
      this.messageTabs.forEach(tab => {
        if (tab.value === 'all') {
          tab.count = this.allMessages.filter(msg => !msg.read).length
        } else {
          tab.count = this.allMessages.filter(msg => msg.type === tab.value && !msg.read).length
        }
      })
    },
    
    // 切换标签
    switchTab(tabValue) {
      this.currentTab = tabValue
      // 触觉反馈
      uni.vibrateShort()
    },
    
    // 获取消息图标
    getMessageIcon(type) {
      const icons = {
        system: '🔔',
        task: '📋',
        alarm: '🚨',
        maintenance: '🔧'
      }
      return icons[type] || '📨'
    },
    
    // 获取优先级文本
    getPriorityText(priority) {
      const texts = {
        high: '紧急',
        medium: '普通',
        low: '一般'
      }
      return texts[priority] || '普通'
    },
    
    // 打开消息详情
    openMessage(message) {
      // 标记为已读
      if (!message.read) {
        message.read = true
        this.updateTabCounts()
        this.saveMessageToStorage(message)
      }
      
      // 根据消息类型显示不同的操作选项
      if (message.actionRequired || message.relatedTask) {
        uni.showModal({
          title: message.title,
          content: message.content,
          showCancel: message.relatedTask ? true : false,
          cancelText: '知道了',
          confirmText: message.relatedTask ? '去处理' : '知道了',
          success: (res) => {
            if (res.confirm && message.relatedTask) {
              this.handleMessageAction(message)
            }
          }
        })
      } else {
        uni.showModal({
          title: message.title,
          content: message.content,
          showCancel: false,
          confirmText: '知道了'
        })
      }
    },
    
    // 处理消息相关操作
    handleMessageAction(message) {
      if (message.relatedTask === 'tasks') {
        Navigation.goToTasks()
      } else if (message.relatedTask === 'urgent') {
        Navigation.goToTasks('urgent')
      } else if (message.type === 'alarm') {
        Navigation.goToWindfield()
      }
    },
    
    // 保存消息到本地存储
    saveMessageToStorage(message) {
      try {
        let storedMessages = uni.getStorageSync('messages') || []
        const index = storedMessages.findIndex(m => m.id === message.id)
        if (index >= 0) {
          storedMessages[index] = { ...message }
        } else {
          storedMessages.push({ ...message })
        }
        uni.setStorageSync('messages', storedMessages)
      } catch (error) {
        console.error('保存消息失败:', error)
      }
    },
    
    // 全部标记为已读
    markAllAsRead() {
      const unreadCount = this.allMessages.filter(msg => !msg.read).length
      if (unreadCount === 0) {
        uni.showToast({
          title: '没有未读消息',
          icon: 'none'
        })
        return
      }
      
      uni.showModal({
        title: '确认操作',
        content: `确定要将${unreadCount}条消息标记为已读吗？`,
        success: (res) => {
          if (res.confirm) {
            this.allMessages.forEach(message => {
              if (!message.read) {
                message.read = true
                this.saveMessageToStorage(message)
              }
            })
            this.updateTabCounts()
            uni.showToast({
              title: '已全部标记为已读',
              icon: 'success'
            })
            // 触觉反馈
            uni.vibrateShort()
          }
        }
      })
    },
    
    // 清除已读消息
    clearRead() {
      const readCount = this.allMessages.filter(msg => msg.read).length
      if (readCount === 0) {
        uni.showToast({
          title: '没有已读消息',
          icon: 'none'
        })
        return
      }
      
      uni.showModal({
        title: '确认删除',
        content: `确定要删除${readCount}条已读消息吗？`,
        success: (res) => {
          if (res.confirm) {
            this.allMessages = this.allMessages.filter(msg => !msg.read)
            this.updateTabCounts()
            // 更新本地存储
            try {
              uni.setStorageSync('messages', this.allMessages)
            } catch (error) {
              console.error('更新消息存储失败:', error)
            }
            uni.showToast({
              title: '已清除已读消息',
              icon: 'success'
            })
            // 触觉反馈
            uni.vibrateShort()
          }
        }
      })
    },
    
    // 跳转到首页
    goToHome() {
      Navigation.goHome()
    },
    
    // 跳转到任务页面
    goToTasks() {
      Navigation.goToTasks()
    },
    
    // 跳转到个人中心
    goToProfile() {
      Navigation.goToProfile()
    }
  }
}
</script>

<style lang="scss" scoped>
.messages-container {
  background: #f8f9fa;
  min-height: 100vh;
  padding-bottom: 120rpx;
}

.message-tabs {
  display: flex;
  background: white;
  padding: 20rpx 30rpx;
  margin-bottom: 20rpx;
  overflow-x: auto;
  
  .tab-item {
    position: relative;
    padding: 20rpx 32rpx;
    margin-right: 20rpx;
    background: #f8f9fa;
    border-radius: 32rpx;
    font-size: 26rpx;
    color: #666;
    white-space: nowrap;
    transition: all 0.3s;
    
    &.active {
      background: #3498db;
      color: white;
    }
    
    .tab-badge {
      position: absolute;
      top: -8rpx;
      right: -8rpx;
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

.message-list {
  padding: 0 30rpx;
}

.message-item {
  display: flex;
  background: white;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.1);
  
  .message-icon {
    width: 80rpx;
    height: 80rpx;
    border-radius: 16rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 24rpx;
    font-size: 36rpx;
    
    &.type-system {
      background: #e3f2fd;
    }
    
    &.type-task {
      background: #f3e5f5;
    }
    
    &.type-alarm {
      background: #ffebee;
    }
    
    &.type-maintenance {
      background: #e8f5e8;
    }
  }
  
  .message-content {
    flex: 1;
    
    .message-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      margin-bottom: 16rpx;
      
      .message-title {
        flex: 1;
        font-size: 32rpx;
        font-weight: bold;
        color: #333;
        line-height: 1.4;
      }
      
      .message-status {
        display: flex;
        align-items: center;
        margin-left: 20rpx;
        
        .message-time {
          font-size: 24rpx;
          color: #999;
          margin-right: 8rpx;
        }
        
        .unread-dot {
          width: 16rpx;
          height: 16rpx;
          background: #e74c3c;
          border-radius: 50%;
        }
      }
    }
    
    .message-summary {
      display: block;
      font-size: 28rpx;
      color: #666;
      line-height: 1.5;
      margin-bottom: 16rpx;
      overflow: hidden;
      text-overflow: ellipsis;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
    }
    
    .message-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      
      .message-sender {
        font-size: 24rpx;
        color: #999;
      }
      
      .message-priority {
        font-size: 22rpx;
        padding: 4rpx 12rpx;
        border-radius: 12rpx;
        
        &.priority-high {
          background: #ffebee;
          color: #c62828;
        }
        
        &.priority-medium {
          background: #fff3e0;
          color: #ef6c00;
        }
        
        &.priority-low {
          background: #e8f5e8;
          color: #2e7d32;
        }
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

.bottom-actions {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: white;
  padding: 20rpx 30rpx;
  box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.1);
  display: flex;
  gap: 20rpx;
  
  .action-btn {
    flex: 1;
    padding: 24rpx;
    background: #f8f9fa;
    border: none;
    border-radius: 8rpx;
    font-size: 28rpx;
    color: #666;
    
    &:first-child {
      background: #3498db;
      color: white;
    }
  }
}
</style> 