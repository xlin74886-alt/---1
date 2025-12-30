<template>
  <div class="agent-card">
    <div class="agent-card-header">
      <h3>Sentinel 预设节点</h3>
    </div>
    <div class="preset-grid">
      <div class="preset" v-for="p in presets" :key="p.id" @click="$emit('insert', p)">
        <div class="p-title">{{ p.title }}</div>
        <div class="p-desc">{{ p.desc }}</div>
        <div class="p-tag">{{ p.category }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
const presets = [
  { id: 'db.fetch_status', title: '获取风机状态', category: 'monitor', desc: 'monitor/db.fetch_status', type: 'monitor/db.fetch_status', config: { turbine_id: 'WT001' }},
  { id: 'rule.eval', title: '规则求值', category: 'monitor', desc: 'monitor/rule.eval', type: 'monitor/rule.eval', config: { combine: 'any', rules: [] }},
  { id: 'ai.evaluate', title: 'AI裁决', category: 'monitor', desc: 'monitor/ai.evaluate', type: 'monitor/ai.evaluate', config: { risk_threshold: 0.7, allowed_actions: ['create_alert','send_notification'] }},
  { id: 'ai.generate_popup', title: 'AI生成弹窗', category: 'monitor', desc: 'monitor/ai.generate_popup', type: 'monitor/ai.generate_popup', config: { max_tokens: 400 }},
  { id: 'alert.create', title: '写入告警', category: 'alert', desc: 'alert/alert.create', type: 'alert/alert.create', config: { alert_type: '设备预警', cooldown_minutes: 5, level_when: [], description_template: '' }},
  { id: 'ui.popup', title: '写入弹窗', category: 'popup', desc: 'popup/ui.popup', type: 'popup/ui.popup', config: { persist: true, expires_seconds: 300, template: '' }}
]
</script>

<style scoped>
.preset-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px,1fr)); gap: 10px; padding: 10px; }
.preset { border: 1px solid #e2e8f0; border-radius: 12px; padding: 10px; cursor: pointer; background: #fff; }
.preset:hover { box-shadow: 0 6px 16px rgba(0,0,0,0.08); transform: translateY(-1px); }
.p-title { font-weight: 700; color: #1e293b; margin-bottom: 4px; }
.p-desc { font-size: 12px; color: #475569; margin-bottom: 6px; }
.p-tag { font-size: 12px; color: #2563eb; }
</style>


