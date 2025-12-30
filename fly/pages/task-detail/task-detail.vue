<template>
  <view class="task-detail-container">
    <!-- 任务基本信息 -->
    <view class="task-header">
      <view class="task-priority" :class="'priority-' + taskInfo.priority"></view>
      <view class="task-title-section">
        <text class="task-title">{{ taskInfo.title }}</text>
        <text class="task-id">任务编号：#{{ taskInfo.id }}</text>
      </view>
      <view class="task-status" :class="'status-' + taskInfo.status">
        <text>{{ taskInfo.statusText }}</text>
      </view>
    </view>

    <!-- 任务详情信息 -->
    <view class="detail-sections">
      <!-- 基本信息 -->
      <view class="detail-section">
        <view class="section-title">基本信息</view>
        <view class="info-list">
          <view class="info-item">
            <text class="label">📍 位置</text>
            <text class="value">{{ taskInfo.location }}</text>
          </view>
          <view class="info-item">
            <text class="label">⏰ 计划时间</text>
            <text class="value">{{ taskInfo.plannedTime }}</text>
          </view>
          <view class="info-item">
            <text class="label">👤 负责人</text>
            <text class="value">{{ taskInfo.assignee }}</text>
          </view>
          <view class="info-item">
            <text class="label">🏷️ 任务类型</text>
            <text class="value">{{ taskInfo.type }}</text>
          </view>
          <view class="info-item">
            <text class="label">⭐ 优先级</text>
            <text class="value priority-text" :class="'priority-' + taskInfo.priority">
              {{ getPriorityText(taskInfo.priority) }}
            </text>
          </view>
        </view>
      </view>

      <!-- 任务描述 -->
      <view class="detail-section">
        <view class="section-title">任务描述</view>
        <view class="description">
          <text>{{ taskInfo.description }}</text>
        </view>
      </view>

      <!-- 检查清单 -->
      <view class="detail-section" v-if="taskInfo.checklist && taskInfo.checklist.length > 0">
        <view class="section-title">检查清单</view>
        <view class="checklist">
          <view 
            class="checklist-item" 
            v-for="(item, index) in taskInfo.checklist" 
            :key="index"
            @click="toggleCheckItem(index)"
          >
            <view class="checkbox" :class="{ checked: item.checked }">
              <text v-if="item.checked">✓</text>
            </view>
            <text class="checklist-text" :class="{ checked: item.checked }">{{ item.text }}</text>
          </view>
        </view>
      </view>

      <!-- 相关文档 -->
      <view class="detail-section" v-if="taskInfo.documents && taskInfo.documents.length > 0">
        <view class="section-title">相关文档</view>
        <view class="documents">
          <view 
            class="document-item" 
            v-for="doc in taskInfo.documents" 
            :key="doc.id"
            @click="previewDocument(doc)"
          >
            <view class="doc-icon">📄</view>
            <view class="doc-info">
              <text class="doc-name">{{ doc.name }}</text>
              <text class="doc-size">{{ doc.size }}</text>
            </view>
            <view class="doc-action">👁️</view>
          </view>
        </view>
      </view>

      <!-- 工作记录 -->
      <view class="detail-section" v-if="taskInfo.workLogs && taskInfo.workLogs.length > 0">
        <view class="section-title">工作记录</view>
        <view class="work-logs">
          <view 
            class="log-item" 
            v-for="log in taskInfo.workLogs" 
            :key="log.id"
          >
            <view class="log-time">{{ log.time }}</view>
            <view class="log-content">{{ log.content }}</view>
            <view class="log-user">{{ log.user }}</view>
          </view>
        </view>
      </view>
    </view>

    <!-- 操作按钮 -->
    <view class="action-buttons" v-if="taskInfo.status !== 'completed'">
      <button 
        class="action-btn start-btn" 
        v-if="taskInfo.status === 'pending'"
        @click="startTask"
      >
        开始任务
      </button>
      
      <button 
        class="action-btn pause-btn" 
        v-if="taskInfo.status === 'in-progress'"
        @click="pauseTask"
      >
        暂停任务
      </button>
      
      <button 
        class="action-btn complete-btn"
        v-if="taskInfo.status === 'in-progress'"
        @click="completeTask"
      >
        完成任务
      </button>
      
      <button 
        class="action-btn secondary-btn"
        @click="addWorkLog"
      >
        添加记录
      </button>
    </view>

    <!-- 任务完成状态 -->
    <view class="completed-status" v-if="taskInfo.status === 'completed'">
      <view class="completed-icon">✅</view>
      <text class="completed-text">任务已完成</text>
      <text class="completed-time">完成时间：{{ taskInfo.completedTime }}</text>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      taskId: '',
      taskInfo: {}
    }
  },
  
  onLoad(options) {
    this.taskId = options.id
    this.loadTaskDetail()
  },
  
  methods: {
    // 加载任务详情
    loadTaskDetail() {
      // 模拟获取任务详情数据
      this.taskInfo = {
        id: this.taskId,
        title: 'A01号风机齿轮箱检修',
        location: 'A区 01号风机',
        plannedTime: '2024-01-15 09:00-11:00',
        assignee: '张三',
        type: '设备维修',
        status: 'in-progress',
        statusText: '进行中',
        priority: 'high',
        description: '风机齿轮箱出现异响，温度异常升高。需要进行全面检修，包括更换润滑油、检查齿轮磨损情况、清洁内部结构，确保设备正常运行。',
        checklist: [
          { text: '关闭风机电源', checked: true },
          { text: '安装安全防护设备', checked: true },
          { text: '拆卸齿轮箱外壳', checked: false },
          { text: '检查齿轮磨损情况', checked: false },
          { text: '更换润滑油', checked: false },
          { text: '清洁内部结构', checked: false },
          { text: '重新组装', checked: false },
          { text: '运行测试', checked: false }
        ],
        documents: [
          { id: 1, name: '风机维修手册.pdf', size: '2.5MB' },
          { id: 2, name: '齿轮箱技术参数.docx', size: '856KB' },
          { id: 3, name: '安全操作规程.pdf', size: '1.2MB' }
        ],
        workLogs: [
          {
            id: 1,
            time: '09:15',
            content: '已关闭风机电源，开始安装安全防护设备',
            user: '张三'
          },
          {
            id: 2,
            time: '09:30',
            content: '安全防护设备安装完毕，开始拆卸齿轮箱外壳',
            user: '张三'
          }
        ]
      }
    },
    
    // 获取优先级文本
    getPriorityText(priority) {
      const texts = {
        high: '高优先级',
        medium: '中优先级',
        low: '低优先级'
      }
      return texts[priority] || '普通'
    },
    
    // 切换检查项状态
    toggleCheckItem(index) {
      this.taskInfo.checklist[index].checked = !this.taskInfo.checklist[index].checked
    },
    
    // 预览文档
    previewDocument(doc) {
      uni.showModal({
        title: '文档预览',
        content: `暂不支持在线预览，请下载后查看\n文档：${doc.name}\n大小：${doc.size}`,
        showCancel: false
      })
    },
    
    // 开始任务
    startTask() {
      uni.showModal({
        title: '确认开始任务',
        content: '确定要开始执行此任务吗？',
        success: (res) => {
          if (res.confirm) {
            this.taskInfo.status = 'in-progress'
            this.taskInfo.statusText = '进行中'
            
            // 添加工作记录
            const now = new Date()
            const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
            
            this.taskInfo.workLogs.push({
              id: this.taskInfo.workLogs.length + 1,
              time: timeStr,
              content: '任务开始执行',
              user: '张三'
            })
            
            uni.showToast({
              title: '任务已开始',
              icon: 'success'
            })
          }
        }
      })
    },
    
    // 暂停任务
    pauseTask() {
      uni.showModal({
        title: '确认暂停任务',
        content: '确定要暂停此任务吗？',
        success: (res) => {
          if (res.confirm) {
            this.taskInfo.status = 'paused'
            this.taskInfo.statusText = '已暂停'
            
            uni.showToast({
              title: '任务已暂停',
              icon: 'success'
            })
          }
        }
      })
    },
    
    // 完成任务
    completeTask() {
      const uncheckedItems = this.taskInfo.checklist.filter(item => !item.checked)
      
      if (uncheckedItems.length > 0) {
        uni.showModal({
          title: '检查清单未完成',
          content: `还有${uncheckedItems.length}项检查清单未完成，确定要完成任务吗？`,
          success: (res) => {
            if (res.confirm) {
              this.finishTask()
            }
          }
        })
      } else {
        this.finishTask()
      }
    },
    
    // 完成任务
    finishTask() {
      this.taskInfo.status = 'completed'
      this.taskInfo.statusText = '已完成'
      
      const now = new Date()
      this.taskInfo.completedTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
      
      uni.showToast({
        title: '任务已完成',
        icon: 'success'
      })
    },
    
    // 添加工作记录
    addWorkLog() {
      uni.showModal({
        title: '添加工作记录',
        editable: true,
        placeholderText: '请输入工作内容...',
        success: (res) => {
          if (res.confirm && res.content.trim()) {
            const now = new Date()
            const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
            
            this.taskInfo.workLogs.push({
              id: this.taskInfo.workLogs.length + 1,
              time: timeStr,
              content: res.content.trim(),
              user: '张三'
            })
            
            uni.showToast({
              title: '记录已添加',
              icon: 'success'
            })
          }
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.task-detail-container {
  background: #f8f9fa;
  min-height: 100vh;
  padding-bottom: 120rpx;
}

.task-header {
  display: flex;
  align-items: flex-start;
  background: white;
  padding: 30rpx;
  margin-bottom: 20rpx;
  
  .task-priority {
    width: 8rpx;
    height: 80rpx;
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
      font-size: 36rpx;
      font-weight: bold;
      color: #333;
      margin-bottom: 8rpx;
    }
    
    .task-id {
      font-size: 26rpx;
      color: #666;
    }
  }
  
  .task-status {
    padding: 12rpx 24rpx;
    border-radius: 20rpx;
    font-size: 26rpx;
    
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

.detail-sections {
  .detail-section {
    background: white;
    margin-bottom: 20rpx;
    padding: 30rpx;
    
    .section-title {
      font-size: 32rpx;
      font-weight: bold;
      color: #333;
      margin-bottom: 20rpx;
      padding-bottom: 10rpx;
      border-bottom: 2rpx solid #f0f0f0;
    }
  }
}

.info-list {
  .info-item {
    display: flex;
    align-items: center;
    padding: 20rpx 0;
    border-bottom: 1px solid #f5f5f5;
    
    &:last-child {
      border-bottom: none;
    }
    
    .label {
      width: 200rpx;
      font-size: 28rpx;
      color: #666;
    }
    
    .value {
      flex: 1;
      font-size: 28rpx;
      color: #333;
      
      &.priority-text {
        &.priority-high {
          color: #e74c3c;
        }
        
        &.priority-medium {
          color: #f39c12;
        }
        
        &.priority-low {
          color: #27ae60;
        }
      }
    }
  }
}

.description {
  text {
    font-size: 28rpx;
    color: #333;
    line-height: 1.6;
  }
}

.checklist {
  .checklist-item {
    display: flex;
    align-items: center;
    padding: 20rpx 0;
    
    .checkbox {
      width: 40rpx;
      height: 40rpx;
      border: 2rpx solid #ddd;
      border-radius: 8rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 20rpx;
      transition: all 0.3s;
      
      &.checked {
        background: #27ae60;
        border-color: #27ae60;
        color: white;
      }
    }
    
    .checklist-text {
      flex: 1;
      font-size: 28rpx;
      color: #333;
      
      &.checked {
        color: #999;
        text-decoration: line-through;
      }
    }
  }
}

.documents {
  .document-item {
    display: flex;
    align-items: center;
    padding: 20rpx 0;
    border-bottom: 1px solid #f5f5f5;
    
    &:last-child {
      border-bottom: none;
    }
    
    .doc-icon {
      margin-right: 20rpx;
      font-size: 32rpx;
    }
    
    .doc-info {
      flex: 1;
      
      .doc-name {
        display: block;
        font-size: 28rpx;
        color: #333;
        margin-bottom: 4rpx;
      }
      
      .doc-size {
        font-size: 24rpx;
        color: #999;
      }
    }
    
    .doc-action {
      font-size: 28rpx;
      color: #3498db;
    }
  }
}

.work-logs {
  .log-item {
    padding: 20rpx 0;
    border-bottom: 1px solid #f5f5f5;
    
    &:last-child {
      border-bottom: none;
    }
    
    .log-time {
      font-size: 24rpx;
      color: #999;
      margin-bottom: 8rpx;
    }
    
    .log-content {
      font-size: 28rpx;
      color: #333;
      margin-bottom: 8rpx;
      line-height: 1.5;
    }
    
    .log-user {
      font-size: 24rpx;
      color: #666;
      text-align: right;
    }
  }
}

.action-buttons {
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
    padding: 28rpx;
    border: none;
    border-radius: 8rpx;
    font-size: 28rpx;
    font-weight: bold;
    
    &.start-btn {
      background: #27ae60;
      color: white;
    }
    
    &.pause-btn {
      background: #f39c12;
      color: white;
    }
    
    &.complete-btn {
      background: #3498db;
      color: white;
    }
    
    &.secondary-btn {
      background: #f8f9fa;
      color: #666;
      border: 1px solid #dee2e6;
    }
  }
}

.completed-status {
  text-align: center;
  padding: 60rpx 40rpx;
  background: white;
  margin: 20rpx;
  border-radius: 16rpx;
  
  .completed-icon {
    font-size: 120rpx;
    margin-bottom: 20rpx;
  }
  
  .completed-text {
    display: block;
    font-size: 36rpx;
    font-weight: bold;
    color: #27ae60;
    margin-bottom: 16rpx;
  }
  
  .completed-time {
    font-size: 26rpx;
    color: #999;
  }
}
</style> 