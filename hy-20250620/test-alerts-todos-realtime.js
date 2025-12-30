// 测试告警和待办事项实时更新功能
console.log('🚨 开始测试告警和待办事项实时更新功能');

// 等待页面加载完成
function waitForShouyeComponent() {
  return new Promise((resolve) => {
    const checkInterval = setInterval(() => {
      if (window.shouyeComponent) {
        clearInterval(checkInterval);
        resolve(window.shouyeComponent);
      }
    }, 100);
  });
}

// 测试数据变化检测
function testDataChangeDetection() {
  console.log('\n🔍 测试数据变化检测逻辑');
  
  // 模拟告警数据
  const alertsOld = [
    { id: 1, message: '风机F01温度过高', is_resolved: false, created_at: '2024-01-01 10:00:00' },
    { id: 2, message: '风机F02振动异常', is_resolved: false, created_at: '2024-01-01 11:00:00' }
  ];
  
  const alertsNew1 = [
    { id: 1, message: '风机F01温度过高', is_resolved: false, created_at: '2024-01-01 10:00:00' },
    { id: 2, message: '风机F02振动异常', is_resolved: false, created_at: '2024-01-01 11:00:00' }
  ];
  
  const alertsNew2 = [
    { id: 1, message: '风机F01温度过高', is_resolved: true, created_at: '2024-01-01 10:00:00' }, // 状态改变
    { id: 2, message: '风机F02振动异常', is_resolved: false, created_at: '2024-01-01 11:00:00' }
  ];
  
  const alertsNew3 = [
    { id: 1, message: '风机F01温度过高', is_resolved: false, created_at: '2024-01-01 10:00:00' },
    { id: 2, message: '风机F02振动异常', is_resolved: false, created_at: '2024-01-01 11:00:00' },
    { id: 3, message: '风机F03故障', is_resolved: false, created_at: '2024-01-01 12:00:00' } // 新增
  ];
  
  if (window.shouyeComponent && window.shouyeComponent.hasSimpleDataChanged) {
    console.log('✅ 相同数据:', !window.shouyeComponent.hasSimpleDataChanged(alertsNew1, alertsOld));
    console.log('✅ 状态变化:', window.shouyeComponent.hasSimpleDataChanged(alertsNew2, alertsOld));
    console.log('✅ 数量变化:', window.shouyeComponent.hasSimpleDataChanged(alertsNew3, alertsOld));
  } else {
    console.error('❌ 无法访问hasSimpleDataChanged方法');
  }
}

// 监控实时更新
function monitorRealtimeUpdates() {
  console.log('\n👀 开始监控实时更新');
  
  // 监控告警列表变化
  let lastAlertsCount = 0;
  let lastTodosCount = 0;
  
  const updateMonitor = setInterval(() => {
    if (window.shouyeComponent) {
      const currentAlertsCount = window.shouyeComponent.alertsList.length;
      const currentTodosCount = window.shouyeComponent.todosList.length;
      
      if (currentAlertsCount !== lastAlertsCount) {
        console.log(`🚨 告警数量变化: ${lastAlertsCount} → ${currentAlertsCount}`);
        console.log('📋 当前告警列表:', window.shouyeComponent.alertsList);
        lastAlertsCount = currentAlertsCount;
      }
      
      if (currentTodosCount !== lastTodosCount) {
        console.log(`📝 待办数量变化: ${lastTodosCount} → ${currentTodosCount}`);
        console.log('📋 当前待办列表:', window.shouyeComponent.todosList);
        lastTodosCount = currentTodosCount;
      }
    }
  }, 1000);
  
  // 30秒后停止监控
  setTimeout(() => {
    clearInterval(updateMonitor);
    console.log('⏹️ 停止监控实时更新');
  }, 30000);
}

// 手动触发更新测试
async function testManualUpdate() {
  console.log('\n🔄 测试手动触发更新');
  
  if (window.shouyeComponent) {
    try {
      console.log('🚨 手动获取告警数据...');
      await window.shouyeComponent.fetchAlerts();
      
      console.log('📝 手动获取待办数据...');
      await window.shouyeComponent.fetchTodoList();
      
      console.log('✅ 手动更新完成');
    } catch (error) {
      console.error('❌ 手动更新失败:', error);
    }
  }
}

// 检查定时器设置
function checkTimers() {
  console.log('\n⏰ 检查定时器设置');
  
  if (window.shouyeComponent && window.shouyeComponent.refreshTimers) {
    console.log(`📊 活跃定时器数量: ${window.shouyeComponent.refreshTimers.length}`);
    console.log('🔄 定时器应该每45秒更新告警和待办事项');
  } else {
    console.error('❌ 无法访问定时器信息');
  }
}

// 创建测试按钮
function createTestButtons() {
  console.log('\n🎛️ 创建测试按钮');
  
  // 检查是否已经有测试容器
  let testContainer = document.getElementById('alerts-todos-test-container');
  if (testContainer) {
    testContainer.remove();
  }
  
  // 创建测试容器
  testContainer = document.createElement('div');
  testContainer.id = 'alerts-todos-test-container';
  testContainer.style.cssText = `
    position: fixed;
    top: 10px;
    right: 10px;
    background: rgba(0,0,0,0.8);
    color: white;
    padding: 15px;
    border-radius: 8px;
    z-index: 10000;
    max-width: 300px;
    font-size: 12px;
  `;
  
  testContainer.innerHTML = `
    <h3>📋 告警/待办测试工具</h3>
    <button onclick="testDataChangeDetection()" style="margin: 5px; padding: 5px 10px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer;">测试数据检测</button>
    <button onclick="testManualUpdate()" style="margin: 5px; padding: 5px 10px; background: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer;">手动更新</button>
    <button onclick="monitorRealtimeUpdates()" style="margin: 5px; padding: 5px 10px; background: #ffc107; color: black; border: none; border-radius: 4px; cursor: pointer;">监控更新</button>
    <button onclick="checkTimers()" style="margin: 5px; padding: 5px 10px; background: #17a2b8; color: white; border: none; border-radius: 4px; cursor: pointer;">检查定时器</button>
    <button onclick="document.getElementById('alerts-todos-test-container').remove()" style="margin: 5px; padding: 5px 10px; background: #dc3545; color: white; border: none; border-radius: 4px; cursor: pointer;">关闭</button>
    <div id="test-status" style="margin-top: 10px; font-size: 11px; color: #ccc;"></div>
  `;
  
  document.body.appendChild(testContainer);
  
  // 将测试函数暴露到全局
  window.testDataChangeDetection = testDataChangeDetection;
  window.testManualUpdate = testManualUpdate;
  window.monitorRealtimeUpdates = monitorRealtimeUpdates;
  window.checkTimers = checkTimers;
}

// 运行测试
async function runTest() {
  try {
    console.log('⏳ 等待Shouye组件准备就绪...');
    const shouyeComponent = await waitForShouyeComponent();
    console.log('✅ Shouye组件已准备就绪');
    
    // 创建测试界面
    createTestButtons();
    
    // 自动运行基础测试
    testDataChangeDetection();
    checkTimers();
    
    console.log('\n🎉 告警/待办实时更新测试准备完成!');
    console.log('💡 使用右上角的测试按钮进行交互测试');
    
  } catch (error) {
    console.error('❌ 测试初始化失败:', error);
  }
}

// 启动测试
runTest(); 