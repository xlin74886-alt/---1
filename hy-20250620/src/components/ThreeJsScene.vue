<template>
  <div id="threejs-container" ref="threeContainer" class="w-full h-full">
    <!-- 环境监测UI覆盖层 -->
    <div class="environment-overlay" v-if="showEnvironmentOverlay || true">
      <div class="environment-overlay-list">
        <div class="environment-overlay-item">
          <i class="fas fa-wind environment-item-icon"></i>
          <span class="environment-item-text">海面风速 12.5 m/s</span>
        </div>
        
        <div class="environment-overlay-item">
          <i class="fas fa-water environment-item-icon"></i>
          <span class="environment-item-text">海浪高度 2.1 m</span>
        </div>
        
        <div class="environment-overlay-item">
          <i class="fas fa-thermometer-half environment-item-icon"></i>
          <span class="environment-item-text">气温 23.4 ℃</span>
        </div>
        
        <div class="environment-overlay-item">
          <i class="fas fa-eye environment-item-icon"></i>
          <span class="environment-item-text">能见度 8.6 km</span>
        </div>
      </div>
    </div>

    <!-- 模式状态显示 -->
    <div class="mode-status-display" v-if="showEnvironmentOverlay || true">
      <div class="mode-status-item">
        <i class="mode-status-icon"></i>
        <span class="mode-status-text">{{ currentMode.name }}运行中</span>
      </div>
    </div>

    <!-- 实时数据控制按钮 -->
    <div class="realtime-data-control">
      <button 
        class="realtime-data-btn" 
        @click="toggleRealtimeData"
        :class="{ 'active': showRealtimeData }"
      >
        <i class="fas fa-chart-line"></i>
      </button>
    </div>

    <!-- 风机控制按钮组 -->
    <div class="fan-control-buttons">
      <button 
        class="fan-control-btn" 
        :class="{ 'btn-stop': allFansRunning }" 
        @click="handleBatchControl('start-stop')"
        :title="allFansRunning ? '一键停机' : '一键启动'"
      >
        <i class="fas fa-power-off"></i>
      </button>
      <button 
        class="fan-control-btn btn-reset" 
        @click="handleBatchControl('reset')"
        title="批量复位"
      >
        <i class="fas fa-redo"></i>
      </button>
      <!-- 新增：查看单机3D设备按钮 -->
      <button
        class="fan-control-btn btn-info"
        @click="openDevice3D"
        title="查看3D设备模型"
      >
        <i class="fas fa-cube"></i>
      </button>
      <!-- 查看海上风场整体3D按钮 -->
      <button
        class="fan-control-btn btn-success"
        @click="openWindFarm3D"
        title="查看海上风场3D场景"
      >
        <i class="fas fa-water"></i>
      </button>
    </div>

    <!-- 风机实时数据Tips -->
    <div v-if="showRealtimeData" class="fan-tips-container">
      <div 
        v-for="(fan, index) in fanRealtimeData" 
        :key="index"
        class="fan-tip"
        :style="fan.screenPosition"
        :class="{ 
          'tip-visible': showRealtimeData && fan.visible,
          'tip-fault': isFaultFan(parseInt(fan.id)),
          'tip-stopped': isStoppedFan(parseInt(fan.id))
        }"
      >
        <div class="fan-tip-header" v-if="!isFaultFan(parseInt(fan.id)) && !isStoppedFan(parseInt(fan.id))">
          F{{ fan.id.padStart(2, '0') }}
        </div>
        <!-- 故障风机显示故障标识 -->
        <template v-if="isFaultFan(parseInt(fan.id))">
          <div class="fan-tip-row fault-indicator">
            <i class="fas fa-exclamation-triangle tip-icon"></i>
            <span class="tip-value">F{{ fan.id.padStart(2, '0') }}</span>
          </div>
        </template>
        <!-- 停机/待机/维护风机显示黄色小框 -->
        <template v-else-if="isStoppedFan(parseInt(fan.id))">
          <div class="fan-tip-row stopped-indicator">
            <i class="fas fa-pause-circle tip-icon"></i>
            <span class="tip-value">停机/待机</span>
          </div>
        </template>
        <!-- 正常风机显示详细数据 -->
        <template v-else>
          <div class="fan-tip-row">
            <i class="fas fa-tachometer-alt tip-icon"></i>
            <span class="tip-value">{{ fan.windSpeed }}</span>
            <span class="tip-unit">rpm</span>
          </div>
          <div class="fan-tip-row">
            <i class="fas fa-wave-square tip-icon"></i>
            <span class="tip-value">{{ fan.vibration }}</span>
            <span class="tip-unit">mm/s</span>
          </div>
          <div class="fan-tip-row">
            <i class="fas fa-thermometer-half tip-icon"></i>
            <span class="tip-value">{{ fan.temperature }}</span>
            <span class="tip-unit">°C</span>
          </div>
        </template>
      </div>
    </div>

    <!-- 风机信息框 -->
    <div v-if="showFanInfo" class="fan-info-modal" @click.self="closeFanInfo">
      <div class="fan-info-content">
        <div class="fan-info-header">
          <h3>
            <i class="fas fa-wind"></i>
            {{ selectedFan.name }}
          </h3>
          <button class="close-btn" @click="closeFanInfo">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="fan-info-body">
          <div class="fan-status-indicator" :class="selectedFan.status">
            <i :class="selectedFan.statusIcon"></i>
            <span>{{ selectedFan.statusText }}</span>
          </div>
          
          <div class="fan-info-grid">
            <div class="info-item">
              <label>风机编号</label>
              <span>{{ selectedFan.id }}</span>
            </div>
            <div class="info-item">
              <label>发电功率</label>
              <span>{{ selectedFan.power }}kW</span>
            </div>
            <div class="info-item">
              <label>风速</label>
              <span>{{ selectedFan.windSpeed }}m/s</span>
            </div>
            <div class="info-item">
              <label>叶片转速</label>
              <span>{{ selectedFan.rotorSpeed }}rpm</span>
            </div>
            <div class="info-item">
              <label>振动监测</label>
              <span>{{ selectedFan.vibration }}mm/s</span>
            </div>
            <div class="info-item">
              <label>机舱温度</label>
              <span>{{ selectedFan.temperature }}°C</span>
            </div>
            <div class="info-item">
              <label>运行时长</label>
              <span>{{ selectedFan.runTime }}小时</span>
            </div>
            <div class="info-item">
              <label>维护状态</label>
              <span>{{ selectedFan.maintenance }}</span>
            </div>
            <div class="info-item">
              <label>今日发电量</label>
              <span>{{ selectedFan.dailyGeneration }}kWh</span>
            </div>
            <div class="info-item">
              <label>累计发电量</label>
              <span>{{ selectedFan.totalGeneration }}MWh</span>
            </div>
          </div>
          
          <div class="fan-controls">
            <button 
              class="control-btn" 
              :class="{ 'btn-danger': selectedFan.isRunning, 'btn-success': !selectedFan.isRunning }"
              @click="toggleSelectedFan"
            >
              <i :class="selectedFan.isRunning ? 'fas fa-stop' : 'fas fa-play'"></i>
              {{ selectedFan.isRunning ? '停止风机' : '启动风机' }}
            </button>
            
            <button class="control-btn btn-warning" @click="scheduleMaintenance">
              <i class="fas fa-tools"></i>
              预约维护
            </button>
            
            <button class="control-btn btn-info" @click="viewHistory">
              <i class="fas fa-chart-line"></i>
              查看历史
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 确认弹窗 -->
    <div class="confirm-modal" v-if="showConfirmModal" @click.self="cancelConfirm">
      <div class="confirm-content">
        <div class="confirm-header">
          <h3>
            <i class="fas fa-exclamation-triangle"></i>
            操作确认
          </h3>
        </div>
        <div class="confirm-body">
          <p>{{ confirmMessage }}</p>
          <div class="confirm-details" v-if="confirmDetails">
            {{ confirmDetails }}
          </div>
        </div>
        <div class="confirm-actions">
          <button class="confirm-btn cancel-btn" @click="cancelConfirm">
            <i class="fas fa-times"></i>
            取消
          </button>
          <button class="confirm-btn confirm-btn-primary" @click="executeConfirm">
            <i class="fas fa-check"></i>
            确认
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { markRaw } from 'vue';

