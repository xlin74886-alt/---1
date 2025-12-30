<template>
  <div class="agent-section-header">
    <span class="agent-section-title">
      <i class="fas fa-robot"></i>
      agent哨兵
    </span>
  </div>

  <div class="agent-content">
    <div class="agent-card">
      <div class="agent-card-header">
        <h3>任务看板</h3>
        <button class="agent-btn" @click="openCreateTask">
          <i class="fa fa-plus"></i>
          添加任务
        </button>
      </div>

      <div class="agent-tasks-empty" v-if="tasks.length === 0">
        暂无任务，点击“添加任务”开始创建
      </div>

      <div v-else class="agent-task-grid">
        <div class="agent-task-card" v-for="t in tasks" :key="t.id" @click="openFlow(t)">
          <div class="task-toggle">
            <label class="switch switch-sm" @click.stop>
              <input type="checkbox" v-model="t.enabled" @change="onTaskToggle(t)" />
              <span class="slider"></span>
            </label>
          </div>
          <div class="task-title">{{ t.name }}</div>
          <div class="task-meta">
            <span class="task-type">{{ typeLabel(t.type) }}</span>
            <span :class="['task-priority', 'p-' + t.priority]">{{ priorityLabel(t.priority) }}</span>
          </div>
          <div class="task-desc" v-if="t.description">{{ t.description }}</div>
          <div class="task-footer">
            <span class="task-group" v-if="t.targetGroup">{{ t.targetGroup }}</span>
            <span class="task-enabled" :class="t.enabled ? 'on' : 'off'">{{ t.enabled ? '已启动' : '未启动' }}</span>
            <span class="task-runtime">⏱ {{ formatDuration(t.runtimeSeconds || 0) }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 任务流编辑 -->
    <div v-if="selectedTask" class="agent-card">
      <div class="agent-card-header">
        <h3>任务流 · {{ selectedTask.name }}</h3>
        <div class="flow-actions">
          <button class="agent-btn" @click="addNode">新增节点</button>
          <button class="agent-btn" @click="autoLayout">自动布局</button>
          <button class="agent-btn" @click="closeFlow">返回看板</button>
        </div>
      </div>
      <AgentFlow :nodes="selectedTask.flow.nodes" :edges="selectedTask.flow.edges" @select="onSelectNode" />
    </div>
  </div>

  <!-- 创建任务弹窗 -->
  <div v-if="showCreate" class="agent-modal-overlay" @click="closeCreateTask">
    <div class="agent-modal" @click.stop>
      <div class="agent-modal-header">
        <h3>创建任务</h3>
        <button class="agent-close-btn" @click="closeCreateTask">
          <i class="fas fa-times"></i>
        </button>
      </div>
      <div class="agent-modal-body">
        <form class="agent-form" @submit.prevent="createTask">
          <div class="form-group">
            <label>任务名称 *</label>
            <input type="text" v-model.trim="newTask.name" placeholder="例如：监控风机振动阈值" required />
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>类型 *</label>
              <select v-model="newTask.type" required>
                <option value="monitor">监控任务</option>
                <option value="execute">执行任务</option>
                <option value="alert">告警处理</option>
                <option value="sync">数据同步</option>
              </select>
            </div>
            <div class="form-group">
              <label>优先级 *</label>
              <select v-model="newTask.priority" required>
                <option value="low">低</option>
                <option value="medium">中</option>
                <option value="high">高</option>
                <option value="urgent">紧急</option>
              </select>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>计划开始时间</label>
              <input type="datetime-local" v-model="newTask.startTime" />
            </div>
            <div class="form-group">
              <label>目标Agent组</label>
              <input type="text" v-model.trim="newTask.targetGroup" placeholder="例如：edge / ai / default" />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group form-toggle">
              <label>是否启用</label>
              <label class="switch">
                <input type="checkbox" v-model="newTask.enabled" />
                <span class="slider"></span>
              </label>
            </div>
          </div>

          <div class="form-group">
            <label>描述备注</label>
            <textarea rows="3" v-model.trim="newTask.description" placeholder="补充任务背景、处理逻辑等"></textarea>
          </div>

          <div class="form-actions">
            <button type="button" class="btn btn-secondary" @click="closeCreateTask">取消</button>
            <button type="submit" class="btn btn-primary">创建任务</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import '@/assets/css/agnet.css'
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { sentinelAPI } from '@/api/sentinel.js'

const showCreate = ref(false)
const tasks = ref([])
const selectedTask = ref(null)
const router = useRouter()

const newTask = reactive({
  name: '',
  type: 'monitor',
  priority: 'medium',
  startTime: '',
  targetGroup: '',
  enabled: true,
  description: ''
})

const openCreateTask = () => {
  showCreate.value = true
}

const closeCreateTask = () => {
  showCreate.value = false
}

const createTask = () => {
  if (!newTask.name || !newTask.type) return
  const task = {
    id: Date.now(),
    name: newTask.name,
    type: newTask.type,
    priority: newTask.priority,
    startTime: newTask.startTime,
    targetGroup: newTask.targetGroup,
    enabled: newTask.enabled,
    description: newTask.description
  }
  // 先创建后端规则集
  // 同步到 Sentinel 规则集（MVP：将当前节点流封装为 definition_json）
  try {
    const ruleset = {
      name: task.name,
      description: task.description || '',
      owner: '系统',
      turbine_id: task.targetGroup || 'WT001',
      schedule_seconds: 30,
      cooldown_minutes: 5,
      enabled: task.enabled,
      definition_json: JSON.stringify({ nodes: [] })
    }
    sentinelAPI.create(ruleset).then(rs => {
      if (rs?.id) {
        // 渲染列表使用后端数据源
        tasks.value.unshift({
          id: rs.id,
          name: rs.name,
          type: newTask.type,
          priority: newTask.priority,
          startTime: newTask.startTime,
          targetGroup: rs.turbine_id,
          enabled: !!rs.enabled,
          description: rs.description || '',
          runtimeSeconds: rs.runtime_seconds || 0
        })
      }
    }).catch(()=>{})
  } catch (e) {}
  // reset minimal fields, keep some defaults
  newTask.name = ''
  newTask.type = 'monitor'
  newTask.priority = 'medium'
  newTask.startTime = ''
  newTask.targetGroup = ''
  newTask.enabled = true
  newTask.description = ''
  showCreate.value = false
}

const typeLabel = (t) => ({ monitor: '监控任务', execute: '执行任务', alert: '告警处理', sync: '数据同步' }[t] || t)
const priorityLabel = (p) => ({ low: '低', medium: '中', high: '高', urgent: '紧急' }[p] || p)

const onTaskToggle = (task) => {
  try {
    localStorage.setItem('agentTaskEnabled:' + task.id, String(!!task.enabled))
  } catch (e) {}
  if (task.enabled) startRuntime(task)
  else stopRuntime(task)
  // 调用启用/停用接口
  if (task.enabled) sentinelAPI.enable(task.id).catch(()=>{})
  else sentinelAPI.disable(task.id).catch(()=>{})
}

// 打开任务流编辑
const openFlow = (task) => {
  router.push(`/agent/flow/${task.id}`)
}

// 运行时长计时与上报
const timers = new Map()
function startRuntime(task) {
  stopRuntime(task)
  const startedAt = Date.now()
  const id = setInterval(() => {
    const seconds = Math.floor((Date.now() - startedAt) / 1000)
    task.runtimeSeconds = seconds
    // 按需节流上报（每30秒）
    if (seconds % 30 === 0) reportRuntime(task)
  }, 1000)
  timers.set(task.id, { id, startedAt })
  reportRuntime(task) // 立即一次
}
function stopRuntime(task) {
  const t = timers.get(task.id)
  if (t) {
    clearInterval(t.id)
    timers.delete(task.id)
  }
  reportRuntime(task) // 停止时上报一次
}
async function reportRuntime(task) {
  try {
    await sentinelAPI.update(task.id, { runtime_seconds: task.runtimeSeconds || 0 })
  } catch (e) {}
}
function formatDuration(sec) {
  const s = Math.max(0, Number(sec) || 0)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const ss = s % 60
  const pad = (n) => String(n).padStart(2, '0')
  return `${pad(h)}:${pad(m)}:${pad(ss)}`
}

// 首次加载：从后端读取任务列表并渲染
onMounted(async () => {
  try {
    const list = await sentinelAPI.list()
    tasks.value = (list || []).map(rs => ({
      id: rs.id,
      name: rs.name,
      type: 'monitor',
      priority: 'medium',
      startTime: '',
      targetGroup: rs.turbine_id,
      enabled: !!rs.enabled,
      description: rs.description || '',
      runtimeSeconds: rs.runtime_seconds || 0
    }))
  } catch (e) {}
})
</script>

