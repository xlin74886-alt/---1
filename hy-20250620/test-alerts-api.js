import axios from 'axios';

const api = axios.create({
  baseURL: 'http://36.212.12.112:5000',
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
  }
});

async function testAlertsAPI() {
  console.log('=== 测试告警API ===\n');
  
  try {
    // 测试未解决告警API - 使用正确的路径
    console.log('1. 测试未解决告警 API: GET /api/alerts?is_resolved=0');
    const unresolvedResponse = await api.get('/api/alerts?is_resolved=0');
    console.log('未解决告警响应:', {
      状态码: unresolvedResponse.status,
      响应类型: typeof unresolvedResponse.data,
      响应数据: unresolvedResponse.data
    });
    
    // 测试所有告警API
    console.log('\n2. 测试所有告警 API: GET /api/alerts');
    const allResponse = await api.get('/api/alerts');
    console.log('所有告警响应:', {
      状态码: allResponse.status,
      响应类型: typeof allResponse.data,
      响应数据: allResponse.data
    });
    
    // 检查数据结构
    console.log('\n=== 数据结构分析 ===');
    
    let unresolvedAlerts = [];
    if (unresolvedResponse.data) {
      if (Array.isArray(unresolvedResponse.data.alerts)) {
        unresolvedAlerts = unresolvedResponse.data.alerts;
      } else if (Array.isArray(unresolvedResponse.data)) {
        unresolvedAlerts = unresolvedResponse.data;
      }
    }
    
    let allAlerts = [];
    if (allResponse.data) {
      if (Array.isArray(allResponse.data.alerts)) {
        allAlerts = allResponse.data.alerts;
      } else if (Array.isArray(allResponse.data)) {
        allAlerts = allResponse.data;
      }
    }
    
    console.log(`未解决告警数量: ${unresolvedAlerts.length}`);
    console.log(`所有告警数量: ${allAlerts.length}`);
    
    if (allAlerts.length > 0) {
      console.log('\n告警记录示例:');
      console.log(JSON.stringify(allAlerts[0], null, 2));
      
      console.log('\n告警字段列表:');
      console.log(Object.keys(allAlerts[0]));
    }
    
    if (unresolvedAlerts.length > 0) {
      console.log('\n未解决告警示例:');
      console.log(JSON.stringify(unresolvedAlerts[0], null, 2));
    }
    
    // 检查数据库是否有告警数据
    if (allAlerts.length === 0) {
      console.log('\n⚠️ 数据库中没有告警记录');
      console.log('建议：');
      console.log('1. 检查数据库是否有 alerts 表');
      console.log('2. 检查表中是否有数据');
      console.log('3. 检查后端API是否正确实现');
      
      // 尝试创建一些测试数据
      console.log('\n尝试创建测试告警数据...');
      await createTestAlerts();
    }
    
  } catch (error) {
    console.error('❌ API调用失败:', {
      错误信息: error.message,
      状态码: error.response?.status,
      错误详情: error.response?.data,
      请求URL: error.config?.url
    });
    
    if (error.response?.status === 404) {
      console.log('\n💡 可能的原因:');
      console.log('- API路径不存在');
      console.log('- 后端服务未启动');
      console.log('- 路由配置错误');
    }
  }
}

async function createTestAlerts() {
  try {
    const testAlerts = [
      {
        turbine_id: 'F01',
        alert_type: '温度异常',
        alert_level: '重要',
        description: '风机温度超过安全阈值',
        is_resolved: 0
      },
      {
        turbine_id: 'F05',
        alert_type: '振动异常',
        alert_level: '紧急',
        description: '检测到异常振动，需要立即检查',
        is_resolved: 0
      },
      {
        turbine_id: 'F12',
        alert_type: '通信故障',
        alert_level: '一般',
        description: '风机通信连接不稳定',
        is_resolved: 0
      }
    ];
    
    for (const alert of testAlerts) {
      try {
        const response = await api.post('/api/alerts', alert);
        console.log(`✅ 创建告警成功: ${alert.alert_type} - ${alert.turbine_id}`);
      } catch (error) {
        console.log(`❌ 创建告警失败: ${error.message}`);
      }
    }
    
    console.log('\n重新测试告警API...');
    setTimeout(() => testAlertsAPI(), 1000);
    
  } catch (error) {
    console.error('创建测试数据失败:', error.message);
  }
}

testAlertsAPI(); 