export default {
  name: 'ThreeJsScene',
  data() {
    return {
      camera: null,
      scene: null,
      renderer: null,
      controls: null,
      windBlade: null,
      // 20台风机变量
      windBlade001: null,
      windBlade002: null,
      windBlade003: null,
      windBlade004: null,
      windBlade005: null,
      windBlade006: null,
      windBlade007: null,
      windBlade008: null,
      windBlade009: null,
      windBlade010: null,
      windBlade011: null,
      windBlade012: null,
      windBlade013: null,
      windBlade014: null,
      windBlade015: null,
      windBlade016: null,
      windBlade017: null,
      windBlade018: null,
      windBlade019: null,
      windBlade020: null,
      // 控制状态
      allFansRunning: true,
      fanStatusArr: Array(21).fill(true), // 0号不用，1~20号风机
      faultFansArr: Array(21).fill(false), // 0号不用，1~20号风机故障状态
      faultOverlayMaterials: [], // 故障覆盖材质数组
      yellowOverlayMaterials: [], // 停机/待机覆盖材质数组
      animationId: null,
      animationFunctions: [],
      // 点击检测相关
      raycaster: null,
      mouse: { x: 0, y: 0 },
      showFanInfo: false,
      selectedFan: null,
      // 环境监测UI覆盖层显示状态
      showEnvironmentOverlay: false,
      // 当前选择的模式
      currentMode: {
        name: '标准模式',
        desc: '适用于日常生产管理',
        icon: 'fa fa-dashboard'
      },
      // 风机数据
      fanData: {
        1: { id: '001', name: '海上风机F001', power: 2800, windSpeed: 12.3, rotorSpeed: 18.5, runTime: 5642, maintenance: '正常', dailyGeneration: 67200, totalGeneration: 1542.6, status: 'running', statusIcon: 'fas fa-play-circle', statusText: '运行中', isRunning: true },
        2: { id: '002', name: '海上风机F002', power: 2950, windSpeed: 13.1, rotorSpeed: 19.2, runTime: 5598, maintenance: '正常', dailyGeneration: 70800, totalGeneration: 1489.3, status: 'running', statusIcon: 'fas fa-play-circle', statusText: '运行中', isRunning: true },
        3: { id: '003', name: '海上风机F003', power: 2720, windSpeed: 11.8, rotorSpeed: 17.9, runTime: 5234, maintenance: '预警', dailyGeneration: 65280, totalGeneration: 1398.7, status: 'warning', statusIcon: 'fas fa-exclamation-triangle', statusText: '运行预警', isRunning: true },
        4: { id: '004', name: '海上风机F004', power: 0, windSpeed: 8.2, rotorSpeed: 0, runTime: 4856, maintenance: '维护中', dailyGeneration: 0, totalGeneration: 1287.4, status: 'stopped', statusIcon: 'fas fa-stop-circle', statusText: '维护停机', isRunning: false },
        5: { id: '005', name: '海上风机F005', power: 3100, windSpeed: 14.2, rotorSpeed: 20.1, runTime: 5789, maintenance: '正常', dailyGeneration: 74400, totalGeneration: 1623.8, status: 'running', statusIcon: 'fas fa-play-circle', statusText: '运行中', isRunning: true },
        6: { id: '006', name: '海上风机F006', power: 2890, windSpeed: 12.9, rotorSpeed: 18.8, runTime: 5467, maintenance: '正常', dailyGeneration: 69360, totalGeneration: 1456.2, status: 'running', statusIcon: 'fas fa-play-circle', statusText: '运行中', isRunning: true },
        7: { id: '007', name: '海上风机F007', power: 2650, windSpeed: 11.4, rotorSpeed: 17.3, runTime: 5123, maintenance: '正常', dailyGeneration: 63600, totalGeneration: 1365.9, status: 'running', statusIcon: 'fas fa-play-circle', statusText: '运行中', isRunning: true },
        8: { id: '008', name: '海上风机F008', power: 2980, windSpeed: 13.6, rotorSpeed: 19.5, runTime: 5634, maintenance: '正常', dailyGeneration: 71520, totalGeneration: 1578.4, status: 'running', statusIcon: 'fas fa-play-circle', statusText: '运行中', isRunning: true },
        9: { id: '009', name: '海上风机F009', power: 2750, windSpeed: 12.1, rotorSpeed: 18.1, runTime: 5345, maintenance: '正常', dailyGeneration: 66000, totalGeneration: 1423.1, status: 'running', statusIcon: 'fas fa-play-circle', statusText: '运行中', isRunning: true },
        10: { id: '010', name: '海上风机F010', power: 2820, windSpeed: 12.7, rotorSpeed: 18.6, runTime: 5478, maintenance: '正常', dailyGeneration: 67680, totalGeneration: 1467.5, status: 'running', statusIcon: 'fas fa-play-circle', statusText: '运行中', isRunning: true },
        11: { id: '011', name: '海上风机F011', power: 2680, windSpeed: 11.6, rotorSpeed: 17.5, runTime: 5189, maintenance: '检修', dailyGeneration: 64320, totalGeneration: 1389.2, status: 'warning', statusIcon: 'fas fa-exclamation-triangle', statusText: '待检修', isRunning: true },
        12: { id: '012', name: '海上风机F012', power: 3050, windSpeed: 13.9, rotorSpeed: 19.8, runTime: 5701, maintenance: '正常', dailyGeneration: 73200, totalGeneration: 1598.7, status: 'running', statusIcon: 'fas fa-play-circle', statusText: '运行中', isRunning: true },
        13: { id: '013', name: '海上风机F013', power: 2790, windSpeed: 12.4, rotorSpeed: 18.3, runTime: 5412, maintenance: '正常', dailyGeneration: 66960, totalGeneration: 1445.8, status: 'running', statusIcon: 'fas fa-play-circle', statusText: '运行中', isRunning: true },
        14: { id: '014', name: '海上风机F014', power: 2920, windSpeed: 13.2, rotorSpeed: 19.0, runTime: 5567, maintenance: '正常', dailyGeneration: 70080, totalGeneration: 1523.4, status: 'running', statusIcon: 'fas fa-play-circle', statusText: '运行中', isRunning: true },
        15: { id: '015', name: '海上风机F015', power: 2710, windSpeed: 11.9, rotorSpeed: 17.7, runTime: 5267, maintenance: '正常', dailyGeneration: 65040, totalGeneration: 1401.3, status: 'running', statusIcon: 'fas fa-play-circle', statusText: '运行中', isRunning: true },
        16: { id: '016', name: '海上风机F016', power: 2860, windSpeed: 12.8, rotorSpeed: 18.7, runTime: 5523, maintenance: '正常', dailyGeneration: 68640, totalGeneration: 1489.6, status: 'running', statusIcon: 'fas fa-play-circle', statusText: '运行中', isRunning: true },
        17: { id: '017', name: '海上风机F017', power: 2990, windSpeed: 13.7, rotorSpeed: 19.6, runTime: 5678, maintenance: '正常', dailyGeneration: 71760, totalGeneration: 1567.2, status: 'running', statusIcon: 'fas fa-play-circle', statusText: '运行中', isRunning: true },
        18: { id: '018', name: '海上风机F018', power: 2740, windSpeed: 12.0, rotorSpeed: 18.0, runTime: 5298, maintenance: '正常', dailyGeneration: 65760, totalGeneration: 1412.7, status: 'running', statusIcon: 'fas fa-play-circle', statusText: '运行中', isRunning: true },
        19: { id: '019', name: '海上风机F019', power: 2880, windSpeed: 13.0, rotorSpeed: 18.9, runTime: 5589, maintenance: '正常', dailyGeneration: 69120, totalGeneration: 1534.1, status: 'running', statusIcon: 'fas fa-play-circle', statusText: '运行中', isRunning: true },
        20: { id: '020', name: '海上风机F020', power: 2800, windSpeed: 12.5, rotorSpeed: 18.4, runTime: 5456, maintenance: '正常', dailyGeneration: 67200, totalGeneration: 1478.9, status: 'running', statusIcon: 'fas fa-play-circle', statusText: '运行中', isRunning: true }
      },
      showRealtimeData: false,
      realtimeDataTimer: null,
      fanRealtimeData: [
        { id: '1', windSpeed: 18.5, vibration: 2.3, temperature: 45.2, worldPosition: new THREE.Vector3(), screenPosition: { top: '0px', left: '0px' }, visible: false },
        { id: '2', windSpeed: 19.2, vibration: 1.8, temperature: 42.7, worldPosition: new THREE.Vector3(), screenPosition: { top: '0px', left: '0px' }, visible: false },
        { id: '3', windSpeed: 17.9, vibration: 3.1, temperature: 48.3, worldPosition: new THREE.Vector3(), screenPosition: { top: '0px', left: '0px' }, visible: false },
        { id: '4', windSpeed: 0.0, vibration: 0.0, temperature: 35.1, worldPosition: new THREE.Vector3(), screenPosition: { top: '0px', left: '0px' }, visible: false },
        { id: '5', windSpeed: 20.1, vibration: 2.1, temperature: 44.8, worldPosition: new THREE.Vector3(), screenPosition: { top: '0px', left: '0px' }, visible: false },
        { id: '6', windSpeed: 18.8, vibration: 2.5, temperature: 46.3, worldPosition: new THREE.Vector3(), screenPosition: { top: '0px', left: '0px' }, visible: false },
        { id: '7', windSpeed: 17.3, vibration: 2.8, temperature: 47.1, worldPosition: new THREE.Vector3(), screenPosition: { top: '0px', left: '0px' }, visible: false },
        { id: '8', windSpeed: 19.5, vibration: 1.9, temperature: 43.6, worldPosition: new THREE.Vector3(), screenPosition: { top: '0px', left: '0px' }, visible: false },
        { id: '9', windSpeed: 18.1, vibration: 2.4, temperature: 45.9, worldPosition: new THREE.Vector3(), screenPosition: { top: '0px', left: '0px' }, visible: false },
        { id: '10', windSpeed: 18.6, vibration: 2.2, temperature: 44.5, worldPosition: new THREE.Vector3(), screenPosition: { top: '0px', left: '0px' }, visible: false },
        { id: '11', windSpeed: 17.5, vibration: 3.2, temperature: 49.1, worldPosition: new THREE.Vector3(), screenPosition: { top: '0px', left: '0px' }, visible: false },
        { id: '12', windSpeed: 19.8, vibration: 1.7, temperature: 42.3, worldPosition: new THREE.Vector3(), screenPosition: { top: '0px', left: '0px' }, visible: false },
        { id: '13', windSpeed: 18.3, vibration: 2.3, temperature: 45.7, worldPosition: new THREE.Vector3(), screenPosition: { top: '0px', left: '0px' }, visible: false },
        { id: '14', windSpeed: 19.0, vibration: 2.0, temperature: 43.9, worldPosition: new THREE.Vector3(), screenPosition: { top: '0px', left: '0px' }, visible: false },
        { id: '15', windSpeed: 17.7, vibration: 2.9, temperature: 47.8, worldPosition: new THREE.Vector3(), screenPosition: { top: '0px', left: '0px' }, visible: false },
        { id: '16', windSpeed: 18.7, vibration: 2.1, temperature: 44.2, worldPosition: new THREE.Vector3(), screenPosition: { top: '0px', left: '0px' }, visible: false },
        { id: '17', windSpeed: 19.6, vibration: 1.8, temperature: 42.8, worldPosition: new THREE.Vector3(), screenPosition: { top: '0px', left: '0px' }, visible: false },
        { id: '18', windSpeed: 18.0, vibration: 2.6, temperature: 46.4, worldPosition: new THREE.Vector3(), screenPosition: { top: '0px', left: '0px' }, visible: false },
        { id: '19', windSpeed: 18.9, vibration: 2.2, temperature: 45.1, worldPosition: new THREE.Vector3(), screenPosition: { top: '0px', left: '0px' }, visible: false },
        { id: '20', windSpeed: 18.4, vibration: 2.4, temperature: 45.6, worldPosition: new THREE.Vector3(), screenPosition: { top: '0px', left: '0px' }, visible: false }
      ],
      // 确认弹窗相关数据
      showConfirmModal: false,
      confirmMessage: '',
      confirmDetails: '',
      pendingAction: null,
      pendingActionType: '',
      // 预设视角（可后续扩充）
      cameraPresets: {
        F01: {
          pos: { x: -16.44, y: 4.66, z: -17.53 },
          dir: { x: -0.00168, y: -0.00842, z: -0.9963 }
        },
        F02: {
          pos: { x: -7.71, y: 4.13, z: -17.63 },
          dir: { x: -0.0022, y: -0.0747, z: -0.9972 }
        },
        F03: {
          pos: { x: 1.23, y: 4.43, z: -18.41 },
          dir: { x: -0.0401, y: -0.0747, z: -0.9964 }
        },
        F04: {
          pos: { x: 9.89, y: 5.02, z: -18.18 },
          dir: { x: -0.0116, y: -0.122, z: -0.9925 }
        },
        F05: {
          pos: { x: 19.26, y: 4.84, z: -18.69 },
          dir: { x: -0.0116, y: -0.1268, z: -0.9919 }
        },
        F06: {
          pos: { x: -16.25, y: 5.29, z: -8.56 },
          dir: { x: -0.0259, y: -0.1738, z: -0.9844 }
        },
        F07: {
          pos: { x: -7.24, y: 5.32, z: -8.80 },
          dir: { x: -0.026, y: -0.1691, z: -0.9853 }
        },
        F08: {
          pos: { x: 1.86, y: 5.35, z: -8.09 },
          dir: { x: -0.026, y: -0.1597, z: -0.9868 }
        },
        F09: {
          pos: { x: 10.87, y: 5.42, z: -8.27 },
          dir: { x: -0.0212, y: -0.1878, z: -0.982 }
        },
        F10: {
          pos: { x: 19.81, y: 5.46, z: -8.47 },
          dir: { x: -0.0212, y: -0.1925, z: -0.9811 }
        }
      },
    };
  },
  mounted() {
    this.$nextTick(() => {
      this.initThree();
      // 检查初始模式状态
      this.checkInitialMode();
    });
    window.addEventListener('resize', this.onWindowResize);
    
    // 监听模式变化事件
    document.addEventListener('modeChanged', this.handleModeChange);
    
    // 监听模式选择变化事件
    document.addEventListener('modeSelectionChanged', this.handleModeSelectionChange);
    
    // 监听风机选择事件
    document.addEventListener('fanSelected', this.onFanSelected);
    
    // 将控制函数暴露给全局，供外部调用
    window.toggleAllFans = this.toggleAllFans;
    window.toggleFan = this.toggleFan;
    
    // 暴露组件实例到全局，用于状态同步
    window.threeJsComponent = this;
    
    // 启动实时数据更新（如果还没有启动）
    if (!this.realtimeDataTimer) {
      this.startRealtimeDataUpdate();
    }
    
    // 初始化故障风机状态（确保故障风机始终停机）
  
  },
  beforeUnmount() {
    // 移除事件监听器
    document.removeEventListener('modeChanged', this.handleModeChange);
    document.removeEventListener('modeSelectionChanged', this.handleModeSelectionChange);
    // 移除 fanSelected 监听
    document.removeEventListener('fanSelected', this.onFanSelected);
    // 清理实时数据定时器
    this.stopRealtimeDataUpdate();
    // 清理确认弹窗状态
    this.cancelConfirm();
    // 不再自动清理，让Three.js持续运行
    // this.cleanup();
    },
  methods: {
    checkInitialMode() {
      // 检查初始模式状态
      const appContainer = document.querySelector('.app-container');
      const isMonitorMode = appContainer && appContainer.classList.contains('workbench-mode');
      this.showEnvironmentOverlay = isMonitorMode;
      },
    
    handleModeChange(event) {
      // 根据模式变化控制环境监测UI覆盖层的显示
      this.showEnvironmentOverlay = event.detail.mode === 'monitor';
      },

    handleModeSelectionChange(event) {
      // 处理模式选择变化
      this.currentMode = {
        name: event.detail.mode,
        desc: event.detail.desc,
        icon: event.detail.icon
      };
      },
    
    initThree() {
      const container = this.$refs.threeContainer;
      if (!container) {
        console.error('threejs-container not found');
        return;
      }
      
      // 强制设置容器尺寸
      container.style.width = '100%';
      container.style.height = '100%';
      container.style.minHeight = '500px';
      
      // 检查是否已经初始化，避免重复创建
      if (this.scene && this.renderer && this.camera) {
        this.renderer.setSize(container.clientWidth || 1200, container.clientHeight || 800);
        if (!container.contains(this.renderer.domElement)) {
          container.appendChild(this.renderer.domElement);
        }
        // 确保动画循环始终运行
        if (!this.animationId) {
          this.animate();
        }
        return;
      }
      
      // three.js 初始化（仅在首次创建时）
      this.scene = markRaw(new THREE.Scene());
      // this.scene.background = new THREE.Color(0xe3e7f1);

      // 使用默认尺寸以防容器尺寸为0
      const width = container.clientWidth || 1200;
      const height = container.clientHeight || 800;
      
      this.camera = markRaw(new THREE.PerspectiveCamera(60, width / height, 1, 1000));
      // 调整相机位置，确保能看到场景
      this.camera.position.set(-12, 24, 32);
      this.camera.lookAt(0, 0, 0);

      this.renderer = markRaw(new THREE.WebGLRenderer({ 
        antialias: true, 
        alpha: true  // 启用透明背景
      }));
      this.renderer.setSize(width, height);
      this.renderer.setPixelRatio(window.devicePixelRatio);
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      
      // 调整曝光，让场景更亮
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 2.5; // 增加曝光值，让模型更亮
      
      container.appendChild(this.renderer.domElement);

      // 光源
      const ambient = new THREE.AmbientLight(0xffffff, 0.8);
      this.scene.add(ambient);
      const dirLight = new THREE.DirectionalLight(0xffffff, 1.0);
      // 添加补光灯
      const fillLight = new THREE.DirectionalLight(0xffffff, 0.5);
      dirLight.position.set(100, 200, 100);
      dirLight.castShadow = true;
      this.scene.add(dirLight);

      // 控制器
      this.controls = markRaw(new OrbitControls(this.camera, this.renderer.domElement));
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.1;
      this.controls.maxPolarAngle = Math.PI / 2.1;
      this.controls.minDistance = 0.01;
      this.controls.maxDistance = 1e10;

      // 初始化射线投射器
      this.raycaster = new THREE.Raycaster();
      
      // 添加点击事件监听
      this.renderer.domElement.addEventListener('click', this.onMouseClick);
      this.renderer.domElement.addEventListener('mousemove', this.onMouseMove);

      // 创建海面
      this.createOcean();
      
      // 加载海面风车模型
      this.loadModel();

      // 添加调试按钮
      this.addDebugButton(container);
      
      this.animate();
    },

    loadModel() {
      const loader = new GLTFLoader();
      // 只尝试public目录下的海面风车.glb
      const modelPath = '/海面风车.glb';
      loader.load(
        modelPath,
        (gltf) => {
          if (!gltf || !gltf.scene) {
            console.error('GLB文件加载成功但scene为空');
            return;
          }
          const model = gltf.scene;
          // 计算模型边界框
          const box = new THREE.Box3().setFromObject(model);
          const size = box.getSize(new THREE.Vector3());
          const center = box.getCenter(new THREE.Vector3());
          // 根据需要调整模型缩放
          if (size.length() < 1) {
            model.scale.setScalar(10);
            } else if (size.length() > 1000) {
            model.scale.setScalar(0.1);
            }
          this.scene.add(model);
          // 查找所有20台风机
          this.windBlade001 = model.getObjectByName('fan001');
          if (!this.windBlade001) console.warn('未找到风车001');
          else this.windBlade001 = markRaw(this.windBlade001);
          this.windBlade002 = model.getObjectByName('fan002');
          if (!this.windBlade002) console.warn('未找到风车002');
          else this.windBlade002 = markRaw(this.windBlade002);
          this.windBlade003 = model.getObjectByName('fan003');
          if (!this.windBlade003) console.warn('未找到风车003');
          else this.windBlade003 = markRaw(this.windBlade003);
          this.windBlade004 = model.getObjectByName('fan004');
          if (!this.windBlade004) console.warn('未找到风车004');
          else this.windBlade004 = markRaw(this.windBlade004);
          this.windBlade005 = model.getObjectByName('fan005');
          if (!this.windBlade005) console.warn('未找到风车005');
          else this.windBlade005 = markRaw(this.windBlade005);
          this.windBlade006 = model.getObjectByName('fan006');
          if (!this.windBlade006) console.warn('未找到风车006');
          else this.windBlade006 = markRaw(this.windBlade006);
          this.windBlade007 = model.getObjectByName('fan007');
          if (!this.windBlade007) console.warn('未找到风车007');
          else this.windBlade007 = markRaw(this.windBlade007);
          this.windBlade008 = model.getObjectByName('fan008');
          if (!this.windBlade008) console.warn('未找到风车008');
          else this.windBlade008 = markRaw(this.windBlade008);
          this.windBlade009 = model.getObjectByName('fan009');
          if (!this.windBlade009) console.warn('未找到风车009');
          else this.windBlade009 = markRaw(this.windBlade009);
          this.windBlade010 = model.getObjectByName('fan010');
          if (!this.windBlade010) console.warn('未找到风车010');
          else this.windBlade010 = markRaw(this.windBlade010);
          this.windBlade011 = model.getObjectByName('fan011');
          if (!this.windBlade011) console.warn('未找到风车011');
          else this.windBlade011 = markRaw(this.windBlade011);
          this.windBlade012 = model.getObjectByName('fan012');
          if (!this.windBlade012) console.warn('未找到风车012');
          else this.windBlade012 = markRaw(this.windBlade012);
          this.windBlade013 = model.getObjectByName('fan013');
          if (!this.windBlade013) console.warn('未找到风车013');
          else this.windBlade013 = markRaw(this.windBlade013);
          this.windBlade014 = model.getObjectByName('fan014');
          if (!this.windBlade014) console.warn('未找到风车014');
          else this.windBlade014 = markRaw(this.windBlade014);
          this.windBlade015 = model.getObjectByName('fan015');
          if (!this.windBlade015) console.warn('未找到风车015');
          else this.windBlade015 = markRaw(this.windBlade015);
          this.windBlade016 = model.getObjectByName('fan016');
          if (!this.windBlade016) console.warn('未找到风车016');
          else this.windBlade016 = markRaw(this.windBlade016);
          this.windBlade017 = model.getObjectByName('fan017');
          if (!this.windBlade017) console.warn('未找到风车017');
          else this.windBlade017 = markRaw(this.windBlade017);
          this.windBlade018 = model.getObjectByName('fan018');
          if (!this.windBlade018) console.warn('未找到风车018');
          else this.windBlade018 = markRaw(this.windBlade018);
          this.windBlade019 = model.getObjectByName('fan019');
          if (!this.windBlade019) console.warn('未找到风车019');
          else this.windBlade019 = markRaw(this.windBlade019);
          this.windBlade020 = model.getObjectByName('fan020');
          if (!this.windBlade020) console.warn('未找到风车020');
          else this.windBlade020 = markRaw(this.windBlade020);
          console.log('风机查找完成，找到的风机数量:', this.getFoundFansCount());
        },
        (progress) => {
          if (progress.total > 0) {
           
          }
        },
        (error) => {
          console.error(`路径 ${modelPath} 加载失败:`, error);
        }
      );
    },

    createOcean() {
      // 使用 three.js 自带的网格地面
      const size = 1000; // 地面大小
      const divisions = 800; // 网格分割数，越大越密
      // const gridHelper = new THREE.GridHelper(size, divisions, 0xffffff, 0xffffff); // 主色和辅助色
      // gridHelper.position.y = 0.1; // 稍微抬高，避免与其他物体Z冲突
      // this.scene.add(gridHelper);

      // 创建网格辅助对象
      const gridHelper = new THREE.GridHelper(size, divisions, 0x48c6ef, 0xe7f0fd);
      gridHelper.position.y = 0.1; // 稍微抬高，避免与其他物体Z冲突
      
      // 设置网格透明
      // 新版本的Three.js中，GridHelper的material是一个数组，包含两个材质
      if (Array.isArray(gridHelper.material)) {
        gridHelper.material.forEach(material => {
          material.opacity = 0; // 设置透明度
          material.transparent = true;
        });
      } else {
        // 旧版本可能是单个材质
        gridHelper.material.opacity = 0.2;
        gridHelper.material.transparent = true;
      }

      this.scene.add(gridHelper);
      
      },

    addDebugButton(container) {
      const btn = document.createElement('button');
      btn.textContent = '调试信息';
      btn.style.position = 'absolute';
      btn.style.bottom = '20px';
      btn.style.right = '20px';
      btn.style.zIndex = '1000';
      btn.style.padding = '10px 20px';
      btn.style.fontSize = '16px';
      btn.style.backgroundColor = '#4e8cff';
      btn.style.color = 'white';
      btn.style.border = 'none';
      btn.style.borderRadius = '5px';
      btn.style.cursor = 'pointer';
      
      btn.onclick = () => {
        const pos = this.camera.position;
        const dir = new THREE.Vector3();
        this.camera.getWorldDirection(dir);
        const info = `
相机位置: x=${pos.x.toFixed(2)}, y=${pos.y.toFixed(2)}, z=${pos.z.toFixed(2)}
相机朝向: x=${dir.x.toFixed(4)}, y=${dir.y.toFixed(4)}, z=${dir.z.toFixed(4)}
场景对象数量: ${this.scene.children.length}
渲染器尺寸: ${this.renderer.domElement.width} x ${this.renderer.domElement.height}
容器尺寸: ${container.clientWidth} x ${container.clientHeight}
        `;
        alert(info);
        };

      container.appendChild(btn);
    },

    animate() {
      this.animationId = requestAnimationFrame(this.animate);
      
      // 控制主风车旋转
      if (this.windBlade) {
        this.windBlade.rotation.z -= 0.02;
      }
      
      // 控制所有20台风机旋转
      this.animateAllFans();
      
      // 更新风机tips位置（如果显示中）
      if (this.showRealtimeData) {
        this.updateFanPositions();
      }
      
      // 定期同步故障状态（每60帧同步一次，约1秒）
      if (this.animationId % 60 === 0) {
        this.syncFaultStatus();
      }
      
      this.animationFunctions.forEach(fn => fn());
      
      if (this.controls) {
        this.controls.update();
      }
      
      if (this.renderer && this.scene && this.camera) {
        this.renderer.render(this.scene, this.camera);
      }
    },

    animateAllFans() {
      // 防止fanStatusArr为undefined时报错
      if (!Array.isArray(this.fanStatusArr)) return;
      const fans = [
        this.windBlade001, this.windBlade002, this.windBlade003, this.windBlade004, this.windBlade005,
        this.windBlade006, this.windBlade007, this.windBlade008, this.windBlade009, this.windBlade010,
        this.windBlade011, this.windBlade012, this.windBlade013, this.windBlade014, this.windBlade015,
        this.windBlade016, this.windBlade017, this.windBlade018, this.windBlade019, this.windBlade020
      ];
      fans.forEach((fan, index) => {
        const fanIndex = index + 1; // 1-20
        if (fan && this.fanStatusArr[fanIndex]) {
          fan.rotation.z -= 0.02; // 旋转速度
        }
      });
    },

    // 控制所有风机启停
    toggleAllFans(isOn) {
      this.allFansRunning = isOn;
      // 同步所有单台风机状态，但跳过故障风机
      for (let i = 1; i <= 20; i++) {
        if (!this.faultFansArr[i]) {
          this.fanStatusArr[i] = isOn;
        } else {
          // 故障风机始终保持停机状态
          this.fanStatusArr[i] = false;
        }
      }
      console.log('所有风机', isOn ? '启动' : '停止', '(故障风机保持停机)');
    },

    // 控制单台风机启停
    toggleFan(fanIndex, isOn) {
      if (fanIndex < 1 || fanIndex > 20) return;
      
      // 检查是否为故障风机
      if (this.faultFansArr[fanIndex]) {
        console.log(`风机F${fanIndex.toString().padStart(2, '0')}为故障风机，无法控制`);
        return;
      }
      
      this.fanStatusArr[fanIndex] = isOn;
      // 如果有一台风机被单独关闭，则allFansRunning设为false
      if (!isOn) this.allFansRunning = false;
      console.log(`风机F${fanIndex.toString().padStart(2, '0')}`, isOn ? '启动' : '停止');
    },

    // 获取找到的风机数量
    getFoundFansCount() {
      const fans = [
        this.windBlade001, this.windBlade002, this.windBlade003, this.windBlade004, this.windBlade005,
        this.windBlade006, this.windBlade007, this.windBlade008, this.windBlade009, this.windBlade010,
        this.windBlade011, this.windBlade012, this.windBlade013, this.windBlade014, this.windBlade015,
        this.windBlade016, this.windBlade017, this.windBlade018, this.windBlade019, this.windBlade020
      ];
      return fans.filter(fan => fan !== null).length;
    },

    // 初始化故障风机状态


    // 同步故障状态（从Shouye.vue获取故障信息）
    syncFaultStatus() {
      // 检查是否有外部故障状态更新
      if (window.shouye && window.shouye.fanStatusMap) {
        const shouye = window.shouye;
        for (let i = 1; i <= 20; i++) {
          const fanId = `F${i.toString().padStart(2, '0')}`;
          const fanStatus = shouye.fanStatusMap[fanId];
          
          if (fanStatus && fanStatus.class === 'fault') {
            // 如果风机变为故障状态
            if (!this.faultFansArr[i]) {
              this.faultFansArr[i] = true;
              this.fanStatusArr[i] = false; // 故障风机强制停机
              // 为新故障风机添加故障材质
              const fans = [
                this.windBlade001, this.windBlade002, this.windBlade003, this.windBlade004, this.windBlade005,
                this.windBlade006, this.windBlade007, this.windBlade008, this.windBlade009, this.windBlade010,
                this.windBlade011, this.windBlade012, this.windBlade013, this.windBlade014, this.windBlade015,
                this.windBlade016, this.windBlade017, this.windBlade018, this.windBlade019, this.windBlade020
              ];
              
              if (fans[i-1]) {
                this.addFaultOverlay(fans[i-1], i);
              }
            }
          } else {
            // 如果风机从故障状态恢复
            if (this.faultFansArr[i]) {
              this.faultFansArr[i] = false;
              // 移除故障材质覆盖
              this.removeFaultOverlay(i);
            }
          }
        }
      }
    },

    // 移除故障覆盖材质，恢复原始材质
    removeFaultOverlay(fanIndex) {
      if (this.faultOverlayMaterials[fanIndex]) {
        this.faultOverlayMaterials[fanIndex].forEach(item => {
          // 恢复原始材质
          if (item.originalMaterials) {
            item.originalMaterials.forEach(matInfo => {
              if (matInfo.mesh && matInfo.originalMaterial) {
                matInfo.mesh.material = matInfo.originalMaterial;
                matInfo.mesh.material.needsUpdate = true;
              }
            });
          }
          
          // 清理故障材质
          if (item.faultMaterial) {
            item.faultMaterial.dispose();
          }
        });
        this.faultOverlayMaterials[fanIndex] = [];
      }
    },

    // 判断是否为故障风机
    isFaultFan(fanIndex) {
      if (!window.shouyeComponent) return false;
      const fanId = `F${fanIndex.toString().padStart(2, '0')}`;
      const status = window.shouyeComponent.fanStatusMap?.[fanId]?.class;
      return status === 'fault';
    },

    onWindowResize() {
      const container = this.$refs.threeContainer;
      if (this.renderer && this.camera && container) {
        const width = container.clientWidth || 1200;
        const height = container.clientHeight || 800;
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
        }
    },

    pauseThree() {
      // 注释掉暂停逻辑，让Three.js持续运行
      // if (this.animationId) {
      //   cancelAnimationFrame(this.animationId);
      //   this.animationId = null;
      // }
      },

    cleanup(forceCleanup = false) {
      // 只有在强制清理时才真正停止动画和清理资源
      if (!forceCleanup) {
        return;
      }
      
      if (this.animationId) {
        cancelAnimationFrame(this.animationId);
        this.animationId = null;
      }
      
      window.removeEventListener('resize', this.onWindowResize);
      
      // 移除鼠标事件监听器
      if (this.renderer && this.renderer.domElement) {
        this.renderer.domElement.removeEventListener('click', this.onMouseClick);
        this.renderer.domElement.removeEventListener('mousemove', this.onMouseMove);
      }
      
      // 清理全局函数引用
      if (window.toggleAllFans) delete window.toggleAllFans;
      if (window.toggleFan) delete window.toggleFan;
      if (window.threeJsComponent) delete window.threeJsComponent;
      
      if (this.controls) {
        this.controls.dispose();
        this.controls = null;
      }
      
      if (this.renderer) {
        this.renderer.dispose();
        const canvas = this.renderer.domElement;
        if (canvas && canvas.parentNode) {
          canvas.parentNode.removeChild(canvas);
        }
        this.renderer = null;
      }
      
      if (this.scene) {
        this.scene.clear();
        this.scene = null;
      }
      
      // 清理所有风机引用
      this.camera = null;
      this.windBlade = null;
      this.windBlade001 = null;
      this.windBlade002 = null;
      this.windBlade003 = null;
      this.windBlade004 = null;
      this.windBlade005 = null;
      this.windBlade006 = null;
      this.windBlade007 = null;
      this.windBlade008 = null;
      this.windBlade009 = null;
      this.windBlade010 = null;
      this.windBlade011 = null;
      this.windBlade012 = null;
      this.windBlade013 = null;
      this.windBlade014 = null;
      this.windBlade015 = null;
      this.windBlade016 = null;
      this.windBlade017 = null;
      this.windBlade018 = null;
      this.windBlade019 = null;
      this.windBlade020 = null;
      this.animationFunctions.length = 0;
      
      // 清理故障材质
      this.faultOverlayMaterials.forEach((materials, fanIndex) => {
        if (materials) {
          materials.forEach(item => {
            // 恢复原始材质
            if (item.originalMaterials) {
              item.originalMaterials.forEach(matInfo => {
                if (matInfo.mesh && matInfo.originalMaterial) {
                  matInfo.mesh.material = matInfo.originalMaterial;
                }
              });
            }
            
            // 清理故障材质
            if (item.faultMaterial) {
              item.faultMaterial.dispose();
            }
          });
        }
      });
      this.faultOverlayMaterials = [];
    },

    showFanInfoModal(fan) {
      // 获取风机编号
      const fanIndex = parseInt(fan.id);
      const fanId = `F${fanIndex.toString().padStart(2, '0')}`;
      
      // 从Shouye组件获取真实的风机数据
      const realFanData = this.getRealFanData(fanId);
      
      if (realFanData) {
        // 使用真实数据覆盖模拟数据
        this.selectedFan = {
          ...fan, // 保留原有结构
          ...realFanData, // 覆盖为真实数据
          id: fanIndex.toString().padStart(3, '0'), // 保持003格式
          name: `海上风机${fanId}`
        };
        
        } else {
        // 如果获取不到真实数据，使用原有数据
        this.selectedFan = fan;
        }
      
      this.showFanInfo = true;
    },
    
    // 获取真实的风机数据
    getRealFanData(fanId) {
      try {
        // 从Shouye组件获取风机状态和实时数据
        if (window.shouye) {
          const fanStatus = window.shouye.getFanStatus(fanId);
          const fanRealtimeData = window.shouye.getFanRealtimeData(fanId);
          
          if (fanStatus && fanRealtimeData) {
            // 根据数据库状态判断运行状态
            const isRunning = fanStatus.dbStatus === '并网发电';
            const isFault = fanStatus.class === 'fault';
            
            // 计算状态相关数据
            let statusInfo = {};
            if (isFault) {
              statusInfo = {
                status: 'fault',
                statusIcon: 'fas fa-exclamation-triangle',
                statusText: '故障',
                isRunning: false
              };
            } else if (isRunning) {
              statusInfo = {
                status: 'running',
                statusIcon: 'fas fa-play-circle',
                statusText: '运行中',
                isRunning: true
              };
            } else {
              statusInfo = {
                status: 'stopped',
                statusIcon: 'fas fa-stop-circle',
                statusText: '已停止',
                isRunning: false
              };
            }
            
            // 构建真实数据对象
            const realData = {
              ...statusInfo,
              power: isRunning && !isFault ? (fanStatus.powerOutput || Math.round(fanRealtimeData.speed * 100)) : 0,
              windSpeed: fanRealtimeData.speed > 0 ? (fanRealtimeData.speed / 10).toFixed(1) : '0.0', // 转速转换为风速
              rotorSpeed: fanRealtimeData.speed || 0,
              temperature: fanRealtimeData.temperature || 25,
              vibration: fanRealtimeData.vibration || 0,
              runTime: isRunning ? Math.floor(Math.random() * 2000 + 3000) : 0, // 模拟运行时长
              maintenance: isFault ? '需要维修' : '正常',
              dailyGeneration: isRunning && !isFault ? Math.round((fanStatus.powerOutput || 2500) * 8 / 1000) : 0, // 日发电量
              totalGeneration: Math.round(Math.random() * 500 + 1000) // 累计发电量(MWh)
            };
            
            return realData;
          }
        }
        
        console.warn(`无法获取${fanId}的真实数据，Shouye组件未准备好`);
        return null;
        
      } catch (error) {
        console.error(`获取${fanId}真实数据失败:`, error);
        return null;
      }
    },

    closeFanInfo() {
      this.showFanInfo = false;
    },

    toggleSelectedFan() {
      if (!this.selectedFan) return;
      
      const fanIndex = parseInt(this.selectedFan.id);
      const fanId = `F${fanIndex.toString().padStart(2, '0')}`;
      const isCurrentlyRunning = this.fanStatusArr[fanIndex];
      
      // 检查是否为故障风机
      if (this.selectedFan.status === 'fault') {
        this.showToastMessage(`风机${fanId}处于故障状态，无法操作！`);
        return;
      }
      
      try {
        // 调用Shouye组件的风机控制方法
        if (window.shouye && typeof window.shouye.handleFanCardControl === 'function') {
          // 使用Shouye组件的控制方法，这样能确保数据库同步
          const action = 'start-stop';
          window.shouye.handleFanCardControl(fanId, action);
          
          // 显示操作消息
          this.showToastMessage(`正在${isCurrentlyRunning ? '停止' : '启动'}风机${fanId}...`);
          
          // 延迟更新弹窗数据，等待数据库操作完成
          setTimeout(() => {
            this.refreshSelectedFanData(fanId);
          }, 1500);
          
        } else {
          // 备用方案：直接切换Three.js状态
          console.warn('Shouye组件控制方法不可用，使用备用方案');
          this.toggleFan(fanIndex, !isCurrentlyRunning);
          
          // 更新UI中的数据
          this.selectedFan.isRunning = !isCurrentlyRunning;
          this.selectedFan.status = this.selectedFan.isRunning ? 'running' : 'stopped';
          this.selectedFan.statusIcon = this.selectedFan.isRunning ? 'fas fa-play-circle' : 'fas fa-stop-circle';
          this.selectedFan.statusText = this.selectedFan.isRunning ? '运行中' : '已停止';
          
          // 更新功率数据
          if (!this.selectedFan.isRunning) {
            this.selectedFan.power = 0;
            this.selectedFan.rotorSpeed = 0;
          } else {
            this.selectedFan.power = Math.floor(Math.random() * 500) + 2500;
            this.selectedFan.rotorSpeed = Math.floor(Math.random() * 3) + 17;
          }
          
          this.showToastMessage(`风机${fanId}已${this.selectedFan.isRunning ? '启动' : '停止'}`);
        }
        
      } catch (error) {
        console.error(`控制风机${fanId}失败:`, error);
        this.showToastMessage(`控制风机${fanId}失败: ${error.message}`);
      }
    },
    
    // 刷新选中风机的数据
    refreshSelectedFanData(fanId) {
      if (!this.selectedFan) return;
      
      try {
        const realFanData = this.getRealFanData(fanId);
        if (realFanData) {
          // 更新选中风机的数据
          Object.assign(this.selectedFan, realFanData);
          }
      } catch (error) {
        console.error(`刷新风机${fanId}数据失败:`, error);
      }
    },

    scheduleMaintenance() {
      if (!this.selectedFan) return;
      
      const fanIndex = parseInt(this.selectedFan.id);
      
      // 模拟预约维护
      this.selectedFan.maintenance = '已预约';
      this.selectedFan.status = 'warning';
      this.selectedFan.statusIcon = 'fas fa-exclamation-triangle';
      this.selectedFan.statusText = '待维护';
      
      // 显示确认消息
      alert(`风机F${this.selectedFan.id} 维护已预约，将在下次停机时进行维护`);
      },

    viewHistory() {
      if (!this.selectedFan) return;
      
      // 模拟查看历史数据
      const historyData = {
        fanId: this.selectedFan.id,
        last7Days: {
          generation: [67.2, 72.1, 69.8, 71.5, 68.3, 70.9, 67.2],
          efficiency: [92.5, 94.1, 93.2, 93.8, 92.1, 94.5, 92.5],
          windSpeed: [12.3, 13.1, 12.8, 13.2, 11.9, 13.5, 12.3]
        }
      };
      
      alert(`风机F${this.selectedFan.id} 历史数据已在控制台输出，可在此处集成图表组件显示详细历史`);
    },

    onMouseClick(event) {
      // 计算鼠标在渲染器canvas中的标准化坐标
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      
      // 更新射线投射器
      this.raycaster.setFromCamera(this.mouse, this.camera);
      
      // 获取所有风机对象
      const fanObjects = this.getAllFanObjects();
      
      if (fanObjects.length === 0) {
        return;
      }
      
      // 检测射线与风机的交点
      const intersects = this.raycaster.intersectObjects(fanObjects, true);
      
      if (intersects.length > 0) {
        const clickedObject = intersects[0].object;
        // 查找对应的风机编号
        const fanIndex = this.findFanIndex(clickedObject);
        if (fanIndex > 0) {
          console.log('点击了风机F' + fanIndex.toString().padStart(3, '0'));
          this.showFanInfoModal(this.fanData[fanIndex]);
        }
      }
    },

    onMouseMove(event) {
      // 可以在这里添加鼠标悬停效果
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      
      // 更新射线投射器
      this.raycaster.setFromCamera(this.mouse, this.camera);
      
      // 获取所有风机对象
      const fanObjects = this.getAllFanObjects();
      
      if (fanObjects.length > 0) {
        const intersects = this.raycaster.intersectObjects(fanObjects, true);
        
        // 改变鼠标指针样式
        if (intersects.length > 0) {
          this.renderer.domElement.style.cursor = 'pointer';
        } else {
          this.renderer.domElement.style.cursor = 'default';
        }
      }
    },

    getAllFanObjects() {
      // 返回所有非空的风机对象
      const fans = [
        this.windBlade001, this.windBlade002, this.windBlade003, this.windBlade004, this.windBlade005,
        this.windBlade006, this.windBlade007, this.windBlade008, this.windBlade009, this.windBlade010,
        this.windBlade011, this.windBlade012, this.windBlade013, this.windBlade014, this.windBlade015,
        this.windBlade016, this.windBlade017, this.windBlade018, this.windBlade019, this.windBlade020
      ];
      return fans.filter(fan => fan !== null);
    },

    findFanIndex(clickedObject) {
      // 通过对象查找风机编号
      const fans = [
        this.windBlade001, this.windBlade002, this.windBlade003, this.windBlade004, this.windBlade005,
        this.windBlade006, this.windBlade007, this.windBlade008, this.windBlade009, this.windBlade010,
        this.windBlade011, this.windBlade012, this.windBlade013, this.windBlade014, this.windBlade015,
        this.windBlade016, this.windBlade017, this.windBlade018, this.windBlade019, this.windBlade020
      ];
      
      // 检查点击的对象是否属于某个风机
      for (let i = 0; i < fans.length; i++) {
        if (fans[i] && this.isObjectInFan(clickedObject, fans[i])) {
          return i + 1; // 返回风机编号 (1-20)
        }
      }
      return 0; // 未找到对应风机
    },

    isObjectInFan(clickedObject, fanObject) {
      // 检查点击的对象是否属于指定风机
      if (!fanObject) return false;
      
      // 检查是否是风机本身或其子对象
      let current = clickedObject;
      while (current) {
        if (current === fanObject) {
          return true;
        }
        current = current.parent;
      }
      return false;
    },

    toggleRealtimeData() {
      this.showRealtimeData = !this.showRealtimeData;
      if (this.showRealtimeData) {
        this.startRealtimeDataUpdate();
      } else {
        this.stopRealtimeDataUpdate();
      }
    },

    startRealtimeDataUpdate() {
      // 启动实时数据更新定时器
      this.realtimeDataTimer = setInterval(() => {
        this.updateRealtimeData();
        this.updateFanPositions();
      }, 2000); // 每2秒更新一次数据
      
      // 立即更新一次位置
      this.updateFanPositions();
      },

    stopRealtimeDataUpdate() {
      // 停止实时数据更新定时器
      if (this.realtimeDataTimer) {
        clearInterval(this.realtimeDataTimer);
        this.realtimeDataTimer = null;
      }
    },

    updateRealtimeData() {
      // 注释掉原有的随机数据生成逻辑
      // 现在数据来源于Shouye组件通过setFanRealtimeData传递的真实数据
      // 不再在这里生成随机数据，保持数据的准确性
      
      },

    updateFanPositions() {
      // 更新风机的3D位置和屏幕坐标
      if (!this.camera || !this.renderer) return;

      const fanObjects = this.getAllFanObjects();
      
      this.fanRealtimeData.forEach((fanTip, index) => {
        const fanObject = fanObjects[index];
        if (fanObject) {
          // 获取风机的世界位置
          const worldPosition = new THREE.Vector3();
          fanObject.getWorldPosition(worldPosition);
          
          // 将3D坐标转换为屏幕坐标
          const screenPosition = worldPosition.clone();
          screenPosition.project(this.camera);
          
          // 转换为像素坐标
          const canvas = this.renderer.domElement;
          const x = (screenPosition.x * 0.5 + 0.5) * canvas.clientWidth;
          const y = (screenPosition.y * -0.5 + 0.5) * canvas.clientHeight;
          
          // 检查是否在屏幕可见范围内
          const isVisible = screenPosition.z < 1 && 
                           x >= 0 && x <= canvas.clientWidth && 
                           y >= 0 && y <= canvas.clientHeight;
          
          // 更新tips位置，添加偏移量避免遮挡风机
          fanTip.screenPosition = {
            left: `${x + 20}px`,
            top: `${y - 60}px`,
            transform: 'translate(0, -100%)'
          };
          fanTip.visible = isVisible;
        }
      });
    },

    // 批量控制方法
    handleBatchControl(action) {
      // 显示确认弹窗
      this.showConfirmDialog(action);
    },

    // 显示确认弹窗
    showConfirmDialog(action) {
      this.pendingActionType = action;
      
      switch(action) {
        case 'start-stop':
          const shouldStop = this.allFansRunning;
          // 计算正常风机数量（排除故障风机）
          const normalFansCount = this.faultFansArr.filter((fault, index) => index > 0 && !fault).length;
          const faultFansCount = this.faultFansArr.filter((fault, index) => index > 0 && fault).length;
          
          this.confirmMessage = `确认要${shouldStop ? '停止' : '启动'}所有正常风机吗？`;
          this.confirmDetails = `此操作将影响${normalFansCount}台正常运行的风机${faultFansCount > 0 ? `，${faultFansCount}台故障风机不受影响` : ''}。`;
          break;
          
        case 'reset':
          // 计算正常风机数量（排除故障风机）
          const resetNormalFansCount = this.faultFansArr.filter((fault, index) => index > 0 && !fault).length;
          const resetFaultFansCount = this.faultFansArr.filter((fault, index) => index > 0 && fault).length;
          
          this.confirmMessage = '确认要批量复位所有正常风机吗？';
          this.confirmDetails = `此操作将使${resetNormalFansCount}台正常风机复位为停机状态${resetFaultFansCount > 0 ? `，${resetFaultFansCount}台故障风机保持故障状态` : ''}。`;
          break;
      }
      
      this.showConfirmModal = true;
    },

    // 取消确认
    cancelConfirm() {
      this.showConfirmModal = false;
      this.confirmMessage = '';
      this.confirmDetails = '';
      this.pendingAction = null;
      this.pendingActionType = '';
    },

    // 执行确认的操作
    executeConfirm() {
      this.showConfirmModal = false;
      
      switch(this.pendingActionType) {
        case 'start-stop':
          this.executeBatchStartStop();
          break;
        case 'reset':
          this.executeBatchReset();
          break;
      }
      
      // 清理确认状态
      this.cancelConfirm();
    },

    // 执行批量启停操作
    executeBatchStartStop() {
      const shouldStop = this.allFansRunning;
      
      // 统计故障风机数量
      const faultFans = [];
      for (let i = 1; i <= 20; i++) {
        if (this.faultFansArr[i]) {
          faultFans.push(`F${i.toString().padStart(2, '0')}`);
        }
      }
      
      // 更新所有正常风机状态
      let operatedCount = 0;
      for (let i = 1; i <= 20; i++) {
        if (!this.faultFansArr[i]) {
          this.fanStatusArr[i] = !shouldStop;
          operatedCount++;
        }
      }
      
      this.allFansRunning = !shouldStop;
      
      // 显示操作结果信息
      let message = `${operatedCount}台正常风机已${shouldStop ? '停止' : '启动'}`;
      if (faultFans.length > 0) {
        message += `，${faultFans.length}台故障风机（${faultFans.join(', ')}）无法操作`;
      }
      
      this.showToastMessage(message);
      },

    // 执行批量复位操作
    executeBatchReset() {
      // 统计故障风机数量
      const resetFaultFans = [];
      for (let i = 1; i <= 20; i++) {
        if (this.faultFansArr[i]) {
          resetFaultFans.push(`F${i.toString().padStart(2, '0')}`);
        }
      }
      
      // 重置所有正常风机为停机状态
      let resetCount = 0;
      for (let i = 1; i <= 20; i++) {
        if (!this.faultFansArr[i]) {
          this.fanStatusArr[i] = false;
          resetCount++;
        }
      }
      
      this.allFansRunning = false;
      
      // 显示复位结果信息
      let resetMessage = `${resetCount}台正常风机已复位为停机状态`;
      if (resetFaultFans.length > 0) {
        resetMessage += `，${resetFaultFans.length}台故障风机（${resetFaultFans.join(', ')}）保持故障状态`;
      }
      
      this.showToastMessage(resetMessage);
      },

    // 显示提示消息
    showToastMessage(message) {
      // 通过全局的Shouye组件显示提示
      if (window.shouye && window.shouye.showToastMessage) {
        window.shouye.showToastMessage(message);
      } else {
        // 备用方案：使用console输出
        }
    },

    setFanRealtimeData(newData) {
      // newData: { F01: { speed, vibration, temperature }, ... }
      if (!newData || typeof newData !== 'object') {
        console.warn('Three.js接收到的数据格式不正确:', newData);
        return;
      }
      
      // 转换数据格式并更新fanRealtimeData
      const updatedData = Object.keys(newData).map(fanId => {
        const data = newData[fanId];
        const fanIndex = fanId.replace('F', ''); // F01 -> 01, F02 -> 02, ...
        
        return {
          id: fanIndex,
          windSpeed: Number(data.speed) || 0,
          vibration: Number(data.vibration) || 0,
          temperature: Number(data.temperature) || 25,
          worldPosition: new THREE.Vector3(),
          screenPosition: { top: '0px', left: '0px' },
          visible: this.showRealtimeData || false
        };
      });
      
      // 更新Three.js内部的fanRealtimeData数组
      this.fanRealtimeData = updatedData;
      
      console.log('Three.js风机实时数据已更新:', {
        数据条数: this.fanRealtimeData.length,
        显示状态: this.showRealtimeData,
        样例数据: this.fanRealtimeData.slice(0, 3)
      });
      
      // 如果实时数据显示开启，立即更新位置
      if (this.showRealtimeData) {
        this.updateFanPositions();
      }
    },

    // 新增：接收 fanSelected 事件
    onFanSelected(event) {
      const fanId = event?.detail?.fanId;
      if (!fanId) return;
      this.focusOnFan(fanId);
    },

    // 新增：聚焦并显示所选风机
    focusOnFan(fanId) {
      try {
        const index = parseInt(String(fanId).replace('F', ''));
        if (!index || index < 1 || index > 20) return;
        // 用预设，若不存在则按规则计算
        let preset = this.cameraPresets[fanId];
        if (!preset) {
          // 动态计算：5列4行网格，列间8.9，行间8.97
          const col = (index - 1) % 5; // 0-4
          const row = Math.floor((index - 1) / 5); // 0-3
          const baseX = -16.44;
          const deltaX = 8.9;
          const baseZ = -17.53;
          const deltaZ = 8.97;
          const baseY = 4.66;
          const deltaY = 0.6;
          const pos = {
            x: Number((baseX + col * deltaX).toFixed(2)),
            y: Number((baseY + row * deltaY).toFixed(2)),
            z: Number((baseZ + row * deltaZ).toFixed(2))
          };
          const dir = { x: -0.02, y: -0.17, z: -0.98 };
          preset = { pos, dir };
          // 缓存到cameraPresets，方便下次直接用
          this.$set ? this.$set(this.cameraPresets, fanId, preset) : (this.cameraPresets[fanId] = preset);
        }
        const { pos, dir } = preset;
        this.camera.position.set(pos.x, pos.y, pos.z);
        const target = new THREE.Vector3(pos.x + dir.x, pos.y + dir.y, pos.z + dir.z);
        this.controls.target.copy(target);
        this.controls.update();
      } catch (e) {
        console.error('focusOnFan error:', e);
      }
    },

    openDevice3D() {
      // 打开本地 3D 设备展示页面
      try {
        const url = `/cj/test_grid.html`;
        window.open(url, '_blank');
      } catch (e) {
        console.error('打开 3D 设备页面失败:', e);
      }
    },
    openWindFarm3D() {
      // 打开本地 wind-farm 场景
      try {
        const url = 'offshore-wind-farm/dist/index.html';
        window.open(url, '_blank');
      } catch (e) {
        console.error('打开海上风场3D页面失败:', e);
      }
    },
    setFanStatusMap(statusMap) {
      for (let i = 1; i <= 20; i++) {
        const fanId = `F${i.toString().padStart(2, '0')}`;
        const status = statusMap[fanId]?.class || 'stopped';
        const blade = this[`windBlade${String(i).padStart(3, '0')}`];
        this.removeFaultOverlay(i);
        this.removeYellowOverlay(i);
        if (status === 'fault') {
          this.fanStatusArr[i] = false;
          if (blade) this.addFaultOverlay(blade, i);
        } else if (["stopped", "maintenance", "standby"].includes(status)) {
          this.fanStatusArr[i] = false;
          if (blade) this.addYellowOverlay(blade, i);
        } else if (status === 'running') {
          this.fanStatusArr[i] = true;
        }
      }
    },
    setFanBladeColor(index, color) {
      // 假设每台风机的风叶对象为 this[`windBlade${String(index).padStart(3, '0')}`]
      const blade = this[`windBlade${String(index).padStart(3, '0')}`];
      if (blade && blade.material) {
        blade.material.color.setHex(color);
        blade.material.needsUpdate = true;
      }
    },
    addYellowOverlay(fan, fanIndex) {
      const yellowMaterial = new THREE.MeshBasicMaterial({
        color: 0xB8860B, // 暗黄色
        transparent: true,
        opacity: 0.7,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.NormalBlending
      });
      const originalMaterials = [];
      fan.traverse((child) => {
        if (child.isMesh && child.material) {
          originalMaterials.push({
            mesh: child,
            originalMaterial: child.material
          });
          child.material = yellowMaterial;
          child.material.needsUpdate = true;
        }
      });
      if (!this.yellowOverlayMaterials) this.yellowOverlayMaterials = [];
      if (!this.yellowOverlayMaterials[fanIndex]) this.yellowOverlayMaterials[fanIndex] = [];
      this.yellowOverlayMaterials[fanIndex].push({
        originalMaterials,
        yellowMaterial
      });
    },
    removeYellowOverlay(fanIndex) {
      if (this.yellowOverlayMaterials && this.yellowOverlayMaterials[fanIndex]) {
        this.yellowOverlayMaterials[fanIndex].forEach(item => {
          if (item.originalMaterials) {
            item.originalMaterials.forEach(matInfo => {
              if (matInfo.mesh && matInfo.originalMaterial) {
                matInfo.mesh.material = matInfo.originalMaterial;
                matInfo.mesh.material.needsUpdate = true;
              }
            });
          }
          if (item.yellowMaterial) {
            item.yellowMaterial.dispose();
          }
        });
        this.yellowOverlayMaterials[fanIndex] = [];
      }
    },
    isStoppedFan(fanIndex) {
      // 判断风机是否为停机/待机/维护
      if (!window.shouyeComponent) return false;
      const fanId = `F${fanIndex.toString().padStart(2, '0')}`;
      const status = window.shouyeComponent.fanStatusMap?.[fanId]?.class;
      return ["stopped", "maintenance", "standby"].includes(status);
    },
    addFaultOverlay(fan, fanIndex) {
      const faultMaterial = new THREE.MeshBasicMaterial({
        color: 0xff2222,
        transparent: true,
        opacity: 0.8,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.NormalBlending
      });
      const originalMaterials = [];
      fan.traverse((child) => {
        if (child.isMesh && child.material) {
          originalMaterials.push({
            mesh: child,
            originalMaterial: child.material
          });
          child.material = faultMaterial;
          child.material.needsUpdate = true;
        }
      });
      if (!this.faultOverlayMaterials[fanIndex]) {
        this.faultOverlayMaterials[fanIndex] = [];
      }
      this.faultOverlayMaterials[fanIndex].push({
        originalMaterials,
        faultMaterial
      });
    },
    removeFaultOverlay(fanIndex) {
      if (this.faultOverlayMaterials && this.faultOverlayMaterials[fanIndex]) {
        this.faultOverlayMaterials[fanIndex].forEach(item => {
          if (item.originalMaterials) {
            item.originalMaterials.forEach(matInfo => {
              if (matInfo.mesh && matInfo.originalMaterial) {
                matInfo.mesh.material = matInfo.originalMaterial;
                matInfo.mesh.material.needsUpdate = true;
              }
            });
          }
          if (item.faultMaterial) {
            item.faultMaterial.dispose();
          }
        });
        this.faultOverlayMaterials[fanIndex] = [];
      }
    },
  }
};
</script>

