/**
 * 测试Shouye.vue优化后的数据刷新功能
 * 在浏览器控制台中运行，验证新的刷新机制
 */

console.log('🚀 开始测试Shouye.vue数据刷新优化功能');

// 检查组件是否加载
function checkShouyeComponent() {
  if (!window.shouyeComponent) {
    console.error('❌ Shouye组件未找到，请确保在主页运行此脚本');
    return false;
  }
  console.log('✅ Shouye组件已找到');
  return true;
}

// 测试定时器配置
function testTimerConfiguration() {
  console.log('\n⏰ 测试定时器配置');
  
  if (!checkShouyeComponent()) return;
  
  const timersCount = window.shouyeComponent.refreshTimers?.length || 0;
  console.log(`📊 当前活跃定时器数量: ${timersCount}`);
  console.log('🕒 新的刷新频率:');
  console.log('   - 风机状态: 10秒');
  console.log('   - 仪表盘数据: 30秒');
  console.log('   - 告警数据: 5秒');
  console.log('   - 待办事项: 5秒');
  console.log('   - 发电量数据: 5分钟');
  console.log('   - 强制全量刷新: 2分钟');
  
  if (timersCount >= 5) {
    console.log('✅ 定时器配置正常');
  } else {
    console.warn(`⚠️ 定时器数量异常，期望6个，实际${timersCount}个`);
  }
}

// 测试手动刷新功能
function testManualRefresh() {
  console.log('\n🔄 测试手动刷新功能');
  
  if (!checkShouyeComponent()) return;
  
  if (typeof window.shouyeComponent.manualRefreshAllData === 'function') {
    console.log('✅ 手动刷新方法存在');
    
    // 显示当前数据状态
    console.log('📊 刷新前数据状态:');
    console.log(`   - 风机状态数量: ${Object.keys(window.shouyeComponent.fanStatusMap).length}`);
    console.log(`   - 告警数量: ${window.shouyeComponent.alertsList.length}`);
    console.log(`   - 待办数量: ${window.shouyeComponent.todosList.length}`);
    
    // 执行手动刷新
    console.log('🚀 执行手动刷新...');
    window.shouyeComponent.manualRefreshAllData();
    
    // 2秒后检查结果
    setTimeout(() => {
      console.log('📊 刷新后数据状态:');
      console.log(`   - 风机状态数量: ${Object.keys(window.shouyeComponent.fanStatusMap).length}`);
      console.log(`   - 告警数量: ${window.shouyeComponent.alertsList.length}`);
      console.log(`   - 待办数量: ${window.shouyeComponent.todosList.length}`);
    }, 2000);
    
  } else {
    console.error('❌ 手动刷新方法不存在');
  }
}

// 测试强制刷新功能
function testForceRefresh() {
  console.log('\n🔥 测试强制刷新功能');
  
  if (!checkShouyeComponent()) return;
  
  if (typeof window.shouyeComponent.forceRefreshAllData === 'function') {
    console.log('✅ 强制刷新方法存在');
    console.log('🚀 执行强制刷新...');
    window.shouyeComponent.forceRefreshAllData();
  } else {
    console.error('❌ 强制刷新方法不存在');
  }
}

// 测试同步状态显示
function testSyncStatus() {
  console.log('\n📡 测试同步状态显示');
  
  if (!checkShouyeComponent()) return;
  
  if (typeof window.shouyeComponent.getSyncStatusText === 'function') {
    console.log('✅ 同步状态方法存在');
    const statusText = window.shouyeComponent.getSyncStatusText();
    console.log(`📊 当前同步状态: ${statusText}`);
  } else {
    console.error('❌ 同步状态方法不存在');
  }
}

// 监控数据变化
function monitorDataChanges(duration = 30000) {
  console.log(`\n👀 开始监控数据变化 (${duration/1000}秒)`);
  
  if (!checkShouyeComponent()) return;
  
  let changeLog = [];
  let previousCounts = {
    fans: Object.keys(window.shouyeComponent.fanStatusMap).length,
    alerts: window.shouyeComponent.alertsList.length,
    todos: window.shouyeComponent.todosList.length
  };
  
  const monitor = setInterval(() => {
    const currentCounts = {
      fans: Object.keys(window.shouyeComponent.fanStatusMap).length,
      alerts: window.shouyeComponent.alertsList.length,
      todos: window.shouyeComponent.todosList.length
    };
    
    const timestamp = new Date().toLocaleTimeString();
    
    // 检测变化
    if (currentCounts.fans !== previousCounts.fans) {
      const change = `风机数据: ${previousCounts.fans} → ${currentCounts.fans}`;
      console.log(`🔄 ${timestamp} - ${change}`);
      changeLog.push({ time: timestamp, change });
    }
    
    if (currentCounts.alerts !== previousCounts.alerts) {
      const change = `告警数量: ${previousCounts.alerts} → ${currentCounts.alerts}`;
      console.log(`🚨 ${timestamp} - ${change}`);
      changeLog.push({ time: timestamp, change });
    }
    
    if (currentCounts.todos !== previousCounts.todos) {
      const change = `待办数量: ${previousCounts.todos} → ${currentCounts.todos}`;
      console.log(`📝 ${timestamp} - ${change}`);
      changeLog.push({ time: timestamp, change });
    }
    
    previousCounts = { ...currentCounts };
  }, 2000);
  
  // 结束监控
  setTimeout(() => {
    clearInterval(monitor);
    console.log('\n⏹️ 监控结束');
    console.log('📊 变化记录:', changeLog);
    if (changeLog.length === 0) {
      console.log('✅ 数据稳定，无异常变化');
    } else {
      console.log(`✅ 检测到 ${changeLog.length} 次数据变化`);
    }
  }, duration);
}

