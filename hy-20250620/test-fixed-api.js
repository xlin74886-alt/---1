// 测试修复后的风机控制API
// 在浏览器控制台中运行

// 1. 首先测试获取所有风机状态
async function testGetAllTurbineStatus() {
  console.log('=== 测试获取所有风机状态 ===');
  try {
    const response = await fetch('http://36.212.12.112:5000/api/turbine-status');
    const data = await response.json();
    console.log('✅ 获取风机状态成功:', data);
    return data;
  } catch (error) {
    console.error('❌ 获取风机状态失败:', error);
    return null;
  }
}

// 2. 测试单个风机控制 - 修复后的版本
async function testTurbineControl(turbineId, action) {
  console.log(`=== 测试风机控制: ${turbineId} -> ${action} ===`);
  
  try {
    const response = await fetch('http://36.212.12.112:5000/api/turbine-status/control', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        turbine_id: turbineId,  // 发送字符串格式
        action: action
      })
    });
    
    const data = await response.json();
    
    if (response.ok) {
      console.log(`✅ 风机${turbineId}控制成功:`, data);
      return true;
    } else {
      console.error(`❌ 风机${turbineId}控制失败:`, data);
      return false;
    }
  } catch (error) {
    console.error(`❌ 风机${turbineId}控制请求失败:`, error);
    return false;
  }
}

// 3. 测试获取最新状态
async function testGetLatestStatus(turbineId) {
  console.log(`=== 测试获取风机${turbineId}最新状态 ===`);
  
  try {
    // 后端API期望integer参数，需要转换F01 -> 1
    let id = turbineId;
    if (typeof turbineId === 'string' && turbineId.startsWith('F')) {
      id = parseInt(turbineId.substring(1));
    }
    
    const response = await fetch(`http://36.212.12.112:5000/api/turbine-status/latest/${id}`);
    const data = await response.json();
    
    if (response.ok) {
      console.log(`✅ 获取风机${turbineId}最新状态成功:`, data);
      return data;
    } else {
      console.error(`❌ 获取风机${turbineId}最新状态失败:`, data);
      return null;
    }
  } catch (error) {
    console.error(`❌ 获取风机${turbineId}最新状态请求失败:`, error);
    return null;
  }
}

// 4. 完整的测试流程
async function runCompleteTest() {
  console.log('🚀 开始完整测试流程...\n');
  
  // 步骤1: 获取所有风机状态
  const allStatus = await testGetAllTurbineStatus();
  if (!allStatus) {
    console.error('❌ 无法获取风机状态，测试终止');
    return;
  }
  
  console.log('\n');
  
  // 步骤2: 测试风机控制 - 使用修复后的action映射
  const testTurbineId = 'F01';  // 测试风机F01
  
  console.log(`📝 测试风机${testTurbineId}的控制操作...`);
  
  // 测试待机操作
  await testTurbineControl(testTurbineId, 'standby');
  await new Promise(resolve => setTimeout(resolve, 1000)); // 等待1秒
  
  // 验证状态
  await testGetLatestStatus(testTurbineId);
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // 测试启动操作
  await testTurbineControl(testTurbineId, 'start');
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // 验证状态
  await testGetLatestStatus(testTurbineId);
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // 测试停机维护
  await testTurbineControl(testTurbineId, 'stop');
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // 验证状态
  await testGetLatestStatus(testTurbineId);
  
  console.log('\n✅ 完整测试流程完成！');
}

// 5. 测试不同的action映射
async function testActionMappings() {
  console.log('🔄 测试后端Action映射...\n');
  
  const testTurbineId = 'F01';
  const actions = [
    { action: 'start', expected: '并网发电' },
    { action: 'standby', expected: '待机状态' },
    { action: 'stop', expected: '停机维护' },
    { action: 'fault', expected: '故障' }
  ];
  
  for (const { action, expected } of actions) {
    console.log(`测试 ${action} -> ${expected}`);
    
    const success = await testTurbineControl(testTurbineId, action);
    if (success) {
      await new Promise(resolve => setTimeout(resolve, 500));
      const status = await testGetLatestStatus(testTurbineId);
      
      if (status && status.status && status.status.status === expected) {
        console.log(`✅ Action映射正确: ${action} -> ${expected}`);
      } else {
        console.log(`⚠️ Action映射可能有问题: ${action} -> ${status?.status?.status || '未知'}`);
      }
    }
    
    console.log('---');
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
}

// 导出测试函数
window.testTurbineAPI = {
  getAllStatus: testGetAllTurbineStatus,
  controlTurbine: testTurbineControl,
  getLatestStatus: testGetLatestStatus,
  runCompleteTest: runCompleteTest,
  testActionMappings: testActionMappings
};

console.log(`
🔧 风机控制API测试工具已加载！

使用方法:
1. 获取所有风机状态: testTurbineAPI.getAllStatus()
2. 控制单个风机: testTurbineAPI.controlTurbine('F01', 'start')
3. 获取最新状态: testTurbineAPI.getLatestStatus('F01')
4. 运行完整测试: testTurbineAPI.runCompleteTest()
5. 测试Action映射: testTurbineAPI.testActionMappings()

支持的action类型:
- start: 启动风机 (并网发电)
- standby: 待机状态
- stop: 停机维护
- fault: 故障状态
`); 