<style scoped>
/* 环境监测UI覆盖层 */
.environment-overlay {
  position: absolute;
  top: 60px;
  left: 20px;
  z-index: 9999;
  pointer-events: none;
  /* background-color: rgb(255, 255, 255, 0.1); */
  padding: 10px 0px 10px 20px;
  /* border-radius: 8px; */
}

.environment-overlay-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: auto;
  min-width: 200px;
}

.environment-overlay-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0;
  background: none;
  border: none;
  border-radius: 0;
  transition: none;
  position: relative;
  overflow: visible;
  pointer-events: auto;
  box-shadow: none;
}

.environment-overlay-item::before {
  display: none;
}

.environment-overlay-item:hover {
  transform: none;
  box-shadow: none;
}

.environment-overlay-item:hover::before {
  transform: none;
}

.environment-overlay-item .environment-item-icon {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: linear-gradient(135deg, #4e8cff 0%, #34c7be 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 12px;
  color: white;
}

.environment-overlay-item .environment-item-text {
  font-size: 12px;
  font-weight: normal;
  color: #2b5876;
  /* text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5); */
  white-space: nowrap;
}

/* 响应式适配 */
@media (max-width: 1400px) {
  .environment-overlay {
    top: 20px;
    left: 20px;
    /* background-color: rgb(255, 255, 255, 0.1); */
    padding: 10px 0px 10px 20px;
    /* border-radius: 8px; */
  }
  
  .environment-overlay-list {
    min-width: 180px;
  }
  
  .environment-overlay-item .environment-item-text {
    font-size: 12px;
  }
}

@media (max-width: 768px) {
  .environment-overlay {
    display: none;
  }
  
  /* .mode-status-display {
    bottom: 10px;
    padding: 8px 16px;
  }
   */
  .mode-status-item .mode-status-text {
    font-size: 12px;
  }
  
  .mode-status-item .mode-status-icon {
    width: 20px;
    height: 20px;
    font-size: 12px;
  }
}

#threejs-container {
  position: relative;
  overflow: hidden;
  background-color: transparent;
  /* background-color: #f0f0f0; */
  background-image: linear-gradient(to top,#608dbc 0%, #e7f0fd 100%);
  min-height: 500px !important;
  width: 100% !important;
  height: 100% !important;
}

/* 确保canvas元素正确显示 */
#threejs-container canvas {
  display: block !important;
  width: 100% !important;
  height: 100% !important;
  background-color: transparent !important; /* 设置canvas背景为透明 */  
}

