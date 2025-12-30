<template>
  <view class="profile-container">
    <!-- 用户信息卡片 -->
    <view class="user-card">
      <view class="user-header">
        <image class="avatar" :src="userInfo.avatar" mode="aspectFill" @click="changeAvatar"></image>
        <view class="user-info">
          <text class="username">{{ userInfo.name }}</text>
          <text class="position">{{ userInfo.position }}</text>
          <text class="department">{{ userInfo.department }}</text>
        </view>
        <view class="edit-btn" @click="editProfile">
          <text>编辑</text>
        </view>
      </view>
      
      <view class="user-stats">
        <view class="stat-item" v-for="(stat, index) in userStats" :key="index">
          <text class="stat-value">{{ stat.value }}</text>
          <text class="stat-label">{{ stat.label }}</text>
        </view>
      </view>
    </view>

    <!-- 功能菜单 -->
    <view class="menu-section">
      <view class="menu-group" v-for="(group, index) in menuGroups" :key="index">
        <view class="group-title" v-if="group.title">{{ group.title }}</view>
        <view 
          class="menu-item" 
          v-for="(item, itemIndex) in group.items" 
          :key="itemIndex"
          @click="handleMenuClick(item)"
        >
          <view class="menu-icon">{{ item.icon }}</view>
          <text class="menu-title">{{ item.title }}</text>
          <view class="menu-extra">
            <text class="menu-badge" v-if="item.badge">{{ item.badge }}</text>
            <text class="menu-arrow">></text>
          </view>
        </view>
      </view>
    </view>

    <!-- 退出登录 -->
    <view class="logout-section">
      <button class="logout-btn" @click="logout">退出登录</button>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      userInfo: {},
      userStats: [
        { value: 28, label: '完成任务' },
        { value: 156, label: '工作时长' },
        { value: 95, label: '效率评分' },
        { value: 12, label: '本月维修' }
      ],
      menuGroups: [
        {
          title: '工作相关',
          items: [
            { icon: '📊', title: '工作统计', action: 'workStats' },
            { icon: '📝', title: '工作报告', action: 'workReport' },
            { icon: '📋', title: '任务历史', action: 'taskHistory' },
            { icon: '🎯', title: '绩效考核', action: 'performance' }
          ]
        },
        {
          title: '个人设置',
          items: [
            { icon: '🔔', title: '消息通知', action: 'notification', badge: '新' },
            { icon: '🔒', title: '修改密码', action: 'changePassword' },
            { icon: '🌙', title: '夜间模式', action: 'darkMode' },
            { icon: '🌐', title: '语言设置', action: 'language' }
          ]
        },
        {
          title: '系统',
          items: [
            { icon: '❓', title: '帮助中心', action: 'help' },
            { icon: '💬', title: '意见反馈', action: 'feedback' },
            { icon: '📞', title: '联系客服', action: 'contact' },
            { icon: 'ℹ️', title: '关于我们', action: 'about' }
          ]
        }
      ]
    }
  },
  
  onLoad() {
    this.loadUserInfo()
  },
  
  onShow() {
    this.loadUserInfo()
  },
  
  methods: {
    // 加载用户信息
    loadUserInfo() {
      const userInfo = uni.getStorageSync('userInfo')
      if (userInfo) {
        this.userInfo = userInfo
      }
    },
    
    // 更换头像
    changeAvatar() {
      uni.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera'],
        success: (res) => {
          const tempFilePaths = res.tempFilePaths
          // 这里应该上传图片到服务器，获取新的头像URL
          this.userInfo.avatar = tempFilePaths[0]
          
          // 更新本地存储
          uni.setStorageSync('userInfo', this.userInfo)
          
          uni.showToast({
            title: '头像更新成功',
            icon: 'success'
          })
        }
      })
    },
    
    // 编辑个人资料
    editProfile() {
      uni.navigateTo({
        url: '/pages/edit-profile/edit-profile'
      })
    },
    
    // 处理菜单点击
    handleMenuClick(item) {
      switch (item.action) {
        case 'workStats':
          this.showWorkStats()
          break
        case 'workReport':
          this.showWorkReport()
          break
        case 'taskHistory':
          this.showTaskHistory()
          break
        case 'performance':
          this.showPerformance()
          break
        case 'notification':
          this.openNotificationSettings()
          break
        case 'changePassword':
          this.changePassword()
          break
        case 'darkMode':
          this.toggleDarkMode()
          break
        case 'language':
          this.changeLanguage()
          break
        case 'help':
          this.showHelp()
          break
        case 'feedback':
          this.showFeedback()
          break
        case 'contact':
          this.contactService()
          break
        case 'about':
          this.showAbout()
          break
        default:
          uni.showToast({
            title: '功能开发中',
            icon: 'none'
          })
      }
    },
    
    // 显示工作统计
    showWorkStats() {
      const stats = `本月统计：
完成任务：28项
工作时长：156小时
维修次数：12次
效率评分：95分`
      
      uni.showModal({
        title: '工作统计',
        content: stats,
        showCancel: false
      })
    },
    
    // 显示工作报告
    showWorkReport() {
      uni.showToast({
        title: '工作报告功能开发中',
        icon: 'none'
      })
    },
    
    // 显示任务历史
    showTaskHistory() {
      uni.navigateTo({
        url: '/pages/task-history/task-history'
      })
    },
    
    // 显示绩效考核
    showPerformance() {
      uni.showToast({
        title: '绩效考核功能开发中',
        icon: 'none'
      })
    },
    
    // 打开通知设置
    openNotificationSettings() {
      uni.navigateTo({
        url: '/pages/settings/settings'
      })
    },
    
    // 修改密码
    changePassword() {
      uni.showModal({
        title: '修改密码',
        content: '请联系管理员重置密码，或在设置页面进行修改',
        confirmText: '去设置',
        success: (res) => {
          if (res.confirm) {
            uni.navigateTo({
              url: '/pages/settings/settings'
            })
          }
        }
      })
    },
    
    // 切换夜间模式
    toggleDarkMode() {
      const currentMode = uni.getStorageSync('darkMode') || false
      const newMode = !currentMode
      uni.setStorageSync('darkMode', newMode)
      
      uni.showToast({
        title: newMode ? '已开启夜间模式' : '已关闭夜间模式',
        icon: 'success'
      })
    },
    
    // 切换语言
    changeLanguage() {
      uni.showActionSheet({
        itemList: ['简体中文', 'English'],
        success: (res) => {
          const languages = ['zh-CN', 'en-US']
          const selectedLang = languages[res.tapIndex]
          
          uni.setStorageSync('language', selectedLang)
          uni.showToast({
            title: '语言设置已保存',
            icon: 'success'
          })
        }
      })
    },
    
    // 显示帮助
    showHelp() {
      uni.showModal({
        title: '帮助中心',
        content: '使用问题请查看用户手册或联系技术支持',
        showCancel: false
      })
    },
    
    // 意见反馈
    showFeedback() {
      uni.showModal({
        title: '意见反馈',
        content: '请通过邮件发送意见和建议至：feedback@windpower.com',
        showCancel: false
      })
    },
    
    // 联系客服
    contactService() {
      uni.showActionSheet({
        itemList: ['拨打电话', '在线客服', '发送邮件'],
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
              // 发送邮件功能
              uni.showToast({
                title: '请发送邮件至：service@windpower.com',
                icon: 'none'
              })
              break
          }
        }
      })
    },
    
    // 关于我们
    showAbout() {
      uni.showModal({
        title: '关于我们',
        content: '风机工作人员系统 v1.0.0\n开发团队：风力发电技术部\n版权所有 © 2024',
        showCancel: false
      })
    },
    
    // 退出登录
    logout() {
      uni.showModal({
        title: '确认退出',
        content: '确定要退出登录吗？',
        success: (res) => {
          if (res.confirm) {
            // 清除登录状态
            uni.removeStorageSync('isLogin')
            uni.removeStorageSync('userInfo')
            
            uni.showToast({
              title: '已退出登录',
              icon: 'success'
            })
            
            // 跳转到登录页
            setTimeout(() => {
              uni.reLaunch({
                url: '/pages/login/login'
              })
            }, 1500)
          }
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.profile-container {
  background: #f8f9fa;
  min-height: 100vh;
}

.user-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 40rpx 30rpx;
  
  .user-header {
    display: flex;
    align-items: center;
    margin-bottom: 40rpx;
    
    .avatar {
      width: 120rpx;
      height: 120rpx;
      border-radius: 50%;
      margin-right: 30rpx;
      border: 4rpx solid rgba(255, 255, 255, 0.3);
    }
    
    .user-info {
      flex: 1;
      
      .username {
        display: block;
        font-size: 36rpx;
        font-weight: bold;
        margin-bottom: 8rpx;
      }
      
      .position {
        display: block;
        font-size: 28rpx;
        opacity: 0.9;
        margin-bottom: 8rpx;
      }
      
      .department {
        font-size: 24rpx;
        opacity: 0.8;
      }
    }
    
    .edit-btn {
      padding: 16rpx 32rpx;
      background: rgba(255, 255, 255, 0.2);
      border-radius: 32rpx;
      font-size: 26rpx;
    }
  }
  
  .user-stats {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20rpx;
    
    .stat-item {
      text-align: center;
      
      .stat-value {
        display: block;
        font-size: 36rpx;
        font-weight: bold;
        margin-bottom: 8rpx;
      }
      
      .stat-label {
        font-size: 22rpx;
        opacity: 0.8;
      }
    }
  }
}

.menu-section {
  padding: 30rpx;
  
  .menu-group {
    background: white;
    border-radius: 16rpx;
    margin-bottom: 30rpx;
    overflow: hidden;
    box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.1);
    
    .group-title {
      padding: 30rpx;
      font-size: 28rpx;
      font-weight: bold;
      color: #333;
      background: #f8f9fa;
      border-bottom: 1px solid #dee2e6;
    }
    
    .menu-item {
      display: flex;
      align-items: center;
      padding: 30rpx;
      border-bottom: 1px solid #f5f5f5;
      
      &:last-child {
        border-bottom: none;
      }
      
      .menu-icon {
        width: 48rpx;
        text-align: center;
        font-size: 32rpx;
        margin-right: 24rpx;
      }
      
      .menu-title {
        flex: 1;
        font-size: 30rpx;
        color: #333;
      }
      
      .menu-extra {
        display: flex;
        align-items: center;
        
        .menu-badge {
          background: #e74c3c;
          color: white;
          font-size: 20rpx;
          padding: 4rpx 8rpx;
          border-radius: 8rpx;
          margin-right: 16rpx;
        }
        
        .menu-arrow {
          font-size: 24rpx;
          color: #ccc;
        }
      }
    }
  }
}

.logout-section {
  padding: 0 30rpx 40rpx;
  
  .logout-btn {
    width: 100%;
    padding: 32rpx;
    background: #e74c3c;
    color: white;
    border: none;
    border-radius: 16rpx;
    font-size: 32rpx;
    font-weight: bold;
  }
}
</style> 