// 实时数据同步调试工具
class RealtimeDataDebugger {
  constructor() {
    this.isDebugging = false;
    this.debugInterval = null;
    this.lastData = {};
    this.changeCount = 0;
  }

  start() {
    if (this.isDebugging) {
      return;
    }

    this.isDebugging = true;
    
    this.debugInterval = setInterval(() => {
      this.checkDataSync();
    }, 1000);
  }

  stop() {
    if (!this.isDebugging) {
      return;
    }

    this.isDebugging = false;
    
    if (this.debugInterval) {
      clearInterval(this.debugInterval);
      this.debugInterval = null;
    }
  }

  checkDataSync() {
    // 检查组件是否存在
    const threeJsExists = !!window.threeJsComponent;
    const shouyeExists = !!window.shouye;
    
    console.log(`📊 组件状态: ThreeJS(${threeJsExists ? '✅' : '❌'}) Shouye(${shouyeExists ? '✅' : '❌'})`);

    if (!threeJsExists || !shouyeExists) {
      return;
    }

    // 检查实时数据
    const threeJsData = window.threeJsComponent.fanRealtimeData;
    const shouyeData = window.shouye.fanRealtimeData;
    const fanStatusArr = window.threeJsComponent.fanStatusArr;

    if (!threeJsData || !shouyeData) {
      return;
    }

    // 比较前几个风机的数据
    const sampleFans = ['F01', 'F02', 'F03', 'F04'];
    let hasChanges = false;

    sampleFans.forEach(fanId => {
      const fanIndex = parseInt(fanId.substring(1));
      const threeJsFan = threeJsData.find(fan => fan.id === fanIndex.toString());
      const shouyeFan = shouyeData[fanId];
      const isRunning = fanStatusArr && fanStatusArr[fanIndex];

      if (threeJsFan && shouyeFan) {
        const currentData = {
          windSpeed: parseFloat(threeJsFan.windSpeed),
          vibration: parseFloat(threeJsFan.vibration),
          temperature: parseFloat(threeJsFan.temperature)
        };

        const lastFanData = this.lastData[fanId];
        if (!lastFanData || 
            lastFanData.windSpeed !== currentData.windSpeed ||
            lastFanData.vibration !== currentData.vibration ||
            lastFanData.temperature !== currentData.temperature) {
          hasChanges = true;
          this.lastData[fanId] = currentData;
        }

        // 显示风机状态和数据
        const statusIcon = isRunning ? '🟢' : '🔴';
        const statusText = isRunning ? '运行' : '停机';
        console.log(`${statusIcon} ${fanId}(${statusText}): ThreeJS(${threeJsFan.windSpeed}, ${threeJsFan.vibration}, ${threeJsFan.temperature}) -> Shouye(${shouyeFan.windSpeed}, ${shouyeFan.vibration}, ${shouyeFan.temperature})`);
      }
    });

    if (hasChanges) {
      this.changeCount++;
      } else {
      }
  }

  // 手动触发同步
  triggerSync() {
    if (window.shouye && window.shouye.syncFanRealtimeDataFromThreeJs) {
      window.shouye.syncFanRealtimeDataFromThreeJs();
    } else {
      }
  }

  // 显示当前数据状态
  showCurrentData() {
    if (!window.shouye || !window.shouye.fanRealtimeData) {
      return;
    }

    const data = window.shouye.fanRealtimeData;
    console.table(data);
  }
}

// 创建全局调试器实例
window.realtimeDebugger = new RealtimeDataDebugger();

// 提供便捷的控制台命令
window.startDebug = () => window.realtimeDebugger.start();
window.stopDebug = () => window.realtimeDebugger.stop();
window.triggerSync = () => window.realtimeDebugger.triggerSync();
window.showData = () => window.realtimeDebugger.showCurrentData();

console.log(`
🛠️ 实时数据同步调试工具已加载
使用以下命令:
- startDebug() : 开始监控
- stopDebug()  : 停止监控  
- triggerSync(): 手动同步
- showData()   : 显示数据
`); 