<script setup>
// 导入移动端菜单功能
import { onMounted, ref, createApp, nextTick, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { setupMobileMenu } from './assets/js/menu.js';
// 导入导航栏样式
import './assets/css/nav.css';
// 导入侧边栏组件
import Sidebar from './components/Sidebar.vue';
// 导入three.js组件
import ThreeJsScene from './components/ThreeJsScene.vue';
// 导入three.js相关函数
import { insertThreeJsToSidebarLeft, removeThreeJsSidebarLeft } from './assets/js/shouye.js';
import WindAssistant from './components/WindAssistant.vue'

// 导入 Font Awesome
import { library } from '@fortawesome/fontawesome-svg-core'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { faHome, faDesktop, faUser, faBell, faTriangleExclamation } from '@fortawesome/free-solid-svg-icons'
import './assets/font-awesome-4.7.0/font-awesome-4.7.0/css/font-awesome.min.css'

// 添加图标到库中
library.add(faHome, faDesktop, faUser, faBell, faTriangleExclamation)

// 当前激活的菜单项
const activeMenu = ref('monitor');

// 路由实例
const router = useRouter();
const route = useRoute();

// 检查是否为登录页面
const isLoginPage = computed(() => {
  return route.name === 'Login';
});

// ThreeJS应用实例
let threeJsApp = null;

// 风机监控系统状态
const monitoringStatus = ref({
  isActive: false,        // 监控是否开启
  isLoading: false,       // 是否正在操作中
  turbinesCount: 0,       // 风机数量
  lastUpdate: null        // 最后更新时间
});

// API基础地址
const API_BASE = '/api/wind-monitor';

// 检查监控系统健康状态
const checkMonitorHealth = async () => {
  try {
    const response = await fetch(`${API_BASE}/health`);
    const data = await response.json();
    
    if (data.success) {
      monitoringStatus.value.isActive = data.monitoring_active || false;
      monitoringStatus.value.turbinesCount = data.turbines_count || 0;
      monitoringStatus.value.lastUpdate = data.last_update_time;
    }
    
    return data;
  } catch (error) {
    console.error('🔧 检查监控健康状态失败:', error);
    return { success: false, error: error.message };
  }
};

// 启动风机监控系统
const startMonitoring = async () => {
  monitoringStatus.value.isLoading = true;
  
  try {
    console.log('🚀 正在启动风力发电机实时监控系统...');
    
    const response = await fetch(`${API_BASE}/start`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        socket_url: 'http://36.212.12.112:5050'
      })
    });
    
    const data = await response.json();
    
    if (data.success) {
      monitoringStatus.value.isActive = true;
      console.log('✅ 风机监控系统启动成功');
      
      // 3秒后检查状态更新
      setTimeout(async () => {
        await checkMonitorHealth();
      }, 3000);
      
      // 显示成功提示
      showToast('风机监控系统已启动', 'success');
    } else {
      throw new Error(data.error || '启动失败');
    }
    
    return data;
  } catch (error) {
    console.error('❌ 启动风机监控系统失败:', error);
    monitoringStatus.value.isActive = false;
    showToast('启动监控系统失败: ' + error.message, 'error');
    throw error;
  } finally {
    monitoringStatus.value.isLoading = false;
  }
};

// 停止风机监控系统
const stopMonitoring = async () => {
  monitoringStatus.value.isLoading = true;
  
  try {
    console.log('🛑 正在停止风力发电机实时监控系统...');
    
    const response = await fetch(`${API_BASE}/stop`, {
      method: 'POST'
    });
    
    const data = await response.json();
    
    if (data.success) {
      monitoringStatus.value.isActive = false;
      monitoringStatus.value.turbinesCount = 0;
      console.log('✅ 风机监控系统已停止');
      showToast('风机监控系统已停止', 'info');
    } else {
      throw new Error(data.error || '停止失败');
    }
    
    return data;
  } catch (error) {
    console.error('❌ 停止风机监控系统失败:', error);
    showToast('停止监控系统失败: ' + error.message, 'error');
    throw error;
  } finally {
    monitoringStatus.value.isLoading = false;
  }
};

