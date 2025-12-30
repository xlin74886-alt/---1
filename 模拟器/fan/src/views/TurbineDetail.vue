<template>
  <div class="turbine-detail-simple">
    <div class="detail-header">
      <el-button @click="$router.push('/')">返回</el-button>
      <h2>风机 {{ turbineId }} 详细信息</h2>
      <el-tag :type="getStatusTagType(turbineData.status)">{{ turbineData.status }}</el-tag>
    </div>
    <div v-if="turbineData.turbine_id" class="detail-content">
      <div class="detail-row">
        <div class="detail-label">风机编号</div>
        <div class="detail-value">{{ turbineData.turbine_id }}</div>
      </div>
      <div class="detail-row">
        <div class="detail-label">运行状态</div>
        <div class="detail-value">{{ turbineData.status }}</div>
      </div>
      <div class="detail-row">
        <div class="detail-label">最后更新时间</div>
        <div class="detail-value">{{ turbineData.last_updated }}</div>
      </div>
      <div class="detail-row">
        <div class="detail-label">当前功率</div>
        <div class="detail-value">{{ turbineData.power_output }} kW</div>
      </div>
      <div class="detail-row">
        <div class="detail-label">转速</div>
        <div class="detail-value">{{ turbineData.speed }} rpm</div>
      </div>
      <div class="detail-row">
        <div class="detail-label">风速</div>
        <div class="detail-value">{{ turbineData.wind_speed }} m/s</div>
      </div>
      <div class="detail-row">
        <div class="detail-label">机舱温度</div>
        <div class="detail-value">{{ turbineData.temperature }}°C</div>
      </div>
      <div class="detail-row">
        <div class="detail-label">振动</div>
        <div class="detail-value">{{ turbineData.vibration }} mm/s</div>
      </div>
      <div class="detail-row">
        <div class="detail-label">变桨温度</div>
        <div class="detail-value">{{ turbineData.pitch_system_temp }}°C</div>
      </div>
      <div class="detail-row">
        <div class="detail-label">偏航温度</div>
        <div class="detail-value">{{ turbineData.yaw_system_temp }}°C</div>
      </div>
      <div class="detail-row">
        <div class="detail-label">主轴承温度</div>
        <div class="detail-value">{{ turbineData.main_bearing_temp }}°C</div>
      </div>
      <div class="detail-row">
        <div class="detail-label">齿轮箱温度</div>
        <div class="detail-value">{{ turbineData.gearbox_temp }}°C</div>
      </div>
      <div class="detail-row">
        <div class="detail-label">发电机温度</div>
        <div class="detail-value">{{ turbineData.generator_temp }}°C</div>
      </div>
      <div class="detail-row">
        <div class="detail-label">变流器温度</div>
        <div class="detail-value">{{ turbineData.converter_temp }}°C</div>
      </div>
      <div class="detail-row control-btns">
        <el-select v-model="controlStatus" placeholder="选择状态" size="small" style="width: 120px;">
          <el-option label="并网发电" value="并网发电" />
          <el-option label="待机状态" value="待机状态" />
          <el-option label="停机维护" value="停机维护" />
          <el-option label="故障" value="故障" />
        </el-select>
        <el-button type="primary" @click="updateStatus" :loading="updating">更新状态</el-button>
        <el-button type="danger" @click="simulateFault" :loading="updating">模拟故障</el-button>
        <el-button type="success" @click="resetFault" :loading="updating">恢复正常</el-button>
      </div>
    </div>
    <div v-else class="loading-container">
      <el-loading-spinner />
      <p>加载中...</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { apiService } from '../services/api'
import { ElMessage } from 'element-plus'

const route = useRoute()
const turbineId = ref(route.params.id)
const turbineData = ref({})
const controlStatus = ref('')
const updating = ref(false)

const getStatusTagType = (status) => {
  switch (status) {
    case '并网发电': return 'success'
    case '待机状态': return 'warning'
    case '停机维护': return 'info'
    case '故障': return 'danger'
    default: return 'info'
  }
}
const loadTurbine = async () => {
  try {
    const res = await apiService.getTurbine(turbineId.value)
    if (res.success) {
      turbineData.value = res.data
      controlStatus.value = res.data.status
    }
  } catch {
    ElMessage.error('加载风机数据失败')
  }
}
const updateStatus = async () => {
  updating.value = true
  try {
    await apiService.controlTurbine(turbineId.value, { status: controlStatus.value })
    ElMessage.success('状态已更新')
    await loadTurbine()
  } catch {
    ElMessage.error('状态更新失败')
  } finally {
    updating.value = false
  }
}
const simulateFault = async () => {
  updating.value = true
  try {
    await apiService.controlTurbine(turbineId.value, { force_fault: true })
    ElMessage.success('故障已模拟')
    await loadTurbine()
  } catch {
    ElMessage.error('故障模拟失败')
  } finally {
    updating.value = false
  }
}
const resetFault = async () => {
  updating.value = true
  try {
    await apiService.controlTurbine(turbineId.value, { force_fault: false, status: '并网发电' })
    ElMessage.success('已恢复正常')
    await loadTurbine()
  } catch {
    ElMessage.error('恢复失败')
  } finally {
    updating.value = false
  }
}
onMounted(loadTurbine)
</script>

<style scoped>
.turbine-detail-simple {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 32px 0 64px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.detail-header {
  display: flex;
  align-items: center;
  gap: 18px;
  margin-bottom: 24px;
}
.detail-header h2 {
  font-size: 22px;
  color: #333;
  font-weight: bold;
  margin: 0;
}
.detail-content {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  padding: 32px 32px 18px 32px;
  width: 100%;
  max-width: 520px;
}
.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
  font-size: 15px;
}
.detail-label {
  color: #888;
  min-width: 90px;
}
.detail-value {
  color: #2c3e50;
  font-weight: bold;
}
.control-btns {
  gap: 10px;
  display: flex;
  justify-content: flex-end;
  border-bottom: none;
  margin-top: 18px;
}
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: 60px;
  color: #888;
}
</style> 