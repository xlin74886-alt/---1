<script setup>
import { ref, computed, reactive } from 'vue'

// Font Awesome 图标

import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { library } from '@fortawesome/fontawesome-svg-core'
import { faTimes, faPaperPlane } from '@fortawesome/free-solid-svg-icons'


// 注册本组件所需图标
library.add(faTimes, faPaperPlane)

// 引入本地助手头像图片
import aiImg from '@/assets/imgs/ait.png'

// 引入marked用于markdown渲染
import { marked } from 'marked'

// markdown渲染函数，防止XSS可做简单处理
const renderedMarkdown = (text) => {
  if (!text) return ''
  // 可根据需要自定义marked配置
  return marked.parse(text)
}

// 组件状态
const isDragging = ref(false)
const ICON_SIZE = 110
// 初始位置：右下角，留20px边距
const position = ref({
  x: window.innerWidth - ICON_SIZE - 20,
  y: window.innerHeight - ICON_SIZE - 20
})

// 开始拖拽
const startDrag = (e) => {
  isDragging.value = true
  const offsetX = e.clientX - position.value.x
  const offsetY = e.clientY - position.value.y

  const onMove = (evt) => {
    if (!isDragging.value) return
    position.value.x = evt.clientX - offsetX
    position.value.y = evt.clientY - offsetY
  }

  const onUp = () => {
    isDragging.value = false
    window.removeEventListener('mousemove', onMove)
    window.removeEventListener('mouseup', onUp)
  }

  window.addEventListener('mousemove', onMove)
  window.addEventListener('mouseup', onUp)
}

const showPanel = ref(false)
// 面板尺寸（可拖拽动态调整）
const panelSize = reactive({ width: 420, height: 520 })

// 根据悬浮球位置计算面板位置
const panelStyle = computed(() => {
  const panelWidth = panelSize.width
  const panelHeight = panelSize.height

  // 尝试默认在悬浮球上方偏左显示
  let left = position.value.x - panelWidth + 40 // 40≈悬浮球半径+偏移
  // 边界处理
  if (left < 20) left = 20
  if (left + panelWidth > window.innerWidth - 20) left = window.innerWidth - panelWidth - 20

  let top = position.value.y - panelHeight - 20
  // 如果上方空间不足，则显示在悬浮球下方
  if (top < 20) {
    top = position.value.y + 80 // 80≈悬浮球直径+偏移
    if (top + panelHeight > window.innerHeight - 20) top = window.innerHeight - panelHeight - 20
  }
  return { left: left + 'px', top: top + 'px', width: panelWidth + 'px', height: panelHeight + 'px' }
})

// 处理面板尺寸拖拽
const isResizing = ref(false)

const startResize = (e) => {
  isResizing.value = true
  const startX = e.clientX
  const startY = e.clientY
  const startWidth = panelSize.width
  const startHeight = panelSize.height

  const onMove = (evt) => {
    if (!isResizing.value) return
    const deltaX = evt.clientX - startX
    const deltaY = evt.clientY - startY
    panelSize.width = Math.min(Math.max(startWidth + deltaX, 320), window.innerWidth - 40)
    panelSize.height = Math.min(Math.max(startHeight + deltaY, 320), window.innerHeight - 120)
  }

  const onUp = () => {
    isResizing.value = false
    window.removeEventListener('mousemove', onMove)
    window.removeEventListener('mouseup', onUp)
  }

  window.addEventListener('mousemove', onMove)
  window.addEventListener('mouseup', onUp)
}
// 聊天数据示例
const messages = ref([
  { from: 'bot', text: '您好，我是风机助手，有什么可以帮您？' }
])
const newMsg = ref('')

const handleDoubleClick = () => {
  showPanel.value = !showPanel.value
}

import axios from 'axios'

const isLoading = ref(false)

const mode = ref('all') // "all"=智能，"db"=仅数据库

const modeOptions = [
  { value: 'all', label: '智能模式（知识库+数据库）' },
  { value: 'db', label: '仅数据库' }
]

const conversationId = ref(null)

const sendMsg = async () => {
  if (!newMsg.value.trim() || isLoading.value) return
  messages.value.push({ from: 'user', text: newMsg.value })
  const question = newMsg.value
  newMsg.value = ''
  isLoading.value = true
  try {
    const payload = { question }
    if (mode.value && mode.value !== 'all') payload.mode = mode.value
    if (conversationId.value) payload.conversation_id = conversationId.value
    const res = await axios.post('/api/qa', payload, { timeout: 120000 })
    if (res.data && res.data.success) {
      messages.value.push({ from: 'bot', text: res.data.answer })
      if (res.data.conversation_id) conversationId.value = res.data.conversation_id
    } else if (res.data && res.data.message) {
      messages.value.push({ from: 'bot', text: '❗' + res.data.message })
    } else {
      messages.value.push({ from: 'bot', text: 'AI服务未返回有效答案，请稍后再试' })
    }
  } catch (e) {
    messages.value.push({ from: 'bot', text: 'AI服务暂时不可用，请稍后再试' })
  } finally {
    isLoading.value = false
  }
}