// 切换监控状态
const toggleMonitoring = async () => {
  if (monitoringStatus.value.isLoading) return;
  
  try {
    if (monitoringStatus.value.isActive) {
      await stopMonitoring();
    } else {
      await startMonitoring();
    }
  } catch (error) {
    console.error('切换监控状态失败:', error);
  }
};

// 简单的提示功能
const showToast = (message, type = 'info') => {
  // 简单的alert替代，实际项目中可以使用更好的提示组件
  const emoji = {
    success: '✅',
    error: '❌',
    info: 'ℹ️',
    warning: '⚠️'
  };
  
  console.log(`${emoji[type]} ${message}`);
  
  // 可以在这里集成更好的提示组件，如Element Plus的Message
  if (type === 'error') {
    alert(`${emoji[type]} ${message}`);
  }
};

// 切换菜单项
const switchMenu = (menuType) => {
  activeMenu.value = menuType;
  // 发送模式变化事件
  const event = new CustomEvent('modeChanged', {
    detail: { mode: menuType }
  });
  document.dispatchEvent(event);
  
  if (menuType === 'monitor') {
    // 监控台模式：显示three.js界面到侧边栏左侧
    insertThreeJsToSidebarLeft();
  } else {
    // 工作台模式：只隐藏three.js界面，不销毁
    removeThreeJsSidebarLeft();
    // 注释掉销毁逻辑，让Three.js持续运行
    // if (threeJsApp) {
    //   threeJsApp.unmount();
    //   threeJsApp = null;
    // }
  }
};

// 监听Three.js场景挂载事件
const handleMountThreeJsScene = (event) => {
  const { containerId } = event.detail;
  const container = document.getElementById(containerId);
  
  if (container && !threeJsApp) {
    // 创建新的Vue应用实例来挂载ThreeJsScene组件
    threeJsApp = createApp(ThreeJsScene);
    threeJsApp.mount(container);
    } else if (threeJsApp) {
    } else {
    }
};

// 跳转到人员管理界面
const goToUserManagement = () => {
  router.push('/profile');
};

// 获取监控系统状态提示文本
const getMonitoringTooltip = () => {
  if (monitoringStatus.value.isLoading) {
    return '正在操作中...';
  } else if (monitoringStatus.value.isActive) {
    return `风机监控已开启 (当前运行中，${monitoringStatus.value.turbinesCount}台)`;
  } else {
    return '风机监控已关闭';
  }
};

// 在组件挂载后设置移动端菜单
onMounted(async () => {
  setupMobileMenu();
  // 监听Three.js场景挂载事件
  window.addEventListener('mountThreeJsScene', handleMountThreeJsScene);
  
  // 初始化时如果是监控台模式，自动加载ThreeJS场景
  if (activeMenu.value === 'monitor') {
    // 使用nextTick和setTimeout确保DOM已经渲染完成
    nextTick(() => {
      setTimeout(() => {
        insertThreeJsToSidebarLeft();
        }, 100); // 增加100ms延迟
    });
  }
  
  // 初始化时检查监控系统状态
  await checkMonitorHealth();
});
</script>