.fan-info-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.fan-info-content {
  background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
  border-radius: 16px;
  width: 90%;
  max-width: 680px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
  animation: slideIn 0.3s ease;
  border: 1px solid #e2e8f0;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: scale(0.9) translateY(-20px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.fan-info-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px 24px 16px 24px;
  border-bottom: 2px solid #f1f5f9;
  background: linear-gradient(160deg, #2b5876 0%, #485563 100%);
  color: white;
  border-radius: 16px 16px 0 0;
}

.fan-info-header h3 {
  font-size: 20px;
  margin: 0;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 10px;
}

.fan-info-header h3 i {
  font-size: 24px;
  color: #60a5fa;
}

.fan-info-header .close-btn {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  font-size: 18px;
  cursor: pointer;
  width: 36px;
  height: 36px;
  border-radius: 8px;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.fan-info-header .close-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: scale(1.05);
}

.fan-info-body {
  padding: 24px;
}

.fan-status-indicator {
  display: flex;
  align-items: center;
  margin-bottom: 24px;
  padding: 16px;
  border-radius: 12px;
  font-weight: 500;
  font-size: 16px;
}

.fan-status-indicator.running {
  background: linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%);
  color: #52c41a;
  border: 1px solid #86efac;
}

.fan-status-indicator.stopped {
  background: linear-gradient(135deg, #fecaca 0%, #fca5a5 100%);
  color: #991b1b;
  border: 1px solid #f87171;
}

.fan-status-indicator.warning {
  background: linear-gradient(135deg, #fed7aa 0%, #fdba74 100%);
  color: #c2410c;
  border: 1px solid #fb923c;
}

.fan-status-indicator i {
  font-size: 20px;
  margin-right: 12px;
}

.fan-info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.info-item {
  background: white;
  padding: 16px;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  transition: transform 0.2s ease;
}

.info-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.info-item label {
  display: block;
  font-size: 12px;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
}

.info-item span {
  display: block;
  font-size: 18px;
  font-weight: 700;
  color: #1e293b;
}

.fan-controls {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid #e2e8f0;
}

.control-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 20px;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.2s ease;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.control-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
}

.btn-danger {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  color: white;
}

.btn-danger:hover {
  background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
}

.btn-success {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
}

.btn-success:hover {
  background: linear-gradient(135deg, #059669 0%, #047857 100%);
}

.btn-warning {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  color: white;
}

.btn-warning:hover {
  background: linear-gradient(135deg, #d97706 0%, #b45309 100%);
}

.btn-info {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
}

.btn-info:hover {
  background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .fan-info-content {
    width: 95%;
    margin: 10px;
  }
  
  .fan-info-header {
    padding: 16px;
  }
  
  .fan-info-body {
    padding: 16px;
  }
  
  .fan-info-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  
  .fan-controls {
    grid-template-columns: 1fr;
  }
}

/* 滚动条样式 */
.fan-info-content::-webkit-scrollbar {
  width: 6px;
}

.fan-info-content::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 3px;
}

.fan-info-content::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}

.fan-info-content::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

/* 模式状态显示 */
.mode-status-display {
  position: absolute;
  top: 20px;
  left: 20px;
  z-index: 9999;
  pointer-events: none;
  background-color: rgba(255, 255, 255, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.5);
  padding: 8px 24px;
  border-radius: 25px;
  backdrop-filter: blur(10px);
}

.mode-status-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0;
  background: none;
  border: none;
  border-radius: 0;
  transition: none;
  position: relative;
  overflow: visible;
  pointer-events: auto;
  box-shadow: none;
}

