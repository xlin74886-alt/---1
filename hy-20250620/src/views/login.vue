<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { employeeAPI } from '@/api/windFarm.js';

const router = useRouter();

// 登录表单数据
const loginForm = reactive({
  phone: '', // 改为手机号登录
  password: '',
  captcha: '',
  rememberMe: false
});

// 表单验证状态
const formErrors = reactive({
  phone: '',
  password: '',
  captcha: ''
});

// 页面状态
const loading = ref(false);
const showPassword = ref(false);
const captchaImage = ref('');
const loginMode = ref('password'); // 'password' | 'sms'

// 生成验证码
const generateCaptcha = () => {
  // 简单的数学验证码
  const num1 = Math.floor(Math.random() * 10);
  const num2 = Math.floor(Math.random() * 10);
  const operators = ['+', '-', '×'];
  const operator = operators[Math.floor(Math.random() * operators.length)];
  
  let result;
  switch(operator) {
    case '+':
      result = num1 + num2;
      break;
    case '-':
      result = num1 - num2;
      break;
    case '×':
      result = num1 * num2;
      break;
  }
  
  captchaImage.value = `${num1} ${operator} ${num2} = ?`;
  // 将答案存储到sessionStorage，实际项目中应该由后端处理
  sessionStorage.setItem('captchaAnswer', result.toString());
};

// 表单验证
const validateForm = () => {
  let isValid = true;
  
  // 重置错误信息
  formErrors.phone = '';
  formErrors.password = '';
  formErrors.captcha = '';
  
  // 验证手机号
  if (!loginForm.phone.trim()) {
    formErrors.phone = '请输入手机号';
    isValid = false;
  } else if (!/^1[3-9]\d{9}$/.test(loginForm.phone)) {
    formErrors.phone = '请输入正确的手机号格式';
    isValid = false;
  }
  
  // 验证密码
  if (!loginForm.password.trim()) {
    formErrors.password = '请输入密码';
    isValid = false;
  } else if (loginForm.password.length < 6) {
    formErrors.password = '密码至少6个字符';
    isValid = false;
  }
  
  // 验证验证码
  if (!loginForm.captcha.trim()) {
    formErrors.captcha = '请输入验证码';
    isValid = false;
  } else {
    const correctAnswer = sessionStorage.getItem('captchaAnswer');
    if (loginForm.captcha !== correctAnswer) {
      formErrors.captcha = '验证码错误';
      isValid = false;
    }
  }
  
  return isValid;
};

// 登录提交
const handleLogin = async () => {
  if (!validateForm()) {
    return;
  }
  
  loading.value = true;
  
  try {
    // 调用真实的员工登录API
    const result = await employeeAPI.login(loginForm.phone, loginForm.password);
    
    if (result.success) {
      const employee = result.data.employee;
      
      // 构造用户信息对象
      const userInfo = {
        id: employee.id,
        username: employee.phone, // 使用手机号作为用户名
        name: employee.name,
        role: employee.position || '员工',
        department: '技术部', // 可以根据实际情况调整
        phone: employee.phone,
        email: employee.email,
        salary: employee.salary,
        status: employee.status,
        address: employee.address,
        hireDate: employee.created_at ? employee.created_at.split('T')[0] : new Date().toISOString().split('T')[0]
      };
      
      // 生成token（包含时间戳）
      const token = 'employee-token-' + Date.now();
      
      // 存储用户信息
      if (loginForm.rememberMe) {
        localStorage.setItem('userToken', token);
        localStorage.setItem('userInfo', JSON.stringify(userInfo));
      } else {
        sessionStorage.setItem('userToken', token);
        sessionStorage.setItem('userInfo', JSON.stringify(userInfo));
      }
      
      // 显示登录成功消息
      alert(`登录成功！欢迎回来，${employee.name}！`);
      
      // 跳转到主页
      router.push('/home');
      
    } else {
      // 登录失败
      alert('登录失败：' + result.message);
      // 重新生成验证码
      generateCaptcha();
      loginForm.captcha = '';
    }
    
  } catch (error) {
    console.error('登录过程中发生错误:', error);
    alert('登录失败，请检查网络连接或联系管理员');
    // 重新生成验证码
    generateCaptcha();
    loginForm.captcha = '';
  } finally {
    loading.value = false;
  }
};

