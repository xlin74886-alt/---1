import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/login.vue'),
    meta: { 
      requiresAuth: false,
      hideForAuth: true // 已登录用户隐藏登录页
    }
  },
  {
    path: '/',
    redirect: '/home'
  },
  {
    path: '/home',
    name: 'Home',
    component: () => import('../views/Shouye.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/fan',
    name: 'Fan',
    component: () => import('../views/fan.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/order',
    name: 'Order',
    component: () => import('../views/fan.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/production',
    name: 'Production',
    component: () => import('../views/ai.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/device',
    name: 'Device',
    component: () => import('../views/report.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/ai',
    name: 'AI',
    component: () => import('../views/ai.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/report',
    name: 'Report',
    component: () => import('../views/report.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/people',
    name: 'People',
    component: () => import('../views/people.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/workorder',
    name: 'WorkOrder',
    component: () => import('../views/workorder.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/xunjian',
    name: 'Xunjian',
    component: () => import('../views/Xunjian.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/agent',
    name: 'Agent',
    component: () => import('../views/Agent.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('../views/Profile.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/settings',
    name: 'Settings',
    component: () => import('../views/fan.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/alarm',
    name: 'Alarm',
    component: () => import('../views/Alarm.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/notification',
    name: 'Notification',
    component: () => import('../views/Notification.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/agent/flow/:id',
    name: 'AgentFlowEditor',
    component: () => import('../views/AgentFlowEditor.vue'),
    meta: { requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫 - 检查用户登录状态
router.beforeEach((to, from, next) => {
  // 检查用户是否已登录
  const token = localStorage.getItem('userToken') || sessionStorage.getItem('userToken');
  const isAuthenticated = !!token;
  
  // 如果路由需要认证
  if (to.meta.requiresAuth && !isAuthenticated) {
    // 未登录，重定向到登录页
    next('/login');
  } 
  // 如果用户已登录，但访问登录页
  else if (to.meta.hideForAuth && isAuthenticated) {
    // 已登录用户访问登录页，重定向到首页
    next('/home');
  }
  // 其他情况正常通过
  else {
    next();
  }
});

export default router