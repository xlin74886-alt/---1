<template>
  <view class="windfield-container">
    <!-- 顶部概览卡片 -->
    <view class="overview-section">
      <view class="overview-grid">
        <view class="overview-item" v-for="(item, index) in overviewData" :key="index">
          <text class="item-value">{{ item.value }}</text>
          <text class="item-label">{{ item.label }}</text>
          <text class="item-unit">{{ item.unit }}</text>
        </view>
      </view>
    </view>

    <!-- 风场分区 -->
    <view class="zones-section">
      <view class="section-header">
        <text class="section-title">风场分区</text>
        <text class="refresh-btn" @click="refreshData">🔄</text>
      </view>
      
      <view class="zones-grid">
        <view 
          class="zone-card" 
          v-for="zone in zones" 
          :key="zone.id"
          @click="showZoneDetail(zone)"
          :class="'status-' + zone.status"
        >
          <view class="zone-header">
            <text class="zone-name">{{ zone.name }}</text>
            <text class="zone-status">{{ zone.statusText }}</text>
          </view>
          
          <view class="zone-stats">
            <view class="stat-item">
              <text class="stat-label">风机数量</text>
              <text class="stat-value">{{ zone.turbineCount }}台</text>
            </view>
            <view class="stat-item">
              <text class="stat-label">运行状态</text>
              <text class="stat-value">{{ zone.runningCount }}/{{ zone.turbineCount }}</text>
            </view>
            <view class="stat-item">
              <text class="stat-label">平均功率</text>
              <text class="stat-value">{{ zone.avgPower }}kW</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 实时监控数据 -->
    <view class="monitoring-section">
      <view class="section-header">
        <text class="section-title">实时监控</text>
        <view class="monitoring-tabs">
          <text 
            class="tab-item" 
            :class="{ active: currentTab === tab }"
            v-for="tab in monitoringTabs" 
            :key="tab"
            @click="switchMonitoringTab(tab)"
          >
            {{ getTabName(tab) }}
          </text>
        </view>
      </view>
      
      <!-- 风机列表 -->
      <view class="turbine-list" v-if="currentTab === 'turbines'">
        <view 
          class="turbine-item" 
          v-for="turbine in turbines" 
          :key="turbine.id"
          @click="showTurbineDetail(turbine)"
        >
          <view class="turbine-status" :class="'status-' + turbine.status"></view>
          <view class="turbine-info">
            <text class="turbine-name">{{ turbine.name }}</text>
            <text class="turbine-location">{{ turbine.location }}</text>
          </view>
          <view class="turbine-data">
            <view class="data-item">
              <text class="data-label">功率</text>
              <text class="data-value">{{ turbine.power }}kW</text>
            </view>
            <view class="data-item">
              <text class="data-label">转速</text>
              <text class="data-value">{{ turbine.speed }}RPM</text>
            </view>
            <view class="data-item">
              <text class="data-label">风速</text>
              <text class="data-value">{{ turbine.windSpeed }}m/s</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 报警信息 -->
      <view class="alarm-list" v-if="currentTab === 'alarms'">
        <view 
          class="alarm-item" 
          v-for="alarm in alarms" 
          :key="alarm.id"
          :class="'level-' + alarm.level"
        >
          <view class="alarm-icon">⚠️</view>
          <view class="alarm-content">
            <text class="alarm-title">{{ alarm.title }}</text>
            <text class="alarm-location">{{ alarm.location }}</text>
            <text class="alarm-time">{{ alarm.time }}</text>
          </view>
          <view class="alarm-level">{{ alarm.levelText }}</view>
        </view>
      </view>

      <!-- 环境数据 -->
      <view class="environment-data" v-if="currentTab === 'environment'">
        <view class="env-grid">
          <view class="env-item" v-for="item in environmentData" :key="item.name">
            <view class="env-icon">{{ item.icon }}</view>
            <view class="env-info">
              <text class="env-name">{{ item.name }}</text>
              <text class="env-value">{{ item.value }}{{ item.unit }}</text>
            </view>
            <view class="env-trend" :class="item.trend > 0 ? 'up' : 'down'">
              {{ item.trend > 0 ? '↗' : '↘' }}
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      currentTab: 'turbines',
      monitoringTabs: ['turbines', 'alarms', 'environment'],
      overviewData: [
        { value: 45, label: '总风机', unit: '台' },
        { value: 42, label: '运行中', unit: '台' },
        { value: 2850, label: '总功率', unit: 'kW' },
        { value: 95.5, label: '效率', unit: '%' }
      ],
      zones: [],
      turbines: [],
      alarms: [],
      environmentData: []
    }
  },
  
  onLoad() {
    this.loadData()
  },
  
  onShow() {
    this.loadData()
  },
  
  methods: {
    // 加载所有数据
    loadData() {
      this.loadZones()
      this.loadTurbines()
      this.loadAlarms()
      this.loadEnvironmentData()
    },
    
    // 加载风场分区数据
    loadZones() {
      this.zones = [
        {
          id: 1,
          name: 'A区',
          status: 'normal',
          statusText: '正常',
          turbineCount: 12,
          runningCount: 12,
          avgPower: 65.8
        },
        {
          id: 2,
          name: 'B区',
          status: 'warning',
          statusText: '警告',
          turbineCount: 15,
          runningCount: 14,
          avgPower: 58.2
        },
        {
          id: 3,
          name: 'C区',
          status: 'normal',
          statusText: '正常',
          turbineCount: 10,
          runningCount: 10,
          avgPower: 72.1
        },
        {
          id: 4,
          name: 'D区',
          status: 'error',
          statusText: '故障',
          turbineCount: 8,
          runningCount: 6,
          avgPower: 42.5
        }
      ]
    },
    
    // 加载风机数据
    loadTurbines() {
      this.turbines = [
        {
          id: 1,
          name: 'A01',
          location: 'A区东侧',
          status: 'normal',
          power: 68.5,
          speed: 20.2,
          windSpeed: 8.5
        },
        {
          id: 2,
          name: 'A02',
          location: 'A区中部',
          status: 'normal',
          power: 72.1,
          speed: 21.8,
          windSpeed: 9.2
        },
        {
          id: 3,
          name: 'B05',
          location: 'B区西侧',
          status: 'warning',
          power: 45.2,
          speed: 15.6,
          windSpeed: 6.8
        },
        {
          id: 4,
          name: 'D03',
          location: 'D区南侧',
          status: 'error',
          power: 0,
          speed: 0,
          windSpeed: 7.2
        }
      ]
    },
    
    // 加载报警数据
    loadAlarms() {
      this.alarms = [
        {
          id: 1,
          title: 'A01号风机转速异常',
          location: 'A区 A01风机',
          time: '10分钟前',
          level: 'high',
          levelText: '严重'
        },
        {
          id: 2,
          title: 'B区电力系统电压波动',
          location: 'B区 变电站',
          time: '25分钟前',
          level: 'medium',
          levelText: '警告'
        },
        {
          id: 3,
          title: 'D03号风机停机检修',
          location: 'D区 D03风机',
          time: '1小时前',
          level: 'low',
          levelText: '信息'
        }
      ]
    },
    
    // 加载环境数据
    loadEnvironmentData() {
      this.environmentData = [
        { name: '风速', value: 8.2, unit: 'm/s', icon: '💨', trend: 1 },
        { name: '温度', value: 15, unit: '°C', icon: '🌡️', trend: -1 },
        { name: '湿度', value: 65, unit: '%', icon: '💧', trend: 1 },
        { name: '气压', value: 1013, unit: 'hPa', icon: '📊', trend: 0 },
        { name: '能见度', value: 12, unit: 'km', icon: '👁️', trend: 1 },
        { name: '降水', value: 0, unit: 'mm', icon: '☔', trend: 0 }
      ]
    },
    
    // 切换监控标签
    switchMonitoringTab(tab) {
      this.currentTab = tab
    },
    
    // 获取标签名称
    getTabName(tab) {
      const names = {
        turbines: '风机状态',
        alarms: '报警信息',
        environment: '环境数据'
      }
      return names[tab] || tab
    },
    
    // 显示分区详情
    showZoneDetail(zone) {
      uni.showModal({
        title: `${zone.name}详情`,
        content: `状态：${zone.statusText}\n风机数量：${zone.turbineCount}台\n运行中：${zone.runningCount}台\n平均功率：${zone.avgPower}kW`,
        showCancel: false
      })
    },
    
    // 显示风机详情
    showTurbineDetail(turbine) {
      uni.showModal({
        title: `${turbine.name}风机详情`,
        content: `位置：${turbine.location}\n功率：${turbine.power}kW\n转速：${turbine.speed}RPM\n风速：${turbine.windSpeed}m/s`,
        showCancel: false
      })
    },
    
    // 刷新数据
    refreshData() {
      uni.showLoading({
        title: '刷新中...'
      })
      
      setTimeout(() => {
        this.loadData()
        uni.hideLoading()
        uni.showToast({
          title: '刷新成功',
          icon: 'success'
        })
      }, 1000)
    }
  }
}
</script>