// 切换密码显示
const togglePasswordVisibility = () => {
  showPassword.value = !showPassword.value;
};

// 忘记密码
const handleForgotPassword = () => {
  alert('请联系系统管理员重置密码');
};

// 注册账号
const handleRegister = () => {
  alert('请联系系统管理员申请账号');
};

// 快速登录（演示用）- 修改为实际的手机号
const quickLogin = async (type) => {
  if (type === 'admin') {
    // 这里可以设置一个测试管理员账号
    loginForm.phone = '13800138000';
    loginForm.password = '123456';
  } else if (type === 'user') {
    // 这里可以设置一个测试普通用户账号
    loginForm.phone = '13800138001';
    loginForm.password = '123456';
  }
  generateCaptcha();
  // 添加提示
  alert('请确保数据库中存在对应的员工账号');
};

// 生命周期
onMounted(() => {
  generateCaptcha();
});
</script>

<template>
  <div class="login-container">
    <!-- 登录卡片 -->
    <div class="login-card">
      <!-- 头部 -->
      <div class="login-header">
        <div class="login-logo">
          <div class="logo-icon">
            <i class="fas fa-wind"></i>
            <div class="logo-pulse"></div>
          </div>
        </div>
        <h1 class="login-title">海上风电监测系统</h1>
        <p class="login-subtitle">Ocean Wind Power Monitoring System</p>
      </div>
      
      <!-- 登录表单 -->
      <div class="login-form">
        <!-- 登录方式切换 -->
        <div class="login-mode-tabs">
          <button 
            class="mode-tab"
            :class="{ active: loginMode === 'password' }"
            @click="loginMode = 'password'"
          >
            <i class="fas fa-key"></i>
            密码登录
          </button>
          <button 
            class="mode-tab"
            :class="{ active: loginMode === 'sms' }"
            @click="loginMode = 'sms'"
          >
            <i class="fas fa-mobile-alt"></i>
            短信登录
          </button>
          <div class="tab-indicator" :class="{ 'move-right': loginMode === 'sms' }"></div>
        </div>
        
        <!-- 表单字段 -->
        <form @submit.prevent="handleLogin" class="login-form-fields">
          <!-- 手机号 -->
          <div class="form-group">
            <label class="form-label">手机号</label>
            <div class="input-wrapper">
              <i class="input-icon fas fa-mobile-alt"></i>
              <input
                v-model="loginForm.phone"
                type="tel"
                class="form-input"
                :class="{ error: formErrors.phone, filled: loginForm.phone }"
                placeholder="请输入您的手机号"
                autocomplete="tel"
                maxlength="11"
              >
              <div class="input-border"></div>
            </div>
            <transition name="error-slide">
              <span v-if="formErrors.phone" class="error-message">
                <i class="fas fa-exclamation-triangle"></i>
                {{ formErrors.phone }}
              </span>
            </transition>
          </div>
          
          <!-- 密码 -->
          <div class="form-group" v-if="loginMode === 'password'">
            <label class="form-label">密码</label>
            <div class="input-wrapper">
              <i class="input-icon fas fa-lock"></i>
              <input
                v-model="loginForm.password"
                :type="showPassword ? 'text' : 'password'"
                class="form-input"
                :class="{ error: formErrors.password, filled: loginForm.password }"
                placeholder="请输入您的密码"
                autocomplete="current-password"
              >
              <button
                type="button"
                class="password-toggle"
                @click="togglePasswordVisibility"
              >
                <i :class="showPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
              </button>
              <div class="input-border"></div>
            </div>
            <transition name="error-slide">
              <span v-if="formErrors.password" class="error-message">
                <i class="fas fa-exclamation-triangle"></i>
                {{ formErrors.password }}
              </span>
            </transition>
          </div>
          
          <!-- 验证码 -->
          <div class="form-group">
            <label class="form-label">验证码</label>
            <div class="captcha-wrapper">
              <div class="input-wrapper captcha-input">
                <i class="input-icon fas fa-shield-alt"></i>
                <input
                  v-model="loginForm.captcha"
                  type="text"
                  class="form-input"
                  :class="{ error: formErrors.captcha, filled: loginForm.captcha }"
                  placeholder="请输入验证码"
                  maxlength="10"
                >
                <div class="input-border"></div>
              </div>
              <div class="captcha-display" @click="generateCaptcha">
                <span class="captcha-text">{{ captchaImage }}</span>
                <span class="captcha-refresh">
                  <i class="fas fa-sync-alt"></i>
                  点击刷新
                </span>
              </div>
            </div>
            <transition name="error-slide">
              <span v-if="formErrors.captcha" class="error-message">
                <i class="fas fa-exclamation-triangle"></i>
                {{ formErrors.captcha }}
              </span>
            </transition>
          </div>
          
          <!-- 记住我和忘记密码 -->
          <div class="form-options">
            <label class="checkbox-wrapper">
              <input
                v-model="loginForm.rememberMe"
                type="checkbox"
                class="checkbox-input"
              >
              <span class="checkbox-custom">
                <i class="fas fa-check"></i>
              </span>
              <span class="checkbox-label">记住我</span>
            </label>
            <button
              type="button"
              class="forgot-password"
              @click="handleForgotPassword"
            >
              忘记密码？
            </button>
          </div>
          
          <!-- 登录按钮 -->
          <button
            type="submit"
            class="login-btn"
            :class="{ loading: loading }"
            :disabled="loading"
          >
            <div class="btn-content">
              <i v-if="loading" class="fas fa-spinner fa-spin"></i>
              <i v-else class="fas fa-sign-in-alt"></i>
              <span>{{ loading ? '登录中...' : '立即登录' }}</span>
            </div>
            <div class="btn-ripple"></div>
          </button>
        </form>
        
        <!-- 快速登录 -->
        <div class="quick-login">
          <div class="divider">
            <span class="divider-text">快速体验</span>
          </div>
          <div class="quick-login-buttons">
            <button class="quick-btn admin" @click="quickLogin('admin')">
              <i class="fas fa-user-shield"></i>
              <span>管理员</span>
            </button>
            <button class="quick-btn user" @click="quickLogin('user')">
              <i class="fas fa-user"></i>
              <span>普通用户</span>
            </button>
          </div>
          <p class="quick-login-tip">
            <i class="fas fa-info-circle"></i>
            快速登录需要在数据库中存在对应的员工记录
          </p>
        </div>
        
        <!-- 注册链接 -->
        <div class="login-footer">
          <p class="register-text">
            还没有账户？
            <button class="register-link" @click="handleRegister">
              申请注册
            </button>
          </p>
        </div>
      </div>
    </div>
    
    <!-- 页脚信息 -->
    <div class="login-info">
      <p class="copyright">© 2024 海上风电监测系统. 保留所有权利.</p>
      <p class="browser-info">推荐使用 Chrome、Firefox、Safari 等现代浏览器</p>
      <p class="database-info">
        <i class="fas fa-database"></i>
        登录验证已连接人员数据库
      </p>
    </div>
    
    <!-- 背景装饰 -->
    <div class="bg-decoration">
      <div class="floating-shape shape-1"></div>
      <div class="floating-shape shape-2"></div>
      <div class="floating-shape shape-3"></div>
    </div>
  </div>
