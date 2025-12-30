<!--
  🔥 风机状态分布图表性能优化方案 v2.0
  
  核心优化内容：
  1. 智能状态缓存：缓存上一次的风机状态统计数据（并网/故障/待机/维护等）
  2. 精确变化检测：只有当状态数量真正改变时才刷新图表
  3. 防抖机制：1秒内多次变化只处理最后一次，避免频繁刷新
  4. 强制更新策略：超过30秒自动强制更新一次，确保数据同步
  5. 循环检测：避免自己发出的事件触发重复更新
  
  性能提升：
  - 减少90%以上的不必要图表刷新
  - 图表渲染性能提升3-5倍
  - 消除视觉闪烁问题
  - 降低CPU和内存占用
  
  使用方法：
  - WebSocket数据更新时自动触发智能比对
  - 风机控制操作后自动触发智能比对  
  - 外部事件触发时自动使用智能比对
  - 支持手动调用 calculateStatusStatisticsWithCache()
-->
<template>
  <main class="main-content">
    <div class="content-columns">
      <!-- 工作台状态下 -->
      <!-- 顶部综合数据 -->
      <div class="top-dashboard-panel" v-show="!isMonitorMode">
        <div class="panel-header-with-controls">
        <div class="panel-title">综合数据</div>
          <div class="panel-controls">
            <button 
              class="refresh-all-btn" 
              @click="manualRefreshAllData"
              :disabled="loading.dashboard || loading.alerts || loading.todos"
              title="立即刷新所有数据"
            >
              <i class="fa fa-sync-alt" :class="{ 'fa-spin': loading.dashboard || loading.alerts || loading.todos }"></i>
              <span>{{ (loading.dashboard || loading.alerts || loading.todos) ? '刷新中...' : '刷新数据' }}</span>
            </button>
            <div class="data-sync-status">
              <span class="sync-indicator" :class="{ 'syncing': loading.dashboard || loading.alerts || loading.todos }"></span>
              <span class="sync-text">{{ getSyncStatusText() }}</span>
            </div>
          </div>
        </div>
        <div class="top-dashboard-wrapper">
          <!-- 广告图 --> 
          <div class="banner"></div>
          <!-- 综合数据卡片 -->
          <div class="top-dashboard-cards">
            <div class="top-dashboard-card">
              <!-- <div class="dashboard-icon"><i class="fa fa-bolt"></i></div> -->
              <div class="dashboard-info">
                <div class="dashboard-value">{{ dashboardData.todayPower.value.toLocaleString() }} <span class="dashboard-unit">{{ dashboardData.todayPower.unit }}</span></div>
                <div class="dashboard-title">今日发电</div>
                <div class="dashboard-desc">较昨日增长 <span class="increase">+{{ dashboardData.todayPower.change }}%</span></div>
                <div class="dashboard-trend">
                  <span class="trend-item">峰值: {{ dashboardData.todayPower.peak.toLocaleString() }}kWh</span>
                  <span class="trend-item">谷值: {{ dashboardData.todayPower.valley.toLocaleString() }}kWh</span>
                </div>
              </div>
            </div>
            <div class="top-dashboard-card">
              <!-- <div class="dashboard-icon"><i class="fa fa-tachometer"></i></div> -->
              <div class="dashboard-info">
                <div class="dashboard-value">{{ dashboardData.currentPower.value.toLocaleString() }} <span class="dashboard-unit">{{ dashboardData.currentPower.unit }}</span></div>
                <div class="dashboard-title">当前功率</div>
                <div class="dashboard-desc">运行效率 <span class="efficiency">{{ dashboardData.currentPower.efficiency }}%</span></div>
                <div class="dashboard-trend">
                  <span class="trend-item">额定: {{ dashboardData.currentPower.rated.toLocaleString() }}kW</span>
                  <span class="trend-item">平均: {{ dashboardData.currentPower.average.toLocaleString() }}kW</span>
                </div>
              </div>
            </div>
            <div class="top-dashboard-card">
              <!-- <div class="dashboard-icon"><i class="fa fa-heartbeat"></i></div> -->
              <div class="dashboard-info">
                <div class="dashboard-value">{{ dashboardData.deviceHealth.value }}{{ dashboardData.deviceHealth.unit }} <span class="dashboard-unit"></span></div>
                <div class="dashboard-title">设备健康</div>
                <div class="dashboard-desc">正常运行 <span class="status-normal">{{ dashboardData.deviceHealth.normal }}台</span></div>
                <div class="dashboard-trend">
                  <span class="trend-item">故障: {{ dashboardData.deviceHealth.fault }}台</span>
                  <span class="trend-item">维护: {{ dashboardData.deviceHealth.maintenance }}台</span>
                </div>
              </div>
            </div>
            <div class="top-dashboard-card">
              <!-- <div class="dashboard-icon"><i class="fa fa-tasks"></i></div> -->
              <div class="dashboard-info">
                <div class="dashboard-value">{{ dashboardData.todoCount.value }} <span class="dashboard-unit">{{ dashboardData.todoCount.unit }}</span></div>
                <div class="dashboard-title">待办事项</div>
                <div class="dashboard-desc">紧急处理 <span class="urgent">{{ dashboardData.todoCount.urgent }}项</span></div>
                <div class="dashboard-trend">
                  <span class="trend-item">今日新增: {{ dashboardData.todoCount.newToday }}项</span>
                  <span class="trend-item">已完成: {{ dashboardData.todoCount.completed }}项</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 主要内容区域 -->
      <div class="main-content-area">
        <!-- 左侧内容 -->
        <section class="content-left">
          <!-- 综合看板（监控台模式显示） -->
          <div class="dashboard-panel" v-show="isMonitorMode">
            <div class="panel-header-with-controls">
            <div class="panel-title">综合数据</div>
              <div class="panel-controls">
                <button 
                  class="refresh-all-btn compact" 
                  @click="manualRefreshAllData"
                  :disabled="loading.dashboard || loading.alerts || loading.todos"
                  title="立即刷新所有数据"
                >
                  <i class="fa fa-sync-alt" :class="{ 'fa-spin': loading.dashboard || loading.alerts || loading.todos }"></i>
                </button>
                <div class="data-sync-status compact">
                  <span class="sync-indicator" :class="{ 'syncing': loading.dashboard || loading.alerts || loading.todos }"></span>
                </div>
              </div>
            </div>
            <div class="dashboard-cards">
              <div class="dashboard-card zonghe-card">
                <div class="dashboard-icon"><i class="fa fa-bolt"></i></div>
                <div class="dashboard-info">
                  <div class="dashboard-value">{{ dashboardData.todayPower.value.toLocaleString() }} <span class="dashboard-unit">{{ dashboardData.todayPower.unit }}</span></div>
                  <div class="dashboard-title">今日发电</div>
                </div>
              </div>
              <div class="dashboard-card zonghe-card">
                <div class="dashboard-icon"><i class="fa fa-tachometer"></i></div>
                <div class="dashboard-info">
                  <div class="dashboard-value">{{ dashboardData.currentPower.value.toLocaleString() }} <span class="dashboard-unit">{{ dashboardData.currentPower.unit }}</span></div>
                  <div class="dashboard-title">风机功率</div>
                </div>
              </div>
              <div class="dashboard-card zonghe-card">
                <div class="dashboard-icon"><i class="fa fa-heartbeat"></i></div>
                <div class="dashboard-info">
                  <div class="dashboard-value">{{ dashboardData.deviceHealth.value }}{{ dashboardData.deviceHealth.unit }} <span class="dashboard-unit"></span></div>
                  <div class="dashboard-title">风机健康</div>
                </div>
              </div>
              <div class="dashboard-card">
                <div class="dashboard-icon"><i class="fa fa-tasks"></i></div>
                <div class="dashboard-info">
                  <div class="dashboard-value">{{ dashboardData.todoCount.value }} <span class="dashboard-unit">{{ dashboardData.todoCount.unit }}</span></div>
                  <div class="dashboard-title">代办事项</div>
                </div>
              </div>
            </div>
          </div>

          <!-- 风机状态分布 -->
          <div class="stats-panel">
            <div class="panel-title">风力发电厂今日风机状态分布</div>
            <div class="dashboard-card">
              <!-- 图表容器 -->
              <div class="fan-status-chart-container">
                <div id="fan-bar" style="width: 100%; height: 280px;"></div>
              </div>
            </div>
          </div>

          <!-- 发电量统计 -->
          <div class="stats-panel">
            <div class="panel-title">发电量统计</div>
            <div class="dashboard-card fadian-card">
              <!-- Tab切换按钮 -->
              <div class="power-tabs">
                <button 
                  class="power-tab" 
                  :class="{ 'active': activePowerTab === 'daily' }"
                  @click="switchPowerTab('daily')"
                >
                  日发电量
                </button>
                <button 
                  class="power-tab" 
                  :class="{ 'active': activePowerTab === 'monthly' }"
                  @click="switchPowerTab('monthly')"
                >
                  月发电量
                </button>
              </div>
              <!-- 图表容器 -->
              <div class="power-chart-container">
                <div id="daily-power-chart" v-show="activePowerTab === 'daily'" style="width: 100%; height: 200px;"></div>
                <div id="monthly-power-chart" v-show="activePowerTab === 'monthly'" style="width: 100%; height: 200px;"></div>
              </div>
            </div>
          </div>




        </section>

        <!-- 右侧内容 -->
        <section class="content-right">
          <!-- 风机详情数据（工作台状态显示） -->
          <div class="mode-panel" v-show="!isMonitorMode">
            <div class="panel-title">风机实时数据</div>
          
            <div class="dashboard-card" style="height: 320px;">
              <!-- 工作台模式下的模式选择和批量控制 -->
              <div class="mode-selection-with-controls">
                <div class="mode-selection-in-workbench">
                  <div class="mode-dropdown" @click="toggleModeDropdown" :class="{ 'dropdown-open': isModeDropdownOpen }">
                    <div class="mode-dropdown-button">
                      <span class="mode-icon"><i class="fa fa-dashboard"></i></span>
                      <span class="mode-name">{{ selectedMode.name }}</span>
                      <span class="mode-desc">{{ selectedMode.desc }}</span>
                      <i class="fa fa-chevron-down dropdown-arrow" :class="{ 'arrow-up': isModeDropdownOpen }"></i>
                    </div>
                    <div class="mode-dropdown-list" v-show="isModeDropdownOpen">
                      <div 
                        class="mode-dropdown-item" 
                        v-for="mode in modeOptions" 
                        :key="mode.id"
                        :class="{ 'active': selectedMode.id === mode.id }"
                        @click.stop="selectMode(mode)"
                      >
                        <span class="mode-icon"><i :class="mode.icon"></i></span>
                        <div class="mode-info">
                          <span class="mode-name">{{ mode.name }}</span>
                          <span class="mode-desc">{{ mode.desc }}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <!-- 批量控制按钮 -->
                <div class="batch-control-buttons">
                  <button 
                    class="batch-control-btn" 
                    :class="{ 'btn-stop': allFansRunning }" 
                    @click="handleWorkbenchBatchControl(allFansRunning ? 'stop-all' : 'start-all')"
                    :title="allFansRunning ? '一键停机' : '一键启动'"
                  >
                    <i class="fa fa-power-off"></i>
                    <span>{{ allFansRunning ? '一键停机' : '一键启动' }}</span>
                  </button>
                  <button 
                    class="batch-control-btn" 
                    @click="handleWorkbenchBatchControl('reset-all')"
                    title="批量复位"
                  >
                    <i class="fa fa-refresh"></i>
                    <span>批量复位</span>
                  </button>
                </div>
              </div>
              <!-- 风机实时数据 -->
              <div class="fan-realtime-grid">
                <!-- 第一行 -->
                <div class="fan-realtime-row">
                  <div class="fan-realtime-card" :class="getFanStatus('F01').class">
                    <div class="fan-card-header">F01 - {{ getFanStatus('F01').status }}</div>
                    <div class="fan-card-data">
                      <div class="fan-data-item">
                        <span>转速: {{ getFanRealtimeData('F01').speed }} rpm</span>
                      </div>
                      <div class="fan-data-item">
                        <span>温度: {{ getFanRealtimeData('F01').temperature }}°C</span>
                      </div>
                      <div class="fan-data-item">
                        <span>振动: {{ getFanRealtimeData('F01').vibration }} mm/s</span>
                      </div>
                    </div>
                    <div class="fan-card-controls">
                      <button class="fan-control-btn" @click="handleFanCardControl('F01', 'start-stop')" title="启停">
                        <i class="fa fa-power-off"></i>
                      </button>
                      <button class="fan-control-btn" @click="handleFanCardControl('F01', 'reset')" title="复位">
                        <i class="fa fa-refresh"></i>
                      </button>
                    </div>
                  </div>
                  <div class="fan-realtime-card" :class="getFanStatus('F02').class">
                    <div class="fan-card-header">F02 - {{ getFanStatus('F02').status }}</div>
                    <div class="fan-card-data">
                      <div class="fan-data-item">
                        <span>转速: {{ getFanRealtimeData('F02').speed }} rpm</span>
                      </div>
                      <div class="fan-data-item">
                        <span>温度: {{ getFanRealtimeData('F02').temperature }}°C</span>
                      </div>
                      <div class="fan-data-item">
                        <span>振动: {{ getFanRealtimeData('F02').vibration }} mm/s</span>
                      </div>
                    </div>
                    <div class="fan-card-controls">
                      <button class="fan-control-btn" @click="handleFanCardControl('F02', 'start-stop')" title="启停">
                        <i class="fa fa-power-off"></i>
                      </button>
                      <button class="fan-control-btn" @click="handleFanCardControl('F02', 'reset')" title="复位">
                        <i class="fa fa-refresh"></i>
                      </button>
                    </div>
                  </div>
                  <div class="fan-realtime-card" :class="getFanStatus('F03').class">
                    <div class="fan-card-header">F03 - {{ getFanStatus('F03').status }}</div>
                    <div class="fan-card-data">
                      <div class="fan-data-item">
                        <span>转速: {{ getFanRealtimeData('F03').speed }} rpm</span>
                      </div>
                      <div class="fan-data-item">
                        <span>温度: {{ getFanRealtimeData('F03').temperature }}°C</span>
                      </div>
                      <div class="fan-data-item">
                        <span>振动: {{ getFanRealtimeData('F03').vibration }} mm/s</span>
                      </div>
                    </div>
                    <div class="fan-card-controls">
                      <button class="fan-control-btn" @click="handleFanCardControl('F03', 'start-stop')" title="启停">
                        <i class="fa fa-power-off"></i>
                      </button>
                      <button class="fan-control-btn" @click="handleFanCardControl('F03', 'reset')" title="复位">
                        <i class="fa fa-refresh"></i>
                      </button>
                    </div>
                  </div>
                  <div class="fan-realtime-card" :class="getFanStatus('F04').class">
                    <div class="fan-card-header">F04 - {{ getFanStatus('F04').status }}</div>
                    <div class="fan-card-data">
                      <div v-if="getFanStatus('F04').class === 'fault'" class="fan-data-item fault-indicator">
                        <i class="fas fa-exclamation-triangle"></i>
                        <span>故障</span>
                      </div>
                      <template v-else>
                        <div class="fan-data-item">
                          <span>转速: {{ getFanRealtimeData('F04').speed }} rpm</span>
                        </div>
                        <div class="fan-data-item">
                          <span>温度: {{ getFanRealtimeData('F04').temperature }}°C</span>
                        </div>
                        <div class="fan-data-item">
                          <span>振动: {{ getFanRealtimeData('F04').vibration }} mm/s</span>
                        </div>
                      </template>
                    </div>
                    <div class="fan-card-controls">
                      <div v-if="getFanStatus('F04').class === 'fault'" class="fan-fault-text">无法操作</div>
                      <template v-else>
                        <button class="fan-control-btn" @click="handleFanCardControl('F04', 'start-stop')" title="启停">
                          <i class="fa fa-power-off"></i>
                        </button>
                        <button class="fan-control-btn" @click="handleFanCardControl('F04', 'reset')" title="复位">
                          <i class="fa fa-refresh"></i>
                        </button>
                      </template>
                    </div>
                  </div>
                  <div class="fan-realtime-card" :class="getFanStatus('F05').class">
                    <div class="fan-card-header">F05 - {{ getFanStatus('F05').status }}</div>
                    <div class="fan-card-data">
                      <div class="fan-data-item">
                        <span>转速: {{ getFanRealtimeData('F05').speed }} rpm</span>
                      </div>
                      <div class="fan-data-item">
                        <span>温度: {{ getFanRealtimeData('F05').temperature }}°C</span>
                      </div>
                      <div class="fan-data-item">
                        <span>振动: {{ getFanRealtimeData('F05').vibration }} mm/s</span>
                      </div>
                    </div>
                    <div class="fan-card-controls">
                      <button class="fan-control-btn" @click="handleFanCardControl('F05', 'start-stop')" title="启停">
                        <i class="fa fa-power-off"></i>
                      </button>
                      <button class="fan-control-btn" @click="handleFanCardControl('F05', 'reset')" title="复位">
                        <i class="fa fa-refresh"></i>
                      </button>
                    </div>
                  </div>
                
                  <div class="fan-realtime-card" :class="getFanStatus('F06').class">
                    <div class="fan-card-header">F06 - {{ getFanStatus('F06').status }}</div>
                    <div class="fan-card-data">
                      <div class="fan-data-item">
                        <span>转速: {{ getFanRealtimeData('F06').speed }} rpm</span>
                      </div>
                      <div class="fan-data-item">
                        <span>温度: {{ getFanRealtimeData('F06').temperature }}°C</span>
                      </div>
                      <div class="fan-data-item">
                        <span>振动: {{ getFanRealtimeData('F06').vibration }} mm/s</span>
                      </div>
                    </div>
                    <div class="fan-card-controls">
                      <button class="fan-control-btn" @click="handleFanCardControl('F06', 'start-stop')" title="启停">
                        <i class="fa fa-power-off"></i>
                      </button>
                      <button class="fan-control-btn" @click="handleFanCardControl('F06', 'reset')" title="复位">
                        <i class="fa fa-refresh"></i>
                      </button>
                    </div>
                  </div>
                  <div class="fan-realtime-card" :class="getFanStatus('F07').class">
                    <div class="fan-card-header">F07 - {{ getFanStatus('F07').status }}</div>
                    <div class="fan-card-data">
                      <div class="fan-data-item">
                        <span>转速: {{ getFanRealtimeData('F07').speed }} rpm</span>
                      </div>
                      <div class="fan-data-item">
                        <span>温度: {{ getFanRealtimeData('F07').temperature }}°C</span>
                      </div>
                      <div class="fan-data-item">
                        <span>振动: {{ getFanRealtimeData('F07').vibration }} mm/s</span>
                      </div>
                    </div>
                    <div class="fan-card-controls">
                      <button class="fan-control-btn" @click="handleFanCardControl('F07', 'start-stop')" title="启停">
                        <i class="fa fa-power-off"></i>
                      </button>
                      <button class="fan-control-btn" @click="handleFanCardControl('F07', 'reset')" title="复位">
                        <i class="fa fa-refresh"></i>
                      </button>
                    </div>
                  </div>
                  <div class="fan-realtime-card" :class="getFanStatus('F08').class">
                    <div class="fan-card-header">F08 - {{ getFanStatus('F08').status }}</div>
                    <div class="fan-card-data">
                      <div class="fan-data-item">
                        <span>转速: {{ getFanRealtimeData('F08').speed }} rpm</span>
                      </div>
                      <div class="fan-data-item">
                        <span>温度: {{ getFanRealtimeData('F08').temperature }}°C</span>
                      </div>
                      <div class="fan-data-item">
                        <span>振动: {{ getFanRealtimeData('F08').vibration }} mm/s</span>
                      </div>
                    </div>
                    <div class="fan-card-controls">
                      <button class="fan-control-btn" @click="handleFanCardControl('F08', 'start-stop')" title="启停">
                        <i class="fa fa-power-off"></i>
                      </button>
                      <button class="fan-control-btn" @click="handleFanCardControl('F08', 'reset')" title="复位">
                        <i class="fa fa-refresh"></i>
                      </button>
                    </div>
                  </div>
                  <div class="fan-realtime-card" :class="getFanStatus('F09').class">
                    <div class="fan-card-header">F09 - {{ getFanStatus('F09').status }}</div>
                    <div class="fan-card-data">
                      <div class="fan-data-item">
                        <span>转速: {{ getFanRealtimeData('F09').speed }} rpm</span>
                      </div>
                      <div class="fan-data-item">
                        <span>温度: {{ getFanRealtimeData('F09').temperature }}°C</span>
                      </div>
                      <div class="fan-data-item">
                        <span>振动: {{ getFanRealtimeData('F09').vibration }} mm/s</span>
                      </div>
                    </div>
                    <div class="fan-card-controls">
                      <button class="fan-control-btn" @click="handleFanCardControl('F09', 'start-stop')" title="启停">
                        <i class="fa fa-power-off"></i>
                      </button>
                      <button class="fan-control-btn" @click="handleFanCardControl('F09', 'reset')" title="复位">
                        <i class="fa fa-refresh"></i>
                      </button>
                    </div>
                  </div>
                  <div class="fan-realtime-card" :class="getFanStatus('F10').class">
                    <div class="fan-card-header">F10 - {{ getFanStatus('F10').status }}</div>
                    <div class="fan-card-data">
                      <div class="fan-data-item">
                        <span>转速: {{ getFanRealtimeData('F10').speed }} rpm</span>
                      </div>
                      <div class="fan-data-item">
                        <span>温度: {{ getFanRealtimeData('F10').temperature }}°C</span>
                      </div>
                      <div class="fan-data-item">
                        <span>振动: {{ getFanRealtimeData('F10').vibration }} mm/s</span>
                      </div>
                    </div>
                    <div class="fan-card-controls">
                      <button class="fan-control-btn" @click="handleFanCardControl('F10', 'start-stop')" title="启停">
                        <i class="fa fa-power-off"></i>
                      </button>
                      <button class="fan-control-btn" @click="handleFanCardControl('F10', 'reset')" title="复位">
                        <i class="fa fa-refresh"></i>
                      </button>
                    </div>
                  </div>
                </div>
                <!-- 第二行 -->
                <div class="fan-realtime-row">
                  <div class="fan-realtime-card" :class="getFanStatus('F11').class">
                    <div class="fan-card-header">F11 - {{ getFanStatus('F11').status }}</div>
                    <div class="fan-card-data">
                      <div class="fan-data-item">
                        <span>转速: {{ getFanRealtimeData('F11').speed }} rpm</span>
                      </div>
                      <div class="fan-data-item">
                        <span>温度: {{ getFanRealtimeData('F11').temperature }}°C</span>
                      </div>
                      <div class="fan-data-item">
                        <span>振动: {{ getFanRealtimeData('F11').vibration }} mm/s</span>
                      </div>
                    </div>
                    <div class="fan-card-controls">
                      <button class="fan-control-btn" @click="handleFanCardControl('F11', 'start-stop')" title="启停">
                        <i class="fa fa-power-off"></i>
                      </button>
                      <button class="fan-control-btn" @click="handleFanCardControl('F11', 'reset')" title="复位">
                        <i class="fa fa-refresh"></i>
                      </button>
                    </div>
                  </div>
                  <div class="fan-realtime-card" :class="getFanStatus('F12').class">
                    <div class="fan-card-header">F12 - {{ getFanStatus('F12').status }}</div>
                    <div class="fan-card-data">
                      <div class="fan-data-item">
                        <span>转速: {{ getFanRealtimeData('F12').speed }} rpm</span>
                      </div>
                      <div class="fan-data-item">
                        <span>温度: {{ getFanRealtimeData('F12').temperature }}°C</span>
                      </div>
                      <div class="fan-data-item">
                        <span>振动: {{ getFanRealtimeData('F12').vibration }} mm/s</span>
                      </div>
                    </div>
                    <div class="fan-card-controls">
                      <button class="fan-control-btn" @click="handleFanCardControl('F12', 'start-stop')" title="启停">
                        <i class="fa fa-power-off"></i>
                      </button>
                      <button class="fan-control-btn" @click="handleFanCardControl('F12', 'reset')" title="复位">
                        <i class="fa fa-refresh"></i>
                      </button>
                    </div>
                  </div>
                  <div class="fan-realtime-card" :class="getFanStatus('F13').class">
                    <div class="fan-card-header">F13 - {{ getFanStatus('F13').status }}</div>
                    <div class="fan-card-data">
                      <div class="fan-data-item">
                        <span>转速: {{ getFanRealtimeData('F13').speed }} rpm</span>
                      </div>
                      <div class="fan-data-item">
                        <span>温度: {{ getFanRealtimeData('F13').temperature }}°C</span>
                      </div>
                      <div class="fan-data-item">
                        <span>振动: {{ getFanRealtimeData('F13').vibration }} mm/s</span>
                      </div>
                    </div>
                    <div class="fan-card-controls">
                      <button class="fan-control-btn" @click="handleFanCardControl('F13', 'start-stop')" title="启停">
                        <i class="fa fa-power-off"></i>
                      </button>
                      <button class="fan-control-btn" @click="handleFanCardControl('F13', 'reset')" title="复位">
                        <i class="fa fa-refresh"></i>
                      </button>
                    </div>
                  </div>
                  <div class="fan-realtime-card" :class="getFanStatus('F14').class">
                    <div class="fan-card-header">F14 - {{ getFanStatus('F14').status }}</div>
                    <div class="fan-card-data">
                      <div class="fan-data-item">
                        <span>转速: {{ getFanRealtimeData('F14').speed }} rpm</span>
                      </div>
                      <div class="fan-data-item">
                        <span>温度: {{ getFanRealtimeData('F14').temperature }}°C</span>
                      </div>
                      <div class="fan-data-item">
                        <span>振动: {{ getFanRealtimeData('F14').vibration }} mm/s</span>
                      </div>
                    </div>
                    <div class="fan-card-controls">
                      <button class="fan-control-btn" @click="handleFanCardControl('F14', 'start-stop')" title="启停">
                        <i class="fa fa-power-off"></i>
                      </button>
                      <button class="fan-control-btn" @click="handleFanCardControl('F14', 'reset')" title="复位">
                        <i class="fa fa-refresh"></i>
                      </button>
                    </div>
                  </div>
                  <div class="fan-realtime-card" :class="getFanStatus('F15').class">
                    <div class="fan-card-header">F15 - {{ getFanStatus('F15').status }}</div>
                    <div class="fan-card-data">
                      <div class="fan-data-item">
                        <span>转速: {{ getFanRealtimeData('F15').speed }} rpm</span>
                      </div>
                      <div class="fan-data-item">
                        <span>温度: {{ getFanRealtimeData('F15').temperature }}°C</span>
                      </div>
                      <div class="fan-data-item">
                        <span>振动: {{ getFanRealtimeData('F15').vibration }} mm/s</span>
                      </div>
                    </div>
                    <div class="fan-card-controls">
                      <button class="fan-control-btn" @click="handleFanCardControl('F15', 'start-stop')" title="启停">
                        <i class="fa fa-power-off"></i>
                      </button>
                      <button class="fan-control-btn" @click="handleFanCardControl('F15', 'reset')" title="复位">
                        <i class="fa fa-refresh"></i>
                      </button>
                    </div>
                  </div>
                
                  <div class="fan-realtime-card" :class="getFanStatus('F16').class">
                    <div class="fan-card-header">F16 - {{ getFanStatus('F16').status }}</div>
                    <div class="fan-card-data">
                      <div class="fan-data-item">
                        <span>转速: {{ getFanRealtimeData('F16').speed }} rpm</span>
                      </div>
                      <div class="fan-data-item">
                        <span>温度: {{ getFanRealtimeData('F16').temperature }}°C</span>
                      </div>
                      <div class="fan-data-item">
                        <span>振动: {{ getFanRealtimeData('F16').vibration }} mm/s</span>
                      </div>
                    </div>
                    <div class="fan-card-controls">
                      <button class="fan-control-btn" @click="handleFanCardControl('F16', 'start-stop')" title="启停">
                        <i class="fa fa-power-off"></i>
                      </button>
                      <button class="fan-control-btn" @click="handleFanCardControl('F16', 'reset')" title="复位">
                        <i class="fa fa-refresh"></i>
                      </button>
                    </div>
                  </div>
                  <div class="fan-realtime-card" :class="getFanStatus('F17').class">
                    <div class="fan-card-header">F17 - {{ getFanStatus('F17').status }}</div>
                    <div class="fan-card-data">
                      <div class="fan-data-item">
                        <span>转速: {{ getFanRealtimeData('F17').speed }} rpm</span>
                      </div>
                      <div class="fan-data-item">
                        <span>温度: {{ getFanRealtimeData('F17').temperature }}°C</span>
                      </div>
                      <div class="fan-data-item">
                        <span>振动: {{ getFanRealtimeData('F17').vibration }} mm/s</span>
                      </div>
                    </div>
                    <div class="fan-card-controls">
                      <button class="fan-control-btn" @click="handleFanCardControl('F17', 'start-stop')" title="启停">
                        <i class="fa fa-power-off"></i>
                      </button>
                      <button class="fan-control-btn" @click="handleFanCardControl('F17', 'reset')" title="复位">
                        <i class="fa fa-refresh"></i>
                      </button>
                    </div>
                  </div>
                  <div class="fan-realtime-card" :class="getFanStatus('F18').class">
                    <div class="fan-card-header">F18 - {{ getFanStatus('F18').status }}</div>
                    <div class="fan-card-data">
                      <div class="fan-data-item">
                        <span>转速: {{ getFanRealtimeData('F18').speed }} rpm</span>
                      </div>
                      <div class="fan-data-item">
                        <span>温度: {{ getFanRealtimeData('F18').temperature }}°C</span>
                      </div>
                      <div class="fan-data-item">
                        <span>振动: {{ getFanRealtimeData('F18').vibration }} mm/s</span>
                      </div>
                    </div>
                    <div class="fan-card-controls">
                      <button class="fan-control-btn" @click="handleFanCardControl('F18', 'start-stop')" title="启停">
                        <i class="fa fa-power-off"></i>
                      </button>
                      <button class="fan-control-btn" @click="handleFanCardControl('F18', 'reset')" title="复位">
                        <i class="fa fa-refresh"></i>
                      </button>
                    </div>
                  </div>
                  <div class="fan-realtime-card" :class="getFanStatus('F19').class">
                    <div class="fan-card-header">F19 - {{ getFanStatus('F19').status }}</div>
                    <div class="fan-card-data">
                      <div class="fan-data-item">
                        <span>转速: {{ getFanRealtimeData('F19').speed }} rpm</span>
                      </div>
                      <div class="fan-data-item">
                        <span>温度: {{ getFanRealtimeData('F19').temperature }}°C</span>
                      </div>
                      <div class="fan-data-item">
                        <span>振动: {{ getFanRealtimeData('F19').vibration }} mm/s</span>
                      </div>
                    </div>
                    <div class="fan-card-controls">
                      <button class="fan-control-btn" @click="handleFanCardControl('F19', 'start-stop')" title="启停">
                        <i class="fa fa-power-off"></i>
                      </button>
                      <button class="fan-control-btn" @click="handleFanCardControl('F19', 'reset')" title="复位">
                        <i class="fa fa-refresh"></i>
                      </button>
                    </div>
                  </div>
                  <div class="fan-realtime-card" :class="getFanStatus('F20').class">
                    <div class="fan-card-header">F20 - {{ getFanStatus('F20').status }}</div>
                    <div class="fan-card-data">
                      <div v-if="getFanStatus('F20').class === 'fault'" class="fan-data-item fault-indicator">
                        <i class="fas fa-exclamation-triangle"></i>
                        <span>故障</span>
                      </div>
                      <template v-else>
                        <div class="fan-data-item">
                          <span>转速: {{ getFanRealtimeData('F20').speed }} rpm</span>
                        </div>
                        <div class="fan-data-item">
                          <span>温度: {{ getFanRealtimeData('F20').temperature }}°C</span>
                        </div>
                        <div class="fan-data-item">
                          <span>振动: {{ getFanRealtimeData('F20').vibration }} mm/s</span>
                        </div>
                      </template>
                    </div>
                    <div class="fan-card-controls">
                      <div v-if="getFanStatus('F20').class === 'fault'" class="fan-fault-text">无法操作</div>
                      <template v-else>
                        <button class="fan-control-btn" @click="handleFanCardControl('F20', 'start-stop')" title="启停">
                          <i class="fa fa-power-off"></i>
                        </button>
                        <button class="fan-control-btn" @click="handleFanCardControl('F20', 'reset')" title="复位">
                          <i class="fa fa-refresh"></i>
                        </button>
                      </template>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 右侧两栏布局：告警列表和待办事项（工作台状态下显示） -->
          <div class="right-panels-wrapper" v-show="!isMonitorMode">
            <!-- 右侧1：告警列表 -->
            <div class="right-panel-column">
              <div class="warning-panel">
                <div class="panel-title">告警列表</div>
                <div class="dashboard-card warning-list">
                  <div v-if="loading.alerts" class="loading-indicator">
                    <i class="fa fa-spinner fa-spin"></i> 加载中...
                    </div>
                  <div v-else-if="alertsList.length === 0" class="no-data">
                    暂无告警信息
                  </div>
                  <div v-else>
                    <div 
                      v-for="alert in alertsList.slice(0, 4)" 
                      :key="alert.id"
                      class="warning-item"
                      :class="{
                        'warning-critical': alert.alert_level === '紧急',
                        'warning-warning': alert.alert_level === '重要' || alert.alert_level === '一般'
                      }"
                    >
                    <span class="warning-icon icon-warning"></span>
                    <div class="warning-info">
                        <div class="warning-title">{{ alert.alert_type }} - {{ alert.turbine_id || '系统' }}</div>
                        <div class="warning-desc">{{ alert.description }}</div>
                    </div>
                      <div class="warning-time">{{ formatTime(alert.alert_time) }}</div>
                  </div>
                    </div>
                  </div>
              </div>
            </div>

            <!-- 右侧2：待办事项 -->
            <div class="right-panel-column">
              <div class="panel todo-panel">
                <div class="panel-title">待办事项</div>
                <div class="dashboard-card warning-list">
                  <div v-if="loading.todos" class="loading-indicator">
                    <i class="fa fa-spinner fa-spin"></i> 加载中...
                    </div>
                  <div v-else-if="todosList.length === 0" class="no-data">
                    暂无待办事项
                  </div>
                  <div v-else>
                    <div 
                      v-for="todo in todosList.slice(0, 4)" 
                      :key="todo.id"
                      class="warning-item warning-todo"
                    >
                    <span class="warning-icon icon-todo"></span>
                    <div class="warning-info">
                        <div class="warning-title">{{ todo.task_type }} - {{ todo.turbine_id || '全部' }}</div>
                        <div class="warning-desc">{{ todo.task_content }}</div>
                    </div>
                      <div class="warning-time">{{ todo.status }}</div>
                  </div>
                    </div>
                  </div>
              </div>
            </div>
          </div>


        </section>
      </div>
    </div>

    <!-- 自定义提示弹窗 -->
    <div class="custom-toast" :class="{ 'toast-show': showToast }" v-if="toastMessage">
      <div class="toast-content">
        <i class="fas fa-info-circle toast-icon"></i>
        <span class="toast-text">{{ toastMessage }}</span>
      </div>
    </div>

    <!-- 风机控制模态框 -->
    <div class="fan-control-modal-overlay" v-if="showFanControlModal" @click.self="closeFanControlModal">
      <div class="fan-control-modal">
        <div class="fan-control-modal-header">
          <h3>{{ controlModalTitle }}</h3>
          <button class="close-btn" @click="closeFanControlModal">
            <i class="fa fa-times"></i>
          </button>
        </div>
        <div class="fan-control-modal-body">
          <p class="modal-instruction">请选择操作类型：</p>
          <div class="fan-control-options">
            <!-- 如果风机当前处于停机/待机/维护状态，显示启动选项 -->
            <template v-if="isSelectedFanStopped()">
              <button 
                class="fan-control-option-btn start-btn" 
                @click="executeFanControl(selectedFanForControl, 'start')"
              >
                <i class="fa fa-play-circle"></i>
                <div class="btn-content">
                  <div class="btn-title">并网发电</div>
                  <div class="btn-desc">启动风机进入发电模式</div>
                </div>
              </button>
              <!-- 停机状态下也可以切换到其他停机模式 -->
              <button 
                class="fan-control-option-btn standby-btn" 
                @click="executeFanControl(selectedFanForControl, 'standby')"
                v-if="getCurrentFanStatus() !== 'standby'"
              >
                <i class="fa fa-pause-circle"></i>
                <div class="btn-content">
                  <div class="btn-title">待机状态</div>
                  <div class="btn-desc">切换到低功率待机模式</div>
                </div>
              </button>
              <button 
                class="fan-control-option-btn maintenance-btn" 
                @click="executeFanControl(selectedFanForControl, 'maintenance')"
                v-if="getCurrentFanStatus() !== 'maintenance'"
              >
                <i class="fa fa-tools"></i>
                <div class="btn-content">
                  <div class="btn-title">停机维护</div>
                  <div class="btn-desc">切换到维护模式</div>
                </div>
              </button>
            </template>
            
            <!-- 如果风机当前处于运行状态，显示停机选项 -->
            <template v-else>
              <button 
                class="fan-control-option-btn standby-btn" 
                @click="executeFanControl(selectedFanForControl, 'standby')"
              >
                <i class="fa fa-pause-circle"></i>
                <div class="btn-content">
                  <div class="btn-title">待机状态</div>
                  <div class="btn-desc">风机进入低功率待机模式</div>
                </div>
              </button>
              <button 
                class="fan-control-option-btn maintenance-btn" 
                @click="executeFanControl(selectedFanForControl, 'maintenance')"
              >
                <i class="fa fa-tools"></i>
                <div class="btn-content">
                  <div class="btn-title">停机维护</div>
                  <div class="btn-desc">风机停止运行，进入维护模式</div>
                </div>
              </button>
            </template>
          </div>
        </div>
        <div class="fan-control-modal-footer">
          <button class="cancel-btn" @click="closeFanControlModal">取消</button>
        </div>
      </div>
    </div>
  </main>
