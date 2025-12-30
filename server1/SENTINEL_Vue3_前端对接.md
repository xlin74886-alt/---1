## Sentinel 工作流 · Vue3 前端对接说明（MVP）

本指南教你在 Vue3 中“拉取并渲染工作流结点”、新建/保存任务（规则集）、立即执行与弹窗轮询。代码可直接拷贝使用。

---

## 1. 前置条件
- 已运行后端，并启用 Sentinel 模块
- 关键接口（均以 `/api` 为前缀）
  - 获取任务详情：`GET /sentinel/rulesets/{id}`（含完整 `definition_json`）
  - 列表任务：`GET /sentinel/rulesets`
  - 新建任务：`POST /sentinel/rulesets`
  - 更新任务：`PUT /sentinel/rulesets/{id}`
  - 启用/停用：`POST /sentinel/rulesets/{id}/enable|disable`
  - 立即运行：`POST /sentinel/rulesets/{id}/run-now`
  - 上报累计运行时长：`POST /sentinel/rulesets/{id}/runtime`
  - 拉取弹窗：`GET /notifications?type=弹窗`

---

## 2. 数据结构
- 任务（规则集）`ruleset` 关键信息：
  - `id, name, description, owner, task_type, priority, scheduled_start_at, agent_group, turbine_id, schedule_seconds, cooldown_minutes, enabled, runtime_seconds, last_run_at, ...`
- 工作流定义：`definition_json`（字符串，格式如下）
```json
{
  "nodes": [
    { "id": "fetch",  "type": "db.fetch_status",  "category": "monitor", "config": { "turbine_id": "WT001" } },
    { "id": "rule",   "type": "rule.eval",        "category": "monitor", "config": { "combine": "any", "rules": [] } },
    { "id": "ai_eval","type": "ai.evaluate",      "category": "monitor", "config": { "risk_threshold": 0.7 } },
    { "id": "alert",  "type": "alert.create",     "category": "alert",   "config": { "alert_type": "设备预警" } },
    { "id": "popup",  "type": "ui.popup",         "category": "popup",   "config": { "persist": true } }
  ]
}
```

---

## 3. 渲染工作流结点（Vue3）

### 3.1 简单卡片渲染（零依赖）
> 顺序渲染每个结点，适合 MVP。

```html
<!-- src/components/Workflow.vue -->
<template>
  <div>
    <div v-if="loading">Loading...</div>
    <div v-else class="wf">
      <div v-for="(n, idx) in nodes" :key="idx" class="card" :style="{ borderColor: catColor(n.category) }">
        <div class="title">{{ n.type }}</div>
        <div class="subtitle">{{ n.category }}</div>
        <pre class="config">{{ pretty(n.config) }}</pre>
        <div v-if="idx < nodes.length - 1" class="arrow">↓</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
const props = defineProps({ rulesetId: { type: Number, required: true }})
const loading = ref(true)
const nodes = ref([])
const pretty = obj => JSON.stringify(obj || {}, null, 2)
const catColor = c => ({ monitor:'#2d8cf0', alert:'#f56c6c', popup:'#67c23a' }[c] || '#909399')

async function load() {
  loading.value = true
  const res = await fetch(`/api/sentinel/rulesets/${props.rulesetId}`)
  const json = await res.json()
  const def = JSON.parse(json.definition_json || '{"nodes": []}')
  nodes.value = def.nodes || []
  loading.value = false
}

onMounted(load)
watch(() => props.rulesetId, load)
</script>

<style scoped>
.wf { display: flex; flex-direction: column; gap: 8px; }
.card { border: 2px solid #ccc; border-radius: 8px; padding: 8px; background: #fff; width: 520px; }
.title { font-weight: 700; }
.subtitle { color: #909399; font-size: 12px; }
.config { margin-top: 6px; background: #f7f7f7; padding: 6px; border-radius: 4px; max-height: 160px; overflow:auto; }
.arrow { text-align: center; color: #c0c4cc; }
</style>
```

使用：
```html
<!-- src/App.vue -->
<template>
  <Workflow :ruleset-id="1" />
</template>
<script setup>
import Workflow from './components/Workflow.vue'
</script>
```

### 3.2 进阶：Vue Flow 画布（可视化）
> 可拖拽/连线，推荐用于完善版。

安装：
```bash
npm i @vue-flow/core
```