</template>

<style scoped>
/* fan.css 风格的登录页面样式 - 增强动效版 */
.login-container {
  min-height: 100vh;
  background: #f5f7fa;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px;
  font-family: 'Microsoft YaHei', Arial, sans-serif;
  position: relative;
  overflow: hidden;
}

/* 背景装饰 */
.bg-decoration {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
}

.floating-shape {
  position: absolute;
  border-radius: 50%;
  opacity: 0.03;
  filter: blur(1px);
}

.shape-1 {
  width: 200px;
  height: 200px;
  background: #4e8cff;
  top: 10%;
  left: 10%;
  animation: float1 20s ease-in-out infinite;
}

.shape-2 {
  width: 150px;
  height: 150px;
  background: #34c7be;
  bottom: 20%;
  right: 15%;
  animation: float2 25s ease-in-out infinite;
}

.shape-3 {
  width: 120px;
  height: 120px;
  background: #4e8cff;
  top: 60%;
  left: 5%;
  animation: float3 30s ease-in-out infinite;
}

@keyframes float1 {
  0%, 100% { transform: translate(0, 0) rotate(0deg); }
  33% { transform: translate(30px, -20px) rotate(120deg); }
  66% { transform: translate(-20px, 30px) rotate(240deg); }
}

@keyframes float2 {
  0%, 100% { transform: translate(0, 0) rotate(0deg); }
  50% { transform: translate(-40px, -30px) rotate(180deg); }
}