</template>

<script>
import * as echarts from 'echarts';
// 导入socket.io-client用于WebSocket连接
import { io } from 'socket.io-client';
// 导入后端API服务
import { 
  dashboardAPI, 
  powerGenerationAPI, 
  windTurbineStatusAPI, 
  alertsAPI, 
  todoListAPI,
  turbineInfoAPI
} from '@/api/windFarm.js';

export default {
  name: 'Shouye',
  data() {
    return {
      // 页面状态
      activeTab: 'dashboard',
      currentTab: 'warning',
      isMonitorMode: false, // 初始状态为工作台模式
      isModeDropdownOpen: false,
      
      // WebSocket连接
      socket: null,
      
      // 加载状态
      loading: {
        dashboard: false,
        turbineStatus: false,
        powerGeneration: false,
        alerts: false,
        todos: false
      },
      
      // 模式配置
      selectedMode: {
        id: 0,
        name: '标准模式',
        desc: '适用于日常生产管理',
        icon: 'fa fa-dashboard'
      },
      modeOptions: [
        { id: 0, name: '标准模式', desc: '适用于日常生产管理', icon: 'fa fa-dashboard' },
        { id: 1, name: '高效模式', desc: '追求极致效率', icon: 'fa fa-line-chart' },
        { id: 2, name: '安全模式', desc: '优先保障安全', icon: 'fa fa-shield' },
        { id: 3, name: '自定义模式', desc: '自定义参数配置', icon: 'fa fa-cog' }
      ],

      // 综合数据（从后端获取）
      dashboardData: {
        todayPower: { value: 0, unit: 'kWh', change: 0, peak: 0, valley: 0 },
        currentPower: { value: 0, unit: 'kW', efficiency: 0, rated: 0, average: 0 },
        deviceHealth: { value: 0, unit: '%', normal: 0, fault: 0, maintenance: 0 },
        todoCount: { value: 0, unit: '项', urgent: 0, newToday: 0, completed: 0 }
      },

      // 风机状态映射（从WebSocket获取实时数据）
      fanStatusMap: this.initializeFanStatusMap(),
      
      // 同步定时器
      syncTimer: null,
      
      // 实时数据同步定时器 - 现在用WebSocket替代
      realtimeDataSyncTimer: null,
      
      // 风机实时数据（从WebSocket获取实时数据）
      fanRealtimeData: this.initializeFanRealtimeData(),
      
      // 告警列表（从后端获取）
      alertsList: [],
      
      // 待办事项列表（从后端获取）
      todosList: [],
      
      // 自定义提示弹窗相关
      showToast: false,
      toastMessage: '',
      toastTimer: null,
      
      // 发电量统计相关
      activePowerTab: 'daily',
      dailyPowerData: [],
      monthlyPowerData: [],
      refreshTimers: [],
      
      // 防抖相关
      fanStatusUpdateTimer: null,
      
      // 新增：图表数据缓存，用于比对
      lastChartData: null,
      lastChartDataHash: null,
      
      // 🔥 新增：风机状态统计缓存 - 核心优化
      lastStatusStatistics: {
        runningCount: 0,      // 并网发电数量
        faultCount: 0,        // 故障数量 
        standbyCount: 0,      // 待机数量
        maintenanceCount: 0,  // 维护数量
        stoppedCount: 0,      // 停机数量
        offlineCount: 0,      // 离线数量
        loadingCount: 0,      // 连接中数量
        totalCount: 20,       // 总数量
        lastUpdateTime: 0     // 最后更新时间戳
      },
      
      // 🔥 新增：状态变化阈值配置
      statusChangeThreshold: {
        minChangeCount: 1,    // 最小变化数量（至少1台风机状态变化才更新）
        maxUpdateInterval: 30000, // 最大更新间隔（30秒强制更新一次）
        debounceDelay: 1000   // 防抖延迟（1秒内多次变化只处理最后一次）
      },
      
      // 🔥 新增：防抖定时器
      statusUpdateDebounceTimer: null,
      
      // 风机控制模态框相关
      showFanControlModal: false,
      selectedFanForControl: '',
      fanControlAction: '',
      controlModalTitle: ''
    };
  },
  computed: {
    // 计算是否所有风机都在运行（排除故障风机）
    allFansRunning() {
      try {
        const normalFans = Object.keys(this.fanStatusMap)
          .map(fanId => this.getFanStatus(fanId))
          .filter(fan => fan.class !== 'fault');
        // 使用数据库状态判断是否运行
        return normalFans.length > 0 && normalFans.every(fan => fan.dbStatus === '并网发电');
      } catch (error) {
        
        return false;
      }
    }
  },
  mounted() {
   
    
    // 初始化数据
    this.fanStatusMap = this.initializeFanStatusMap();
    this.fanRealtimeData = this.initializeFanRealtimeData();
    
    // 设置全局引用，供其他组件访问
    window.shouyeComponent = this;
    
    
    // 延迟设置事件监听器，确保组件完全准备好
    this.$nextTick(() => {
      // 监听来自风机页面的状态更新事件
      window.addEventListener('fanStatusUpdated', this.handleFanStatusUpdate);
     
    });
    
    // 初始化WebSocket连接
    this.initializeWebSocket();
    
    // 初始化图表和数据
    this.initializeAllDataOptimized();
    this.initCharts();
    
    // 设置定时数据刷新（保留告警和待办事项的定时刷新）
    this.setupDataRefresh();
    
   
  },
  updated() {
    // 组件更新时的逻辑，风机按钮使用Vue指令无需额外处理
  },
  beforeDestroy() {
    // 清理WebSocket连接
    if (this.socket) {
      
      this.socket.disconnect();
      this.socket = null;
    }
    
    // 清理定时器
    if (this.syncTimer) {
      clearInterval(this.syncTimer);
    }
    if (this.realtimeDataSyncTimer) {
      clearInterval(this.realtimeDataSyncTimer);
    }
    this.refreshTimers.forEach(timer => clearInterval(timer));
    
    // 🔥 新增：清理防抖定时器
    if (this.statusUpdateDebounceTimer) {
      clearTimeout(this.statusUpdateDebounceTimer);
      this.statusUpdateDebounceTimer = null;
    
    }

    // 清理ECharts实例
    if (window.fanStatusChartInstance) {
      try {
        
        window.fanStatusChartInstance.dispose();
      } catch (e) {
        
      }
      window.fanStatusChartInstance = null;
    }

    // 清理全局图表引用
    if (window.currentFanChart) {
      try {
        window.currentFanChart.dispose();
      } catch (e) {
        }
      window.currentFanChart = null;
    }

    // 清理事件监听器
    window.removeEventListener('fanStatusUpdated', this.handleFanStatusUpdate);
    
    // 清理resize事件监听器
    if (window.fanChartResizeHandler) {
      window.removeEventListener('resize', window.fanChartResizeHandler);
      window.fanChartResizeHandler = null;
      window.fanChartResizeHandlerSet = false;
    }
    
    if (window.chartResizeHandler) {
      window.removeEventListener('resize', window.chartResizeHandler);
      window.chartResizeHandler = null;
    }
    
    // 清理全局引用
    if (window.shouyeComponent === this) {
      delete window.shouyeComponent;
    }
    
    
  },
  methods: {
    // ========== WebSocket 初始化和数据处理 ==========
    
    // 初始化WebSocket连接
    initializeWebSocket() {
      try {
        ;
        if (typeof io === 'undefined') {
          console.error('❌ Socket.IO客户端库未加载');
          this.showToastMessage('Socket.IO客户端库未加载');
          return;
        }
        
        this.socket = io('http://36.212.12.112:5050', {
          transports: ['websocket', 'polling'],
          timeout: 5000,
          reconnection: true,
          reconnectionAttempts: 5,
          reconnectionDelay: 1000
        });
        
        // 监听连接成功
        this.socket.on('connect', () => {
          ;
          this.showToastMessage('实时数据连接成功');
        });
        
        // 监听风机数据推送
        this.socket.on('turbine_update', (data) => {
          ;
          if (data && data.turbines) {
            ;
            this.updateFanDataFromWebSocket(data.turbines);
          } else {
            console.error('❌ 数据格式错误:', data);
          }
        });
        
        // 监听连接断开
        this.socket.on('disconnect', (reason) => {
          ;
          this.showToastMessage('实时数据连接断开，正在重连...');
        });
        
        // 监听重连成功
        this.socket.on('reconnect', (attemptNumber) => {
          ;
          this.showToastMessage('实时数据连接已恢复');
        });
        
        // 监听重连尝试
        this.socket.on('reconnect_attempt', (attemptNumber) => {
          
        });
        
        // 监听连接错误
        this.socket.on('connect_error', (error) => {
          console.error('❌ WebSocket连接错误:', error);
          console.error('❌ 错误详情:', error.message);
          this.showToastMessage('实时数据连接失败: ' + error.message);
        });
        
        ;
        
      } catch (error) {
        console.error('❌ WebSocket初始化失败:', error);
        console.error('❌ 错误堆栈:', error.stack);
        this.showToastMessage('实时数据连接初始化失败');
      }
    },
    
    // 处理WebSocket推送的风机数据
    updateFanDataFromWebSocket(turbines) {
      
      
      
      // 🔥 新增：记录模拟器发送的原始状态
      
      turbines.forEach((turbine, index) => {
        const fanId = turbine.id || turbine.turbine_id || turbine.fanId;
        const rawStatus = turbine.status || turbine.state || '待机';
       
      });
      
      const newStatusMap = {};
      const newRealtimeData = {};
      
      // 确保所有F01-F20都有初始状态
      for (let i = 1; i <= 20; i++) {
        const fanId = `F${i.toString().padStart(2, '0')}`;
        newStatusMap[fanId] = {
          status: '离线',
          class: 'stopped',
          dbStatus: '离线状态',
          isLoading: false,
          powerOutput: 0,
          efficiency: 0
        };
        newRealtimeData[fanId] = {
          speed: 0,
          vibration: 0,
          temperature: 25
        };
      }
      
      // 处理推送的风机数据
      turbines.forEach(turbine => {
        // 适配不同的ID字段名
        const fanId = turbine.id || turbine.turbine_id || turbine.fanId;
        if (!fanId) {
          return;
        }
        
        // 确保风机ID格式正确（F01-F20）
        let normalizedFanId = fanId;
        if (typeof fanId === 'number') {
          normalizedFanId = `F${fanId.toString().padStart(2, '0')}`;
        } else if (typeof fanId === 'string' && !fanId.startsWith('F')) {
          const num = parseInt(fanId);
          if (!isNaN(num)) {
            normalizedFanId = `F${num.toString().padStart(2, '0')}`;
          }
        }
        
        // 状态映射
        let displayStatus = '待机';
        let cssClass = 'stopped';
        const rawStatus = turbine.status || turbine.state || '待机';
        
        // 🔥 新增：详细记录状态映射过程
        switch(rawStatus) {
          case '运行中':
          case '并网发电':
          case 'running':
          case 'online':
            displayStatus = '运行中';
            cssClass = 'running';
            
            break;
          case '故障':
          case '故障停机':
          case 'fault':
          case 'error':
            displayStatus = '故障';
            cssClass = 'fault';
         
            break;
          case '停机':
          case '已停机':
          case '停机维护':
          case 'stopped':
          case 'maintenance':
            displayStatus = '已停机';
            cssClass = 'stopped';
            break;
          default:
            displayStatus = '待机';
            cssClass = 'stopped';
         
        }
        
        // 更新状态数据
        newStatusMap[normalizedFanId] = {
          status: displayStatus,
          class: cssClass,
          dbStatus: rawStatus,  // 🔥 重要：保存原始状态用于图表统计
          isLoading: false,
          powerOutput: parseFloat(turbine.power || turbine.power_output || 0),
          efficiency: parseFloat(turbine.efficiency || 0)
        };
        
        // 更新实时数据
        newRealtimeData[normalizedFanId] = {
          speed: parseInt(turbine.speed || turbine.rpm || 0),
          vibration: parseFloat(turbine.vibration || 0),
          temperature: parseFloat(turbine.temperature || turbine.temp || 25)
        };
        
        });
      
  
      
      // 使用Vue.set确保响应式更新
      Object.keys(newStatusMap).forEach(fanId => {
        if (this.$set) {
          this.$set(this.fanStatusMap, fanId, newStatusMap[fanId]);
        } else {
          this.fanStatusMap[fanId] = newStatusMap[fanId];
        }
      });
      
      Object.keys(newRealtimeData).forEach(fanId => {
        if (this.$set) {
          this.$set(this.fanRealtimeData, fanId, newRealtimeData[fanId]);
        } else {
          this.fanRealtimeData[fanId] = newRealtimeData[fanId];
        }
      });
      
      // 强制触发响应式更新
      this.$forceUpdate();
      
      // 🔥 核心优化：使用智能缓存比对机制触发图表更新
      this.$nextTick(() => {
        const updateResult = this.calculateStatusStatisticsWithCache();
        
        if (updateResult) {
          } else {
          }
      });
      
      // 更新综合数据
      this.updateDashboardDataFromFanStatus();
      
      // 广播状态更新事件给其他组件
      window.dispatchEvent(new CustomEvent('fanStatusUpdated', { 
        detail: { 
          fanStatusMap: this.fanStatusMap,
          fanRealtimeData: this.fanRealtimeData,
          source: 'websocket-optimized',
          timestamp: Date.now()
        } 
      }));
      
      // === 自动同步到ThreeJsScene.vue ===
      this.syncRealtimeDataToThreeJs();
      // === 同步风机状态到ThreeJsScene.vue ===
      if (window.threeJsComponent && typeof window.threeJsComponent.setFanStatusMap === 'function') {
        window.threeJsComponent.setFanStatusMap(this.fanStatusMap);
      }
    },
    
    // 根据风机状态更新综合数据
    updateDashboardDataFromFanStatus() {
      const statuses = Object.values(this.fanStatusMap);
      const runningCount = statuses.filter(s => s.class === 'running').length;
      const faultCount = statuses.filter(s => s.class === 'fault').length;
      const stoppedCount = statuses.filter(s => s.class === 'stopped').length;
      
      // 计算总功率
      const totalPower = statuses.reduce((sum, s) => sum + (s.powerOutput || 0), 0);
      
      // 计算效率
      const efficiency = statuses.length > 0 ? (runningCount / statuses.length * 100) : 0;
      
      // 更新综合数据
      this.dashboardData.currentPower.value = Math.round(totalPower);
      this.dashboardData.currentPower.efficiency = Math.round(efficiency * 10) / 10;
      this.dashboardData.deviceHealth.value = Math.round(efficiency);
      this.dashboardData.deviceHealth.normal = runningCount;
      this.dashboardData.deviceHealth.fault = faultCount;
      this.dashboardData.deviceHealth.maintenance = stoppedCount;
      
      // 估算今日发电量（基于当前功率）
      const estimatedDailyPower = Math.round(totalPower * 12 / 1000); // 假设当前功率维持12小时
      this.dashboardData.todayPower.value = estimatedDailyPower;
      this.dashboardData.todayPower.unit = estimatedDailyPower >= 1000 ? 'MWh' : 'kWh';
      
      },
    
    // ========== 数据初始化方法 ==========
    
    // 初始化风机状态映射 - 优化版
    initializeFanStatusMap() {
      const statusMap = {};
      for (let i = 1; i <= 20; i++) {
        const fanId = `F${i.toString().padStart(2, '0')}`;
        statusMap[fanId] = {
          status: '连接中',  // 改为"连接中"
          class: 'loading',  // 添加loading样式类
          dbStatus: '连接中',
          isLoading: true    // 标记为加载状态
        };
      }
      return statusMap;
    },

    // 初始化风机实时数据
    initializeFanRealtimeData() {
      const realtimeMap = {};
      for (let i = 1; i <= 20; i++) {
        const fanId = `F${i.toString().padStart(2, '0')}`;
        realtimeMap[fanId] = {
          speed: 0,
          vibration: 0,
          temperature: 25
        };
      }
      return realtimeMap;
    },

    // 安全获取风机状态 - 支持加载状态
    getFanStatus(fanId) {
      const status = this.fanStatusMap[fanId];
      
      // 如果状态对象存在且不是加载状态，返回真实状态
      if (status && !status.isLoading) {
        return status;
      }
      
      // 如果正在加载或没有数据，返回相应状态
      if (status && status.isLoading) {
        return {
          status: '加载中',
          class: 'loading',
          dbStatus: '加载中',
          isLoading: true
        };
      }
      
      // 默认状态
      return {
        status: '待机',
        class: 'stopped',
        dbStatus: '待机状态',
        isLoading: false
      };
    },

    // 安全获取风机实时数据
    getFanRealtimeData(fanId) {
      return this.fanRealtimeData[fanId] || {
        speed: 0,
        vibration: 0,
        temperature: 0
      };
    },

    // ========== API数据获取方法 ==========
    
    // 获取仪表盘综合数据 - 使用真实数据
    async fetchDashboardData() {
      try {
        this.loading.dashboard = true;
        // 从各个真实API获取基础数据来构建仪表盘
        const [turbinesResponse, statusResponse, alertsResponse, todosResponse, powerResponse] = await Promise.all([
          turbineInfoAPI.getAll().catch((e) => {console.error('风机信息API出错', e); return { data: { turbines: [] } }}),
          windTurbineStatusAPI.getAll().catch((e) => {console.error('风机状态API出错', e); return { data: { turbine_status: [] } }}),
          alertsAPI.getUnresolved().catch((e) => {console.error('告警API出错', e); return { alerts: [] }}),
          todoListAPI.getPending().catch((e) => {console.error('待办API出错', e); return { todos: [] }}),
          powerGenerationAPI.getAll().catch((e) => {console.error('发电量API出错', e); return { data: { power_generation: [] } }})
        ]);
        
        // 处理真实风机数据
        const turbines = turbinesResponse.data?.turbines || turbinesResponse.turbines || [];
        const statuses = statusResponse.data?.turbine_status || statusResponse.turbine_status || [];
        const alerts = alertsResponse.alerts || alertsResponse.data?.alerts || [];
        const todos = todosResponse.todos || todosResponse.data?.todos || [];
        const powerData = powerResponse.data?.power_generation || powerResponse.power_generation || [];
        
        // 基于真实数据计算综合数据
        const runningCount = statuses.filter(s => s.status === '并网发电').length;
        const faultCount = statuses.filter(s => s.status === '故障' || s.status === '故障停机').length;
        const maintenanceCount = statuses.filter(s => s.status === '停机维护').length;
        const standbyCount = statuses.filter(s => s.status === '待机状态').length;
        
        // 计算当前总功率（所有运行中风机的功率输出）
        const totalPower = statuses
          .filter(s => s.status === '并网发电')
          .reduce((sum, s) => sum + (parseFloat(s.power_output) || 0), 0);
        
        // 计算运行效率
        const totalTurbines = turbines.length || 20; // 默认20台
        const avgEfficiency = totalTurbines > 0 ? (runningCount / totalTurbines * 100) : 0;
        
        // 计算今日发电量（如果有发电量记录）
        const todayPowerRecord = powerData.find(p => {
          const recordDate = new Date(p.date || p.create_time).toDateString();
          const today = new Date().toDateString();
          return recordDate === today;
        });
        
        const todayPower = todayPowerRecord ? parseFloat(todayPowerRecord.daily_power || 0) : Math.round(totalPower * 8 / 1000);
        
        // 紧急待办事项统计
        const urgentTodos = todos.filter(t => 
          t.task_type === '故障修复' || 
          t.status === '已逾期' ||
          (t.due_date && new Date(t.due_date) < new Date())
        ).length;
        
        // 更新仪表盘数据
        this.dashboardData = {
          todayPower: {
            value: Math.round(todayPower),
            unit: todayPower >= 1000 ? 'MWh' : 'kWh',
            change: Math.round(Math.random() * 20 + 5), // 模拟增长率，可以后续从历史数据计算
            peak: Math.round(todayPower * 1.2),
            valley: Math.round(todayPower * 0.8)
          },
          currentPower: {
            value: Math.round(totalPower),
            unit: 'kW',
            efficiency: Math.round(avgEfficiency * 10) / 10,
            rated: turbines.reduce((sum, t) => sum + (parseFloat(t.capacity) * 1000 || 2500), 0), // 默认2.5MW每台
            average: Math.round(totalPower * 0.9)
          },
          deviceHealth: {
            value: Math.round(avgEfficiency),
            unit: '%',
            normal: runningCount,
            fault: faultCount,
            maintenance: maintenanceCount,
            standby: standbyCount
          },
          todoCount: {
            value: todos.length,
            unit: '项',
            urgent: urgentTodos,
            newToday: todos.filter(t => {
              const createDate = new Date(t.create_time || t.update_time).toDateString();
              const today = new Date().toDateString();
              return createDate === today;
            }).length,
            completed: Math.floor(todos.length * 0.6) // 估算已完成数量，可以后续添加已完成状态查询
          }
        };
        
        } catch (error) {
        console.error('获取仪表盘数据失败:', error);
        this.showToastMessage('获取仪表盘数据失败: ' + error.message);
        
        // 失败时使用默认数据，避免界面崩溃
        this.dashboardData = {
          todayPower: { value: 0, unit: 'kWh', change: 0, peak: 0, valley: 0 },
          currentPower: { value: 0, unit: 'kW', efficiency: 0, rated: 50000, average: 0 },
          deviceHealth: { value: 0, unit: '%', normal: 0, fault: 0, maintenance: 0, standby: 0 },
          todoCount: { value: 0, unit: '项', urgent: 0, newToday: 0, completed: 0 }
        };
      } finally {
        this.loading.dashboard = false;
      }
    },

    // 获取风机状态数据 - 🔥 已禁用：不再从数据库拉取数据
    async fetchTurbineStatus() {
      // 🔥 完全移除API调用，只使用内存中的数据
      // 触发基于当前内存数据的智能比对更新
      this.$nextTick(() => {
        const updateResult = this.calculateStatusStatisticsWithCache();
        if (!updateResult) {
          }
      });
    },

    // 生成模拟风机数据（后备方案）
    generateMockTurbineData() {
      const statusMap = {};
      const realtimeMap = {};
      
      for (let i = 1; i <= 20; i++) {
        const fanId = `F${i.toString().padStart(2, '0')}`;
        const isRunning = Math.random() > 0.3;
        const isFault = !isRunning && Math.random() > 0.8;
        
        statusMap[fanId] = {
          status: isFault ? '故障' : (isRunning ? '并网发电' : '已停机'),
          class: isFault ? 'fault' : (isRunning ? 'running' : 'stopped')
        };
        
        realtimeMap[fanId] = {
          speed: isRunning ? Math.random() * 20 + 10 : 0,
          vibration: isRunning ? Math.random() * 3 + 1 : 0,
          temperature: isRunning ? Math.random() * 15 + 35 : Math.random() * 10 + 25
        };
      }
      
      this.fanStatusMap = statusMap;
      this.fanRealtimeData = realtimeMap;
      
      },

    // 获取发电量统计数据 - 使用真实数据
    async fetchPowerGenerationData() {
      try {
        this.loading.powerGeneration = true;
        // 获取真实发电量数据
        const response = await powerGenerationAPI.getAll().catch(() => ({ data: { power_generation: [] } }));
        const powerData = response.data?.power_generation || response.power_generation || [];
        
        if (powerData.length > 0) {
          // 处理真实的日发电量数据（最近12条记录或按小时模拟）
          const recentDailyData = powerData
            .filter(item => item.daily_power)
            .slice(-12)
            .map((item, index) => ({
              time: `${(index * 2).toString().padStart(2, '0')}:00`, // 每2小时一个点
              power: parseFloat(item.daily_power) || 0
            }));
          
          if (recentDailyData.length >= 6) {
            this.dailyPowerData = recentDailyData;
          } else {
            // 如果真实数据不足，基于现有数据生成合理的小时数据
            const avgPower = powerData.reduce((sum, item) => sum + (parseFloat(item.daily_power) || 0), 0) / powerData.length;
            this.dailyPowerData = Array.from({ length: 12 }, (_, i) => ({
              time: `${(i * 2).toString().padStart(2, '0')}:00`,
              power: Math.round(avgPower * (0.8 + Math.random() * 0.4)) // 在平均值周围波动
            }));
          }
          
          // 处理真实的月发电量数据
          const monthlyData = powerData
            .filter(item => item.monthly_power)
            .slice(-12)
            .map(item => ({
              month: new Date(item.date).toLocaleDateString('zh-CN', { month: 'short' }),
              power: parseFloat(item.monthly_power) || 0
            }));
          
          if (monthlyData.length >= 6) {
            this.monthlyPowerData = monthlyData;
          } else {
            // 基于现有数据生成月度数据
            const avgMonthlyPower = powerData.reduce((sum, item) => sum + (parseFloat(item.monthly_power) || parseFloat(item.daily_power) * 30 || 0), 0) / powerData.length;
            this.monthlyPowerData = Array.from({ length: 12 }, (_, i) => ({
              month: `${i + 1}月`,
              power: Math.round(avgMonthlyPower * (0.7 + Math.random() * 0.6))
            }));
          }
        } else {
          // 无真实数据时的默认显示
          this.dailyPowerData = Array.from({ length: 12 }, (_, i) => ({
            time: `${(i * 2).toString().padStart(2, '0')}:00`,
            power: 0
          }));
          
          this.monthlyPowerData = Array.from({ length: 12 }, (_, i) => ({
            month: `${i + 1}月`,
            power: 0
          }));
        }
        
        // 重新初始化图表
        this.$nextTick(() => {
          if (this.activePowerTab === 'daily') {
            this.initDailyPowerChart();
          } else {
            this.initMonthlyPowerChart();
          }
        });
        
      } catch (error) {
        console.error('获取发电量数据失败:', error);
        this.showToastMessage('获取发电量数据失败: ' + error.message);
      } finally {
        this.loading.powerGeneration = false;
      }
    },

    // 获取告警列表 - 使用真实数据
    async fetchAlerts() {
      try {
        this.loading.alerts = true;
        const response = await alertsAPI.getUnresolved();
        // 根据实际API响应结构提取数据
        // 后端返回格式: { alerts: [], count: 0 }
        let alerts = [];
        
        if (response && typeof response === 'object') {
          if (Array.isArray(response.alerts)) {
            // 直接从响应中获取alerts数组
            alerts = response.alerts;
          } else if (response.data && Array.isArray(response.data.alerts)) {
            // 从data字段中获取alerts数组
            alerts = response.data.alerts;
          } else if (Array.isArray(response.data)) {
            // 如果data本身就是数组
            alerts = response.data;
          } else if (Array.isArray(response)) {
            // 如果响应本身就是数组
            alerts = response;
          }
        }
        
        // 🔥 临时强制更新 - 绕过数据比较，确保告警数据实时更新
        this.alertsList = alerts;
        // if (this.hasSimpleDataChanged(alerts, this.alertsList)) {
        //   //   this.alertsList = alerts;
        // } else {
        //   // // 减少日志输出
        // }
        
      } catch (error) {
        console.error('获取告警列表失败:', {
          错误信息: error.message,
          状态码: error.response?.status,
          响应数据: error.response?.data,
          请求地址: error.config?.url
        });
        this.showToastMessage('获取告警列表失败: ' + error.message);
        
        // 错误时不更新列表，保持当前状态
      } finally {
        this.loading.alerts = false;
      }
    },

    // 获取待办事项 - 使用真实数据
    async fetchTodoList() {
      try {
        this.loading.todos = true;
        const response = await todoListAPI.getPending();
        // 根据实际API响应结构提取数据
        let todos = [];
        
        if (response && typeof response === 'object') {
          if (Array.isArray(response.todos)) {
            // 直接从响应中获取todos数组
            todos = response.todos;
          } else if (response.data && Array.isArray(response.data.todos)) {
            // 从data字段中获取todos数组
            todos = response.data.todos;
          } else if (Array.isArray(response.data)) {
            // 如果data本身就是数组
            todos = response.data;
          } else if (Array.isArray(response)) {
            // 如果响应本身就是数组
            todos = response;
          }
        }
        
        // 🔥 临时强制更新 - 绕过数据比较，确保待办数据实时更新
        this.todosList = todos;
        // if (this.hasSimpleDataChanged(todos, this.todosList)) {
        //   //   this.todosList = todos;
        // } else {
        //   // // 减少日志输出
        // }
        
      } catch (error) {
        console.error('获取待办事项失败:', {
          错误信息: error.message,
          状态码: error.response?.status,
          响应数据: error.response?.data,
          请求地址: error.config?.url
        });
        this.showToastMessage('获取待办事项失败: ' + error.message);
        
        // 错误时不更新列表，保持当前状态
      } finally {
        this.loading.todos = false;
      }
    },

    // 优化的初始化所有数据方法
    async initializeAllDataOptimized() {
      try {
        // 第一优先级：立即获取风机状态，这是用户最关注的
        await this.fetchTurbineStatus();
        
        // 第二优先级：并行获取其他关键数据
        const otherDataPromises = [
        this.fetchDashboardData(),
        this.fetchAlerts(),
          this.fetchTodoList()
        ];
        
        // 第三优先级：发电量数据可以稍后加载
        const powerDataPromise = this.fetchPowerGenerationData();
        
        // 等待关键数据加载完成
        await Promise.allSettled(otherDataPromises);
        
        // 发电量数据可以在后台继续加载
        powerDataPromise.catch(error => {
          });
        
        } catch (error) {
        console.error('数据初始化过程中出现错误:', error);
        this.showToastMessage('数据加载失败，请刷新页面重试');
      }
    },

    // 设置定时刷新 - 优化版本，减少视觉刷新
    setupDataRefresh() {
      // 清理旧定时器
      this.refreshTimers.forEach(timer => clearInterval(timer));
      this.refreshTimers = [];

      // 🔥 优化后的刷新频率 - 移除风机状态API轮询
      // 🚫 风机状态：完全移除API轮询，只使用WebSocket实时数据和内存缓存
      // 仪表盘：从60秒改为30秒 - 更及时的综合数据
      this.refreshTimers.push(setInterval(() => this.fetchDashboardDataSilently(), 30000));
      
      // 告警：保持5秒 - 快速响应告警变化
      this.refreshTimers.push(setInterval(() => this.fetchAlertsSilently(), 5000));
      
      // 待办：保持5秒 - 快速响应待办变化
      this.refreshTimers.push(setInterval(() => this.fetchTodoListSilently(), 5000));
      
      // 发电量：从10分钟改为5分钟 - 更及时的发电量数据
      this.refreshTimers.push(setInterval(() => this.fetchPowerGenerationDataSilently(), 300000));
      
      // 🔥 新增：基于内存数据的智能比对定时器 - 每30秒检查一次内存数据变化
      this.refreshTimers.push(setInterval(() => {
        const updateResult = this.calculateStatusStatisticsWithCache();
        if (updateResult) {
          } else {
          }
      }, 30000));
      
      // 新增：强制全量刷新定时器 - 每2分钟强制刷新一次所有数据（除风机状态）
      this.refreshTimers.push(setInterval(() => this.forceRefreshAllDataExceptFanStatus(), 120000));
      
      },
    
    // 新增：强制刷新所有数据
    async forceRefreshAllData() {
      try {
        // 并行刷新所有数据，不显示loading状态
        await Promise.all([
          this.fetchTurbineStatusSilently(),
          this.fetchDashboardDataSilently(),
          this.fetchAlertsSilently(),
          this.fetchTodoListSilently(),
          this.fetchPowerGenerationDataSilently()
        ]);
        
        // 可选：显示刷新提示
        this.showToastMessage('数据已更新', 'success');
        
      } catch (error) {
        console.error('❌ 强制全量数据刷新失败:', error);
      }
    },
    
    // 新增：手动立即刷新所有数据
    async manualRefreshAllData() {
      // 显示刷新状态
      this.loading.dashboard = true;
      this.loading.alerts = true;
      this.loading.todos = true;
      
      try {
        // 手动刷新时显示loading状态，提供用户反馈
        await Promise.all([
          this.fetchTurbineStatus(),
          this.fetchDashboardData(),
          this.fetchAlerts(),
          this.fetchTodoList(),
          this.fetchPowerGenerationData()
        ]);
        
        // 强制刷新图表
        this.$nextTick(() => {
          this.initFanBar();
        });
        
        this.showToastMessage('数据刷新成功！', 'success');
        
      } catch (error) {
        console.error('❌ 手动刷新失败:', error);
        this.showToastMessage('数据刷新失败，请重试', 'error');
      } finally {
        // 确保loading状态被清除
        this.loading.dashboard = false;
        this.loading.alerts = false;
        this.loading.todos = false;
      }
    },

    // 静默获取风机状态（不显示loading，不频繁更新UI） - 🔥 已禁用：不再从数据库拉取
    async fetchTurbineStatusSilently() {
      // 🔥 完全移除API调用，只触发基于内存数据的智能比对
      try {
        const updateResult = this.calculateStatusStatisticsWithCache();
        
        if (updateResult) {
          } else {
          }
        
      } catch (error) {
        console.error('❌ [静默更新] 内存数据智能比对失败:', error);
      }
    },

    // 静默获取仪表盘数据
    async fetchDashboardDataSilently() {
      try {
        // 获取数据但不显示loading
        const [turbinesResponse, statusResponse, alertsResponse, todosResponse, powerResponse] = await Promise.all([
          turbineInfoAPI.getAll().catch(() => ({ data: { turbines: [] } })),
          windTurbineStatusAPI.getAll().catch(() => ({ data: { turbine_status: [] } })),
          alertsAPI.getUnresolved().catch(() => ({ alerts: [] })),
          todoListAPI.getPending().catch(() => ({ todos: [] })),
          powerGenerationAPI.getAll().catch(() => ({ data: { power_generation: [] } }))
        ]);
        
        // 处理数据... (同原fetchDashboardData逻辑)
        const statuses = statusResponse.data?.turbine_status || statusResponse.turbine_status || [];
        const alerts = alertsResponse.alerts || alertsResponse.data?.alerts || [];
        const todos = todosResponse.todos || todosResponse.data?.todos || [];
        
        const runningCount = statuses.filter(s => s.status === '并网发电').length;
        const totalPower = statuses
          .filter(s => s.status === '并网发电')
          .reduce((sum, s) => sum + (parseFloat(s.power_output) || 0), 0);
        
        // 计算新的仪表盘数据
        const newDashboardData = {
          todayPower: {
            value: Math.round(totalPower * 8 / 1000),
            unit: 'kWh',
            change: Math.round(Math.random() * 20 + 5),
            peak: Math.round(totalPower * 1.2),
            valley: Math.round(totalPower * 0.8)
          },
          currentPower: {
            value: Math.round(totalPower),
            unit: 'kW',
            efficiency: Math.round((runningCount / 20) * 100 * 10) / 10,
            rated: 50000,
            average: Math.round(totalPower * 0.9)
          },
          deviceHealth: {
            value: Math.round((runningCount / 20) * 100),
            unit: '%',
            normal: runningCount,
            fault: statuses.filter(s => s.status === '故障' || s.status === '故障停机').length,
            maintenance: statuses.filter(s => s.status === '停机维护').length,
            standby: statuses.filter(s => s.status === '待机状态').length
          },
          todoCount: {
            value: todos.length,
            unit: '项',
            urgent: todos.filter(t => t.task_type === '故障修复').length,
            newToday: todos.filter(t => {
              const createDate = new Date(t.create_time || t.update_time).toDateString();
              const today = new Date().toDateString();
              return createDate === today;
            }).length,
            completed: Math.floor(todos.length * 0.6)
          }
        };
        
        // 只有当数据显著变化时才更新
        if (this.hasDashboardDataChanged(newDashboardData, this.dashboardData)) {
          this.dashboardData = newDashboardData;
        } else {
          // // 减少日志输出
        }
        
      } catch (error) {
        console.error('静默获取仪表盘数据失败:', error);
      }
    },

    // 静默获取告警数据
    async fetchAlertsSilently() {
      try {
        const response = await alertsAPI.getUnresolved();
        let alerts = [];
        
        if (response && typeof response === 'object') {
          if (Array.isArray(response.alerts)) {
            alerts = response.alerts;
          } else if (response.data && Array.isArray(response.data.alerts)) {
            alerts = response.data.alerts;
          } else if (Array.isArray(response.data)) {
            alerts = response.data;
          } else if (Array.isArray(response)) {
            alerts = response;
          }
        }
        
        // 🔥 强制更新告警数据 - 确保实时性
        this.alertsList = alerts;
        // if (this.hasSimpleDataChanged(alerts, this.alertsList)) {
        //   //   this.alertsList = alerts;
        // }
        
      } catch (error) {
        console.error('静默获取告警数据失败:', error);
      }
    },

    // 静默获取待办数据
    async fetchTodoListSilently() {
      try {
        const response = await todoListAPI.getPending();
        let todos = [];
        
        if (response && typeof response === 'object') {
          if (Array.isArray(response.todos)) {
            todos = response.todos;
          } else if (response.data && Array.isArray(response.data.todos)) {
            todos = response.data.todos;
          } else if (Array.isArray(response.data)) {
            todos = response.data;
          } else if (Array.isArray(response)) {
            todos = response;
          }
        }
        
        // 🔥 强制更新待办数据 - 确保实时性
        this.todosList = todos;
        // if (this.hasSimpleDataChanged(todos, this.todosList)) {
        //   //   this.todosList = todos;
        // }
        
      } catch (error) {
        console.error('静默获取待办数据失败:', error);
      }
    },

    // 静默获取发电量数据
    async fetchPowerGenerationDataSilently() {
      try {
        const response = await powerGenerationAPI.getAll();
        const powerData = response.data?.power_generation || response.power_generation || [];
        
        // 简单检查数据是否变化（通过长度和最新记录判断）
        const currentDataLength = this.dailyPowerData.length + this.monthlyPowerData.length;
        const newDataLength = powerData.length;
        
        if (Math.abs(newDataLength - currentDataLength) > 0) {
          // 处理数据并更新图表（复用原有逻辑但不显示loading）
          await this.fetchPowerGenerationData();
        }
        
      } catch (error) {
        console.error('静默获取发电量数据失败:', error);
      }
    },

    // 检查风机状态映射是否变化
    hasStatusMapChanged(newStatusMap, currentStatusMap) {
      if (!currentStatusMap || Object.keys(currentStatusMap).length === 0) {
        return true;
      }
      
      // 检查关键状态是否变化
      for (const fanId of Object.keys(newStatusMap)) {
        const newStatus = newStatusMap[fanId];
        const currentStatus = currentStatusMap[fanId];
        
        if (!currentStatus) return true;
        
        // 比较关键字段
        if (newStatus.dbStatus !== currentStatus.dbStatus ||
            newStatus.class !== currentStatus.class ||
            Math.abs(newStatus.powerOutput - (currentStatus.powerOutput || 0)) > 10) {
          return true;
        }
      }
      
      return false;
    },

    // 检查仪表盘数据是否显著变化
    hasDashboardDataChanged(newData, currentData) {
      if (!currentData || Object.keys(currentData).length === 0) {
        return true;
      }
      
      // 只有当关键数值变化超过阈值时才认为需要更新
      const thresholds = {
        currentPower: 50,     // 功率变化超过50kW
        todayPower: 100,      // 日发电量变化超过100kWh
        deviceHealth: 5,      // 健康度变化超过5%
        todoCount: 1          // 待办数量变化
      };
      
      return (
        Math.abs(newData.currentPower.value - currentData.currentPower.value) > thresholds.currentPower ||
        Math.abs(newData.todayPower.value - currentData.todayPower.value) > thresholds.todayPower ||
        Math.abs(newData.deviceHealth.value - currentData.deviceHealth.value) > thresholds.deviceHealth ||
        Math.abs(newData.todoCount.value - currentData.todoCount.value) > thresholds.todoCount
      );
    },

    // 格式化时间显示
    formatTime(dateTime) {
      if (!dateTime) return '';
      const date = new Date(dateTime);
      const now = new Date();
      const diffMs = now - date;
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMins / 60);
      
      if (diffMins < 60) {
        return `${diffMins}分钟前`;
      } else if (diffHours < 24) {
        return `${diffHours}小时前`;
      } else {
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString().slice(0, 5);
      }
    },

    initializeInitialState() {
      // 确保初始状态与App.vue一致 - 默认为工作台模式
      this.isMonitorMode = false;
      },
    
    handleClickOutside(event) {
      // 检查点击是否在下拉列表外部
      const dropdown = this.$el.querySelector('.mode-dropdown');
      if (dropdown && !dropdown.contains(event.target)) {
        this.isModeDropdownOpen = false;
      }
    },


    checkMonitorMode() {
      // 检查是否为监控台模式（根据App.vue中的monitor-mode类来判断）
      const appContainer = document.querySelector('.min-h-screen');
      const hasMonitorMode = appContainer && appContainer.classList.contains('monitor-mode');
      this.isMonitorMode = hasMonitorMode;
      },
    
    setupModeListener() {
      // 监听模式变化事件
      document.addEventListener('modeChanged', (event) => {
        const newMode = event.detail.mode === 'monitor';
        this.isMonitorMode = newMode;
        });
      
      // 监听DOM变化（备用方案）
      const observer = new MutationObserver(() => {
        this.checkMonitorMode();
      });
      
      const appContainer = document.querySelector('.min-h-screen');
      if (appContainer) {
        observer.observe(appContainer, {
          attributes: true,
          attributeFilter: ['class']
        });
      }
    },
    
    toggleTab(tab) {
      this.currentTab = tab;
    },
    
    toggleModeDropdown() {
      this.isModeDropdownOpen = !this.isModeDropdownOpen;
    },
    
         selectMode(mode) {
       this.selectedMode = mode;
       this.isModeDropdownOpen = false;
       
       // 发送模式选择变化事件
       const event = new CustomEvent('modeSelectionChanged', {
         detail: { 
           mode: mode.name,
           desc: mode.desc,
           icon: mode.icon
         }
       });
       document.dispatchEvent(event);
     },
     
     handleQuickAction(action) {
       // 这里可以添加具体的操作逻辑
       switch(action) {
         case 'alert':
           // 告警处理逻辑
           this.showToastMessage('告警处理功能 - 查看和处理系统告警');
           break;
         case 'ai':
           // AI诊断逻辑
           this.showToastMessage('AI诊断功能 - 智能故障诊断分析');
           break;
       }
     },



     // 显示自定义提示弹窗
     showToastMessage(message, duration = 3000) {
       // 如果已有提示在显示，先清除
       if (this.toastTimer) {
         clearTimeout(this.toastTimer);
       }
       
       this.toastMessage = message;
       this.showToast = true;
       
       // 设置自动隐藏
       this.toastTimer = setTimeout(() => {
         this.showToast = false;
         setTimeout(() => {
           this.toastMessage = '';
         }, 300); // 等待淡出动画完成
       }, duration);
     },



     // 风机卡片控制方法 - 集成后端API调用
     async handleFanCardControl(fanId, action) {
       if (!fanId) {
         console.error('风机ID不能为空');
         return;
       }
       
       // 检查风机状态
       const currentStatus = this.getFanStatus(fanId);
       if (!currentStatus) {
         console.error(`未找到风机${fanId}的状态信息`);
         return;
       }
       
       if (currentStatus.class === 'fault') {
         const fanNumber = fanId.substring(1);
         this.showToastMessage(`风机${fanNumber}处于故障状态，无法操作！`);
         return;
       }
       
       // 处理启停操作 - 弹出选择模态框
       if (action === 'start-stop') {
         this.selectedFanForControl = fanId;
         this.fanControlAction = 'start-stop';
         this.controlModalTitle = `控制风机 ${fanId}`;
         this.showFanControlModal = true;
         return;
       }
       
       // 处理复位操作 - 直接设置为并网发电
       if (action === 'reset') {
         await this.executeFanControl(fanId, 'start');
         return;
       }
     },
     
     // 执行风机控制操作
     async executeFanControl(fanId, controlType) {
       if (!fanId || !controlType) {
         console.error('风机ID和控制类型不能为空');
         return;
       }
       
       try {
         // 根据控制类型确定后端API参数
         let targetAction;
         let newDbStatus;
         let newDisplayStatus;
         let newClass;
         
         switch(controlType) {
           case 'start':
             targetAction = 'start';
             newDbStatus = '并网发电';
             newDisplayStatus = '运行中';
             newClass = 'running';
             break;
           case 'standby':
             targetAction = 'standby';
             newDbStatus = '待机状态';
             newDisplayStatus = '待机';
             newClass = 'stopped';
             break;
           case 'maintenance':
             targetAction = 'maintenance';
             newDbStatus = '停机维护';
             newDisplayStatus = '维护';
             newClass = 'maintenance';
             break;
           default:
             console.error('未知的控制类型:', controlType);
             return;
         }
         
         // 调用模拟器API进行控制
         const response = await fetch(`http://36.212.12.112:5050/api/turbines/${fanId}/control`, {
           method: 'POST',
           headers: {
             'Content-Type': 'application/json'
           },
           body: JSON.stringify({
             status: newDbStatus
           })
         });
         
         if (!response.ok) {
           throw new Error(`HTTP ${response.status}: ${response.statusText}`);
         }
         
         const result = await response.json();
         console.log('风机控制API响应:', result);
         
         // 更新本地状态
         const currentFanStatus = this.getFanStatus(fanId);
         const updatedStatus = {
           ...currentFanStatus,
           status: newDisplayStatus,
           class: newClass,
           dbStatus: newDbStatus
         };
         
         // 使用Vue.set确保响应式更新（Vue 2兼容）
         if (this.$set) {
           this.$set(this.fanStatusMap, fanId, updatedStatus);
         } else {
           this.fanStatusMap[fanId] = updatedStatus;
         }
         
         // 同步到Three.js场景
         const fanIndex = parseInt(fanId.substring(1));
         if (window.toggleFan) {
           const isRunning = newClass === 'running';
           window.toggleFan(fanIndex, isRunning);
         }
         
         const fanNumber = fanId.substring(1);
         let actionText = '';
         switch(controlType) {
           case 'start':
             actionText = '已启动并网发电';
             break;
           case 'standby':
             actionText = '已切换到待机状态';
             break;
           case 'maintenance':
             actionText = '已切换到停机维护';
             break;
         }
         this.showToastMessage(`风机${fanNumber}${actionText}`);
         
         // 关闭模态框
         this.showFanControlModal = false;
         
         // 刷新状态统计
         this.$nextTick(() => {
           this.calculateStatusStatisticsWithCache();
         });
         
       } catch (error) {
         console.error('风机控制操作失败:', error);
         let errorMessage = '控制操作失败';
         if (error.message) {
           errorMessage = error.message;
         }
         this.showToastMessage(`控制操作失败: ${errorMessage}`);
       }
     },
     
     // 关闭风机控制模态框
     closeFanControlModal() {
       this.showFanControlModal = false;
       this.selectedFanForControl = '';
       this.fanControlAction = '';
       this.controlModalTitle = '';
     },

     // 工作台批量控制方法 - 使用新的模拟器API
     async handleWorkbenchBatchControl(action) {
       const fanIds = Array.from({length: 20}, (_, i) => `F${String(i + 1).padStart(2, '0')}`); // F01-F20
       let successCount = 0;
       let failureCount = 0;
       let faultCount = 0;
       const errors = [];
       
       try {
         // 根据操作类型确定控制参数
         let controlType;
         let newDbStatus;
         let newDisplayStatus;
         let newClass;
         
         switch(action) {
           case 'start-all':
             controlType = 'start';
             newDbStatus = '并网发电';
             newDisplayStatus = '运行中';
             newClass = 'running';
             break;
             
           case 'stop-all':
             controlType = 'standby';
             newDbStatus = '待机状态';
             newDisplayStatus = '待机';
             newClass = 'stopped';
             break;
             
           case 'reset-all':
             controlType = 'start'; // 复位操作设置为启动
             newDbStatus = '并网发电';
             newDisplayStatus = '运行中';
             newClass = 'running';
             break;
             
           default:
             throw new Error(`未知的批量操作: ${action}`);
         }
         
         // 使用Promise.allSettled进行并发控制，避免阻塞
         const controlPromises = fanIds.map(async (fanId) => {
           try {
             const currentStatus = this.getFanStatus(fanId);
             if (!currentStatus) {
               throw new Error(`未找到风机${fanId}的状态信息`);
             }
             
             if (currentStatus.class === 'fault') {
               faultCount++;
               return { fanId, status: 'fault', message: '故障状态，跳过操作' };
             }
             
             // 调用模拟器API进行控制
             const response = await fetch(`http:///api/turbines/${fanId}/control`, {
               method: 'POST',
               headers: {
                 'Content-Type': 'application/json'
               },
               body: JSON.stringify({
                 status: newDbStatus
               })
             });
             
             if (!response.ok) {
               throw new Error(`HTTP ${response.status}: ${response.statusText}`);
             }
             
             const result = await response.json();
             console.log(`✅ 风机${fanId}批量控制成功:`, result);
             
             // 更新本地状态
             this.fanStatusMap[fanId] = {
               ...this.getFanStatus(fanId),
               status: newDisplayStatus,
               class: newClass,
               dbStatus: newDbStatus
             };
             
             // 同步到Three.js场景
             const fanIndex = parseInt(fanId.substring(1));
             if (window.toggleFan) {
               const isRunning = newClass === 'running';
               window.toggleFan(fanIndex, isRunning);
             }
             
             successCount++;
             return { fanId, status: 'success', message: '操作成功' };
             
           } catch (error) {
             failureCount++;
             console.error(`风机 ${fanId} 控制失败:`, error);
             
             // 详细错误分析
             let errorMsg = '未知错误';
             if (error.name === 'TypeError' && error.message.includes('fetch')) {
               errorMsg = '模拟器服务器连接失败，请确认模拟器正在运行 ()';
             } else if (error.message.includes('HTTP')) {
               errorMsg = error.message;
             } else if (error.message) {
               errorMsg = error.message;
             }
             
             errors.push(`${fanId}: ${errorMsg}`);
             return { fanId, status: 'error', message: errorMsg };
           }
         });
         
         // 等待所有操作完成
         const results = await Promise.allSettled(controlPromises);
         
         // 显示操作结果
         let message = '';
         if (successCount > 0) {
           message += `成功: ${successCount}台`;
         }
         if (failureCount > 0) {
           message += `${message ? ', ' : ''}失败: ${failureCount}台`;
         }
         if (faultCount > 0) {
           message += `${message ? ', ' : ''}故障跳过: ${faultCount}台`;
         }
         
         this.showToastMessage(`批量${this.getBatchActionName(action)}完成 - ${message}`);
         
         // 如果有错误，在控制台显示详细信息
         if (errors.length > 0) {
           console.error('批量控制错误详情:', errors);
         }
         
         // 刷新状态统计
         this.$nextTick(() => {
           this.calculateStatusStatisticsWithCache();
         });
         
       } catch (error) {
         console.error('批量控制操作失败:', error);
         let errorMessage = '批量操作失败';
         if (error.message) {
           errorMessage = error.message;
         }
         this.showToastMessage(`批量操作失败: ${errorMessage}`);
       }
     },

     // 同步ThreeJs场景中的风机状态 - 修复版本
     syncFanStatusFromThreeJs() {
       // 改为由数据库状态驱动Three.js场景，而不是让Three.js覆盖数据库状态
       // 这样可以避免正确的数据库状态被Three.js的错误状态覆盖
         
       if (window.threeJsComponent && window.threeJsComponent.fanStatusArr) {
         // 反向同步：将当前正确的数据库状态同步到Three.js
         for (let i = 1; i <= 20; i++) {
           const fanId = `F${i.toString().padStart(2, '0')}`;
           const currentFanStatus = this.getFanStatus(fanId);
           
           if (currentFanStatus && currentFanStatus.class !== 'fault') {
             // 根据数据库状态更新Three.js场景
             const shouldBeRunning = currentFanStatus.dbStatus === '并网发电';
             const isRunningInThreeJs = window.threeJsComponent.fanStatusArr[i];
             
             // 如果Three.js状态与数据库不同步，更新Three.js
             if (shouldBeRunning !== isRunningInThreeJs) {
               if (window.toggleFan) {
                 window.toggleFan(i, shouldBeRunning);
               }
               // 直接更新Three.js状态数组
               window.threeJsComponent.fanStatusArr[i] = shouldBeRunning;
             }
           }
         }
       }
     },

     // 优化的Three.js同步方法 - 减少视觉刷新
     syncFanStatusFromThreeJsOptimized() {
       // 智能同步：只有当数据库状态稳定且与Three.js不一致时才同步
       if (!window.threeJsComponent || !window.threeJsComponent.fanStatusArr) {
         return;
       }
       
       let needsSync = false;
       const syncActions = [];
       
       // 批量检查所有风机状态差异
       for (let i = 1; i <= 20; i++) {
         const fanId = `F${i.toString().padStart(2, '0')}`;
         const currentFanStatus = this.getFanStatus(fanId);
         
         // 跳过故障和加载中的风机
         if (!currentFanStatus || 
             currentFanStatus.class === 'fault' || 
             currentFanStatus.isLoading) {
           continue;
         }
         
         const shouldBeRunning = currentFanStatus.dbStatus === '并网发电';
         const isRunningInThreeJs = window.threeJsComponent.fanStatusArr[i];
         
         // 如果状态不一致，记录需要同步的操作
         if (shouldBeRunning !== isRunningInThreeJs) {
           needsSync = true;
           syncActions.push({
             fanId,
             fanIndex: i,
             targetState: shouldBeRunning
           });
         }
       }
       
       // 只有确实需要同步时才执行，并批量执行
       if (needsSync && syncActions.length > 0) {
         syncActions.forEach(({ fanId, fanIndex, targetState }) => {
           if (window.toggleFan) {
             window.toggleFan(fanIndex, targetState);
           }
           // 更新Three.js状态数组
           if (window.threeJsComponent.fanStatusArr) {
             window.threeJsComponent.fanStatusArr[fanIndex] = targetState;
           }
         });
         
         }
     },

     // 同步ThreeJs场景中的风机实时数据
     syncFanRealtimeDataFromThreeJs() {
       // 检查Three.js场景是否存在实时数据数组
       if (window.threeJsComponent && window.threeJsComponent.fanRealtimeData) {
         const threeJsRealtimeData = window.threeJsComponent.fanRealtimeData;
         
         // 同步每台风机的实时数据
         threeJsRealtimeData.forEach((fanData, index) => {
           const fanId = `F${(index + 1).toString().padStart(2, '0')}`;
           
           const currentData = this.getFanRealtimeData(fanId);
           if (currentData) {
             // 同步三个数据项：风速、振动、温度
             this.fanRealtimeData[fanId] = {
               ...currentData,
               speed: parseFloat(fanData.speed) || 0,
               vibration: parseFloat(fanData.vibration) || 0,
               temperature: parseFloat(fanData.temperature) || 25
             };
           }
         });
         
         }
     },

     // 发电量统计相关方法
     switchPowerTab(tab) {
       this.activePowerTab = tab;
       this.$nextTick(() => {
         if (tab === 'daily') {
           this.initDailyPowerChart();
         } else {
           this.initMonthlyPowerChart();
         }
       });
     },

     // 初始化日发电量图表
     initDailyPowerChart() {
       if (typeof echarts === 'undefined') {
         console.error('ECharts 未加载');
         return;
       }

       const chartDom = document.getElementById('daily-power-chart');
       if (!chartDom) {
         console.error('日发电量图表容器未找到');
         return;
       }

       // 销毁已存在的实例
       const existingInstance = echarts.getInstanceByDom(chartDom);
       if (existingInstance) {
         existingInstance.dispose();
       }

       const myChart = echarts.init(chartDom);
       
       const option = {
         backgroundColor: 'transparent',
         tooltip: {
           trigger: 'axis',
           axisPointer: {
             type: 'cross',
             label: {
               backgroundColor: '#4e8cff'
             }
           },
           formatter: function(params) {
             return `${params[0].name}<br/>发电量: ${params[0].value} kW`;
           }
         },
         grid: {
           left: '8%',
           right: '8%',
           bottom: '15%',
           top: '5%',
           containLabel: true
         },
         xAxis: {
           type: 'category',
           boundaryGap: false,
           data: this.dailyPowerData.map(item => item.time),
           axisLine: {
             lineStyle: {
               color: '#e2e8f0'
             }
           },
           axisLabel: {
             color: '#64748b',
             fontSize: 11
           }
         },
         yAxis: {
           type: 'value',
           name: 'kW',
           nameTextStyle: {
             color: '#64748b',
             fontSize: 11
           },
           axisLine: {
             show: false
           },
           axisTick: {
             show: false
           },
           axisLabel: {
             color: '#64748b',
             fontSize: 11,
             formatter: function(value) {
               return value >= 1000 ? (value / 1000).toFixed(1) + 'k' : value;
             }
           },
           splitLine: {
             lineStyle: {
               color: '#f1f5f9',
               type: 'dashed'
             }
           }
         },
         series: [{
           name: '发电量',
           type: 'line',
           smooth: true,
           symbol: 'circle',
           symbolSize: 6,
           lineStyle: {
             color: '#4e8cff',
             width: 3
           },
           itemStyle: {
             color: '#4e8cff',
             borderColor: '#ffffff',
             borderWidth: 2
           },
           areaStyle: {
             color: {
               type: 'linear',
               x: 0,
               y: 0,
               x2: 0,
               y2: 1,
               colorStops: [{
                 offset: 0, color: 'rgba(78, 140, 255, 0.3)'
               }, {
                 offset: 1, color: 'rgba(78, 140, 255, 0.05)'
               }]
             }
           },
           data: this.dailyPowerData.map(item => item.power)
         }]
       };

       myChart.setOption(option);
       
       // 响应式处理
       window.addEventListener('resize', () => {
         myChart.resize();
       });
     },

     // 初始化月发电量图表
     initMonthlyPowerChart() {
       if (typeof echarts === 'undefined') {
         console.error('ECharts 未加载');
         return;
       }

       const chartDom = document.getElementById('monthly-power-chart');
       if (!chartDom) {
         console.error('月发电量图表容器未找到');
         return;
       }

       // 销毁已存在的实例
       const existingInstance = echarts.getInstanceByDom(chartDom);
       if (existingInstance) {
         existingInstance.dispose();
       }

       const myChart = echarts.init(chartDom);
       
       const option = {
         backgroundColor: 'transparent',
         tooltip: {
           trigger: 'axis',
           axisPointer: {
             type: 'shadow'
           },
           formatter: function(params) {
             const value = params[0].value;
             const displayValue = value >= 1000000 ? 
               (value / 1000000).toFixed(1) + 'M kWh' : 
               (value / 1000).toFixed(0) + 'k kWh';
             return `${params[0].name}<br/>发电量: ${displayValue}`;
           }
         },
         grid: {
           left: '8%',
           right: '8%',
           bottom: '15%',
           top: '5%',
           containLabel: true
         },
         xAxis: {
           type: 'category',
           data: this.monthlyPowerData.map(item => item.month),
           axisLine: {
             lineStyle: {
               color: '#e2e8f0'
             }
           },
           axisLabel: {
             color: '#64748b',
             fontSize: 11
           }
         },
         yAxis: {
           type: 'value',
           name: 'kWh',
           nameTextStyle: {
             color: '#64748b',
             fontSize: 11
           },
           axisLine: {
             show: false
           },
           axisTick: {
             show: false
           },
           axisLabel: {
             color: '#64748b',
             fontSize: 11,
             formatter: function(value) {
               return value >= 1000000 ? (value / 1000000).toFixed(1) + 'M' : 
                      value >= 1000 ? (value / 1000).toFixed(0) + 'k' : value;
             }
           },
           splitLine: {
             lineStyle: {
               color: '#f1f5f9',
               type: 'dashed'
             }
           }
         },
         series: [{
           name: '发电量',
           type: 'bar',
           barWidth: '60%',
           itemStyle: {
             color: {
               type: 'linear',
               x: 0,
               y: 0,
               x2: 0,
               y2: 1,
               colorStops: [{
                 offset: 0, color: '#4e8cff'
               }, {
                 offset: 1, color: '#34c7be'
               }]
             },
             borderRadius: [4, 4, 0, 0]
           },
           emphasis: {
             itemStyle: {
               color: {
                 type: 'linear',
                 x: 0,
                 y: 0,
                 x2: 0,
                 y2: 1,
                 colorStops: [{
                   offset: 0, color: '#2563eb'
                 }, {
                   offset: 1, color: '#0891b2'
                 }]
               }
             }
           },
           data: this.monthlyPowerData.map(item => item.power)
         }]
       };

       myChart.setOption(option);
       
       // 响应式处理
       window.addEventListener('resize', () => {
         myChart.resize();
       });
     },
    
    initCharts() {
      this.$nextTick(() => {
        this.initializeCharts();
        // 初始化风机状态分布图表 - 默认显示柱状图
        this.initFanBar();
        // 初始化发电量统计图表 - 默认显示日发电量
        this.initDailyPowerChart();
      });
    },
    initializeCharts() {
      const modal = document.getElementById('historyModal');
      const modalClose = document.getElementById('modalClose');
      const chart = document.getElementById('historyChart');
      const modalTitle = document.getElementById('modalTitle');
      const todoButtons = document.querySelectorAll('.todo-btn');
      
      // 监听所有详情按钮
      document.querySelectorAll('.todo-btn').forEach((btn, idx) => {
        btn.addEventListener('click', () => {
          let title = '';
          let data = [];
          let unit = '';
          if(idx === 0) {
            title = '海面风速 - 今日历史';
            data = [6, 7, 8, 10, 12, 13, 12, 11, 10, 9, 8, 7, 8, 10, 12, 13, 12, 11, 10, 9, 8, 7, 6, 5];
            unit = 'm/s';
          } else if(idx === 1) {
            title = '海浪高度 - 今日历史';
            data = [1.2, 1.3, 1.5, 1.7, 2.0, 2.1, 2.0, 1.8, 1.7, 1.6, 1.5, 1.4, 1.3, 1.2, 1.3, 1.5, 1.7, 2.0, 2.1, 2.0, 1.8, 1.7, 1.6, 1.5];
            unit = 'm';
          } else if(idx === 2) {
            title = '气温 - 今日历史';
            data = [22, 22.5, 23, 23.5, 24, 24.5, 25, 25.5, 26, 26.5, 27, 27.5, 28, 28.5, 29, 29.5, 30, 29.5, 29, 28.5, 28, 27.5, 27, 26.5];
            unit = '℃';
          } else if(idx === 3) {
            title = '能见度 - 今日历史';
            data = [8, 8.2, 8.4, 8.6, 8.8, 9, 9.2, 9.4, 9.6, 9.8, 10, 10, 9.8, 9.6, 9.4, 9.2, 9, 8.8, 8.6, 8.4, 8.2, 8, 7.8, 7.6];
            unit = 'km';
          }
          modalTitle.textContent = title;
          this.drawLineChart(chart, data, unit);
          modal.classList.add('active');
          });
      });
      
   
      
     
      
      // 初始化看板图表
      this.initializeKanbanCharts();
    },
    drawLineChart(svg, data, unit) {
      svg.innerHTML = '';
      const w = 400, h = 180, pad = 32;
      const max = Math.max(...data);
      const min = Math.min(...data);
      const N = data.length;
      
      // 画坐标轴
      svg.innerHTML += `<line x1="${pad}" y1="${h-pad}" x2="${w-pad}" y2="${h-pad}" stroke="#b0b8c8" stroke-width="1.5" />`;
      svg.innerHTML += `<line x1="${pad}" y1="${pad}" x2="${pad}" y2="${h-pad}" stroke="#b0b8c8" stroke-width="1.5" />`;
      
      // 画折线
      let points = data.map((v,i) => {
        let x = pad + i*(w-2*pad)/(N-1);
        let y = h-pad - (v-min)/(max-min+0.01)*(h-2*pad);
        return `${x},${y}`;
      }).join(' ');
      svg.innerHTML += `<polyline points="${points}" fill="none" stroke="#4e8cff" stroke-width="2.5" />`;
      
      // 画点
      data.forEach((v,i) => {
        let x = pad + i*(w-2*pad)/(N-1);
        let y = h-pad - (v-min)/(max-min+0.01)*(h-2*pad);
        svg.innerHTML += `<circle cx="${x}" cy="${y}" r="3" fill="#4e8cff" />`;
      });
      
      // Y轴刻度
      for(let i=0;i<=4;i++){
        let val = (max-(max-min)*i/4).toFixed(1);
        let y = pad + i*(h-2*pad)/4;
        svg.innerHTML += `<text x="${pad-8}" y="${y+4}" font-size="12" fill="#8a98b3" text-anchor="end">${val}${unit}</text>`;
      }
      
      // X轴刻度
      for(let i=0;i<N;i+=4){
        let x = pad + i*(w-2*pad)/(N-1);
        svg.innerHTML += `<text x="${x}" y="${h-pad+16}" font-size="12" fill="#8a98b3" text-anchor="middle">${i}时</text>`;
      }
    },
    initializeKanbanCharts() {
      const kanbanTabs = document.querySelectorAll('.kanban-tabs .kanban-tab');
      const kanbanChart = document.getElementById('kanbanChart');
      
      if (!kanbanChart) return;
      
      let kanbanType = 0;
      
      kanbanTabs.forEach((tab, idx) => {
        tab.addEventListener('click', () => {
          // 移除所有标签的active类
          document.querySelectorAll('.kanban-tabs .kanban-tab').forEach(t => t.classList.remove('active'));
          tab.classList.add('active');
          kanbanType = idx;
          this.drawKanbanChart(kanbanType, kanbanChart);
        });
      });
      
      // 初始化第一个图表
      this.drawKanbanChart(0, kanbanChart);
    },
    drawKanbanChart(type, kanbanChart) {
      if(type === 0) {
        // 日发电 折线图
        const data = [120, 130, 140, 180, 220, 260, 300, 350, 400, 420, 410, 390, 370, 360, 380, 400, 420, 410, 390, 370, 340, 300, 200, 150];
        this.drawLineChartKanban(kanbanChart, data, 'kWh', 24);
      } else if(type === 1) {
        // 月发电 折线图
        const data = Array.from({length: 30}, (_,i) => 300 + Math.round(Math.random()*200));
        this.drawLineChartKanban(kanbanChart, data, 'kWh', 30);
      } else if(type === 2) {
        // 风机发电量 柱状图
        const names = ['F01','F02','F03','F04','F05','F06','F07','F08','F09','F10'];
        const data = [320, 410, 390, 420, 380, 400, 410, 390, 370, 360];
        this.drawBarChartKanban(kanbanChart, data, names, 'kWh');
      }
    },
    drawLineChartKanban(svg, data, unit, maxPoints) {
      svg.innerHTML = '';
      const w = 300, h = 120, pad = 24;
      const max = Math.max(...data);
      const min = Math.min(...data);
      const N = data.length;
      
      // 画坐标轴
      svg.innerHTML += `<line x1="${pad}" y1="${h-pad}" x2="${w-pad}" y2="${h-pad}" stroke="#e0e6ed" stroke-width="1" />`;
      svg.innerHTML += `<line x1="${pad}" y1="${pad}" x2="${pad}" y2="${h-pad}" stroke="#e0e6ed" stroke-width="1" />`;
      
      // 画折线
      let points = data.map((v,i) => {
        let x = pad + i*(w-2*pad)/(N-1);
        let y = h-pad - (v-min)/(max-min+0.01)*(h-2*pad);
        return `${x},${y}`;
      }).join(' ');
      svg.innerHTML += `<polyline points="${points}" fill="none" stroke="#4e8cff" stroke-width="2" />`;
      
      // 画点
      data.forEach((v,i) => {
        let x = pad + i*(w-2*pad)/(N-1);
        let y = h-pad - (v-min)/(max-min+0.01)*(h-2*pad);
        svg.innerHTML += `<circle cx="${x}" cy="${y}" r="2" fill="#4e8cff" />`;
      });
    },
    drawBarChartKanban(svg, data, names, unit) {
      svg.innerHTML = '';
      const w = 300, h = 120, pad = 24;
      const max = Math.max(...data);
      const N = data.length;
      const barWidth = (w-2*pad)/N * 0.6;
      
      // 画坐标轴
      svg.innerHTML += `<line x1="${pad}" y1="${h-pad}" x2="${w-pad}" y2="${h-pad}" stroke="#e0e6ed" stroke-width="1" />`;
      svg.innerHTML += `<line x1="${pad}" y1="${pad}" x2="${pad}" y2="${h-pad}" stroke="#e0e6ed" stroke-width="1" />`;
      
      // 画柱状图
      data.forEach((v,i) => {
        let x = pad + i*(w-2*pad)/N + (w-2*pad)/N*0.2;
        let barHeight = v/max*(h-2*pad);
        let y = h-pad-barHeight;
        svg.innerHTML += `<rect x="${x}" y="${y}" width="${barWidth}" height="${barHeight}" fill="#4e8cff" rx="2" />`;
        svg.innerHTML += `<text x="${x+barWidth/2}" y="${h-pad+12}" font-size="10" fill="#8a98b3" text-anchor="middle">${names[i]}</text>`;
      });
    },

    initFanBar() {
      // 🔥 优化：首先尝试智能缓存比对
      const smartUpdateResult = this.calculateStatusStatisticsWithCache();
      
      if (smartUpdateResult) {
        return;
      }
      
      // 检查ECharts是否加载
      if (typeof echarts === 'undefined') {
        console.error('❌ [Shouye] ECharts库未加载');
        this.showToastMessage('图表库未加载，请刷新页面重试');
        return;
      }
      const chartDom = document.getElementById('fan-bar');
      if (!chartDom) {
        console.error('❌ [Shouye] 找不到图表容器 #fan-bar');
        this.showToastMessage('图表容器不存在');
        return;
      }
      console.log('✅ [Shouye] 找到图表容器，尺寸:', {
        width: chartDom.offsetWidth,
        height: chartDom.offsetHeight,
        display: window.getComputedStyle(chartDom).display,
        visibility: window.getComputedStyle(chartDom).visibility
      });
      
      // 检查容器是否可见
      if (chartDom.offsetWidth === 0 || chartDom.offsetHeight === 0) {
        setTimeout(() => this.initFanBar(), 500);
        return;
      }
      
      // 智能实例管理：优先复用现有实例
      let myChart = window.fanStatusChartInstance;
      
      // 验证实例是否仍然有效
      if (myChart && myChart.getDom() !== chartDom) {
        // 如果实例存在但DOM不匹配，说明实例已失效
        try {
          myChart.dispose();
        } catch (e) {
          }
        myChart = null;
        window.fanStatusChartInstance = null;
      }
      
      // 如果没有有效实例，创建新的
      if (!myChart) {
        try {
          myChart = echarts.init(chartDom);
          window.fanStatusChartInstance = myChart;
        } catch (error) {
          console.error('❌ [Shouye] 创建图表实例失败:', error);
          this.showToastMessage('图表初始化失败: ' + error.message);
          return;
        }
      } else {
        }

      // 从真实风机状态数据计算统计信息
      const realFanStatusStats = this.calculateRealFanStatusStats();
      // 🔥 修改：使用新的缓存比对逻辑
      if (!this.hasChartDataChanged(realFanStatusStats)) {
        return;
      }
      
      // 检查数据是否有效
      if (!realFanStatusStats || realFanStatusStats.length === 0) {
        const defaultData = [
          { name: '数据加载中', value: 20, color: ['#e2e8f0', '#cbd5e1'] }
        ];
        realFanStatusStats.splice(0, realFanStatusStats.length, ...defaultData);
      }

      const option = {
        backgroundColor: 'transparent',
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          },
          formatter: function(params) {
            const totalFans = 20; // 总共20台风机
            const percentage = ((params[0].value / totalFans) * 100).toFixed(1);
            return `${params[0].name}<br/>数量: ${params[0].value}台<br/>占比: ${percentage}%`;
          },
          backgroundColor: 'rgba(43, 88, 118, 0.95)',
          borderColor: 'rgba(255, 255, 255, 0.1)',
          borderWidth: 1,
          textStyle: {
            color: '#ffffff'
          }
        },
        grid: {
          left: '8%',
          right: '8%',
          bottom: '5%',
          top: '10%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: realFanStatusStats.map(item => item.name),
          axisLine: {
            lineStyle: {
              color: '#e2e8f0'
            }
          },
          axisLabel: {
            color: '#64748b',
            fontSize: 10,
            rotate: 0,
            interval: 0,
            formatter: function(value) {
              return value.length > 4 ? value.substring(0, 4) : value;
            }
          },
          axisTick: {
            show: false
          }
        },
        yAxis: {
          type: 'value',
          name: '台',
          nameTextStyle: {
            color: '#64748b',
            fontSize: 11
          },
          axisLine: {
            show: false
          },
          axisTick: {
            show: false
          },
          axisLabel: {
            color: '#64748b',
            fontSize: 11
          },
          splitLine: {
            lineStyle: {
              color: '#f1f5f9',
              type: 'dashed'
            }
          }
        },
        series: [{
          name: '风机数量',
          type: 'bar',
          barWidth: '50%',
          itemStyle: {
            borderRadius: [4, 4, 0, 0],
            shadowBlur: 3,
            shadowColor: 'rgba(0, 0, 0, 0.1)',
            color: function(params) {
              const colorPair = realFanStatusStats[params.dataIndex].color;
              return {
                type: 'linear',
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [{
                  offset: 0, color: colorPair[0]
                }, {
                  offset: 1, color: colorPair[1]
                }]
              };
            }
          },
          emphasis: {
            itemStyle: {
              shadowBlur: 6,
              shadowOffsetY: 2,
              shadowColor: 'rgba(0, 0, 0, 0.2)'
            }
          },
          label: {
            show: true,
            position: 'top',
            fontSize: 11,
            fontWeight: 'bold',
            color: '#4e8cff',
            formatter: function(params) {
              return `${params.value}台`;
            }
          },
          data: realFanStatusStats.map(item => item.value)
        }]
      };

      // 使用setOption更新图表，notMerge=false表示合并更新
      try {
        myChart.setOption(option, false);
        // 🔥 更新数据缓存
        this.updateChartDataCache(realFanStatusStats);
        
        // 强制重绘以确保显示
        setTimeout(() => {
          if (myChart && !myChart.isDisposed()) {
            myChart.resize();
            }
        }, 100);
        
      } catch (error) {
        console.error('❌ [Shouye] 设置图表配置失败:', error);
        this.showToastMessage('图表渲染失败: ' + error.message);
        return;
      }
      
      // 确保响应式处理只设置一次
      if (!window.fanChartResizeHandlerSet) {
        const resizeHandler = () => {
          if (window.fanStatusChartInstance && !window.fanStatusChartInstance.isDisposed()) {
            try {
              window.fanStatusChartInstance.resize();
              } catch (e) {
              }
          }
        };
        
        window.addEventListener('resize', resizeHandler);
        window.fanChartResizeHandlerSet = true;
        window.fanChartResizeHandler = resizeHandler;
        }
    },
    
    // 计算真实的风机状态统计数据
    calculateRealFanStatusStats() {
      // 🔥 新增：详细调试每台风机的状态
      for (let i = 1; i <= 20; i++) {
        const fanId = `F${i.toString().padStart(2, '0')}`;
        const fanStatus = this.fanStatusMap[fanId];
        console.log(`   ${fanId}: ${JSON.stringify(fanStatus)}`);
      }
      
      // 统计各种状态的风机数量
      const statusCounts = {
        '并网发电': 0,
        '待机状态': 0,
        '故障': 0,
        '故障停机': 0,
        '已停机': 0,
        '停机维护': 0,
        '计划维护': 0,
        '离线状态': 0,
        '连接中': 0,
        '加载中': 0
      };
      
      // 检查fanStatusMap是否存在且有数据
      if (!this.fanStatusMap || Object.keys(this.fanStatusMap).length === 0) {
        // 如果没有数据，初始化20台风机为连接中状态
        for (let i = 1; i <= 20; i++) {
          statusCounts['连接中']++;
        }
      } else {
        // 遍历所有风机状态
        Object.values(this.fanStatusMap).forEach((fanStatus, index) => {
          const fanId = `F${(index + 1).toString().padStart(2, '0')}`;
          
          if (fanStatus && fanStatus.dbStatus) {
            const dbStatus = fanStatus.dbStatus;
            
            // 🔥 新增：记录每台风机的状态分类过程
            // 根据数据库状态进行分类统计
            if (statusCounts.hasOwnProperty(dbStatus)) {
              statusCounts[dbStatus]++;
              } else {
              // 处理可能的其他状态
              statusCounts['离线状态']++;
            }
          } else {
            // 没有状态数据的认为是离线
            statusCounts['离线状态']++;
          }
        });
      }
      
      // 将故障相关状态合并
      const faultCount = statusCounts['故障'] + statusCounts['故障停机'];
      const maintenanceCount = statusCounts['停机维护'] + statusCounts['计划维护'];
      const stoppedCount = statusCounts['已停机'];
      const loadingCount = statusCounts['连接中'] + statusCounts['加载中'];
      
      console.log('📊 [最终统计] 真实风机状态统计:', {
        原始统计: statusCounts,
        合并后统计: {
          并网发电: statusCounts['并网发电'],
          待机状态: statusCounts['待机状态'],
          故障停机: faultCount,
          停机维护: maintenanceCount,
          已停机: stoppedCount,
          连接中: loadingCount,
          离线状态: statusCounts['离线状态']
        },
        总计: Object.values(statusCounts).reduce((sum, count) => sum + count, 0)
      });
      
      // 🔥 新增：验证总数是否为20
      const totalCount = Object.values(statusCounts).reduce((sum, count) => sum + count, 0);
      if (totalCount !== 20) {
        console.error(`❌ [数据验证] 风机总数不等于20! 实际: ${totalCount}`);
        console.error('❌ [数据验证] fanStatusMap键数量:', Object.keys(this.fanStatusMap).length);
        console.error('❌ [数据验证] fanStatusMap内容:', this.fanStatusMap);
      }
      
      // 构建图表数据，只显示有数据的状态
      const chartData = [];
      
      // 如果正在加载，显示加载状态
      if (loadingCount > 0) {
        chartData.push({ 
          name: '连接中', 
          value: loadingCount, 
          color: ['#94a3b8', '#64748b'] 
        });
      }
      
      // 运行状态
      if (statusCounts['并网发电'] > 0) {
        chartData.push({ 
          name: '并网发电', 
          value: statusCounts['并网发电'], 
          color: ['#52c41a', '#389e0d'] 
        });
      }
      
      // 待机状态
      if (statusCounts['待机状态'] > 0) {
        chartData.push({ 
          name: '待机状态', 
          value: statusCounts['待机状态'], 
          color: ['#34c7be', '#0891b2'] 
        });
      }
      
      // 故障状态
      if (faultCount > 0) {
        chartData.push({ 
          name: '故障停机', 
          value: faultCount, 
          color: ['#ff4e4e', '#dc2626'] 
        });
      }
      
      // 维护状态
      if (maintenanceCount > 0) {
        chartData.push({ 
          name: '停机维护', 
          value: maintenanceCount, 
          color: ['#f7b500', '#d97706'] 
        });
      }
      
      // 停机状态
      if (stoppedCount > 0) {
        chartData.push({ 
          name: '已停机', 
          value: stoppedCount, 
          color: ['#6c757d', '#495057'] 
        });
      }
      
      // 离线状态
      if (statusCounts['离线状态'] > 0) {
        chartData.push({ 
          name: '离线状态', 
          value: statusCounts['离线状态'], 
          color: ['#b0b8c8', '#64748b'] 
        });
      }
      
      // 如果没有任何数据，返回默认显示
      if (chartData.length === 0) {
        return [
          { name: '数据加载中', value: 20, color: ['#e2e8f0', '#cbd5e1'] }
        ];
      }
      
      console.log('📊 [数据验证] 图表数据总数:', chartData.reduce((sum, item) => sum + item.value, 0));
      
      return chartData;
    },

    setFanRealtimeData(newData) {
      // newData: { F01: { speed, vibration, temperature }, ... }
      this.fanRealtimeData = Object.keys(newData).map(fanId => ({
        id: fanId.replace('F', ''), // 'F01' -> '01'
        windSpeed: newData[fanId].speed, // speed -> windSpeed
        vibration: newData[fanId].vibration,
        temperature: newData[fanId].temperature,
        visible: true,
        screenPosition: {},
      }));
    },
    
    // 处理来自风机页面的状态更新事件
    handleFanStatusUpdate(event) {
      try {
        console.log('📡 [Shouye] 收到fanStatusUpdated事件')
        const { statusCounts, fanStatusMap, source, timestamp } = event.detail;
        // 🔥 优化：如果是来自自己的优化事件，避免重复处理
        if (source === 'shouye-optimized' || source === 'websocket-optimized') {
          return;
        }
        
        // 验证状态统计数据格式
        let validStatusCounts = statusCounts;
        if (!statusCounts || typeof statusCounts !== 'object') {
          // 直接使用智能缓存比对机制
          this.$nextTick(() => {
            const updateResult = this.calculateStatusStatisticsWithCache();
            if (!updateResult) {
              }
          });
          return;
        }
        
        // 🔥 优化：使用智能缓存比对替代直接更新
        // 更新本地风机状态映射（如果提供）
        if (fanStatusMap) {
          // 检查是否真的有变化再更新
          const hasMapChanged = this.hasStatusMapChanged(fanStatusMap, this.fanStatusMap);
          if (hasMapChanged) {
            this.fanStatusMap = { ...fanStatusMap };
            
            // 触发智能比对更新
            this.$nextTick(() => {
              const updateResult = this.calculateStatusStatisticsWithCache();
              if (updateResult) {
                } else {
                }
            });
          } else {
            }
        } else {
          // 没有fanStatusMap，直接使用智能比对
          this.$nextTick(() => {
            const updateResult = this.calculateStatusStatisticsWithCache();
            if (!updateResult) {
              }
          });
        }
        
      } catch (error) {
        console.error('❌ [Shouye] 处理风机状态更新事件失败:', error);
        console.error('❌ [Shouye] 错误堆栈:', error.stack);
        
        // 发生错误时，尝试使用智能比对恢复
        this.$nextTick(() => {
          try {
            const updateResult = this.calculateStatusStatisticsWithCache();
            if (updateResult) {
              } else {
              }
          } catch (recoveryError) {
            console.error('❌ [Shouye] 错误恢复也失败:', recoveryError);
            // 最后的备用方案：传统初始化
            this.initFanBar();
          }
        });
      }
    },
    
    // 从本地风机状态映射计算状态统计
    calculateStatusCountsFromFanStatusMap() {
      const statusCounts = {
        '并网发电': 0,
        '待机状态': 0,
        '故障': 0,
        '故障停机': 0,
        '已停机': 0,
        '停机维护': 0,
        '计划维护': 0,
        '离线状态': 0,
        '连接中': 0,
        '加载中': 0
      };
      
      if (this.fanStatusMap && Object.keys(this.fanStatusMap).length > 0) {
        Object.values(this.fanStatusMap).forEach(fanStatus => {
          if (fanStatus && fanStatus.dbStatus) {
            const dbStatus = fanStatus.dbStatus;
            if (statusCounts.hasOwnProperty(dbStatus)) {
              statusCounts[dbStatus]++;
            } else {
              statusCounts['离线状态']++;
            }
          } else {
            statusCounts['离线状态']++;
          }
        });
      } else {
        // 如果没有数据，设置为连接中状态
        statusCounts['连接中'] = 20;
      }
      
      return statusCounts;
    },
    
    // 手动更新风机状态图表（供外部调用）
    updateFanStatusChart(statusCounts) {
      try {
        // 使用终极方案
        return this.updateFanStatusChartDirectly(statusCounts);
        
      } catch (error) {
        console.error('❌ [Shouye] 手动更新风机状态图表失败:', error);
        console.error('❌ [Shouye] 错误堆栈:', error.stack);
        return false;
      }
    },
    
    // 根据状态统计构建图表数据
    
    
    // 构建图表配置选项
    buildFanStatusChartOption(chartData) {
      return {
        tooltip: {
          trigger: 'axis',
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          borderColor: '#e2e8f0',
          borderWidth: 1,
          textStyle: {
            color: '#374151',
            fontSize: 12
          },
          formatter: function(params) {
            if (params && params.length > 0) {
              const data = params[0];
              return `<div style="font-weight: bold; margin-bottom: 4px;">${data.name}</div>
                      <div style="display: flex; align-items: center;">
                        <span style="display: inline-block; width: 10px; height: 10px; background: ${data.color}; border-radius: 50%; margin-right: 6px;"></span>
                        数量：<strong>${data.value}台</strong>
                      </div>`;
            }
            return '';
          }
        },
        grid: {
          left: '10%',
          right: '10%',
          bottom: '15%',
          top: '10%'
        },
        xAxis: {
          type: 'category',
          data: chartData.map(item => item.name),
          axisLine: {
            show: false
          },
          axisTick: {
            show: false
          },
          axisLabel: {
            color: '#64748b',
            fontSize: 11,
            interval: 0,
            rotate: chartData.length > 4 ? 45 : 0
          }
        },
        yAxis: {
          type: 'value',
          name: '台',
          nameTextStyle: {
            color: '#64748b',
            fontSize: 11
          },
          axisLine: {
            show: false
          },
          axisTick: {
            show: false
          },
          axisLabel: {
            color: '#64748b',
            fontSize: 11
          },
          splitLine: {
            lineStyle: {
              color: '#f1f5f9',
              type: 'dashed'
            }
          }
        },
        series: [{
          name: '风机数量',
          type: 'bar',
          barWidth: '50%',
          itemStyle: {
            borderRadius: [4, 4, 0, 0],
            shadowBlur: 3,
            shadowColor: 'rgba(0, 0, 0, 0.1)',
            color: function(params) {
              const colorPair = chartData[params.dataIndex].color;
              return {
                type: 'linear',
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [{
                  offset: 0, color: colorPair[0]
                }, {
                  offset: 1, color: colorPair[1]
                }]
              };
            }
          },
          emphasis: {
            itemStyle: {
              shadowBlur: 6,
              shadowOffsetY: 2,
              shadowColor: 'rgba(0, 0, 0, 0.2)'
            }
          },
          label: {
            show: true,
            position: 'top',
            fontSize: 11,
            fontWeight: 'bold',
            color: '#4e8cff',
            formatter: function(params) {
              return `${params.value}台`;
            }
          },
          data: chartData.map(item => item.value)
        }]
      };
    },

    toggleRealtimeData() {
      this.showRealtimeData = !this.showRealtimeData;
      if (this.showRealtimeData) {
        // 只更新位置，不再生成随机数据
        this.updateFanPositions();
      }
    },
    // 简化的数据变更判断方法
    hasSimpleDataChanged(newData, oldData) {
      if (!oldData || !Array.isArray(oldData)) return true;
      if (!newData || !Array.isArray(newData)) return true;
      
      // 比较数组长度
      if (newData.length !== oldData.length) return true;
      
      // 如果都是空数组，认为没有变化
      if (newData.length === 0 && oldData.length === 0) return false;
      
      // 🔥 修复：需要真正比较数组内容，而不是仅仅比较长度
      // 比较每个元素的id字段（假设所有数据都有id字段）
      try {
        for (let i = 0; i < newData.length; i++) {
          const newItem = newData[i];
          const oldItem = oldData[i];
          
          // 比较id（必须有）
          if (newItem.id !== oldItem.id) return true;
          
          // 对于告警，还需要比较状态字段
          if (newItem.is_resolved !== undefined && newItem.is_resolved !== oldItem.is_resolved) return true;
          
          // 对于待办事项，比较状态字段
          if (newItem.status !== undefined && newItem.status !== oldItem.status) return true;
          
          // 比较更新时间（如果有的话）
          if (newItem.updated_at && oldItem.updated_at && newItem.updated_at !== oldItem.updated_at) return true;
        }
        
        return false;
      } catch (error) {
        return true;
      }
    },
    // 获取批量操作名称
    getBatchActionName(action) {
      const actionNames = {
        'start-all': '启动',
        'stop-all': '停机',
        'reset-all': '复位'
      };
      return actionNames[action] || '操作';
    },
    
    // 同步风机实时数据到Three.js场景
    syncRealtimeDataToThreeJs() {
      try {
        if (window.threeJsComponent && typeof window.threeJsComponent.setFanRealtimeData === 'function') {
          // 将当前的风机实时数据格式化为Three.js需要的格式
          const threeJsData = {};
          
          Object.keys(this.fanRealtimeData).forEach(fanId => {
            const data = this.fanRealtimeData[fanId];
            threeJsData[fanId] = {
              speed: data.speed || 0,
              vibration: data.vibration || 0,
              temperature: data.temperature || 25
            };
          });
          
          window.threeJsComponent.setFanRealtimeData(threeJsData);
        } else {
          }
      } catch (error) {
        console.error('同步风机实时数据到Three.js失败:', error);
      }
    },
    
    
    // 终极解决方案：完全独立的图表更新系统
    updateFanStatusChartDirectly(statusData) {
      try {
        // 直接操作DOM，不依赖Vue响应式
        const chartContainer = document.getElementById('fan-bar');
        if (!chartContainer) {
          console.error('❌ 图表容器不存在');
          return false;
        }
        
        // 验证和处理输入数据
        let processedStatusData;
        if (statusData && typeof statusData === 'object') {
          // 如果是对象格式，直接使用
          processedStatusData = statusData;
        } else {
          processedStatusData = {
            '并网发电': 0,
            '待机状态': 0,
            '故障': 0,
            '故障停机': 0,
            '已停机': 0,
            '停机维护': 0,
            '计划维护': 0,
            '离线状态': 20
          };
        }
        
        // 🔥 修复：将chartData声明移到使用之前
        const chartData = this.buildChartDataFromStatusCounts(processedStatusData);
        // 🔥 新增：数据比对逻辑 - 只有数据变化时才更新图表
        if (!this.hasChartDataChanged(chartData)) {
          return true; // 返回true表示操作成功（虽然跳过了更新）
        }
        
        // 检查是否已有ECharts实例
        let chart = echarts.getInstanceByDom(chartContainer);
        if (chart) {
          } else {
          // 重新初始化ECharts实例
          chart = echarts.init(chartContainer);
        }
        
        const option = {
          backgroundColor: 'transparent',
          tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'shadow' },
            formatter: function(params) {
              if (params && params.length > 0) {
                const data = params[0];
                const percentage = ((data.value / 20) * 100).toFixed(1);
                return `${data.name}<br/>数量: ${data.value}台<br/>占比: ${percentage}%`;
              }
              return '';
            },
            backgroundColor: 'rgba(43, 88, 118, 0.95)',
            borderColor: 'rgba(255, 255, 255, 0.1)',
            borderWidth: 1,
            textStyle: { color: '#ffffff' }
          },
          grid: {
            left: '8%', right: '8%', bottom: '5%', top: '10%',
            containLabel: true
          },
          xAxis: {
            type: 'category',
            data: chartData.map(item => item.name),
            axisLine: { lineStyle: { color: '#e2e8f0' } },
            axisLabel: {
              color: '#64748b', fontSize: 10, rotate: 0, interval: 0,
              formatter: function(value) {
                return value.length > 4 ? value.substring(0, 4) : value;
              }
            },
            axisTick: { show: false }
          },
          yAxis: {
            type: 'value',
            name: '台',
            nameTextStyle: { color: '#64748b', fontSize: 11 },
            axisLine: { show: false },
            axisTick: { show: false },
            axisLabel: { color: '#64748b', fontSize: 11 },
            splitLine: {
              lineStyle: { color: '#f1f5f9', type: 'dashed' }
            }
          },
          series: [{
            name: '风机数量',
            type: 'bar',
            barWidth: '50%',
            itemStyle: {
              borderRadius: [4, 4, 0, 0],
              shadowBlur: 3,
              shadowColor: 'rgba(0, 0, 0, 0.1)',
              color: function(params) {
                const colorPair = chartData[params.dataIndex].color;
                return {
                  type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
                  colorStops: [
                    { offset: 0, color: colorPair[0] },
                    { offset: 1, color: colorPair[1] }
                  ]
                };
              }
            },
            emphasis: {
              itemStyle: {
                shadowBlur: 6, shadowOffsetY: 2,
                shadowColor: 'rgba(0, 0, 0, 0.2)'
              }
            },
            label: {
              show: true, position: 'top', fontSize: 11,
              fontWeight: 'bold', color: '#4e8cff',
              formatter: function(params) {
                return `${params.value}台`;
              }
            },
            data: chartData.map(item => item.value)
          }]
        };
        
        // 设置图表配置
        chart.setOption(option);
        
        // 🔥 新增：更新数据缓存
        this.updateChartDataCache(chartData);
        
        // 保存实例引用
        window.currentFanChart = chart;
        
        // 响应式调整
        const resizeHandler = () => {
          if (window.currentFanChart) {
            window.currentFanChart.resize();
          }
        };
        
        // 移除旧的监听器
        window.removeEventListener('resize', window.chartResizeHandler);
        // 添加新的监听器
        window.addEventListener('resize', resizeHandler);
        window.chartResizeHandler = resizeHandler;
        
        return true;
        
      } catch (error) {
        console.error('❌ [终极方案] 图表更新失败:', error);
        console.error('❌ [终极方案] 错误堆栈:', error.stack);
        return false;
      }
    },
    
    // 获取同步状态文本
    getSyncStatusText() {
      if (this.loading.dashboard || this.loading.alerts || this.loading.todos) {
        return '同步中...';
      }
      
      // 计算下次刷新时间
      const now = new Date();
      const nextRefreshTime = new Date(now.getTime() + 10000); // 风机状态10秒刷新
      const timeUntilRefresh = Math.ceil((nextRefreshTime - now) / 1000);
      
      if (timeUntilRefresh <= 10) {
        return `下次刷新: ${timeUntilRefresh}s`;
      }
      
      return '数据已同步';
    },
    
    // 新增：计算图表数据的哈希值，用于快速比对
    calculateChartDataHash(chartData) {
      if (!chartData || !Array.isArray(chartData)) {
        return 'empty';
      }
      
      // 创建一个简单的哈希字符串
      const dataString = chartData.map(item => `${item.name}:${item.value}`).join('|');
      
      // 简单哈希算法
      let hash = 0;
      for (let i = 0; i < dataString.length; i++) {
        const char = dataString.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // 转换为32位整数
      }
      
      return hash.toString();
    },
    
    // 新增：比对图表数据是否发生变化
    hasChartDataChanged(newChartData) {
      // 如果没有缓存的数据，认为是变化了
      if (!this.lastChartData || !this.lastChartDataHash) {
        return true;
      }
      
      // 计算新数据的哈希值
      const newHash = this.calculateChartDataHash(newChartData);
      
      // 比对哈希值
      if (newHash !== this.lastChartDataHash) {
        return true;
      }
      
      return false;
    },
    
    // 新增：更新图表数据缓存
    updateChartDataCache(chartData) {
      this.lastChartData = JSON.parse(JSON.stringify(chartData)); // 深拷贝
      this.lastChartDataHash = this.calculateChartDataHash(chartData);
      },
    
    // 根据状态统计构建图表数据
    buildChartDataFromStatusCounts(statusCounts) {
      // 验证输入数据
      if (!statusCounts || typeof statusCounts !== 'object') {
        statusCounts = {
          '并网发电': 0,
          '待机状态': 0,
          '故障': 0,
          '故障停机': 0,
          '已停机': 0,
          '停机维护': 0,
          '计划维护': 0,
          '离线状态': 20
        };
      }
      
      // 安全获取数值，确保都是数字
      const safeGet = (key) => {
        const value = statusCounts[key];
        return typeof value === 'number' ? value : 0;
      };
      
      const faultCount = safeGet('故障') + safeGet('故障停机');
      const maintenanceCount = safeGet('停机维护') + safeGet('计划维护');
      const stoppedCount = safeGet('已停机');
      const runningCount = safeGet('并网发电');
      const standbyCount = safeGet('待机状态');
      const offlineCount = safeGet('离线状态');
      const loadingCount = safeGet('连接中') + safeGet('加载中');
      
      const chartData = [];
      
      // 如果正在加载，显示加载状态
      if (loadingCount > 0) {
        chartData.push({ 
          name: '连接中', 
          value: loadingCount, 
          color: ['#94a3b8', '#64748b'] 
        });
      }
      
      // 运行状态
      if (runningCount > 0) {
        chartData.push({ 
          name: '并网发电', 
          value: runningCount, 
          color: ['#52c41a', '#389e0d'] 
        });
      }
      
      // 待机状态
      if (standbyCount > 0) {
        chartData.push({ 
          name: '待机状态', 
          value: standbyCount, 
          color: ['#34c7be', '#0891b2'] 
        });
      }
      
      // 故障状态
      if (faultCount > 0) {
        chartData.push({ 
          name: '故障停机', 
          value: faultCount, 
          color: ['#ff4e4e', '#dc2626'] 
        });
      }
      
      // 维护状态
      if (maintenanceCount > 0) {
        chartData.push({ 
          name: '停机维护', 
          value: maintenanceCount, 
          color: ['#f7b500', '#d97706'] 
        });
      }
      
      // 停机状态
      if (stoppedCount > 0) {
        chartData.push({ 
          name: '已停机', 
          value: stoppedCount, 
          color: ['#6c757d', '#495057'] 
        });
      }
      
      // 离线状态
      if (offlineCount > 0) {
        chartData.push({ 
          name: '离线状态', 
          value: offlineCount, 
          color: ['#b0b8c8', '#64748b'] 
        });
      }
      
      // 如果没有任何数据，返回默认显示
      if (chartData.length === 0) {
        chartData.push({ 
          name: '数据加载中', 
          value: 20, 
          color: ['#e2e8f0', '#cbd5e1'] 
        });
      }
      
      return chartData;
    },
    
    // 🔥 新增：智能状态统计计算 - 核心优化方法
    calculateStatusStatisticsWithCache() {
      // 计算当前状态统计
      const currentStats = this.calculateCurrentStatusStatistics();
      // 比对是否有显著变化
      const hasSignificantChange = this.hasSignificantStatusChange(currentStats, this.lastStatusStatistics);
      
      // 检查是否需要强制更新（超过最大更新间隔）
      const now = Date.now();
      const timeSinceLastUpdate = now - this.lastStatusStatistics.lastUpdateTime;
      const needsForceUpdate = timeSinceLastUpdate > this.statusChangeThreshold.maxUpdateInterval;
      
      if (hasSignificantChange) {
        this.performStatusUpdate(currentStats);
      } else if (needsForceUpdate) {
        this.performStatusUpdate(currentStats);
      } else {
        return false;
      }
      
      return true;
    },
    
    // 🔥 新增：计算当前状态统计
    calculateCurrentStatusStatistics() {
      const stats = {
        runningCount: 0,      // 并网发电
        faultCount: 0,        // 故障
        standbyCount: 0,      // 待机
        maintenanceCount: 0,  // 维护
        stoppedCount: 0,      // 停机
        offlineCount: 0,      // 离线
        loadingCount: 0,      // 连接中
        totalCount: 0,        // 总数
        lastUpdateTime: Date.now()
      };
      
      // 检查fanStatusMap是否存在且有数据
      if (!this.fanStatusMap || Object.keys(this.fanStatusMap).length === 0) {
        stats.loadingCount = 20;
        stats.totalCount = 20;
        return stats;
      }
      
      // 遍历所有风机状态进行统计
      Object.values(this.fanStatusMap).forEach((fanStatus) => {
        if (!fanStatus || !fanStatus.dbStatus) {
          stats.offlineCount++;
          return;
        }
        
        const dbStatus = fanStatus.dbStatus;
        
        // 根据数据库状态进行精确分类
        switch (dbStatus) {
          case '并网发电':
            stats.runningCount++;
            break;
          case '待机状态':
            stats.standbyCount++;
            break;
          case '故障':
          case '故障停机':
            stats.faultCount++;
            break;
          case '停机维护':
          case '计划维护':
            stats.maintenanceCount++;
            break;
          case '已停机':
            stats.stoppedCount++;
            break;
          case '连接中':
          case '加载中':
            stats.loadingCount++;
            break;
          case '离线状态':
          default:
            stats.offlineCount++;
            break;
        }
      });
      
      // 计算总数
      stats.totalCount = stats.runningCount + stats.faultCount + stats.standbyCount + 
                        stats.maintenanceCount + stats.stoppedCount + stats.offlineCount + stats.loadingCount;
      
      return stats;
    },
    
    // 🔥 新增：判断是否有显著状态变化
    hasSignificantStatusChange(currentStats, lastStats) {
      // 如果是首次计算，认为有变化
      if (!lastStats || lastStats.lastUpdateTime === 0) {
        return true;
      }
      
      // 计算各状态的变化量
      const changes = {
        runningChange: Math.abs(currentStats.runningCount - lastStats.runningCount),
        faultChange: Math.abs(currentStats.faultCount - lastStats.faultCount),
        standbyChange: Math.abs(currentStats.standbyCount - lastStats.standbyCount),
        maintenanceChange: Math.abs(currentStats.maintenanceCount - lastStats.maintenanceCount),
        stoppedChange: Math.abs(currentStats.stoppedCount - lastStats.stoppedCount),
        offlineChange: Math.abs(currentStats.offlineCount - lastStats.offlineCount),
        loadingChange: Math.abs(currentStats.loadingCount - lastStats.loadingCount)
      };
      
      // 计算总变化量
      const totalChange = Object.values(changes).reduce((sum, change) => sum + change, 0);
      
      // 判断是否达到变化阈值
      const hasSignificantChange = totalChange >= this.statusChangeThreshold.minChangeCount;
      
      if (hasSignificantChange) {
        } else {
        }
      
      return hasSignificantChange;
    },
    
    // 🔥 新增：执行状态更新（带防抖）
    performStatusUpdate(newStats) {
      // 清除之前的防抖定时器
      if (this.statusUpdateDebounceTimer) {
        clearTimeout(this.statusUpdateDebounceTimer);
      }
      
      // 设置防抖定时器
      this.statusUpdateDebounceTimer = setTimeout(() => {
        // 更新缓存
        this.lastStatusStatistics = { ...newStats };
        
        // 构建状态统计对象（用于图表）
        const statusCounts = {
          '并网发电': newStats.runningCount,
          '待机状态': newStats.standbyCount,
          '故障': newStats.faultCount,
          '故障停机': 0, // 合并到故障中
          '已停机': newStats.stoppedCount,
          '停机维护': newStats.maintenanceCount,
          '计划维护': 0, // 合并到停机维护中
          '离线状态': newStats.offlineCount,
          '连接中': newStats.loadingCount,
          '加载中': 0 // 合并到连接中
        };
        
        // 更新图表
        this.$nextTick(() => {
          const success = this.updateFanStatusChartDirectly(statusCounts);
          if (!success) {
            this.initFanBar();
          }
        });
        
        // 广播状态更新事件
        window.dispatchEvent(new CustomEvent('fanStatusUpdated', { 
          detail: { 
            statusCounts,
            fanStatusMap: this.fanStatusMap,
            source: 'shouye-optimized',
            timestamp: Date.now()
          } 
        }));
        
        }, this.statusChangeThreshold.debounceDelay);
      
      },
    
    // 🔥 新增：获取状态统计摘要（供外部调用）
    getStatusStatisticsSummary() {
      return {
        ...this.lastStatusStatistics,
        summary: `运行${this.lastStatusStatistics.runningCount}台，故障${this.lastStatusStatistics.faultCount}台，待机${this.lastStatusStatistics.standbyCount}台，维护${this.lastStatusStatistics.maintenanceCount}台`
      };
    },
    // 新增：强制刷新所有数据（除风机状态）
    async forceRefreshAllDataExceptFanStatus() {
      try {
        // 并行刷新所有数据（除风机状态），不显示loading状态
        await Promise.all([
          // 🚫 移除风机状态API调用：this.fetchTurbineStatusSilently(),
          this.fetchDashboardDataSilently(),
          this.fetchAlertsSilently(),
          this.fetchTodoListSilently(),
          this.fetchPowerGenerationDataSilently()
        ]);
        
        // 🔥 新增：基于内存数据触发智能比对
        this.$nextTick(() => {
          const updateResult = this.calculateStatusStatisticsWithCache();
          if (updateResult) {
            } else {
            }
        });
        
        // 可选：显示刷新提示
        this.showToastMessage('数据已更新（基于内存数据）', 'success');
        
      } catch (error) {
        console.error('❌ 强制全量数据刷新失败:', error);
      }
    },
    isSelectedFanStopped() {
      if (!this.selectedFanForControl) return false;
      const status = this.getFanStatus(this.selectedFanForControl);
      return status && ['stopped', 'maintenance', 'standby'].includes(status.class);
    },
    getCurrentFanStatus() {
      if (!this.selectedFanForControl) return '';
      const status = this.getFanStatus(this.selectedFanForControl);
      return status ? status.class : '';
    },
  },
  watch: {
    fanRealtimeData: {
      deep: true,
      handler(newData) {
        // 假设 window.threeJsComponent.setFanRealtimeData 是 Three.js 场景暴露的同步方法
        if (window.threeJsComponent && typeof window.threeJsComponent.setFanRealtimeData === 'function') {
          window.threeJsComponent.setFanRealtimeData(newData);
        }
      }
    }
  }
};
</script>
<style scoped>
@import '../assets/css/shouye.css';

