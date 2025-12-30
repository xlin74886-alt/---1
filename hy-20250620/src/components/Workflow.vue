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
import { sentinelAPI } from '@/api/sentinel.js'

const props = defineProps({ rulesetId: { type: [Number, String], required: true }})
const loading = ref(true)
const nodes = ref([])
const pretty = (obj) => JSON.stringify(obj || {}, null, 2)
const catColor = (c) => ({ monitor:'#2d8cf0', alert:'#f56c6c', popup:'#67c23a' }[c] || '#909399')

async function load() {
  loading.value = true
  try {
    const data = await sentinelAPI.get(props.rulesetId)
    const raw = data?.definition_json
    const def = JSON.parse(raw || '{"nodes": []}')
    nodes.value = Array.isArray(def.nodes) ? def.nodes : []
  } catch (e) {
    nodes.value = []
  } finally {
    loading.value = false
  }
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