const handleKey = (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    sendMsg()
  }
}
</script>

<template>
  <div>
    <!-- 悬浮球 -->
    <div
      class="floating-assistant"
      :style="{ left: position.x + 'px', top: position.y + 'px' }"
      @mousedown.prevent="startDrag"
      @dblclick.stop="handleDoubleClick"
    >
      <img :src="aiImg" class="assistant-icon" />
    </div>

    <!-- 对话面板 -->
    <div v-if="showPanel" class="assistant-panel" :style="panelStyle">
      <div class="panel-header">
        <span>风机助手</span>
        <FontAwesomeIcon icon="times" class="close-icon" @click="showPanel = false" />
      </div>
      <div class="panel-body" ref="bodyRef">
        <div v-for="(msg, idx) in messages" :key="idx" :class="['msg-row', msg.from]">
          <div class="avatar">
            <img :src="aiImg" alt="avatar" />
          </div>
          <div class="bubble" v-if="msg.from==='bot'" v-html="renderedMarkdown(msg.text)"></div>
          <div class="bubble" v-else>{{ msg.text }}</div>
        </div>
      </div>
      <div class="panel-footer">
        <div class="qa-mode-switch">
          <label v-for="opt in modeOptions" :key="opt.value" class="qa-mode-radio">
            <input type="radio" :value="opt.value" v-model="mode" />
            <span class="custom-radio"></span>
            <span class="qa-mode-label">{{ opt.label }}</span>
          </label>
        </div>
        <div class="input-row">
          <textarea v-model="newMsg" @keydown="handleKey" placeholder="输入消息，Enter发送..." :disabled="isLoading" />
          <button @click="sendMsg" class="send-btn" :disabled="isLoading">
            <FontAwesomeIcon icon="paper-plane" />
          </button>
        </div>
      </div>
      <div class="resize-handle" @mousedown.prevent="startResize"></div>
    </div>
  </div>
</template>

<style scoped>
.floating-assistant {
  position: fixed;
  /* 仅显示内部图片，不额外绘制圆形 */
  width: auto;
  height: auto;
  border-radius: 0;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  cursor: pointer;
  z-index: 2000;
  box-shadow: none;
  user-select: none;
  transition: none;
}

/* 取消悬浮放大效果 */
.floating-assistant:hover {
  transform: none;
}
.assistant-panel {
  position: fixed;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  z-index: 2100;
}

.resize-handle {
  position: absolute;
  width: 16px;
  height: 16px;
  right: 6px;
  top: 6px;
  cursor: ne-resize;
  background: transparent;
}
.resize-handle::after {
  content: '';
  position: absolute;
  right: 3px;
  top: 3px;
  width: 10px;
  height: 10px;
  border-right: 2px solid #cbd5e1;
  border-top: 2px solid #cbd5e1;
}
.panel-header {
  background: linear-gradient(135deg, #4e8cff 0%, #34c7be 100%);
  color: #fff;
  padding: 10px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
}
.close-icon {
  cursor: pointer;
}
.panel-body {
  flex: 1;
  padding: 12px;
  overflow-y: auto;
  background: #f5f7fa;
}
.msg-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 12px;
}
.msg-row.user {
  flex-direction: row-reverse;
}
.avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
}
.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.bubble {
  max-width: 70%;
  padding: 10px 14px;
  border-radius: 8px;
  font-size: 14px;
  line-height: 1.5;
  position: relative;
  background: #e1efff;
  color: #222a36;
}
.msg-row.user .bubble {
  background: #d1ffe1;
}
.bubble::after {
  content: '';
  position: absolute;
  width: 0;
  height: 0;
  border-style: solid;
}
.msg-row.bot .bubble::after {
  left: -6px;
  top: 12px;
  border-width: 6px 6px 6px 0;
  border-color: transparent #e1efff transparent transparent;
}
.msg-row.user .bubble::after {
  right: -6px;
  top: 12px;
  border-width: 6px 0 6px 6px;
  border-color: transparent transparent transparent #d1ffe1;
}
/* 优化panel-footer和input-row布局 */
.panel-footer {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px;
  border-top: 1px solid #edf2f7;
}
.input-row {
  display: flex;
  gap: 6px;
}
.input-row textarea {
  flex: 1;
  resize: none;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  padding: 6px 8px;
  font-size: 13px;
  height: 52px;
}
.input-row .send-btn {
  background: #4e8cff;
  color: #fff;
  border: none;
  width: 44px;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}