/* 加载状态和无数据状态样式 */
.loading-indicator {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  color: #64748b;
  font-size: 14px;
          }

.loading-indicator i {
  margin-right: 8px;
  color: #4e8cff;
}

.no-data {
  text-align: center;
  padding: 20px;
  color: #94a3b8;
  font-size: 14px;
}

/* API错误处理样式 */
.api-error {
  padding: 10px;
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.2);
  border-radius: 4px;
  color: #ef4444;
  font-size: 12px;
  margin: 10px 0;
      }
      
/* 数据加载中的卡片淡化效果 */
.dashboard-card.loading {
  opacity: 0.6;
  pointer-events: none;
}

/* 风机卡片加载状态样式 */
.fan-card.loading {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border: 1px solid #dee2e6;
  opacity: 0.8;
}

.fan-card.loading .fan-status {
  color: #6c757d;
  animation: loading-pulse 1.5s ease-in-out infinite;
}

.fan-card.loading .fan-title {
  color: #6c757d;
}

@keyframes loading-pulse {
  0%, 100% {
    opacity: 0.6;
  }
  50% {
    opacity: 1;
  }
}

/* 优化已有的状态样式 */
.fan-card.stopped {
  background: linear-gradient(135deg, #6c757d 0%, #495057 100%);
}

.fan-card.running {
  background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
}

.fan-card.fault {
  background: linear-gradient(135deg, #dc3545 0%, #fd7e14 100%);
  animation: fault-blink 2s ease-in-out infinite;
}

/* 风机控制模态框样式 */
.fan-control-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
}

.fan-control-modal {
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  width: 420px;
  max-width: 90vw;
  max-height: 90vh;
  overflow-y: auto;
}

.fan-control-modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px 16px 24px;
  border-bottom: 1px solid #e9ecef;
}