示例：
```html
<!-- src/components/WorkflowFlow.vue -->
<template>
  <div style="height: 640px">
    <VueFlow :nodes="rfNodes" :edges="rfEdges" fit-view>
      <Background />
      <Controls />
    </VueFlow>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { VueFlow, Background, Controls } from '@vue-flow/core'

const props = defineProps({ rulesetId: { type: Number, required: true }})
const nodesDef = ref([])

onMounted(async () => {
  const res = await fetch(`/api/sentinel/rulesets/${props.rulesetId}`)
  const json = await res.json()
  const def = JSON.parse(json.definition_json || '{"nodes": []}')
  nodesDef.value = def.nodes || []
})

const color = c => ({ monitor:'#2d8cf0', alert:'#f56c6c', popup:'#67c23a' }[c] || '#909399')

const rfNodes = computed(() =>
  nodesDef.value.map((nd, i) => ({
    id: nd.id || String(i),
    position: { x: 120, y: 80 + i * 140 },
    data: { label: `${nd.type}\n${nd.category}` },
    style: { border: `2px solid ${color(nd.category)}`, borderRadius: '8px', padding: '6px', width: 240, background: '#fff' }
  }))
)

const rfEdges = computed(() =>
  nodesDef.value.slice(0, -1).map((_, i) => ({ id: `e${i}-${i+1}`, source: String(i), target: String(i+1), animated: true }))
)
</script>
```

---

## 4. 新建/保存任务（含工作流）
> 关键点：`definition_json` 必须是“字符串化的工作流 JSON”。

```html
<!-- src/components/RuleSetForm.vue -->
<template>
  <form @submit.prevent="save">
    <div class="row">
      <label>名称</label>
      <input v-model="form.name" required />
    </div>
    <div class="row"><label>类型</label><input v-model="form.task_type" placeholder="monitoring" /></div>
    <div class="row">
      <label>优先级</label>
      <select v-model="form.priority">
        <option value="low">low</option>
        <option value="medium">medium</option>
        <option value="high">high</option>
        <option value="urgent">urgent</option>
      </select>
    </div>
    <div class="row"><label>计划开始时间</label><input v-model="form.scheduled_start_at" placeholder="2025-08-21T10:00:00" /></div>
    <div class="row"><label>Agent组</label><input v-model="form.agent_group" placeholder="default" /></div>
    <div class="row"><label>风机ID</label><input v-model="form.turbine_id" required placeholder="WT001" /></div>
    <div class="row"><label>周期(秒)</label><input v-model.number="form.schedule_seconds" type="number" min="1" /></div>
    <div class="row"><label>冷却(分)</label><input v-model.number="form.cooldown_minutes" type="number" min="0" /></div>
    <div class="row"><label>启用</label><input v-model="form.enabled" type="checkbox" /></div>
    <div class="row"><label>备注</label><textarea v-model="form.description" /></div>

    <div class="row">
      <label>工作流JSON（对象）</label>
      <textarea v-model="definitionText" class="json" rows="12"></textarea>
    </div>

    <button type="submit">保存</button>
  </form>
</template>

<script setup>
import { reactive, ref } from 'vue'

const form = reactive({
  name: '', task_type: 'monitoring', priority: 'medium', scheduled_start_at: '', agent_group: 'default',
  owner: '', description: '', turbine_id: 'WT001', schedule_seconds: 30, cooldown_minutes: 5, enabled: true,
  runtime_seconds: 0
})

// 默认工作流模板
const definition = ref({
  nodes: [
    { id: 'fetch', type: 'db.fetch_status', category: 'monitor', config: { turbine_id: 'WT001' } },
    { id: 'rule', type: 'rule.eval', category: 'monitor', config: { combine: 'any', rules: [] } },
    { id: 'ai_eval', type: 'ai.evaluate', category: 'monitor', config: { risk_threshold: 0.7, allowed_actions: ['create_alert','send_notification'] } },
    { id: 'ai_pop', type: 'ai.generate_popup', category: 'monitor', config: { max_tokens: 400 } },
    { id: 'alert', type: 'alert.create', category: 'alert', config: { alert_type: '设备预警', cooldown_minutes: 5, level_when: [ { when: "ctx.rule.max_severity == 'high'", level: '紧急' }, { when: 'ctx.ai.risk_score >= 0.7', level: '重要' }, { when: 'true', level: '一般' } ], description_template: "命中：{{ctx.rule.matched_labels | join('、')}}；振动：{{ctx.status.vibration}}mm/s" } },
    { id: 'popup', type: 'ui.popup', category: 'popup', config: { persist: true, expires_seconds: 300, template: "风机{{ctx.turbine_id}}触发{{ctx.alert_level}}：{{ctx.rule.matched_labels | join('，')}}" } }
  ]
})

const definitionText = ref(JSON.stringify(definition.value, null, 2))

async function save() {
  let def
  try {
    def = JSON.parse(definitionText.value)
  } catch (e) {
    alert('工作流JSON无效'); return
  }
  const payload = {
    ...form,
    definition_json: JSON.stringify(def) // 关键：字符串化
  }
  const res = await fetch('/api/sentinel/rulesets', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
  })
  const json = await res.json()
  if (!res.ok) {
    console.error(json); alert('保存失败'); return
  }
  alert('保存成功')
}
</script>

<style scoped>
form { display: flex; flex-direction: column; gap: 10px; width: 720px; }
.row { display: flex; gap: 10px; align-items: center; }
.row > label { width: 140px; color: #606266; }
.json { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace; }
</style>
```

