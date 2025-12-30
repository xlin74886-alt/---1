// 测试强制更新告警和待办事项功能
console.log('🔥 开始测试强制更新功能');

// 等待页面加载完成
function waitForComponents() {
  return new Promise((resolve) => {
    const checkInterval = setInterval(() => {
      if (window.shouyeComponent) {
        clearInterval(checkInterval);
        resolve(window.shouyeComponent);
      }
    }, 100);
  });
}

// 监控数据变化
function monitorDataChanges() {
  console.log('👀 开始监控告警和待办数据变化');
  
  let alertsLog = [];
  let todosLog = [];
  
  const monitor = setInterval(() => {
    if (window.shouyeComponent) {
      const currentAlerts = window.shouyeComponent.alertsList.length;
      const currentTodos = window.shouyeComponent.todosList.length;
      const timestamp = new Date().toLocaleTimeString();
      
      // 记录变化
      alertsLog.push({ time: timestamp, count: currentAlerts });
      todosLog.push({ time: timestamp, count: currentTodos });
      
      // 只保留最近10条记录
      if (alertsLog.length > 10) alertsLog.shift();
      if (todosLog.length > 10) todosLog.shift();
      
      // 检测变化
      if (alertsLog.length >= 2) {
        const prevAlerts = alertsLog[alertsLog.length - 2].count;
        if (currentAlerts !== prevAlerts) {
          console.log(`🚨 告警数量变化: ${prevAlerts} → ${currentAlerts} (${timestamp})`);
        }
      }
      
      if (todosLog.length >= 2) {
        const prevTodos = todosLog[todosLog.length - 2].count;
        if (currentTodos !== prevTodos) {
          console.log(`📝 待办数量变化: ${prevTodos} → ${currentTodos} (${timestamp})`);
        }
      }
    }
  }, 1000); // 每1秒检查一次 - 适配5秒刷新频率
  
  // 60秒后停止监控
  setTimeout(() => {
    clearInterval(monitor);
    console.log('⏹️ 停止数据变化监控');
    console.log('📊 告警数据历史:', alertsLog);
    console.log('📊 待办数据历史:', todosLog);
  }, 60000);
}

// 手动触发数据更新
async function triggerManualUpdate() {
  console.log('🔄 手动触发数据更新');
  
  if (window.shouyeComponent) {
    try {
      const beforeAlerts = window.shouyeComponent.alertsList.length;
      const beforeTodos = window.shouyeComponent.todosList.length;
      
      console.log(`📊 更新前 - 告警: ${beforeAlerts}条, 待办: ${beforeTodos}条`);
      
      // 并行获取数据
      await Promise.all([
        window.shouyeComponent.fetchAlerts(),
        window.shouyeComponent.fetchTodoList()
      ]);
      
      const afterAlerts = window.shouyeComponent.alertsList.length;
      const afterTodos = window.shouyeComponent.todosList.length;
      
      console.log(`📊 更新后 - 告警: ${afterAlerts}条, 待办: ${afterTodos}条`);
      console.log(`📈 变化量 - 告警: ${afterAlerts - beforeAlerts}, 待办: ${afterTodos - beforeTodos}`);
      
    } catch (error) {
      console.error('❌ 手动更新失败:', error);
    }
  }
}

// 检查强制更新状态
function checkForceUpdateStatus() {
  console.log('🔍 检查强制更新状态');
  
  // 检查是否有数据比较方法被禁用
  if (window.shouyeComponent) {
    console.log('✅ Shouye组件已加载');
    
    // 检查告警列表
    const alertsCount = window.shouyeComponent.alertsList.length;
    console.log(`📊 当前告警数量: ${alertsCount}`);
    
    // 检查待办列表
    const todosCount = window.shouyeComponent.todosList.length;
    console.log(`📊 当前待办数量: ${todosCount}`);
    
    // 检查定时器状态
    const timersCount = window.shouyeComponent.refreshTimers?.length || 0;
    console.log(`⏰ 定时器数量: ${timersCount}`);
    console.log('🚀 新刷新间隔: 告警和待办事项每5秒刷新一次');
    
    return true;
  } else {
    console.error('❌ Shouye组件未找到');
    return false;
  }
}

// 创建控制面板
function createControlPanel() {
  // 移除旧的面板
  const oldPanel = document.getElementById('force-update-panel');
  if (oldPanel) oldPanel.remove();
  
  // 创建新面板
  const panel = document.createElement('div');
  panel.id = 'force-update-panel';
  panel.style.cssText = `
    position: fixed;
    top: 10px;
    left: 10px;
    background: rgba(0,0,0,0.9);
    color: white;
    padding: 20px;
    border-radius: 10px;
    z-index: 20000;
    max-width: 350px;
    font-family: Arial, sans-serif;
  `;
  
  panel.innerHTML = `
    <h3 style="margin: 0 0 15px 0; color: #ffd700;">🔥 强制更新测试面板</h3>
    <div style="margin-bottom: 10px;">
      <strong>当前状态:</strong>
      <div id="status-display" style="margin: 5px 0; font-size: 12px; color: #ccc;"></div>
    </div>
    <div style="margin-bottom: 15px;">
      <button onclick="triggerManualUpdate()" style="margin: 5px; padding: 8px 12px; background: #28a745; color: white; border: none; border-radius: 5px; cursor: pointer;">手动更新</button>
      <button onclick="monitorDataChanges()" style="margin: 5px; padding: 8px 12px; background: #17a2b8; color: white; border: none; border-radius: 5px; cursor: pointer;">开始监控</button>
      <button onclick="checkForceUpdateStatus()" style="margin: 5px; padding: 8px 12px; background: #ffc107; color: black; border: none; border-radius: 5px; cursor: pointer;">检查状态</button>
    </div>
    <div style="margin-bottom: 10px;">
      <button onclick="document.getElementById('force-update-panel').remove()" style="padding: 5px 10px; background: #dc3545; color: white; border: none; border-radius: 5px; cursor: pointer;">关闭面板</button>
    </div>
    <div style="font-size: 11px; color: #888; line-height: 1.4;">
      说明：告警和待办事项现在每5秒自动刷新一次，已移除数据比较逻辑，确保快速实时更新。
    </div>
  `;
  
  document.body.appendChild(panel);
  
  // 暴露函数到全局
  window.triggerManualUpdate = triggerManualUpdate;
  window.monitorDataChanges = monitorDataChanges;
  window.checkForceUpdateStatus = checkForceUpdateStatus;
  
  // 定期更新状态显示
  const updateStatus = () => {
    const statusDiv = document.getElementById('status-display');
    if (statusDiv && window.shouyeComponent) {
      statusDiv.innerHTML = `
        告警: ${window.shouyeComponent.alertsList.length}条 | 
        待办: ${window.shouyeComponent.todosList.length}条 | 
        时间: ${new Date().toLocaleTimeString()}
      `;
    }
  };
  
  updateStatus();
  setInterval(updateStatus, 1000);
}

// 主函数
async function main() {
  try {
    console.log('⏳ 等待组件加载...');
    await waitForComponents();
    console.log('✅ 组件加载完成');
    
    // 创建控制面板
    createControlPanel();
    
    // 检查初始状态
    checkForceUpdateStatus();
    
    console.log('🎉 强制更新测试准备完成！');
    console.log('💡 现在告警和待办事项应该会强制更新，无论数据是否变化');
    
  } catch (error) {
    console.error('❌ 初始化失败:', error);
  }
}

// 启动
main(); 