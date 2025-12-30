<script>
export default {
  onLaunch: function() {
    console.log('App Launch')
    
    // 检查登录状态
    this.checkLoginStatus()
    
    // 初始化应用设置
    this.initAppSettings()
  },
  
  onShow: function() {
    console.log('App Show')
  },
  
  onHide: function() {
    console.log('App Hide')
  },
  
  methods: {
    // 检查登录状态
    checkLoginStatus() {
      const isLogin = uni.getStorageSync('isLogin')
      if (!isLogin) {
        // 如果未登录，跳转到登录页
        uni.reLaunch({
          url: '/pages/login/login'
        })
      }
    },
    
    // 初始化应用设置
    initAppSettings() {
      // 设置默认的应用配置
      const defaultSettings = {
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
      }
      
      const existingSettings = uni.getStorageSync('appSettings')
      if (!existingSettings) {
        uni.setStorageSync('appSettings', defaultSettings)
      }
    }
  }
}
</script>

<style lang="scss">
/* 引入全局样式 */
@import "uni.scss";

/* 全局字体设置 */
page {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
  background-color: #f8f9fa;
}

/* 全局滚动条样式 */
::-webkit-scrollbar {
  width: 0;
  background: transparent;
}

/* 全局输入框样式 */
input, textarea {
  font-family: inherit;
}

/* 全局按钮样式重置 */
button {
  font-family: inherit;
}

button::after {
  border: none;
}

/* 全局过渡动画 */
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s;
}

.fade-enter, .fade-leave-to {
  opacity: 0;
}

.slide-enter-active, .slide-leave-active {
  transition: transform 0.3s;
}

.slide-enter, .slide-leave-to {
  transform: translateX(100%);
}

/* 全局loading样式 */
.loading {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40rpx;
  
  .loading-text {
    margin-left: 20rpx;
    color: #666;
    font-size: 28rpx;
  }
}

/* 全局错误状态样式 */
.error-state {
  text-align: center;
  padding: 80rpx 40rpx;
  
  .error-icon {
    font-size: 120rpx;
    margin-bottom: 30rpx;
    opacity: 0.5;
  }
  
  .error-title {
    font-size: 32rpx;
    color: #333;
    margin-bottom: 16rpx;
  }
  
  .error-desc {
    font-size: 26rpx;
    color: #999;
    margin-bottom: 40rpx;
  }
  
  .retry-btn {
    background: #3498db;
    color: white;
    border: none;
    border-radius: 8rpx;
    padding: 20rpx 40rpx;
    font-size: 28rpx;
  }
}

/* 全局提示样式 */
.toast {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 20rpx 40rpx;
  border-radius: 8rpx;
  font-size: 28rpx;
  z-index: 9999;
}

/* 安全区域适配 */
.safe-area-top {
  padding-top: constant(safe-area-inset-top);
  padding-top: env(safe-area-inset-top);
}

.safe-area-bottom {
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
}

/* 响应式设计 */
@media screen and (max-width: 768rpx) {
  .container {
    padding: 20rpx;
  }
}

@media screen and (min-width: 768rpx) {
  .container {
    max-width: 768rpx;
    margin: 0 auto;
  }
}

/* 夜间模式适配 */
@media (prefers-color-scheme: dark) {
  page {
    background-color: #1a1a1a;
    color: #ffffff;
  }
}
</style> 