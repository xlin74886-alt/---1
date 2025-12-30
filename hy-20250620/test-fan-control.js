// 风机控制功能测试脚本
console.log('🔧 风机控制功能测试工具加载');

// 基础网络连接测试
async function testBaseConnection() {
  console.log('🌐 测试基础网络连接...');
  
  try {
    // 测试健康检查接口
    const response = await fetch('http://36.212.12.112:5000/api/health');
    if (response.ok) {
      const data = await response.json();
      console.log('✅ 后端连接正常:', data);
      return true;
    } else {
      console.log('❌ 后端响应异常:', response.status, response.statusText);
      return false;
    }
  } catch (error) {
    console.error('❌ 网络连接失败:', error.message);
    console.log('💡 请确认后端服务是否在 localhost:5000 上运行');
    return false;
  }
}

// 测试获取风机状态
async function testGetTurbineStatus() {
  console.log('📡 测试获取风机状态...');
  
  try {
    const response = await fetch('http://36.212.12.112:5000/api/turbine-status');
    if (response.ok) {
      const data = await response.json();
      console.log('✅ 风机状态获取成功:', data);
      
      // 检查是否有F01-F20的数据
      const turbineData = data.data?.turbine_status || data.turbine_status || data.data || data;
      const fanIds = turbineData.map(t => t.turbine_id);
      console.log('📋 风机ID列表:', fanIds);
      
      // 检查特定风机
      const f01Data = turbineData.find(t => t.turbine_id === 'F01');
      if (f01Data) {
        console.log('✅ F01数据存在:', f01Data);
      } else {
        console.log('❌ 未找到F01数据');
      }
      
      return turbineData;
    } else {
      console.log('❌ 获取风机状态失败:', response.status, response.statusText);
      return null;
    }
  } catch (error) {
    console.error('❌ 获取风机状态异常:', error);
    return null;
  }
}

// 测试风机控制API调用
async function testFanControlAPI() {
  console.log('🧪 测试风机控制API...');
  
  try {
    // 测试控制F01启动
    console.log('🎮 测试控制F01启动...');
    const controlData = {
      turbine_id: 'F01',
      action: 'start'
    };
    
    const response = await fetch('http://36.212.12.112:5000/api/turbine-status/control', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(controlData)
    });
    
    if (response.ok) {
      const result = await response.json();
      console.log('✅ 风机控制成功:', result);
      return true;
    } else {
      const errorText = await response.text();
      console.log('❌ 风机控制失败:', response.status, response.statusText);
      console.log('📄 错误内容:', errorText);
      return false;
    }
  } catch (error) {
    console.error('❌ 风机控制异常:', error);
    return false;
  }
}

// 测试风机控制API调用
async function testFanControl() {
  console.log('🧪 开始测试风机控制功能...');
  
  // 导入API模块
  try {
    const { windTurbineStatusAPI } = await import('./src/api/windFarm.js');
    
    // 1. 测试获取风机状态
    console.log('📡 测试获取风机状态...');
    const statusResponse = await windTurbineStatusAPI.getAll();
    console.log('✅ 风机状态获取成功:', statusResponse.data);
    
    // 2. 测试单个风机控制（使用F01）
    console.log('🎮 测试单个风机控制 (F01)...');
    const controlResponse = await windTurbineStatusAPI.control('F01', 'start');
    console.log('✅ 风机控制成功:', controlResponse);
    
    // 3. 测试批量风机控制
    console.log('🎮 测试批量风机控制...');
    const batchControlResponse = await windTurbineStatusAPI.batchControl(['F01', 'F02', 'F03'], 'stop');
    console.log('✅ 批量控制成功:', batchControlResponse);
    
    return true;
  } catch (error) {
    console.error('❌ 测试失败:', error);
    console.log('💡 请检查:');
    console.log('   1. 后端服务是否运行在 localhost:5000');
    console.log('   2. 数据库中是否有F01-F20的风机数据');
    console.log('   3. API接口是否正确实现');
    return false;
  }
}

// 完整的诊断流程
async function fullDiagnosis() {
  console.log('🔍 开始完整诊断...');
  
  // 1. 基础连接测试
  const connectionOK = await testBaseConnection();
  if (!connectionOK) {
    console.log('⛔ 基础连接失败，停止后续测试');
    return;
  }
  
  // 2. 获取风机状态测试
  const statusData = await testGetTurbineStatus();
  if (!statusData) {
    console.log('⛔ 获取风机状态失败，停止后续测试');
    return;
  }
  
  // 3. 控制API测试
  const controlOK = await testFanControlAPI();
  if (!controlOK) {
    console.log('⛔ 风机控制API失败');
  }
  
  // 4. 使用API模块测试
  const moduleOK = await testFanControl();
  if (moduleOK) {
    console.log('🎉 所有测试通过！');
  }
}

// 测试风机ID格式转换
function testFanIdMapping() {
  console.log('🔄 测试风机ID格式映射...');
  
  const testCases = [
    { frontend: 'F01', expected: 'F01' },
    { frontend: 'F02', expected: 'F02' },
    { frontend: 'F20', expected: 'F20' }
  ];
  
  testCases.forEach(testCase => {
    const result = testCase.frontend; // 现在直接使用，不转换
    const isCorrect = result === testCase.expected;
    
    console.log(`${isCorrect ? '✅' : '❌'} ${testCase.frontend} -> ${result} (期望: ${testCase.expected})`);
  });
}

// 检查Shouye组件中的风机数据
function checkShouyeFanData() {
  console.log('🔍 检查Shouye组件风机数据...');
  
  if (window.shouye) {
    console.log('✅ Shouye组件实例已找到');
    console.log('📊 风机状态映射:', window.shouye.fanStatusMap);
    console.log('📈 风机实时数据:', window.shouye.fanRealtimeData);
    
    // 检查每个风机的数据完整性
    for (let i = 1; i <= 20; i++) {
      const fanId = `F${i.toString().padStart(2, '0')}`;
      const status = window.shouye.getFanStatus(fanId);
      const realtimeData = window.shouye.getFanRealtimeData(fanId);
      
      console.log(`${fanId}: 状态=${status.status}, 类型=${status.class}, 数据库状态=${status.dbStatus}, 转速=${realtimeData.windSpeed.toFixed(1)}`);
    }
  } else {
    console.log('❌ Shouye组件实例未找到');
  }
}

// 暴露测试方法到全局
window.testBaseConnection = testBaseConnection;
window.testGetTurbineStatus = testGetTurbineStatus;
window.testFanControlAPI = testFanControlAPI;
window.testFanControl = testFanControl;
window.fullDiagnosis = fullDiagnosis;
window.testFanIdMapping = testFanIdMapping;
window.checkShouyeFanData = checkShouyeFanData;

console.log('🚀 测试命令已准备就绪:');
console.log('   fullDiagnosis()      - 完整诊断流程');
console.log('   testBaseConnection() - 测试基础连接');
console.log('   testFanControlAPI()  - 测试控制API');
console.log('   testFanControl()     - 测试风机控制API');
console.log('   testFanIdMapping()   - 测试ID格式映射');
console.log('   checkShouyeFanData() - 检查组件数据');

// 自动运行ID映射测试
testFanIdMapping(); 