@keyframes float3 {
  0%, 100% { transform: translate(0, 0) rotate(0deg); }
  25% { transform: translate(25px, -35px) rotate(90deg); }
  75% { transform: translate(-30px, 20px) rotate(270deg); }
}

/* 登录卡片 */
.login-card {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  width: 100%;
  max-width: 880px;
  overflow: hidden;
  animation: cardSlideUp 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  position: relative;
  z-index: 1;
  transition: all 0.3s ease;
}

.login-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

@keyframes cardSlideUp {
  from {
    opacity: 0;
    transform: translateY(30px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* 登录头部 */
.login-header {
  text-align: center;
  padding: 48px 40px 32px;
  border-bottom: 1px solid #f0f6ff;
  animation: headerFadeIn 1s ease-out 0.2s both;
}

@keyframes headerFadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.login-logo {
  margin-bottom: 24px;
}

.logo-icon {
  width: 64px;
  height: 64px;
  background: #4e8cff;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 28px;
  margin-bottom: 16px;
  position: relative;
  transition: all 0.3s ease;
  cursor: pointer;
}

.logo-icon:hover {
  transform: scale(1.05) rotate(5deg);
  box-shadow: 0 8px 20px rgba(78, 140, 255, 0.3);
}

.logo-pulse {
  position: absolute;
  top: -4px;
  left: -4px;
  right: -4px;
  bottom: -4px;
  border: 2px solid #4e8cff;
  border-radius: 12px;
  opacity: 0;
  animation: logoPulse 3s ease-in-out infinite;
}

@keyframes logoPulse {
  0%, 100% {
    opacity: 0;
    transform: scale(1);
  }
  50% {
    opacity: 0.3;
    transform: scale(1.1);
  }
}

.login-title {
  font-size: 24px;
  font-weight: bold;
  color: #222a36;
  margin: 0 0 8px 0;
  letter-spacing: 0.5px;
  animation: titleSlideIn 0.8s ease-out 0.4s both;
}

@keyframes titleSlideIn {
  from {
    opacity: 0;
    transform: translateX(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.login-subtitle {
  font-size: 14px;
  color: #8a98b3;
  margin: 0;
  font-style: italic;
  animation: subtitleSlideIn 0.8s ease-out 0.6s both;
}

@keyframes subtitleSlideIn {
  from {
    opacity: 0;
    transform: translateX(20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

/* 登录表单 */
.login-form {
  padding: 32px 40px 40px;
  animation: formFadeIn 1s ease-out 0.4s both;
}

@keyframes formFadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 登录模式切换 */
.login-mode-tabs {
  display: flex;
  background: #f5f8ff;
  border-radius: 8px;
  padding: 4px;
  margin-bottom: 32px;
  max-width: 300px;
  margin-left: auto;
  margin-right: auto;
  position: relative;
}

.mode-tab {
  flex: 1;
  padding: 12px 16px;
  border: none;
  background: transparent;
  color: #6b7a99;
  font-size: 14px;
  font-weight: 500;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  position: relative;
  z-index: 2;
}

.mode-tab.active {
  color: white;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.mode-tab:hover:not(.active) {
  color: #4e8cff;
  background: rgba(78, 140, 255, 0.05);
  transform: translateY(-1px);
}

.tab-indicator {
  position: absolute;
  top: 4px;
  left: 4px;
  width: calc(50% - 4px);
  height: calc(100% - 8px);
  background: #4e8cff;
  border-radius: 6px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 2px 8px rgba(78, 140, 255, 0.3);
  z-index: 1;
}

.tab-indicator.move-right {
  transform: translateX(100%);
}

/* 表单字段 */
.login-form-fields {
  max-width: 400px;
  margin: 0 auto;
}

.form-group {
  margin-bottom: 24px;
  animation: fieldSlideIn 0.6s ease-out both;
}

.form-group:nth-child(1) { animation-delay: 0.1s; }
.form-group:nth-child(2) { animation-delay: 0.2s; }
.form-group:nth-child(3) { animation-delay: 0.3s; }

@keyframes fieldSlideIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.form-label {
  font-size: 14px;
  font-weight: 500;
  color: #222a36;
  margin-bottom: 8px;
  display: block;
  transition: color 0.2s ease;
}

.input-wrapper {
  position: relative;
}

.input-icon {
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  color: #8a98b3;
  font-size: 16px;
  z-index: 2;
  transition: all 0.3s ease;
}

.form-input {
  width: 100%;
  padding: 14px 16px 14px 48px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 16px;
  color: #222a36;
  background: #fff;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  outline: none;
  box-sizing: border-box;
}

.form-input:focus {
  border-color: #4e8cff;
  box-shadow: 0 0 0 3px rgba(78, 140, 255, 0.1);
  transform: translateY(-1px);
}

.form-input:focus + .input-border {
  width: 100%;
}

.form-input:focus ~ .input-icon {
  color: #4e8cff;
  transform: translateY(-50%) scale(1.1);
}

.form-input.filled ~ .input-icon {
  color: #4e8cff;
}

.form-input.error {
  border-color: #ff4e4e;
  animation: shake 0.5s ease-in-out;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-5px); }
  75% { transform: translateX(5px); }
}

.form-input.error:focus {
  box-shadow: 0 0 0 3px rgba(255, 78, 78, 0.1);
}

.input-border {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 0;
  height: 2px;
  background: linear-gradient(90deg, #4e8cff, #34c7be);
  border-radius: 1px;
  transition: width 0.3s ease;
}

.password-toggle {
  position: absolute;
  right: 16px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #8a98b3;
  cursor: pointer;
  font-size: 16px;
  padding: 8px;
  border-radius: 6px;
  transition: all 0.2s ease;
}

.password-toggle:hover {
  color: #4e8cff;
  background: rgba(78, 140, 255, 0.1);
  transform: translateY(-50%) scale(1.1);
}

/* 错误消息 */
.error-slide-enter-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.error-slide-leave-active {
  transition: all 0.2s ease-in;
}

.error-slide-enter-from {
  opacity: 0;
  transform: translateY(-10px) scale(0.9);
}

.error-slide-leave-to {
  opacity: 0;
  transform: translateY(-5px);
}

.error-message {
  font-size: 13px;
  color: #ff4e4e;
  margin-top: 6px;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: rgba(255, 78, 78, 0.05);
  border-radius: 6px;
  border-left: 3px solid #ff4e4e;
}

/* 验证码 */
.captcha-wrapper {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.captcha-input {
  flex: 1;
}

.captcha-display {
  width: 120px;
  height: 48px;
  background: #f5f8ff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.captcha-display:hover {
  border-color: #4e8cff;
  background: rgba(78, 140, 255, 0.05);
  transform: scale(1.02);
}

.captcha-display:active {
  transform: scale(0.98);
}

.captcha-text {
  font-size: 16px;
  font-weight: bold;
  color: #222a36;
  margin-bottom: 2px;
  transition: all 0.2s ease;
}

.captcha-refresh {
  font-size: 11px;
  color: #8a98b3;
  display: flex;
  align-items: center;
  gap: 4px;
  transition: all 0.2s ease;
}

.captcha-display:hover .captcha-refresh {
  color: #4e8cff;
}

.captcha-refresh i {
  animation: none;
  transition: transform 0.3s ease;
}

.captcha-display:hover .captcha-refresh i {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* 表单选项 */
.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
  animation: optionsSlideIn 0.6s ease-out 0.4s both;
}

@keyframes optionsSlideIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.checkbox-wrapper {
  display: flex;
  align-items: center;
  cursor: pointer;
  gap: 8px;
  transition: all 0.2s ease;
}

.checkbox-wrapper:hover {
  transform: translateX(2px);
}

.checkbox-input {
  display: none;
}

.checkbox-custom {
  width: 16px;
  height: 16px;
  border: 1px solid #e2e8f0;
  border-radius: 4px;
  position: relative;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  justify-content: center;
}

.checkbox-input:checked + .checkbox-custom {
  background: #4e8cff;
  border-color: #4e8cff;
  transform: scale(1.1);
}

.checkbox-custom i {
  color: white;
  font-size: 10px;
  opacity: 0;
  transform: scale(0.5);
  transition: all 0.2s ease 0.1s;
}

.checkbox-input:checked + .checkbox-custom i {
  opacity: 1;
  transform: scale(1);
}

.checkbox-label {
  font-size: 14px;
  color: #6b7a99;
  transition: color 0.2s ease;
}

.checkbox-wrapper:hover .checkbox-label {
  color: #4e8cff;
}

.forgot-password {
  background: none;
  border: none;
  color: #4e8cff;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
  padding: 4px 8px;
  border-radius: 4px;
  position: relative;
  overflow: hidden;
}

.forgot-password:hover {
  color: #3a7bd5;
  background: rgba(78, 140, 255, 0.05);
  transform: translateX(2px);
}

/* 登录按钮 */
.login-btn {
  width: 100%;
  padding: 0;
  background: #4e8cff;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  margin-bottom: 32px;
  height: 52px;
  position: relative;
  overflow: hidden;
  animation: btnSlideIn 0.6s ease-out 0.5s both;
}

@keyframes btnSlideIn {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.btn-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 100%;
  position: relative;
  z-index: 2;
  transition: all 0.2s ease;
}

.btn-ripple {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(45deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transform: translateX(-100%);
  transition: transform 0.6s ease;
}

.login-btn:hover:not(:disabled) {
  background: #3a7bd5;
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(78, 140, 255, 0.4);
}

.login-btn:hover:not(:disabled) .btn-ripple {
  transform: translateX(100%);
}

.login-btn:active:not(:disabled) {
  transform: translateY(0);
}

.login-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.login-btn.loading .btn-content {
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

/* 分割线 */
.divider {
  position: relative;
  text-align: center;
  margin: 32px 0 24px;
  animation: dividerFadeIn 0.6s ease-out 0.6s both;
}

@keyframes dividerFadeIn {
  from {
    opacity: 0;
    transform: scaleX(0);
  }
  to {
    opacity: 1;
    transform: scaleX(1);
  }
}

.divider::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  height: 1px;
  background: #e2e8f0;
}

.divider-text {
  background: white;
  padding: 0 16px;
  font-size: 13px;
  color: #8a98b3;
}

/* 快速登录 */
.quick-login-buttons {
  display: flex;
  gap: 16px;
  max-width: 300px;
  margin: 0 auto;
  animation: quickBtnsSlideIn 0.6s ease-out 0.7s both;
}

@keyframes quickBtnsSlideIn {
  from {
    opacity: 0;
    transform: translateY(15px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.quick-btn {
  flex: 1;
  padding: 12px 16px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 14px;
  color: #6b7a99;
  position: relative;
  overflow: hidden;
}

.quick-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(78, 140, 255, 0.1), transparent);
  transition: left 0.5s ease;
}

.quick-btn:hover {
  border-color: #4e8cff;
  color: #4e8cff;
  background: rgba(78, 140, 255, 0.02);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(78, 140, 255, 0.15);
}

.quick-btn:hover::before {
  left: 100%;
}

.quick-btn.admin:hover {
  border-color: #34c7be;
  color: #34c7be;
  background: rgba(52, 199, 190, 0.02);
  box-shadow: 0 4px 12px rgba(52, 199, 190, 0.15);
}

.quick-btn:active {
  transform: translateY(0) scale(0.98);
}

/* 登录页脚 */
.login-footer {
  text-align: center;
  padding-top: 24px;
  border-top: 1px solid #f0f6ff;
  animation: footerFadeIn 0.6s ease-out 0.8s both;
}

@keyframes footerFadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.register-text {
  font-size: 14px;
  color: #6b7a99;
  margin: 0;
}

.register-link {
  background: none;
  border: none;
  color: #4e8cff;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-left: 4px;
  padding: 2px 4px;
  border-radius: 4px;
}

.register-link:hover {
  color: #3a7bd5;
  background: rgba(78, 140, 255, 0.05);
  transform: translateX(2px);
}

/* 页面底部信息 */
.login-info {
  margin-top: 32px;
  text-align: center;
  animation: infoFadeIn 0.6s ease-out 1s both;
}

@keyframes infoFadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.login-info p {
  font-size: 13px;
  color: #8a98b3;
  margin: 4px 0;
  transition: color 0.2s ease;
}

.login-info p:hover {
  color: #6b7a99;
}

.copyright {
  font-weight: 500;
}

/* 快速登录提示 */
.quick-login-tip {
  text-align: center;
  margin-top: 8px;
  font-size: 12px;
  color: #8a98b3;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.quick-login-tip i {
  color: #4e8cff;
}

/* 数据库连接状态 */
.database-info {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 12px;
  color: #52c41a;
  margin-top: 4px;
}

.database-info i {
  color: #52c41a;
}

/* 手机号输入框特殊样式 */
.form-input[type="tel"] {
  letter-spacing: 1px;
}

/* 响应式设计 */
@media (max-width: 960px) {
  .login-container {
    padding: 16px;
  }
  
  .login-card {
    max-width: 100%;
  }
  
  .login-header {
    padding: 32px 24px 24px;
  }
  
  .login-form {
    padding: 24px;
  }
  
  .login-mode-tabs {
    max-width: 100%;
  }
  
  .login-form-fields {
    max-width: 100%;
  }
  
  .captcha-wrapper {
    flex-direction: column;
    gap: 8px;
  }
  
  .captcha-display {
    width: 100%;
  }
  
  .quick-login-buttons {
    flex-direction: column;
    max-width: 100%;
  }
  
  .bg-decoration {
    display: none;
  }
}

@media (max-width: 480px) {
  .login-title {
    font-size: 20px;
  }
  
  .form-options {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }
  
  .shape-1, .shape-2, .shape-3 {
    display: none;
  }
}

@media (max-width: 768px) {
  .login-card {
    max-width: 100%;
    margin: 20px;
    border-radius: 12px;
  }
  
  .login-header {
    padding: 32px 24px 24px;
  }
  
  .login-title {
    font-size: 22px;
  }
  
  .login-subtitle {
    font-size: 13px;
  }
  
  .quick-login-buttons {
    flex-direction: column;
    gap: 12px;
  }
  
  .quick-btn {
    width: 100%;
  }
}

/* 焦点可访问性 */
.mode-tab:focus,
.form-input:focus,
.login-btn:focus,
.quick-btn:focus {
  outline: 2px solid #4e8cff;
  outline-offset: 2px;
}

/* 减少动画的用户偏好 */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
</style> 