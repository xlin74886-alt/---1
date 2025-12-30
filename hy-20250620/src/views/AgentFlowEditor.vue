<template>
  <div class="agent-section-header">
    <span class="agent-section-title">
      <i class="fas fa-sitemap"></i>
      任务流编辑 · {{ task?.name || '未命名' }}
    </span>
    <div class="agent-header-actions">
      <button class="agent-btn" @click="addNode">新增节点</button>
      <button class="agent-btn" @click="autoLayout">自动布局</button>
      <button class="agent-btn" @click="saveAndBack">保存并返回</button>
    </div>
  </div>

  <div class="agent-content">
    <div class="agent-card full-height">
      <AgentFlow v-if="task" :nodes="task.flow.nodes" :edges="task.flow.edges" @select="onSelectNode" @nodesChange="persist" @nodeEdit="persist" @edgesChange="persist" />
    </div>
    <div class="agent-card" v-if="task?.id">
      <h3>工作流节点（后端 definition_json 渲染）</h3>
      <Workflow :ruleset-id="task.id" />
    </div>
    <SentinelPresetPanel @insert="insertPreset" />
  </div>
</template>

<script setup>
import '@/assets/css/agnet.css'
import AgentFlow from '@/components/AgentFlow.vue'
import Workflow from '@/components/Workflow.vue'
import { reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { sentinelAPI } from '@/api/sentinel.js'
import SentinelPresetPanel from '@/components/SentinelPresetPanel.vue'

const route = useRoute()
const router = useRouter()
const taskId = String(route.params.id)

function loadTasks() {
  try {
    const raw = localStorage.getItem('agentTasks')
    return raw ? JSON.parse(raw) : []
  } catch (e) { return [] }
}
function saveTasks(list) {
  try { localStorage.setItem('agentTasks', JSON.stringify(list)) } catch (e) {}
}

// 任务占位，onMounted后加载后端详情
const task = reactive({ id: taskId, name: '新任务', flow: { nodes: [], edges: [] } })

onMounted(async () => {
  try {
    const raw = await sentinelAPI.get(taskId)
    if (raw) {
      task.id = raw.id
      task.name = raw.name || '未命名'
      try {
        const def = JSON.parse(raw.definition_json || '{}')
        task.flow.nodes = Array.isArray(def.nodes) ? def.nodes : []
        task.flow.edges = []
      } catch (e) {
        task.flow.nodes = []
        task.flow.edges = []
      }
    }
  } catch (e) {}
})
// 移除历史遗留的“开始”节点
if (Array.isArray(task.flow?.nodes)) {
  const before = task.flow.nodes.length
  task.flow.nodes = task.flow.nodes.filter(n => n?.title !== '开始')
  if (task.flow.nodes.length !== before) {
    try {
      const list = JSON.parse(localStorage.getItem('agentTasks') || '[]').map(x => String(x.id) === taskId ? task : x)
      localStorage.setItem('agentTasks', JSON.stringify(list))
    } catch (e) {}
  }
}

const onSelectNode = (id) => {}
const addNode = () => {
  const nodes = task.flow.nodes
  const id = 'n' + (nodes.length + 1)
  nodes.push({ id, title: '节点' + nodes.length, tag: '任务', level: Math.floor(nodes.length/3), order: nodes.length%3, percent: 0 })
}
const insertPreset = (p) => {
  const nodes = task.flow.nodes
  const id = p.id + '_' + (nodes.length + 1)
  nodes.push({ id, title: p.title, tag: p.category, type: p.type, category: p.category, config: p.config, level: Math.floor(nodes.length/3), order: nodes.length%3, percent: 0 })
  persist()
}
const autoLayout = () => {
  task.flow.nodes.forEach((n, i) => { n.level = Math.floor(i/3); n.order = i%3 })
}
const persist = () => {
  const list = loadTasks().map(x => String(x.id) === taskId ? task : x)
  saveTasks(list)
}
const saveAndBack = () => {
  persist()
  // 将当前 flow 转换为 Sentinel definition_json（顺序节点）
  try {
    const list = JSON.parse(localStorage.getItem('agentTasks') || '[]')
    const me = list.find(x => String(x.id) === taskId)
    if (me) {
      const defObj = { nodes: (me.flow?.nodes || []).map(n => ({ id: n.id, type: (n.type || '').replace('monitor/','').replace('alert/','').replace('popup/',''), category: n.category || 'monitor', config: n.config || {} })) }
      const def = JSON.stringify(defObj)
      // 假设 localStorage 还存了绑定的 rulesetId（真实对接时使用接口返回 id）
      const rid = localStorage.getItem('sentinel:rulesetId:' + taskId)
      if (rid) sentinelAPI.update(rid, { definition_json: def }).catch(()=>{})
    }
  } catch (e) {}
  router.push('/agent')
}
</script>

<style scoped>
.agent-content { display: flex; flex-direction: column; height: calc(100vh - 100px); }
.agent-card.full-height { flex: 1 1 auto; display: flex; }
.agent-card.full-height :deep(.agent-flow-canvas) { flex: 1 1 auto; height: 100%; }
</style>


