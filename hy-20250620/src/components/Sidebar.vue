<template>
  <aside class="side-bar" :class="{ 'expand': isWorkspace }">
    <div class="sidebar-group">
      <div 
        class="sidebar-icon" 
        :class="{ active: route.name === 'Home' }"
        title="综合看板"
        @click="navigateTo('Home')"
      >
        <i class="fa fa-leaf"></i>
        <span v-if="isWorkspace" class="sidebar-title">综合看板</span>
      </div>
      <div 
        class="sidebar-icon" 
        :class="{ active: route.name === 'Order' }"
        title="风机监控"
        @click="navigateTo('Order')"
      >
        <i class="fa fa-spinner"></i>
        <span v-if="isWorkspace" class="sidebar-title">风机监控</span>
      </div>
      <div 
        class="sidebar-icon" 
        :class="{ active: route.name === 'Production' }"
        title="模型预测"
        @click="navigateTo('Production')"
      >
        <i class="fa fa-pie-chart"></i>
        <span v-if="isWorkspace" class="sidebar-title">模型预测</span>
      </div>
      <div 
        class="sidebar-icon" 
        :class="{ active: route.name === 'Device' }"
        title="报表文档"
        @click="navigateTo('Device')"
      >
        <i class="fa fa-file-text-o"></i>
        <span v-if="isWorkspace" class="sidebar-title">报表文档</span>
      </div>
    </div>
    <div class="sidebar-divider"></div>
    <div class="sidebar-group">
      <div 
        class="sidebar-icon" 
        :class="{ active: route.name === 'WorkOrder' }"
        title="工单管理"
        @click="navigateTo('WorkOrder')"
      >
        <i class="fa fa-tasks"></i>
        <span v-if="isWorkspace" class="sidebar-title">工单管理</span>
      </div>
      <div 
        class="sidebar-icon" 
        :class="{ active: route.name === 'Xunjian' }"
        title="一键巡优"
        @click="navigateTo('Xunjian')"
      >
        <i class="fa fa-search"></i>
        <span v-if="isWorkspace" class="sidebar-title">一键巡优</span>
      </div>
    </div>
    <div class="sidebar-group">
      <div 
        class="sidebar-icon" 
        :class="{ active: route.name === 'People' }"
        title="人员管理"
        @click="navigateTo('People')"
      >
        <i class="fa fa-users"></i>
        <span v-if="isWorkspace" class="sidebar-title">人员管理</span>
      </div>
    </div>
    <div class="sidebar-group">
      <div 
        class="sidebar-icon" 
        :class="{ active: route.name === 'Agent' }"
        title="Agent托管"
        @click="navigateTo('Agent')"
      >
        <i class="fa fa-cogs"></i>
        <span v-if="isWorkspace" class="sidebar-title">Agent哨兵</span>
      </div>
    </div>
  </aside>
</template>

<script>
import { useRouter, useRoute } from 'vue-router';
import { computed } from 'vue';

export default {
  name: 'Sidebar',
  props: {
    activeMenu: {
      type: String,
      default: 'workspace'
    }
  },
  setup(props) {
    const router = useRouter();
    const route = useRoute();
    const isWorkspace = computed(() => props.activeMenu === 'workspace');

    const navigateTo = (routeName) => {
      // 根据路由名称导航到对应页面
      const routeMap = {
        'Home': '/',
        'Order': '/order',
        'Production': '/production', 
        'Device': '/device',
        'Report': '/report',
        'Settings': '/settings',
        'WorkOrder': '/workorder',
        'Xunjian': '/xunjian',
        'People': '/people',
        'Agent': '/agent'
      };
      const path = routeMap[routeName];
      if (path && route.path !== path) {
        router.push(path);
      }
    };

    return {
      navigateTo,
      route: computed(() => route),
      isWorkspace
    };
  }
};
</script>

<style scoped>
/* 侧边栏样式 */
.side-bar {
  width: 60px;
  /* background: #fff; */
  display: flex;
  flex-direction: column;
  align-items: center;
  /* padding: 16px 0; */
  gap: 12px;
  transition: width 0.3s cubic-bezier(.4,2,.6,1);
}
.side-bar.expand {
  width: 180px;
  align-items: flex-start;
}

/* 侧边栏图标和分组 */
.sidebar-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  /* gap: 10px; */
}
.side-bar.expand .sidebar-group {
  align-items: flex-start;
}

.sidebar-icon {
  width: 60px;
  height: 60px;
  /* border-radius: 8px; */
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgb(106, 133, 182, 0.6);
  font-size: 20px;
  cursor: pointer;
  transition: all 0.2s ease;
  background: transparent;
  padding-left: 0;
}
.side-bar.expand .sidebar-icon {
  width: 180px;
  justify-content: flex-start;
  padding-left: 24px;
}

.sidebar-title {
  margin-left: 18px;
  font-size: 16px;
  color: #15366a;
  letter-spacing: 1px;
  white-space: nowrap;
  font-weight: 500;
  transition: color 0.2s;
}

.sidebar-divider {
  width: 32px;
  height: 1px;
  background: rgba(0,0,0,0.04);
  margin: 6px 0;
}

.sidebar-icon i {
  /* color: rgb(106, 133, 182, 0.5); */
  transition: color 0.2s, text-shadow 0.2s;
}

.sidebar-icon:hover,
.sidebar-icon.active{
  background-color: rgb(212, 224, 226, 0.4);
  border-radius: 0px;
}

.sidebar-icon:hover i,
.sidebar-icon.active i {
  color: #15366a !important;
}
</style>