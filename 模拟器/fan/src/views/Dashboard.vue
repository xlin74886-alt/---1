<template>
  <div class="dashboard-simple">
    <div class="dash-header">
      <h1>风力发电模拟器总览</h1>
      <div class="dash-header-btns">
        <el-button :type="isSimulationRunning ? 'danger' : 'primary'" @click="toggleSimulation">
          {{ isSimulationRunning ? '停止模拟' : '启动模拟' }}
        </el-button>
        <el-button type="info" @click="$router.push('/control')">控制面板</el-button>
      </div>
    </div>
    <div class="dash-stats">
      <div class="stat-item">
        <div class="stat-label">总发电量 (kW)</div>
        <div class="stat-value">{{ totalPower.toFixed(2) }}</div>
      </div>
      <div class="stat-item">
        <div class="stat-label">在线风机</div>
        <div class="stat-value">{{ onlineTurbines }}</div>
      </div>
      <div class="stat-item">
        <div class="stat-label">故障风机</div>
        <div class="stat-value">{{ faultTurbines }}</div>
      </div>
    </div>
    <div class="dash-turbine-list">
      <el-row :gutter="16">
        <el-col :span="6" v-for="turbine in turbines" :key="turbine.turbine_id">
          <el-card class="turbine-simple-card" @click="goToDetail(turbine.turbine_id)">
            <div class="tur-id-status">
              <span class="tur-id">{{ turbine.turbine_id }}</span>
              <el-tag :type="getStatusTagType(turbine.status)" size="small">{{ turbine.status }}</el-tag>
            </div>
            <div class="tur-metrics">
              <div>功率: <b>{{ turbine.power_output }}</b> kW</div>
              <div>风速: <b>{{ turbine.wind_speed }}</b> m/s</div>
              <div>转速: <b>{{ turbine.speed }}</b> rpm</div>
              <div>温度: <b>{{ turbine.temperature }}</b>°C</div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { apiService, socketService } from '../services/api'
import { ElMessage } from 'element-plus'

const turbines = ref([])
const isSimulationRunning = ref(false)

const totalPower = computed(() => turbines.value.reduce((sum, t) => sum + t.power_output, 0))
const onlineTurbines = computed(() => turbines.value.filter(t => t.status === '并网发电').length)
const faultTurbines = computed(() => turbines.value.filter(t => t.status === '故障' || t.status === '停机维护').length)

const loadTurbines = async () => {
  try {
    const response = await apiService.getTurbines()
    if (response.success) {
      turbines.value = response.data
    }
  } catch {
    ElMessage.error('加载风机数据失败')
  }
}
const getStatusTagType = (status) => {
  switch (status) {
    case '并网发电': return 'success'
    case '待机状态': return 'warning'
    case '停机维护': return 'info'
    case '故障': return 'danger'
    default: return 'info'
  }
}
const goToDetail = (turbineId) => {
  window.open(`/turbine/${turbineId}`, '_blank')
}
const getSimulationStatus = async () => {
  try {
    const res = await apiService.getSimulationStatus()
    if (res.success) {
      isSimulationRunning.value = res.data.is_running
    }
  } catch {}
}
const toggleSimulation = async () => {
  if (isSimulationRunning.value) {
    await apiService.stopSimulation()
  } else {
    await apiService.startSimulation()
  }
  await getSimulationStatus()
}
onMounted(async () => {
  await loadTurbines()
  await getSimulationStatus()
  socketService.connect()
  socketService.on('turbine_update', (data) => {
    turbines.value = data.turbines
  })
})
onUnmounted(() => {
  socketService.disconnect()
})
</script>

<style scoped>
.dashboard-simple {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 32px 0 64px 0;
}
.dash-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}
.dash-header h1 {
  font-size: 26px;
  color: #333;
  font-weight: bold;
  margin: 0;
}
.dash-header-btns {
  display: flex;
  gap: 16px;
}
.dash-stats {
  display: flex;
  gap: 32px;
  margin-bottom: 24px;
  justify-content: flex-start;
}
.stat-item {
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  padding: 18px 28px;
  min-width: 120px;
  text-align: center;
}
.stat-label {
  color: #888;
  font-size: 14px;
  margin-bottom: 6px;
}
.stat-value {
  color: #2c3e50;
  font-size: 22px;
  font-weight: bold;
}
.dash-turbine-list {
  margin-top: 12px;
}
.turbine-simple-card {
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  background: #fff;
  cursor: pointer;
  margin-bottom: 18px;
  transition: box-shadow 0.2s;
}
.turbine-simple-card:hover {
  box-shadow: 0 4px 16px rgba(0,0,0,0.12);
}
.tur-id-status {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}
.tur-id {
  font-weight: bold;
  color: #409EFF;
  font-size: 18px;
}
.tur-metrics {
  font-size: 14px;
  color: #333;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
@media (max-width: 900px) {
  .dash-header h1 { font-size: 18px; }
  .stat-value { font-size: 16px; }
  .stat-item { padding: 10px 8px; }
  .tur-id { font-size: 14px; }
}
</style> 