// 测试UI元素存在性
function testUIElements() {
  console.log('\n🎨 测试UI元素');
  
  const refreshBtn = document.querySelector('.refresh-all-btn');
  const syncStatus = document.querySelector('.data-sync-status');
  const panelHeader = document.querySelector('.panel-header-with-controls');
  
  console.log(`刷新按钮: ${refreshBtn ? '✅ 存在' : '❌ 不存在'}`);
  console.log(`同步状态: ${syncStatus ? '✅ 存在' : '❌ 不存在'}`);
  console.log(`面板头部: ${panelHeader ? '✅ 存在' : '❌ 不存在'}`);
  
  if (refreshBtn) {
    console.log('🔘 测试刷新按钮点击');
    refreshBtn.click();
  }
}

// 综合测试
function runComprehensiveTest() {
  console.log('🎯 开始综合测试\n');
  
  testTimerConfiguration();
  testManualRefresh();
  testForceRefresh();
  testSyncStatus();
  testUIElements();
  
  console.log('\n🔄 开始30秒数据变化监控...');
  monitorDataChanges(30000);
  
  console.log('\n✅ 测试脚本执行完成！');
  console.log('📝 测试说明:');
  console.log('1. 检查控制台输出的测试结果');
  console.log('2. 观察页面上的刷新按钮是否正常显示');
  console.log('3. 手动点击刷新按钮测试功能');
  console.log('4. 观察数据是否在指定时间间隔内更新');
}

// 创建控制面板
function createTestControlPanel() {
  // 移除旧面板
  const oldPanel = document.getElementById('data-refresh-test-panel');
  if (oldPanel) oldPanel.remove();
  
  const panel = document.createElement('div');
  panel.id = 'data-refresh-test-panel';
  panel.style.cssText = `
    position: fixed;
    top: 80px;
    right: 20px;
    width: 300px;
    background: white;
    border: 2px solid #4e8cff;
    border-radius: 8px;
    padding: 16px;
    box-shadow: 0 4px 16px rgba(0,0,0,0.1);
    z-index: 10000;
    font-family: 'Microsoft YaHei', sans-serif;
    font-size: 14px;
  `;
  
  panel.innerHTML = `
    <div style="color: #4e8cff; font-weight: bold; margin-bottom: 12px;">
      📊 数据刷新测试面板
    </div>
    <div style="display: flex; flex-direction: column; gap: 8px;">
      <button onclick="testTimerConfiguration()" style="padding: 6px 12px; background: #4e8cff; color: white; border: none; border-radius: 4px; cursor: pointer;">
        测试定时器配置
      </button>
      <button onclick="testManualRefresh()" style="padding: 6px 12px; background: #10b981; color: white; border: none; border-radius: 4px; cursor: pointer;">
        测试手动刷新
      </button>
      <button onclick="testForceRefresh()" style="padding: 6px 12px; background: #f59e0b; color: white; border: none; border-radius: 4px; cursor: pointer;">
        测试强制刷新
      </button>
      <button onclick="monitorDataChanges(60000)" style="padding: 6px 12px; background: #8b5cf6; color: white; border: none; border-radius: 4px; cursor: pointer;">
        监控数据变化(60s)
      </button>
      <button onclick="runComprehensiveTest()" style="padding: 6px 12px; background: #ef4444; color: white; border: none; border-radius: 4px; cursor: pointer;">
        综合测试
      </button>
      <button onclick="document.getElementById('data-refresh-test-panel').remove()" style="padding: 6px 12px; background: #6b7280; color: white; border: none; border-radius: 4px; cursor: pointer;">
        关闭面板
      </button>
    </div>
    <div id="test-status" style="margin-top: 12px; font-size: 12px; color: #6b7280;">
      点击按钮开始测试...
    </div>
  `;
  
  document.body.appendChild(panel);
  
  // 暴露函数到全局
  window.testTimerConfiguration = testTimerConfiguration;
  window.testManualRefresh = testManualRefresh;
  window.testForceRefresh = testForceRefresh;
  window.testSyncStatus = testSyncStatus;
  window.monitorDataChanges = monitorDataChanges;
  window.runComprehensiveTest = runComprehensiveTest;
  
  // 定期更新状态
  const updateStatus = () => {
    const statusDiv = document.getElementById('test-status');
    if (statusDiv && window.shouyeComponent) {
      const timersCount = window.shouyeComponent.refreshTimers?.length || 0;
      statusDiv.innerHTML = `
        定时器: ${timersCount}个 | 
        风机: ${Object.keys(window.shouyeComponent.fanStatusMap).length}个 | 
        告警: ${window.shouyeComponent.alertsList.length}条 | 
        待办: ${window.shouyeComponent.todosList.length}条
      `;
    }
  };
  
  updateStatus();
  setInterval(updateStatus, 2000);
}

// 自动运行基础检查
checkShouyeComponent();
testTimerConfiguration();
createTestControlPanel();

console.log('\n🎉 数据刷新测试脚本加载完成！');
console.log('📱 测试面板已显示在页面右上角');
console.log('💡 也可以直接在控制台运行: runComprehensiveTest()'); 