<style lang="scss" scoped>
.windfield-container {
  background: #f8f9fa;
  min-height: 100vh;
}

.overview-section {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 40rpx 30rpx;
  color: white;
  
  .overview-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20rpx;
    
    .overview-item {
      text-align: center;
      
      .item-value {
        display: block;
        font-size: 48rpx;
        font-weight: bold;
        margin-bottom: 8rpx;
      }
      
      .item-label {
        display: block;
        font-size: 24rpx;
        opacity: 0.9;
        margin-bottom: 4rpx;
      }
      
      .item-unit {
        font-size: 20rpx;
        opacity: 0.7;
      }
    }
  }
}

.zones-section, .monitoring-section {
  margin: 30rpx;
  
  .section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20rpx;
    
    .section-title {
      font-size: 32rpx;
      font-weight: bold;
      color: #333;
    }
    
    .refresh-btn {
      font-size: 28rpx;
      color: #3498db;
    }
    
    .monitoring-tabs {
      display: flex;
      gap: 20rpx;
      
      .tab-item {
        padding: 12rpx 24rpx;
        background: #f8f9fa;
        border-radius: 20rpx;
        font-size: 24rpx;
        color: #666;
        
        &.active {
          background: #3498db;
          color: white;
        }
      }
    }
  }
}