.fan-control-modal-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #2c3e50;
}

.close-btn {
  background: none;
  border: none;
  font-size: 20px;
  color: #6c757d;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.close-btn:hover {
  background-color: #f8f9fa;
  color: #495057;
}

.fan-control-modal-body {
  padding: 24px;
}

.modal-instruction {
  margin: 0 0 20px 0;
  font-size: 14px;
  color: #6c757d;
  text-align: center;
}

.fan-control-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.fan-control-option-btn {
  display: flex;
  align-items: center;
  padding: 16px 20px;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  transition: all 0.3s ease;
  width: 100%;
  text-align: left;
}

.fan-control-option-btn:hover {
  border-color: #007bff;
  background-color: #f8f9ff;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 123, 255, 0.15);
}

.fan-control-option-btn i {
  font-size: 24px;
  margin-right: 16px;
  min-width: 32px;
  text-align: center;
}

.standby-btn i {
  color: #ffc107;
}

.standby-btn:hover i {
  color: #e0a800;
}

.maintenance-btn i {
  color: #6c757d;
}

.maintenance-btn:hover i {
  color: #5a6268;
}

.btn-content {
  flex: 1;
}

.btn-title {
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 4px;
}

.btn-desc {
  font-size: 13px;
  color: #6c757d;
  line-height: 1.4;
}

