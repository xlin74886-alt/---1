<template>
  <div class="simulator-main">
    <div class="sim-title">风力发电数据模拟器</div>
    <el-card class="sim-card">
      <el-form :inline="true" class="sim-form">
        <el-form-item label="日期">
          <el-date-picker v-model="simDate" type="date" />
        </el-form-item>
        <el-form-item label="步长(分钟)">
          <el-input-number v-model="simInterval" :min="1" :max="60" />
        </el-form-item>
        <el-form-item label="分批间隔(秒)">
          <el-input-number v-model="simInsertGap" :min="1" :max="60" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleGenerateDay" :loading="simLoading">全部插入</el-button>
          <el-button type="success" @click="handleGenerateDayStream" :loading="simStreamLoading">分批插入</el-button>
        </el-form-item>
      </el-form>
      <el-progress v-if="showProgress" :percentage="progress" style="margin: 20px 0;" />
      <el-alert v-if="resultMsg" :title="resultMsg" type="success" show-icon style="margin-top: 10px;" />
    </el-card>

    <el-card class="sim-card" style="margin-top: 32px;">
      <div class="control-btns">
        <el-button size="small" @click="startAllTurbines" :loading="globalLoading">全部并网</el-button>
        <el-button size="small" @click="stopAllTurbines" :loading="globalLoading">全部待机</el-button>
        <el-button size="small" @click="emergencyStop" :loading="globalLoading">全部停机</el-button>
        <el-button size="small" @click="resetAllAlarms" :loading="globalLoading">重置警报</el-button>
        <el-button size="small" @click="simulateWeatherFault">极端天气</el-button>
        <el-button size="small" @click="simulateHighWind">大风天气</el-button>
        <el-button size="small" @click="simulateOptimalConditions">最佳条件</el-button>
        <el-button type="danger" @click="setMode('hot')">炎热高温</el-button>
        <el-button type="primary" @click="setMode('normal')">恢复正常</el-button>
      </div>
      <el-table :data="turbines" size="small" style="width: 100%; margin-top: 16px;">
        <el-table-column prop="turbine_id" label="编号" width="80" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusTagType(scope.row.status)">{{ scope.row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="power_output" label="功率" width="90" />
        <el-table-column prop="wind_speed" label="风速" width="90" />
        <el-table-column prop="speed" label="转速" width="90" />
        <el-table-column prop="pitch_system_temp" label="变桨温度" width="90" />
        <el-table-column prop="yaw_system_temp" label="偏航温度" width="90" />
        <el-table-column prop="main_bearing_temp" label="主轴承温度" width="110" />
        <el-table-column prop="gearbox_temp" label="齿轮箱温度" width="110" />
        <el-table-column prop="generator_temp" label="发电机温度" width="110" />
        <el-table-column prop="converter_temp" label="变流器温度" width="110" />
        <el-table-column label="状态控制" width="220">
          <template #default="scope">
            <el-select v-model="scope.row.newStatus" size="small" style="width: 90px;">
              <el-option label="并网发电" value="并网发电" />
              <el-option label="待机状态" value="待机状态" />
              <el-option label="停机维护" value="停机维护" />
              <el-option label="故障" value="故障" />
            </el-select>
            <el-button size="small" @click="updateTurbineStatus(scope.row)" style="margin-left: 4px;">更新</el-button>
            <el-button size="small" @click="setTurbineGridOn(scope.row)" style="margin-left: 4px;">并网</el-button>
            <el-button size="small" @click="setTurbineStandby(scope.row)" style="margin-left: 4px;">待机</el-button>
            <el-button size="small" @click="setTurbineMaintenance(scope.row)" style="margin-left: 4px;">维护</el-button>
          </template>
        </el-table-column>
        <el-table-column label="温度控制" width="110">
          <template #default="scope">
            <el-button size="small" type="warning" @click="openTempDialog(scope.row)">温度</el-button>
          </template>
        </el-table-column>
        <el-table-column label="故障模拟" width="140">
          <template #default="scope">
            <el-button size="small" type="danger" @click="simulateFault(scope.row.turbine_id)">故障</el-button>
            <el-button size="small" type="success" @click="clearFault(scope.row.turbine_id)" style="margin-left: 4px;">清除</el-button>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="90">
          <template #default="scope">
            <el-button size="small" @click="goToDetail(scope.row.turbine_id)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
  <el-dialog v-model="tempDialogVisible" title="温度控制" width="400px">
    <el-form label-width="120px">
      <el-form-item label="发电机温度">
        <el-input-number v-model="tempForm.generator_temp" :min="0" :max="120" />
      </el-form-item>
      <el-form-item label="齿轮箱温度">
        <el-input-number v-model="tempForm.gearbox_temp" :min="0" :max="120" />
      </el-form-item>
      <el-form-item label="主轴承温度">
        <el-input-number v-model="tempForm.main_bearing_temp" :min="0" :max="120" />
      </el-form-item>
      <el-form-item label="变流器温度">
        <el-input-number v-model="tempForm.converter_temp" :min="0" :max="120" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="tempDialogVisible = false">取消</el-button>
      <el-button type="primary" @click="submitTempOverride">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { apiService, socketService } from '../services/api'
