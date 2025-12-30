import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'

// 开发环境下加载调试工具
if (import.meta.env.DEV) {
  import('./debug-realtime.js')
  import('../test-static-data.js')
  // 加载API调试工具
  import('./utils/api-debug-tool.js')
  import('./utils/test-image-detection.js')
}

createApp(App).use(router).mount('#app')
