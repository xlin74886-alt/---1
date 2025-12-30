<template>
  <view class="settings-container">
    <!-- 通知设置 -->
    <view class="settings-group">
      <view class="group-title">通知设置</view>
      <view class="setting-item">
        <text class="setting-label">推送通知</text>
        <switch 
          :checked="settings.pushNotification" 
          @change="toggleSetting('pushNotification', $event)"
          color="#3498db"
        />
      </view>
      <view class="setting-item">
        <text class="setting-label">任务提醒</text>
        <switch 
          :checked="settings.taskReminder" 
          @change="toggleSetting('taskReminder', $event)"
          color="#3498db"
        />
      </view>
      <view class="setting-item">
        <text class="setting-label">故障报警</text>
        <switch 
          :checked="settings.alarmNotification" 
          @change="toggleSetting('alarmNotification', $event)"
          color="#3498db"
        />
      </view>
      <view class="setting-item">
        <text class="setting-label">系统消息</text>
        <switch 
          :checked="settings.systemMessage" 
          @change="toggleSetting('systemMessage', $event)"
          color="#3498db"
        />
      </view>
    </view>

    <!-- 显示设置 -->
    <view class="settings-group">
      <view class="group-title">显示设置</view>
      <view class="setting-item">
        <text class="setting-label">夜间模式</text>
        <switch 
          :checked="settings.darkMode" 
          @change="toggleSetting('darkMode', $event)"
          color="#3498db"
        />
      </view>
      <view class="setting-item" @click="selectFontSize">
        <text class="setting-label">字体大小</text>
        <text class="setting-value">{{ getFontSizeText(settings.fontSize) }}</text>
        <text class="setting-arrow">></text>
      </view>
      <view class="setting-item">
        <text class="setting-label">震动反馈</text>
        <switch 
          :checked="settings.vibration" 
          @change="toggleSetting('vibration', $event)"
          color="#3498db"
        />
      </view>
    </view>

    <!-- 工作设置 -->
    <view class="settings-group">
      <view class="group-title">工作设置</view>
      <view class="setting-item">
        <text class="setting-label">自动签到</text>
        <switch 
          :checked="settings.autoCheckIn" 
          @change="toggleSetting('autoCheckIn', $event)"
          color="#3498db"
        />
      </view>
      <view class="setting-item" @click="setWorkTime">
        <text class="setting-label">工作时间</text>
        <text class="setting-value">{{ settings.workTime }}</text>
        <text class="setting-arrow">></text>
      </view>
      <view class="setting-item">
        <text class="setting-label">离线模式</text>
        <switch 
          :checked="settings.offlineMode" 
          @change="toggleSetting('offlineMode', $event)"
          color="#3498db"
        />
      </view>
    </view>

    <!-- 安全设置 -->
    <view class="settings-group">
      <view class="group-title">安全设置</view>
      <view class="setting-item" @click="changePassword">
        <text class="setting-label">修改密码</text>
        <text class="setting-arrow">></text>
      </view>
      <view class="setting-item">
        <text class="setting-label">指纹解锁</text>
        <switch 
          :checked="settings.fingerprint" 
          @change="toggleSetting('fingerprint', $event)"
          color="#3498db"
        />
      </view>
      <view class="setting-item" @click="setAutoLock">
        <text class="setting-label">自动锁屏</text>
        <text class="setting-value">{{ getAutoLockText(settings.autoLock) }}</text>
        <text class="setting-arrow">></text>
      </view>
    </view>

    <!-- 数据管理 -->
    <view class="settings-group">
      <view class="group-title">数据管理</view>
      <view class="setting-item" @click="clearCache">
        <text class="setting-label">清除缓存</text>
        <text class="setting-value">{{ cacheSize }}</text>
        <text class="setting-arrow">></text>
      </view>
      <view class="setting-item" @click="exportData">
        <text class="setting-label">导出数据</text>
        <text class="setting-arrow">></text>
      </view>
      <view class="setting-item" @click="syncData">
        <text class="setting-label">数据同步</text>
        <text class="setting-value">{{ lastSyncTime }}</text>
        <text class="setting-arrow">></text>
      </view>
    </view>

    <!-- 关于应用 -->
    <view class="settings-group">
      <view class="group-title">关于应用</view>
      <view class="setting-item" @click="checkUpdate">
        <text class="setting-label">检查更新</text>
        <text class="setting-value">v1.0.0</text>
        <text class="setting-arrow">></text>
      </view>
      <view class="setting-item" @click="showHelp">
        <text class="setting-label">使用帮助</text>
        <text class="setting-arrow">></text>
      </view>
      <view class="setting-item" @click="showPrivacy">
        <text class="setting-label">隐私政策</text>
        <text class="setting-arrow">></text>
      </view>
      <view class="setting-item" @click="contactUs">
        <text class="setting-label">联系我们</text>
        <text class="setting-arrow">></text>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      settings: {
        pushNotification: true,
        taskReminder: true,
        alarmNotification: true,
        systemMessage: false,
        darkMode: false,
        fontSize: 'medium',
        vibration: true,
        autoCheckIn: false,
        workTime: '08:00-18:00',
        offlineMode: false,
        fingerprint: false,
        autoLock: 5
      },
      cacheSize: '12.5MB',
      lastSyncTime: '2小时前'
    }
  },
  
  onLoad() {
    this.loadSettings()
  },
  
  methods: {
    // 加载设置
    loadSettings() {
      const savedSettings = uni.getStorageSync('appSettings')
      if (savedSettings) {
        this.settings = { ...this.settings, ...savedSettings }
      }
    },
    
    // 保存设置
    saveSettings() {
      uni.setStorageSync('appSettings', this.settings)
    },
    
    // 切换设置
    toggleSetting(key, event) {
      this.settings[key] = event.detail.value
      this.saveSettings()
      
      // 特殊处理
      if (key === 'darkMode') {
        this.handleDarkModeChange(event.detail.value)
      } else if (key === 'fingerprint') {
        this.handleFingerprintChange(event.detail.value)
      }
    },
    
    // 处理夜间模式切换
    handleDarkModeChange(enabled) {
      uni.showToast({
        title: enabled ? '已开启夜间模式' : '已关闭夜间模式',
        icon: 'success'
      })
    },
    
    // 处理指纹解锁切换
    handleFingerprintChange(enabled) {
      if (enabled) {
        // 模拟指纹验证
        uni.showModal({
          title: '启用指纹解锁',
          content: '请按照提示完成指纹录入',
          success: (res) => {
            if (res.confirm) {
              uni.showToast({
                title: '指纹解锁已启用',
                icon: 'success'
              })
            } else {
              this.settings.fingerprint = false
              this.saveSettings()
            }
          }
        })
      } else {
        uni.showToast({
          title: '指纹解锁已关闭',
          icon: 'success'
        })
      }
    },
    
    // 选择字体大小
    selectFontSize() {
      uni.showActionSheet({
        itemList: ['小号', '中号', '大号', '特大号'],
        success: (res) => {
          const sizes = ['small', 'medium', 'large', 'extra-large']
          this.settings.fontSize = sizes[res.tapIndex]
          this.saveSettings()
          
          uni.showToast({
            title: '字体大小已更新',
            icon: 'success'
          })
        }
      })
    },
    
    // 获取字体大小文本
    getFontSizeText(size) {
      const texts = {
        'small': '小号',
        'medium': '中号',
        'large': '大号',
        'extra-large': '特大号'
      }
      return texts[size] || '中号'
    },
    
    // 设置工作时间
    setWorkTime() {
      uni.showModal({
        title: '设置工作时间',
        content: '当前工作时间：' + this.settings.workTime,
        editable: true,
        placeholderText: '请输入工作时间（如：08:00-18:00）',
        success: (res) => {
          if (res.confirm && res.content.trim()) {
            this.settings.workTime = res.content.trim()
            this.saveSettings()
            
            uni.showToast({
              title: '工作时间已更新',
              icon: 'success'
            })
          }
        }
      })
    },
    
    // 设置自动锁屏时间
    setAutoLock() {
      uni.showActionSheet({
        itemList: ['立即', '1分钟', '5分钟', '10分钟', '30分钟', '从不'],
        success: (res) => {
          const times = [0, 1, 5, 10, 30, -1]
          this.settings.autoLock = times[res.tapIndex]
          this.saveSettings()
          
          uni.showToast({
            title: '自动锁屏时间已更新',
            icon: 'success'
          })
        }
      })
    },
    
    // 获取自动锁屏文本
    getAutoLockText(time) {
      if (time === 0) return '立即'
      if (time === -1) return '从不'
      return `${time}分钟`
    },
    
    // 修改密码
    changePassword() {
      uni.navigateTo({
        url: '/pages/change-password/change-password'
      })
    },
    
    // 清除缓存
    clearCache() {
      uni.showModal({
        title: '清除缓存',
        content: '确定要清除应用缓存吗？这可能会删除一些临时数据。',
        success: (res) => {
          if (res.confirm) {
            uni.showLoading({
              title: '清除中...'
            })
            
            // 模拟清除缓存
            setTimeout(() => {
              uni.hideLoading()
              this.cacheSize = '0MB'
              
              uni.showToast({
                title: '缓存已清除',
                icon: 'success'
              })
            }, 2000)
          }
        }
      })
    },
    
    // 导出数据
    exportData() {
      uni.showModal({
        title: '导出数据',
        content: '导出的数据将包含您的工作记录、任务历史等信息。',
        confirmText: '开始导出',
        success: (res) => {
          if (res.confirm) {
            uni.showLoading({
              title: '导出中...'
            })
            
            // 模拟导出过程
            setTimeout(() => {
              uni.hideLoading()
              uni.showToast({
                title: '数据导出成功',
                icon: 'success'
              })
            }, 3000)
          }
        }
      })
    },
    
    // 同步数据
    syncData() {
      uni.showLoading({
        title: '同步中...'
      })
      
      // 模拟同步过程
      setTimeout(() => {
        uni.hideLoading()
        this.lastSyncTime = '刚刚'
        
        uni.showToast({
          title: '数据同步成功',
          icon: 'success'
        })
      }, 2000)
    },
    
    // 检查更新
    checkUpdate() {
      uni.showLoading({
        title: '检查中...'
      })
      
      setTimeout(() => {
        uni.hideLoading()
        uni.showModal({
          title: '检查更新',
          content: '当前已是最新版本 v1.0.0',
          showCancel: false
        })
      }, 1500)
    },
    
    // 显示帮助
    showHelp() {
      uni.showModal({
        title: '使用帮助',
        content: '如需帮助，请访问帮助中心或联系技术支持。',
        showCancel: false
      })
    },
    
    // 显示隐私政策
    showPrivacy() {
      uni.showModal({
        title: '隐私政策',
        content: '我们重视您的隐私保护，详细条款请查看完整隐私政策。',
        showCancel: false
      })
    },
    
    // 联系我们
    contactUs() {
      uni.showActionSheet({
        itemList: ['客服电话', '在线客服', '意见反馈'],
        success: (res) => {
          switch (res.tapIndex) {
            case 0:
              uni.makePhoneCall({
                phoneNumber: '400-123-4567'
              })
              break
            case 1:
              uni.showToast({
                title: '在线客服功能开发中',
                icon: 'none'
              })
              break
            case 2:
              uni.showModal({
                title: '意见反馈',
                content: '请发送邮件至：feedback@windpower.com',
                showCancel: false
              })
              break
          }
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.settings-container {
  background: #f8f9fa;
  min-height: 100vh;
}

.settings-group {
  background: white;
  margin-bottom: 20rpx;
  
  .group-title {
    padding: 30rpx;
    font-size: 28rpx;
    font-weight: bold;
    color: #333;
    background: #f8f9fa;
    border-bottom: 1px solid #dee2e6;
  }
  
  .setting-item {
    display: flex;
    align-items: center;
    padding: 30rpx;
    border-bottom: 1px solid #f5f5f5;
    
    &:last-child {
      border-bottom: none;
    }
    
    .setting-label {
      flex: 1;
      font-size: 30rpx;
      color: #333;
    }
    
    .setting-value {
      font-size: 26rpx;
      color: #666;
      margin-right: 16rpx;
    }
    
    .setting-arrow {
      font-size: 24rpx;
      color: #ccc;
    }
  }
}
</style> 