---

## 5. 立即运行与运行记录
```html
<!-- src/components/RunPanel.vue -->
<template>
  <div class="run">
    <button @click="runNow">立即运行</button>
    <button @click="loadRuns">刷新记录</button>
    <ul>
      <li v-for="r in runs" :key="r.id">
        #{{ r.id }} - {{ r.status }} - {{ r.started_at }} → {{ r.finished_at }}
      </li>
    </ul>
  </div>
</template>
<script setup>
import { ref } from 'vue'
const props = defineProps({ rulesetId: { type: Number, required: true }})
const runs = ref([])

async function runNow() {
  await fetch(`/api/sentinel/rulesets/${props.rulesetId}/run-now`, { method: 'POST' })
  await loadRuns()
}

async function loadRuns() {
  const res = await fetch(`/api/sentinel/runs?ruleset_id=${props.rulesetId}`)
  const json = await res.json()
  runs.value = json.runs || []
}
</script>
<style scoped>
.run { display: flex; flex-direction: column; gap: 8px; max-width: 600px; }
</style>
```

---

## 6. 弹窗轮询（读取公告 type=弹窗）
```html
<!-- src/components/PopupFeed.vue -->
<template>
  <div>
    <button @click="refresh">刷新弹窗消息</button>
    <ul>
      <li v-for="n in list" :key="n.id">{{ n.date }} - {{ n.title }}<div>{{ n.content }}</div></li>
    </ul>
  </div>
</template>
<script setup>
import { ref } from 'vue'
const list = ref([])
async function refresh() {
  const res = await fetch('/api/notifications?type=弹窗&per_page=10&page=1')
  const json = await res.json()
  list.value = (json.notifications || [])
}
</script>
```

---

## 7. 小结与注意
- `definition_json` 一定传“字符串”到后端；前端内部可用对象编辑。
- 渲染时：`const { nodes } = JSON.parse(definition_json)`。
- 任务字段你可以在表单中直接编辑/保存：`name/task_type/priority/scheduled_start_at/agent_group/enabled/runtime_seconds/description/turbine_id`。
- 立即运行用于联调；上线后按 `schedule_seconds` 自动执行。
- 若保存失败，请查看浏览器控制台与后端日志；常见错误：`definition_json` 未 stringify。

---

## 8. 组合页面示例（可选）
```html
<!-- src/pages/RulesetDetail.vue -->
<template>
  <h2>任务详情 #{{ id }}</h2>
  <RuleSetForm />
  <hr />
  <Workflow :ruleset-id="id" />
  <hr />
  <RunPanel :ruleset-id="id" />
  <hr />
  <PopupFeed />
</template>
<script setup>
import { ref } from 'vue'
import RuleSetForm from '../components/RuleSetForm.vue'
import Workflow from '../components/Workflow.vue'
import RunPanel from '../components/RunPanel.vue'
import PopupFeed from '../components/PopupFeed.vue'
const id = ref(1)
</script>
```

> 以上示例确保了“创建任务→渲染结点→手动运行→查看记录→查看弹窗”的闭环。