.zones-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20rpx;
  
  .zone-card {
    background: white;
    border-radius: 16rpx;
    padding: 30rpx;
    box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.1);
    border-left: 8rpx solid;
    
    &.status-normal {
      border-left-color: #27ae60;
    }
    
    &.status-warning {
      border-left-color: #f39c12;
    }
    
    &.status-error {
      border-left-color: #e74c3c;
    }
    
    .zone-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 20rpx;
      
      .zone-name {
        font-size: 28rpx;
        font-weight: bold;
        color: #333;
      }
      
      .zone-status {
        font-size: 22rpx;
        padding: 4rpx 12rpx;
        border-radius: 12rpx;
        background: #f8f9fa;
        color: #666;
      }
    }
    
    .zone-stats {
      .stat-item {
        display: flex;
        justify-content: space-between;
        margin-bottom: 12rpx;
        
        .stat-label {
          font-size: 24rpx;
          color: #666;
        }
        
        .stat-value {
          font-size: 24rpx;
          color: #333;
          font-weight: 500;
        }
      }
    }
  }
}

.turbine-list {
  .turbine-item {
    display: flex;
    align-items: center;
    background: white;
    border-radius: 16rpx;
    padding: 30rpx;
    margin-bottom: 20rpx;
    box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.1);
    
    .turbine-status {
      width: 16rpx;
      height: 16rpx;
      border-radius: 50%;
      margin-right: 20rpx;
      
      &.status-normal {
        background: #27ae60;
      }
      
      &.status-warning {
        background: #f39c12;
      }
      
      &.status-error {
        background: #e74c3c;
      }
    }
    
    .turbine-info {
      flex: 1;
      margin-right: 20rpx;
      
      .turbine-name {
        display: block;
        font-size: 28rpx;
        font-weight: bold;
        color: #333;
        margin-bottom: 8rpx;
      }
      
      .turbine-location {
        font-size: 24rpx;
        color: #666;
      }
    }
    
    .turbine-data {
      display: flex;
      gap: 30rpx;
      
      .data-item {
        text-align: center;
        
        .data-label {
          display: block;
          font-size: 22rpx;
          color: #999;
          margin-bottom: 4rpx;
        }
        
        .data-value {
          font-size: 24rpx;
          color: #333;
          font-weight: 500;
        }
      }
    }
  }
}

.alarm-list {
  .alarm-item {
    display: flex;
    align-items: center;
    background: white;
    border-radius: 16rpx;
    padding: 30rpx;
    margin-bottom: 20rpx;
    box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.1);
    border-left: 8rpx solid;
    
    &.level-high {
      border-left-color: #e74c3c;
    }
    
    &.level-medium {
      border-left-color: #f39c12;
    }
    
    &.level-low {
      border-left-color: #3498db;
    }
    
    .alarm-icon {
      margin-right: 20rpx;
      font-size: 32rpx;
    }
    
    .alarm-content {
      flex: 1;
      
      .alarm-title {
        display: block;
        font-size: 28rpx;
        font-weight: bold;
        color: #333;
        margin-bottom: 8rpx;
      }
      
      .alarm-location {
        display: block;
        font-size: 24rpx;
        color: #666;
        margin-bottom: 8rpx;
      }
      
      .alarm-time {
        font-size: 22rpx;
        color: #999;
      }
    }
    
    .alarm-level {
      font-size: 22rpx;
      padding: 4rpx 12rpx;
      border-radius: 12rpx;
      background: #f8f9fa;
      color: #666;
    }
  }
}

.environment-data {
  .env-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20rpx;
    
    .env-item {
      display: flex;
      align-items: center;
      background: white;
      border-radius: 16rpx;
      padding: 30rpx;
      box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.1);
      
      .env-icon {
        margin-right: 20rpx;
        font-size: 36rpx;
      }
      
      .env-info {
        flex: 1;
        
        .env-name {
          display: block;
          font-size: 24rpx;
          color: #666;
          margin-bottom: 8rpx;
        }
        
        .env-value {
          font-size: 32rpx;
          font-weight: bold;
          color: #333;
        }
      }
      
      .env-trend {
        font-size: 24rpx;
        
        &.up {
          color: #27ae60;
        }
        
        &.down {
          color: #e74c3c;
        }
      }
    }
  }
}
</style>
 