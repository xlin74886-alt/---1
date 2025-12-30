// API连接测试脚本
import { 
  dashboardAPI, 
  powerGenerationAPI, 
  windTurbineStatusAPI, 
  alertsAPI, 
  todoListAPI,
  turbineInfoAPI 
} from './src/api/windFarm.js';

// 测试函数
async function testAPIConnection() {
  console.log('🚀 开始测试API连接...\n');
  
  const tests = [
    {
      name: '健康检查',
      test: () => dashboardAPI.health()
    },
    {
      name: '获取风机信息',
      test: () => turbineInfoAPI.getAll()
    },
    {
      name: '获取风机状态',
      test: () => windTurbineStatusAPI.getAll()
    },
    {
      name: '获取发电量记录',
      test: () => powerGenerationAPI.getAll()
    },
    {
      name: '获取告警列表',
      test: () => alertsAPI.getAll()
    },
    {
      name: '获取待办事项',
      test: () => todoListAPI.getAll()
    },
    {
      name: '获取仪表盘数据',
      test: () => dashboardAPI.getSummary()
    }
  ];
  
  for (const { name, test } of tests) {
    try {
      console.log(`🔍 测试: ${name}`);
      const response = await test();
      console.log(`✅ ${name} - 成功`, response);
    } catch (error) {
      console.log(`❌ ${name} - 失败:`, error.message);
    }
    console.log(''); // 空行
  }
  
  console.log('🏁 API测试完成\n');
}

// 模拟创建测试数据
async function createTestData() {
  console.log('📝 创建测试数据...\n');
  
  try {
    // 创建风机信息
    const turbineData = {
      turbine_id: 'WT001',
      model: 'GE 2.5-120',
      capacity: 2.5,
      installation_date: '2023-01-15',
      location: '风场A区',
      manufacturer: 'GE'
    };
    
    console.log('创建风机信息...');
    const turbineResponse = await turbineInfoAPI.create(turbineData);
    console.log('✅ 风机创建成功:', turbineResponse);
    
    // 创建风机状态
    const statusData = {
      turbine_id: 'WT001',
      status: '并网发电',
      speed: 15.5,
      wind_speed: 8.2,
      temperature: 45.3,
      vibration: 2.1,
      power_output: 2200.0
    };
    
    console.log('创建风机状态...');
    const statusResponse = await windTurbineStatusAPI.create(statusData);
    console.log('✅ 风机状态创建成功:', statusResponse);
    
    // 创建发电量记录
    const powerData = {
      date: '2024-06-20',
      daily_power: 125.5,
      monthly_power: 3500.0,
      total_power: 45000.0
    };
    
    console.log('创建发电量记录...');
    const powerResponse = await powerGenerationAPI.create(powerData);
    console.log('✅ 发电量记录创建成功:', powerResponse);
    
    // 创建告警
    const alertData = {
      turbine_id: 'WT001',
      alert_type: '温度过高',
      alert_level: '重要',
      alert_time: '2024-06-20 14:30:00',
      description: '风机温度超过正常范围，需要检查冷却系统',
      is_resolved: false
    };
    
    console.log('创建告警...');
    const alertResponse = await alertsAPI.create(alertData);
    console.log('✅ 告警创建成功:', alertResponse);
    
    // 创建待办事项
    const todoData = {
      turbine_id: 'WT001',
      task_type: '定期维护',
      task_content: '检查风机叶片和齿轮箱润滑情况',
      assignee: '张工程师',
      due_date: '2024-06-25',
      status: '待处理'
    };
    
    console.log('创建待办事项...');
    const todoResponse = await todoListAPI.create(todoData);
    console.log('✅ 待办事项创建成功:', todoResponse);
    
  } catch (error) {
    console.log('❌ 创建测试数据失败:', error.message);
  }
}

// 导出测试函数
export { testAPIConnection, createTestData };

// 如果直接运行此脚本
if (typeof window === 'undefined') {
  testAPIConnection().then(() => {
    console.log('可以在浏览器控制台中运行以下命令来测试:');
    console.log('import("./test-api-connection.js").then(m => m.testAPIConnection())');
  });
} 