<template>
  <!-- 登录页面 - 独立显示 -->
  <div v-if="isLoginPage" class="login-page-wrapper">
    <router-view />
  </div>

  <!-- 主应用 - 完整布局 -->
  <div v-else class="min-h-screen bg-gray-100" :class="{ 'monitor-mode': activeMenu === 'monitor' }">
    <!-- 顶部导航栏 -->
    <header class="top-nav"> 
      <div class="logo">
        <!-- <FontAwesomeIcon :icon="['fas', 'home']" class="mr-2" /> -->
        <svg t="1750180633887" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="4290" width="32" height="32"><path d="M281.531733 436.4288a10.581333 10.581333 0 0 0-5.12-7.168c-3.072-1.570133-6.144-1.570133-8.738133 0.477867a2657.826133 2657.826133 0 0 0-178.653867 116.258133c-50.722133 38.365867-84.514133 61.44-88.064 83.968 0 1.570133 0.477867 4.642133 2.048 7.168 4.573867 6.690133 10.717867 6.690133 15.36 7.168 40.96-1.024 177.152-65.058133 295.936-130.594133 2.594133-1.501867 4.642133-4.096 4.642134-7.168 0.477867-3.072-1.024-6.144-3.072-8.192a96.733867 96.733867 0 0 1-34.338134-61.917867z m99.874134 55.296a69.700267 69.700267 0 0 0 0-139.264 69.700267 69.700267 0 0 0 0 139.264z m-44.032-164.386133c2.525867 2.048 5.597867 2.048 8.669866 1.024 11.264-4.096 23.074133-6.621867 35.362134-6.621867s24.029867 2.525867 35.293866 6.621867c1.024 0.546133 2.048 0.546133 3.618134 0.546133 2.048 0 3.549867-0.546133 5.12-1.570133a9.0112 9.0112 0 0 0 4.096-7.645867 2105.685333 2105.685333 0 0 0-12.834134-211.968 602.112 602.112 0 0 0-12.288-72.704c-6.144-17.408-5.597867-30.72-23.005866-34.338133-17.408 3.618133-17.408 16.930133-23.074134 34.338133-13.312 53.725867-23.005867 171.485867-25.053866 284.672 0 2.525867 1.501867 5.597867 4.096 7.645867z m337.373866 225.28c-51.2-37.888-117.76-81.92-179.677866-119.261867a10.376533 10.376533 0 0 0-8.738134-0.546133c-2.525867 1.024-4.573867 3.618133-5.12 7.168-4.096 24.576-17.408 46.08-35.84 60.962133a10.24 10.24 0 0 0-3.549866 8.192c0 3.072 2.048 6.144 4.573866 7.645867 119.808 66.082133 261.12 136.260267 302.08 137.216 4.642133 0 10.24-0.477867 14.882134-6.621867a13.994667 13.994667 0 0 0 2.048-7.168c-4.096-23.005867-39.458133-47.581867-90.658134-87.586133z m-283.648-14.336h-16.384a33.5872 33.5872 0 0 0-32.768 33.792l-16.384 413.218133c0 18.432 14.882133 33.792 32.768 33.792h49.152c17.954133 0 32.768-15.36 32.768-33.792L423.936 572.074667a33.5872 33.5872 0 0 0-32.768-33.792z" fill="#ffffff" p-id="4291"></path><path d="M675.293867 635.562667c0-2.048-1.570133-3.549867-3.072-4.573867-2.048-1.024-4.096-1.024-5.666134 0-39.389867 23.552-80.896 50.722133-112.64 73.250133-31.744 24.029867-53.248 38.912-55.773866 53.248 0 1.024 0 3.072 1.024 4.573867 2.525867 4.096 6.621867 4.096 9.693866 4.642133 25.6-0.546133 111.616-40.96 186.914134-82.466133a7.509333 7.509333 0 0 0 3.072-4.573867c0-2.048-0.546133-4.096-2.048-5.12a63.0784 63.0784 0 0 1-21.504-38.912z m63.488 34.816a44.032 44.032 0 1 0 0-88.064 44.032 44.032 0 0 0 0 88.064z m-28.194134-103.901867a5.461333 5.461333 0 0 0 5.666134 0.477867 65.194667 65.194667 0 0 1 45.056 0c0.477867 0.546133 1.501867 0.546133 2.048 0.546133a9.489067 9.489067 0 0 0 3.549866-1.024 6.280533 6.280533 0 0 0 2.594134-5.12 1274.538667 1274.538667 0 0 0-8.192-134.144 328.772267 328.772267 0 0 0-7.714134-46.08c-3.549867-10.786133-3.549867-19.456-14.813866-21.504-10.786133 2.525867-10.786133 10.717867-14.882134 21.504-8.669867 33.792-14.336 108.544-15.837866 179.677867 0 2.594133 1.024 4.642133 2.525866 5.666133z m212.992 142.336a1412.437333 1412.437333 0 0 0-113.664-75.229867c-1.501867-1.024-3.549867-1.024-5.597866-0.546133-1.570133 1.024-3.072 2.594133-3.072 4.642133a61.8496 61.8496 0 0 1-22.528 38.365867 4.846933 4.846933 0 0 0-2.048 5.12c0 2.048 1.024 3.618133 3.072 4.642133 75.776 41.437867 164.864 86.016 190.464 86.493867 3.072 0 6.621867-0.477867 9.216-4.096 1.024-1.501867 1.024-3.072 1.024-4.573867-2.048-13.858133-24.098133-29.696-56.866134-54.818133z m-179.2-8.669867h-10.24a21.162667 21.162667 0 0 0-20.48 21.504l-10.24 260.573867a21.162667 21.162667 0 0 0 20.48 21.504h31.266134a21.162667 21.162667 0 0 0 20.48-21.504l-10.24-260.573867a21.162667 21.162667 0 0 0-21.026134-21.504z" fill="#ffffff" p-id="4292"></path></svg>
        海上风电监测系统
      </div> 
      <nav class="main-menu"> 
        <a href="#" class="menu-item" :class="{ active: activeMenu === 'monitor' }" @click.prevent="switchMenu('monitor')">
          <i class="fa fa-dashboard"></i>
          监控台
        </a> 
        <a href="#" class="menu-item" :class="{ active: activeMenu === 'workspace' }" @click.prevent="switchMenu('workspace')">
          <i class="fa fa-bar-chart"></i>
          工作台
        </a> 
      </nav> 
      <div class="user-actions"> 
        <!-- 风机监控系统开关 -->
        <div class="monitoring-switch-container" :title="getMonitoringTooltip()" @click="toggleMonitoring">
          <div class="monitoring-info">
            <span class="monitoring-label">风机监控</span>
            <div class="monitoring-status">
              <span v-if="monitoringStatus.isLoading" class="status-loading">
                <i class="fa fa-spinner fa-spin"></i>
                操作中...
              </span>
              <span v-else-if="monitoringStatus.isActive" class="status-active">
                <i class="fa fa-check-circle"></i>
                运行中 ({{ monitoringStatus.turbinesCount }}台)
              </span>
              <span v-else class="status-inactive">
                <i class="fa fa-power-off"></i>
                已停止
              </span>
            </div>
          </div>
          <div 
            class="toggle-switch" 
            :class="{ 
              'active': monitoringStatus.isActive, 
              'loading': monitoringStatus.isLoading 
            }"
          >
            <div class="toggle-slider">
              <i v-if="monitoringStatus.isLoading" class="fa fa-spinner fa-spin"></i>
              <i v-else-if="monitoringStatus.isActive" class="fa fa-wind"></i>
              <i v-else class="fa fa-power-off"></i>
            </div>
          </div>
        </div>
        
        <span class="icon-bell" @click="$router.push('/notification')" title="通知中心">
          <FontAwesomeIcon :icon="['fas', 'bell']" />
        </span>
        <span class="icon-bell" @click="$router.push('/alarm')" title="告警管理">
          <FontAwesomeIcon :icon="['fas', 'triangle-exclamation']" />
        </span> 
        <span class="icon-user" @click="goToUserManagement" title="人员管理">
          <FontAwesomeIcon :icon="['fas', 'user']" />
        </span> 
      </div>
    </header>
    
    <!-- 主要内容区域 -->
    <div class="flex flex-row flex-grow main-layout">
      <!-- 侧边栏 -->
      <div class="sidebar-container">
        <Sidebar :activeMenu="activeMenu" />
      </div>
      
      <!-- 页面内容 -->
      <main class="flex-grow bg-gray-50 content-container">
        <router-view />
      </main>
    </div>
    <!-- 全局悬浮风机助手 -->
    <WindAssistant />
  </div>