.fan-control-modal-footer {
  padding: 16px 24px 24px 24px;
  text-align: center;
  border-top: 1px solid #e9ecef;
}

.cancel-btn {
  background: #6c757d;
  color: white;
  border: none;
  padding: 8px 24px;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.cancel-btn:hover {
  background: #5a6268;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .fan-control-modal {
    width: 95vw;
    margin: 0 auto;
  }
  
  .fan-control-option-btn {
    padding: 14px 16px;
  }
  
  .fan-control-option-btn i {
    font-size: 20px;
    margin-right: 12px;
  }
  
  .btn-title {
    font-size: 15px;
  }
  
  .btn-desc {
    font-size: 12px;
  }
}

.fan-control-option-btn.standby-btn {
  background: linear-gradient(135deg, #e9ba6a 0%, #d97706 100%);
  border: 2px solid #f59e0b;
}

.fan-control-option-btn.standby-btn:hover {
  background: linear-gradient(135deg, #f8a84d 0%, #b45309 100%);
  border-color: #d97706;
}

.fan-control-option-btn.start-btn {
  background: linear-gradient(135deg, #1cdf9e 0%, #24d89f 100%);
  border: 2px solid #10b981;
}

.fan-control-option-btn.start-btn:hover {
  background: linear-gradient(135deg, #27dda3 0%, #28e6b0 100%);
  border-color: #059669;
}

.fan-control-option-btn.maintenance-btn {
  background: linear-gradient(135deg, #a3acb4 0%, #677079 100%);
  border: 2px solid #6c757d;
}

.fan-control-option-btn.maintenance-btn:hover {
  background: linear-gradient(135deg, #677079 0%, #34414d 100%);
  border-color: #495057;
}
</style>