.input-row .send-btn:hover {
  background: #3b7bef;
}

.assistant-icon {
  width: 85px;
  object-fit: contain;
  border-radius: 50%;
  /* 呼吸式放大缩小动画 */
  animation: breathing 3s ease-in-out infinite;
   
}

/* 悬停时让 SVG 内部带 .propeller 的元素旋转 */
.assistant-icon:hover .propeller {
  animation: spin 0.8s linear infinite;
  transform-origin: center center;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes breathing {
  0%,100% {
    transform: translateY(0) scale(1);
    box-shadow: 0 0 6px rgba(78,140,255,0.4);
  }
  25% {
    transform: translateY(-4px) scale(1.05);
    box-shadow: 0 0 8px rgba(78,140,255,0.6);
  }
  50% {
    transform: translateY(-2px) scale(1.03);
    box-shadow: 0 0 10px rgba(52,199,190,0.6);
  }
  75% {
    transform: translateY(-5px) scale(1.06);
    box-shadow: 0 0 8px rgba(78,140,255,0.6);
  }
}
.qa-mode-switch {
  display: flex;
  gap: 18px;
  margin-bottom: 8px;
  justify-content: flex-start;
  align-items: center;
}
.qa-mode-radio {
  display: flex;
  align-items: center;
  cursor: pointer;
  position: relative;
  font-size: 13px;
  user-select: none;
  padding: 2px 8px 2px 0;
  transition: color 0.2s;
}
.qa-mode-radio input[type="radio"] {
  opacity: 0;
  position: absolute;
  left: 0;
  width: 20px;
  height: 20px;
  margin: 0;
  cursor: pointer;
}
.custom-radio {
  width: 18px;
  height: 18px;
  border: 2px solid #4e8cff;
  border-radius: 50%;
  display: inline-block;
  margin-right: 7px;
  background: #fff;
  box-sizing: border-box;
  position: relative;
  transition: border-color 0.2s;
}
.qa-mode-radio input[type="radio"]:checked + .custom-radio {
  border-color: #34c7be;
  background: linear-gradient(135deg, #4e8cff 0%, #34c7be 100%);
}
.qa-mode-radio input[type="radio"]:checked + .custom-radio::after {
  content: '';
  display: block;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #fff;
  position: absolute;
  top: 3px;
  left: 3px;
}
.qa-mode-radio:hover .custom-radio {
  border-color: #2563eb;
}
.qa-mode-label {
  font-size: 13px;
  color: #374151;
  transition: color 0.2s;
}
.qa-mode-radio input[type="radio"]:checked ~ .qa-mode-label {
  color: #34c7be;
  font-weight: 600;
}
/* markdown内容美化 */
.bubble h1, .bubble h2, .bubble h3, .bubble h4, .bubble h5, .bubble h6 {
  font-weight: bold;
  margin: 10px 0 6px 0;
  color: #2563eb;
}
.bubble h1 { font-size: 1.5em; border-bottom: 1px solid #e5e7eb; padding-bottom: 4px; }
.bubble h2 { font-size: 1.25em; border-bottom: 1px solid #e5e7eb; padding-bottom: 2px; }
.bubble ul, .bubble ol {
  margin: 8px 0 8px 18px;
  padding-left: 0;
  list-style: none;
}
.bubble li {
  margin-bottom: 4px;
  line-height: 1.7;
  position: relative;
  padding-left: 0;
}
.bubble ul > li::before {
  content: '';
  display: none;
}
.bubble ol {
  counter-reset: bubble-ol;
}
.bubble ol > li {
  padding-left: 1.6em;
}
.bubble ol > li::before {
  counter-increment: bubble-ol;
  content: counter(bubble-ol) '.';
  color: #34c7be;
  position: absolute;
  left: 0;
  font-size: 1em;
  line-height: 1.7;
}
.bubble a {
  color: #2563eb;
  text-decoration: underline;
  word-break: break-all;
}
.bubble strong {
  color: #222a36;
  font-weight: bold;
}
.bubble code {
  background: #f3f4f6;
  color: #d6336c;
  padding: 2px 5px;
  border-radius: 4px;
  font-size: 0.95em;
}
.bubble pre {
  background: #f3f4f6;
  border-radius: 6px;
  padding: 10px;
  overflow-x: auto;
  font-size: 0.95em;
  margin: 8px 0;
}
.bubble blockquote {
  border-left: 4px solid #4e8cff;
  background: #f0f7ff;
  color: #374151;
  margin: 8px 0;
  padding: 8px 16px;
  border-radius: 6px;
}
</style> 