import { ElMessage, ElMessageBox } from 'element-plus'

const turbines = ref([])
const globalLoading = ref(false)
const simDate = ref('')
const simInterval = ref(10)
const simInsertGap = ref(2)
const simLoading = ref(false)
const simStreamLoading = ref(false)
const resultMsg = ref('')
const showProgress = ref(false)
const progress = ref(0)

const loadTurbines = async () => {
  try {
    const response = await apiService.getTurbines()
    if (response.success) {
      turbines.value = response.data.map(turbine => ({ ...turbine, newStatus: turbine.status }))
    }
  } catch {
    ElMessage.error('加载风机数据失败')
  }
}

const updateTurbineStatus = async (turbine) => {
  try {
    await apiService.controlTurbine(turbine.turbine_id, { status: turbine.newStatus })
    ElMessage.success(`风机 ${turbine.turbine_id} 状态已更新`)
    await loadTurbines()
  } catch {
    ElMessage.error('状态更新失败')
  }
}
const simulateFault = async (turbineId) => {
  try {
    await apiService.controlTurbine(turbineId, { force_fault: true })
    ElMessage.warning(`风机 ${turbineId} 故障模拟已启动`)
    await loadTurbines()
  } catch {
    ElMessage.error('故障模拟失败')
  }
}
const clearFault = async (turbineId) => {
  try {
    await apiService.controlTurbine(turbineId, { force_fault: false, status: '并网发电' })
    ElMessage.success(`风机 ${turbineId} 故障已清除`)
    await loadTurbines()
  } catch {
    ElMessage.error('故障清除失败')
  }
}
const startAllTurbines = async () => {
  await ElMessageBox.confirm('确定要全部并网发电吗？', '确认操作')
  globalLoading.value = true
  try {
    for (const turbine of turbines.value) {
      await apiService.controlTurbine(turbine.turbine_id, { status: '并网发电' })
    }
    ElMessage.success('全部风机已并网')
    await loadTurbines()
  } catch {
    ElMessage.error('批量并网失败')
  } finally {
    globalLoading.value = false
  }
}
const stopAllTurbines = async () => {
  await ElMessageBox.confirm('确定要全部待机吗？', '确认操作')
  globalLoading.value = true
  try {
    for (const turbine of turbines.value) {
      await apiService.controlTurbine(turbine.turbine_id, { status: '待机状态' })
    }
    ElMessage.success('全部风机已待机')
    await loadTurbines()
  } catch {
    ElMessage.error('批量待机失败')
  } finally {
    globalLoading.value = false
  }
}
const emergencyStop = async () => {
  await ElMessageBox.confirm('确定要全部停机吗？', '紧急停机', { type: 'error' })
  globalLoading.value = true
  try {
    for (const turbine of turbines.value) {
      await apiService.controlTurbine(turbine.turbine_id, { status: '停机维护' })
    }
    ElMessage.error('全部风机已停机')
    await loadTurbines()
  } catch {
    ElMessage.error('紧急停机失败')
  } finally {
    globalLoading.value = false
  }
}
const resetAllAlarms = async () => {
  globalLoading.value = true
  try {
    for (const turbine of turbines.value) {
      if (turbine.status === '故障') {
        await apiService.controlTurbine(turbine.turbine_id, { force_fault: false, status: '并网发电' })
      }
    }
    ElMessage.success('所有警报已重置')
    await loadTurbines()
  } catch {
    ElMessage.error('警报重置失败')
  } finally {
    globalLoading.value = false
  }
}
const simulateWeatherFault = async () => {
  try {
    // 极端天气：前5台风机，风速高、温度高、部分故障
    const faultTurbines = turbines.value.slice(0, 5)
    for (const turbine of faultTurbines) {
      await apiService.controlTurbine(turbine.turbine_id, {
        force_fault: true,
        special_weather_type: 'extreme', // 便于后端识别
        wind_speed: 14 + Math.random() * 1.5, // 14~15.5
        temperature: 60 + Math.random() * 10 // 60~70
      })
    }
    ElMessage.warning('极端天气场景已模拟')
    await loadTurbines()
  } catch {
    ElMessage.error('场景模拟失败')
  }
}
const simulateHighWind = async () => {
  try {
    // 大风天气：中间5台风机，风速和转速显著提升
    const windTurbines = turbines.value.slice(5, 10)
    for (const turbine of windTurbines) {
      await apiService.controlTurbine(turbine.turbine_id, {
        status: '并网发电',
        special_weather_type: 'high_wind',
        wind_speed: 13 + Math.random() * 2, // 13~15
        speed: 22 + Math.random() * 3 // 22~25
      })
    }
    ElMessage.warning('大风天气保护已启动')
    await loadTurbines()
  } catch {
    ElMessage.error('大风天气模拟失败')
  }
}
const simulateOptimalConditions = async () => {
  try {
    // 最佳条件：所有风机风速、转速、功率等处于理想区间
    for (const turbine of turbines.value) {
      await apiService.controlTurbine(turbine.turbine_id, {
        force_fault: false,
        status: '并网发电',
        special_weather_type: 'optimal',
        wind_speed: 10 + Math.random() * 2, // 10~12
        speed: 18 + Math.random() * 2 // 18~20
      })
    }
    ElMessage.success('最佳运行条件已设置')
    await loadTurbines()
  } catch {
    ElMessage.error('最佳条件设置失败')
  }
}
const goToDetail = (turbineId) => {
  window.open(`/turbine/${turbineId}`, '_blank')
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
const setTurbineStandby = async (turbine) => {
  await apiService.controlTurbine(turbine.turbine_id, { status: '待机状态' })
  ElMessage.success(`风机 ${turbine.turbine_id} 已切换到待机状态`)
  await loadTurbines()
}
const setTurbineMaintenance = async (turbine) => {
  await apiService.controlTurbine(turbine.turbine_id, { status: '停机维护' })
  ElMessage.success(`风机 ${turbine.turbine_id} 已切换到停机维护`)
  await loadTurbines()
}
const setTurbineGridOn = async (turbine) => {
  await apiService.controlTurbine(turbine.turbine_id, { status: '并网发电' })
  ElMessage.success(`风机 ${turbine.turbine_id} 已切换到并网发电`)
  await loadTurbines()
}
const handleGenerateDay = async () => {
  if (!simDate.value) {
    ElMessage.warning('请选择日期')
    return
  }
  simLoading.value = true
  resultMsg.value = ''
  try {
    const dateStr = typeof simDate.value === 'string' ? simDate.value : simDate.value.format ? simDate.value.format('YYYY-MM-DD') : simDate.value.toISOString().slice(0,10)
    const res = await apiService.generateDayData(dateStr, simInterval.value)
    resultMsg.value = res.message
  } catch (e) {
    resultMsg.value = '操作失败，请检查网络或后端服务'
  } finally {
    simLoading.value = false
  }
}
const handleGenerateDayStream = async () => {
  if (!simDate.value) {
    ElMessage.warning('请选择日期')
    return
  }
  simStreamLoading.value = true
  resultMsg.value = ''
  showProgress.value = true
  progress.value = 0
  try {
    const dateStr = typeof simDate.value === 'string' ? simDate.value : simDate.value.format ? simDate.value.format('YYYY-MM-DD') : simDate.value.toISOString().slice(0,10)
    const res = await apiService.generateDayDataStream(dateStr, simInterval.value, simInsertGap.value)
    resultMsg.value = res.message
    let total = Math.floor(1440 / simInterval.value) + 1
    let inserted = 0
    let timer = setInterval(() => {
      inserted += 1
      progress.value = Math.min(100, Math.round((inserted / total) * 100))
      if (inserted >= total) {
        clearInterval(timer)
        simStreamLoading.value = false
        showProgress.value = false
      }
    }, simInsertGap.value * 1000)
  } catch (e) {
    resultMsg.value = '操作失败，请检查网络或后端服务'
    simStreamLoading.value = false
    showProgress.value = false
  }
}
const setMode = async (mode) => {
  try {
    const res = await apiService.setMode(mode)
    if (res.success) {
      ElMessage.success('模式切换为：' + (mode === 'hot' ? '炎热高温' : '正常'))
    } else {
      ElMessage.error('切换失败：' + res.msg)
    }
  } catch (e) {
    ElMessage.error('网络错误，切换失败')
  }
}
const tempDialogVisible = ref(false)
const tempTarget = ref(null)
const tempForm = ref({
  generator_temp: null,
  gearbox_temp: null,
  main_bearing_temp: null,
  converter_temp: null
})

const openTempDialog = (row) => {
  tempTarget.value = row
  tempForm.value = {
    generator_temp: row.generator_temp,
    gearbox_temp: row.gearbox_temp,
    main_bearing_temp: row.main_bearing_temp,
    converter_temp: row.converter_temp
  }
  tempDialogVisible.value = true
}

const submitTempOverride = async () => {
  try {
    const payload = {}
    Object.keys(tempForm.value).forEach(k => {
      if (tempForm.value[k] !== null && tempForm.value[k] !== '') {
        payload[k] = Number(tempForm.value[k])
      }
    })
    await apiService.setTurbineTemperature(tempTarget.value.turbine_id, payload)
    ElMessage.success('温度已更新')
    tempDialogVisible.value = false
  } catch {
    ElMessage.error('温度更新失败')
  }
}
onMounted(async () => {
  await loadTurbines()
  socketService.connect()
  socketService.on('turbine_update', (data) => {
    turbines.value = data.turbines.map(turbine => ({ ...turbine, newStatus: turbine.status }))
  })
})
onUnmounted(() => {
  socketService.disconnect()
})
</script>

<style scoped>
.simulator-main {
  min-height: 100vh;
  background: #f5f7fa;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 32px 0 64px 0;
}
.sim-title {
  font-size: 28px;
  color: #333;
  margin-bottom: 32px;
  font-weight: bold;
  letter-spacing: 2px;
}
.sim-card {
  width: 100%;
  max-width: 100vw;
  border-radius: 16px;
  box-shadow: 0 4px 24px rgba(0,0,0,0.08);
  background: #fff;
  padding: 24px 18px 18px 18px;
  margin-bottom: 0;
}
.sim-form {
  margin-bottom: 10px;
  flex-wrap: wrap;
}
.control-btns {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 10px;
  justify-content: flex-start;
}
@media (max-width: 900px) {
  .sim-card { max-width: 100vw; padding: 10px; }
  .sim-title { font-size: 20px; }
}
</style> 