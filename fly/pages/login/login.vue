<template>
  <view class="login-container">
    <!-- 状态栏占位 -->
    <view class="status-bar" :style="{ height: statusBarHeight + 'px' }"></view>
    
    <!-- 顶部装饰 -->
    <view class="login-header">
      <image class="logo" src="/static/logo.png" mode="aspectFit"></image>
      <text class="title">风机工作人员系统</text>
      <text class="subtitle">Wind Turbine Staff System</text>
    </view>
    
    <!-- 登录表单 -->
    <view class="login-form">
      <view class="form-item">
        <view class="input-wrapper">
          <text class="iconfont icon-user"></text>
          <input 
            v-model="loginForm.username" 
            placeholder="请输入工号/手机号" 
            placeholder-style="color: #999;"
            type="text"
          />
        </view>
      </view>
      
      <view class="form-item">
        <view class="input-wrapper">
          <text class="iconfont icon-lock"></text>
          <input 
            v-model="loginForm.password" 
            placeholder="请输入密码" 
            placeholder-style="color: #999;"
            :password="!showPassword"
            type="text"
          />
          <text 
            class="iconfont" 
            :class="showPassword ? 'icon-eye-open' : 'icon-eye-close'"
            @click="togglePassword"
          ></text>
        </view>
      </view>
      
      <view class="form-item">
        <label class="checkbox-wrapper" @click="toggleRemember">
          <text class="checkbox" :class="{ checked: rememberPassword }">✓</text>
          <text class="checkbox-text">记住密码</text>
        </label>
      </view>
      
      <button 
        class="login-btn" 
        :class="{ disabled: loading }" 
        @click="handleLogin"
        :disabled="loading"
      >
        <text v-if="loading">登录中...</text>
        <text v-else>登录</text>
      </button>
      
      <view class="forgot-password" @click="forgotPassword">
        <text>忘记密码？</text>
      </view>
    </view>
    
    <!-- 底部信息 -->
    <view class="login-footer">
      <text class="version">版本 v1.0.0</text>
      <text class="copyright">© 2024 风机维护系统</text>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      statusBarHeight: 0,
      showPassword: false,
      rememberPassword: false,
      loading: false,
      loginForm: {
        username: '',
        password: ''
      }
    }
  },
  
  onLoad() {
    // 获取状态栏高度
    const systemInfo = uni.getSystemInfoSync()
    this.statusBarHeight = systemInfo.statusBarHeight
    
    // 检查是否有保存的登录信息
    this.checkSavedLogin()
  },
  
  methods: {
    // 切换密码显示状态
    togglePassword() {
      this.showPassword = !this.showPassword
    },
    
    // 切换记住密码
    toggleRemember() {
      this.rememberPassword = !this.rememberPassword
    },
    
    // 检查保存的登录信息
    checkSavedLogin() {
      const savedUsername = uni.getStorageSync('username')
      const savedPassword = uni.getStorageSync('password')
      if (savedUsername && savedPassword) {
        this.loginForm.username = savedUsername
        this.loginForm.password = savedPassword
        this.rememberPassword = true
      }
    },
    
    // 处理登录
    async handleLogin() {
      if (!this.loginForm.username.trim()) {
        uni.showToast({
          title: '请输入工号或手机号',
          icon: 'none'
        })
        return
      }
      
      if (!this.loginForm.password.trim()) {
        uni.showToast({
          title: '请输入密码',
          icon: 'none'
        })
        return
      }
      
      this.loading = true
      
      try {
        // 模拟登录请求
        await this.mockLogin()
        
        // 保存登录信息
        if (this.rememberPassword) {
          uni.setStorageSync('username', this.loginForm.username)
          uni.setStorageSync('password', this.loginForm.password)
        } else {
          uni.removeStorageSync('username')
          uni.removeStorageSync('password')
        }
        
        // 保存登录状态
        uni.setStorageSync('isLogin', true)
        uni.setStorageSync('userInfo', {
          id: '001',
          username: this.loginForm.username,
          name: '张三',
          department: '维修部',
          position: '高级维修工',
          phone: '138****8888',
          avatar: '/static/default-avatar.png'
        })
        
        uni.showToast({
          title: '登录成功',
          icon: 'success'
        })
        
        // 跳转到首页
        setTimeout(() => {
          uni.reLaunch({
            url: '/pages/index/index'
          })
        }, 1500)
        
      } catch (error) {
        uni.showToast({
          title: '登录失败，请检查账号密码',
          icon: 'none'
        })
      } finally {
        this.loading = false
      }
    },
    
    // 模拟登录接口
    mockLogin() {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          if (this.loginForm.username === 'admin' && this.loginForm.password === '123456') {
            resolve()
          } else {
            reject(new Error('账号或密码错误'))
          }
        }, 2000)
      })
    },
    
    // 忘记密码
    forgotPassword() {
      uni.showModal({
        title: '找回密码',
        content: '请联系系统管理员重置密码',
        showCancel: false
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.login-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  flex-direction: column;
  position: relative;
}

.status-bar {
  width: 100%;
}

.login-header {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60rpx 40rpx 40rpx;
  
  .logo {
    width: 120rpx;
    height: 120rpx;
    margin-bottom: 30rpx;
  }
  
  .title {
    font-size: 48rpx;
    color: white;
    font-weight: bold;
    margin-bottom: 20rpx;
  }
  
  .subtitle {
    font-size: 28rpx;
    color: rgba(255, 255, 255, 0.8);
  }
}

.login-form {
  background: white;
  border-radius: 40rpx 40rpx 0 0;
  padding: 60rpx 40rpx 40rpx;
  margin-top: auto;
  
  .form-item {
    margin-bottom: 40rpx;
    
    .input-wrapper {
      display: flex;
      align-items: center;
      background: #f8f9fa;
      border-radius: 16rpx;
      padding: 0 24rpx;
      height: 96rpx;
      border: 2rpx solid transparent;
      transition: all 0.3s;
      
      &:focus-within {
        border-color: #3498db;
        background: white;
        box-shadow: 0 0 0 4rpx rgba(52, 152, 219, 0.1);
      }
      
      .iconfont {
        font-size: 36rpx;
        color: #666;
        margin-right: 20rpx;
      }
      
      input {
        flex: 1;
        font-size: 32rpx;
        color: #333;
      }
    }
    
    .checkbox-wrapper {
      display: flex;
      align-items: center;
      cursor: pointer;
      
      .checkbox {
        width: 32rpx;
        height: 32rpx;
        border: 2rpx solid #ddd;
        border-radius: 6rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: 20rpx;
        font-size: 20rpx;
        color: transparent;
        transition: all 0.3s;
        
        &.checked {
          background: #3498db;
          border-color: #3498db;
          color: white;
        }
      }
      
      .checkbox-text {
        font-size: 28rpx;
        color: #666;
      }
    }
  }
  
  .login-btn {
    width: 100%;
    height: 96rpx;
    background: linear-gradient(45deg, #3498db, #2980b9);
    border: none;
    border-radius: 16rpx;
    color: white;
    font-size: 36rpx;
    font-weight: bold;
    margin-bottom: 30rpx;
    transition: all 0.3s;
    
    &.disabled {
      opacity: 0.6;
    }
    
    &:not(.disabled):active {
      transform: translateY(2rpx);
    }
  }
  
  .forgot-password {
    text-align: center;
    
    text {
      color: #3498db;
      font-size: 28rpx;
    }
  }
}

.login-footer {
  padding: 40rpx;
  text-align: center;
  
  .version {
    display: block;
    color: rgba(255, 255, 255, 0.6);
    font-size: 24rpx;
    margin-bottom: 10rpx;
  }
  
  .copyright {
    color: rgba(255, 255, 255, 0.6);
    font-size: 24rpx;
  }
}

/* 图标字体（简化版，实际项目中建议使用字体图标库） */
.icon-user::before {
  content: '👤';
}

.icon-lock::before {
  content: '🔒';
}

.icon-eye-open::before {
  content: '👁';
}

.icon-eye-close::before {
  content: '🙈';
}
</style> 