.mode-status-item::before {
  display: none;
}

.mode-status-item:hover {
  transform: none;
  box-shadow: none;
}

.mode-status-item:hover::before {
  transform: none;
}

.mode-status-item .mode-status-icon {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: linear-gradient(135deg, #39b867 0%, #6ec78f 100%);
  border: 1px solid #10b981;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 14px;
  color: #2b5876;
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.2); }
  100% { transform: scale(1); }
}

.mode-status-item .mode-status-text {
  font-size: 14px;
  font-weight: normal;
  color: #658b90;
  white-space: nowrap;
}

/* 实时数据控制按钮 */
.realtime-data-control {
  position: absolute;
  top: 20px;
  right: 20px;
  z-index: 1999;
}

.realtime-data-btn {
  background: linear-gradient(135deg, #4e8cff 0%, #34c7be 100%);
  color: white;
  border: none;
  border-radius: 10px;
  padding: 10px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(78, 140, 255, 0.3);
  display: flex;
  align-items: center;
  gap: 8px;
}

.realtime-data-btn:hover {
  background: linear-gradient(135deg, #4e8cff 0%, #34c7be 100%);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(78, 140, 255, 0.4);
}

.realtime-data-btn.active {
  background: linear-gradient(160deg, #2b5876 0%, #485563 100%);
  box-shadow: 0 4px 12px rgba(78, 140, 255, 0.4);
}

.realtime-data-btn i {
  font-size: 16px;
}

/* 风机控制按钮组 */
.fan-control-buttons {
  position: absolute;
  top: 70px;
  right: 20px;
  z-index: 1999;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.fan-control-btn {
  background: linear-gradient(135deg, #4e8cff 0%, #34c7be 100%);
  color: white;
  border: none;
  border-radius: 10px;
  padding: 10px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(78, 140, 255, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
}

.fan-control-btn:hover {
  background: linear-gradient(135deg, #4e8cff 0%, #34c7be 100%);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(78, 140, 255, 0.4);
}

.fan-control-btn.btn-stop {
  background: linear-gradient(160deg, #2b5876 0%, #485563 100%);
  box-shadow: 0 4px 12px rgba(78, 140, 255, 0.4);
}

.fan-control-btn.btn-stop:hover {
  background: linear-gradient(160deg, #2b5876 0%, #485563 100%);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(78, 140, 255, 0.4);
}

.fan-control-btn i {
  font-size: 16px;
}

/* 确认弹窗样式 */
.confirm-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.confirm-content {
  background: white;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  min-width: 400px;
  max-width: 500px;
  animation: slideIn 0.3s ease;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: scale(0.9) translateY(-20px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.confirm-header {
  padding: 20px 24px 16px;
  border-bottom: 1px solid #e5e7eb;
}

.confirm-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #374151;
  display: flex;
  align-items: center;
  gap: 8px;
}

.confirm-header i {
  color: #f59e0b;
  font-size: 20px;
}

.confirm-body {
  padding: 20px 24px;
}

.confirm-body p {
  margin: 0 0 12px 0;
  font-size: 16px;
  color: #374151;
  line-height: 1.5;
}

.confirm-details {
  background: #f3f4f6;
  border-radius: 8px;
  padding: 12px 16px;
  font-size: 14px;
  color: #6b7280;
  line-height: 1.4;
}

.confirm-actions {
  padding: 16px 24px 20px;
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.confirm-btn {
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 6px;
  border: none;
}

.cancel-btn {
  background: #f3f4f6;
  color: #6b7280;
}

.cancel-btn:hover {
  background: #e5e7eb;
  color: #374151;
}

.confirm-btn-primary {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  color: white;
}

.confirm-btn-primary:hover {
  background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
}

/* 风机实时数据Tips */
.fan-tips-container {
  position: absolute;
  top: 40px;
  left: -40px;
  width: 100%;
  height: 100%;
  z-index: 1000;
  pointer-events: none;
}

.fan-tip {
  position: absolute;
  background: rgb(43, 88, 118, 0.6);
  backdrop-filter: blur(8px);
  border-radius: 4px;
  padding: 4px 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(25, 42, 101, 0.1);
  min-width: 80px;
  opacity: 0;
  transform: scale(0.9) translateY(5px);
  transition: all 0.2s ease;
  pointer-events: none;
  font-size: 10px;
  line-height: 1;
}

.fan-tip.tip-visible {
  opacity: 1;
  transform: scale(1) translateY(0);
}

.fan-tip-header {
  margin-bottom: 4px;
  padding-bottom: 2px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  font-weight: 600;
  font-size: 12px;
  color: #34c7be;
}

.fan-tip-row {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 6px;
  margin-bottom: 2px;
  line-height: 1.1;
}

.fan-tip-row:last-child {
  margin-bottom: 0;
}

.tip-icon {
  font-size: 8px;
  color: #34c7be;
  width: 10px;
  height: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.tip-value {
  font-size: 10px;
  font-weight: 400;
  color: #ffffff;
  /* margin-right: 2px; */
}

.tip-unit {
  font-size: 8px;
  color: #cccccc;
  font-weight: 400;
}

/* 故障风机Tips样式 */
.fan-tip.tip-fault {
  top: 50px;
  background: rgba(220, 38, 38, 0.8);
  border: 1px solid rgba(220, 38, 38, 0.4);
  backdrop-filter: blur(8px);
  min-height: auto;
  padding: 4px 6px;
  min-width: 40px;
}

.fan-tip.tip-fault .fan-tip-header {
  display: none; /* 隐藏故障风机的标题头 */
}

.fan-tip.tip-fault .fault-indicator {
  margin-bottom: 0;
  justify-content: center;
}

.fan-tip.tip-fault .fault-indicator .tip-icon {
  color: #fef2f2;
  font-size: 10px;
  margin-right: -2px;
}

.fan-tip.tip-fault .fault-indicator .tip-value {
  color: #fef2f2;
  font-weight: 600;
  font-size: 11px;
}

.fan-tip.tip-stopped {
  background: rgba(184, 134, 11, 0.8);
  border: 1px solid rgba(184, 134, 11, 0.4);
  color: #fffbe6;
}
.fan-tip.tip-stopped .stopped-indicator .tip-icon {
  color: #fffbe6;
  font-size: 10px;
  margin-right: -2px;
}
.fan-tip.tip-stopped .stopped-indicator .tip-value {
  color: #fffbe6;
  font-weight: 600;
  font-size: 11px;
}


</style> 