</template>

<style>
/* 使用Tailwind类替代了大部分自定义CSS */

/* 确保全局布局正确 */
* {
  box-sizing: border-box !important;
  margin: 0;
  padding: 0;
}

/* 登录页面独立样式 */
.login-page-wrapper {
  width: 100vw !important;
  height: 100vh !important;
  margin: 0 !important;
  padding: 0 !important;
  background: #f5f7fa !important;
  overflow: hidden !important;
}

/* 强制确保正确的布局 */
.main-layout {
  display: flex !important;
  flex-direction: row !important;
  flex-grow: 1 !important;
  transition: margin-left 0.3s ease !important;
  margin-top: 60px !important; /* 为固定导航栏留出空间 */
}

.sidebar-container {
  flex-shrink: 0 !important;
  border-right: 1px solid #4855631a;
  box-shadow: 8px 8px 10px rgba(0,0,0,0.5);
  background-image: linear-gradient(to top, #f7fbff 100%, #e7f5ff 100%);
}

.content-container {
  flex-grow: 1 !important;
  flex-shrink: 1 !important;
  overflow-y: auto !important; /* 允许垂直滚动 */
  height: calc(100vh - 60px) !important; /* 减去顶部导航栏高度，使用height而不是max-height */
  padding: 20px !important; /* 添加内边距 */
  background-image: linear-gradient(to bottom, #e7eff3 0%, #e3eeff 99%, #e3eeff 100%);
  /* background-image: linear-gradient(0deg, #fdfbfb 0%, #e3e7f1 100%); */
  /* background-image: linear-gradient(to top, #accbee 0%, #e7f0fd 100%); */
}

/* 顶部导航栏固定 */
.top-nav {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  z-index: 1000 !important;
  height: 60px !important;
  /* 保持原始背景色 */
  /* background-color: #1e293b !important;  */
  background-image: linear-gradient(160deg, #2b5876 0%, #485563 100%);
  color: white !important;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1) !important;
  padding: 0.75rem 1.5rem !important;
}

/* 为用户图标添加cursor指针样式 */
.icon-user {
  cursor: pointer !important;
}

/* 风机监控系统开关样式 */
.monitoring-switch-container {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: all 0.3s ease;
  cursor: pointer;
}

.monitoring-switch-container:hover {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(255, 255, 255, 0.3);
}

.monitoring-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  text-align: left;
}

.monitoring-label {
  font-size: 12px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.monitoring-status {
  font-size: 11px;
  font-weight: 500;
}

.status-loading {
  color: #fbbf24;
  display: flex;
  align-items: center;
  gap: 4px;
}

.status-active {
  color: #10b981;
  display: flex;
  align-items: center;
  gap: 4px;
}

.status-inactive {
  color: #f87171;
  display: flex;
  align-items: center;
  gap: 4px;
}

/* 滑动开关样式 */
.toggle-switch {
  position: relative;
  width: 50px;
  height: 26px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 13px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.toggle-switch:hover {
  background: rgba(255, 255, 255, 0.25);
  border-color: rgba(255, 255, 255, 0.4);
}

.toggle-switch.active {
  background: linear-gradient(135deg, #10b981, #059669);
  border-color: #10b981;
  box-shadow: 0 0 12px rgba(16, 185, 129, 0.4);
}

.toggle-switch.loading {
  background: linear-gradient(135deg, #fbbf24, #f59e0b);
  border-color: #fbbf24;
}

.toggle-slider {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 20px;
  height: 20px;
  background: white;
  border-radius: 50%;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.toggle-switch.active .toggle-slider {
  transform: translateX(24px);
  background: #f0f9ff;
}

.toggle-switch.loading .toggle-slider {
  transform: translateX(12px);
  background: #fef3c7;
}

.toggle-slider i {
  font-size: 10px;
  color: #6b7280;
}

.toggle-switch.active .toggle-slider i {
  color: #10b981;
}

.toggle-switch.loading .toggle-slider i {
  color: #f59e0b;
}

/* 响应式适配 */
@media (max-width: 768px) {
  .monitoring-switch-container {
    flex-direction: column;
    gap: 6px;
    padding: 6px 8px;
  }
  
  .monitoring-info {
    align-items: center;
    text-align: center;
  }
  
  .monitoring-label {
    font-size: 10px;
  }
  
  .monitoring-status {
    font-size: 9px;
  }
  
  .toggle-switch {
    width: 40px;
    height: 20px;
  }
  
  .toggle-slider {
    width: 16px;
    height: 16px;
  }
  
  .toggle-switch.active .toggle-slider {
    transform: translateX(18px);
  }
  
  .toggle-switch.loading .toggle-slider {
    transform: translateX(9px);
  }
  
  .toggle-slider i {
    font-size: 8px;
  }
}

/* 监控台模式下的特殊样式 */
.monitor-mode .main-layout {
  margin-left: 1200px !important; /* 为Three.js容器预留空间 */
}

.monitor-mode .content-container {
  padding-left: 20px !important;
}

.logo {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: bold;
  /* gap: 12px; */
}
.logo svg {
  display: inline-block;
  vertical-align: middle;
  margin-right: 8px;
}
</style>
