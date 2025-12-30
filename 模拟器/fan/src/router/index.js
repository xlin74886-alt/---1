import { createRouter, createWebHistory } from 'vue-router'
import Dashboard from '../views/Dashboard.vue'
import TurbineDetail from '../views/TurbineDetail.vue'
import Control from '../views/Control.vue'

const routes = [
  {
    path: '/',
    name: 'Dashboard',
    component: Dashboard
  },
  {
    path: '/turbine/:id',
    name: 'TurbineDetail',
    component: TurbineDetail,
    props: true
  },
  {
    path: '/control',
    name: 'Control',
    component: Control
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router 