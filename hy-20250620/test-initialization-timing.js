import axios from 'axios';

const api = axios.create({
  baseURL: 'http://36.212.12.112:5000',
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
  }
});

// 模拟前端初始化过程
async function simulatePageInitialization() {
  console.log('=== 模拟页面初始化过程 ===\n');
  
  // 1. 模拟页面mounted时的初始状态
  console.log('1. 页面mounted - 设置初始默认状态');
  const initialFanStatusMap = {};
  for (let i = 1; i <= 20; i++) {
    const fanId = `F${i.toString().padStart(2, '0')}`;
    initialFanStatusMap[fanId] = {
      status: '待机',
      class: 'stopped',
      dbStatus: '待机状态'
    };
  }
  
  console.log('初始状态设置完成，所有风机显示：待机');
  console.log('F04初始状态:', initialFanStatusMap['F04']);
  console.log('F20初始状态:', initialFanStatusMap['F20']);
  
  // 2. 模拟数据开始加载的延迟
  console.log('\n2. 开始异步获取后端数据...');
  
  const startTime = Date.now();
  
  try {
    const res = await api.get('/api/turbine-status');
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    console.log(`API调用完成，耗时：${duration}ms`);
    
    const statusList = res.data?.turbine_status || res.turbine_status || [];
    
    // 3. 模拟前端处理数据
    const latestStatusMap = {};
    statusList.forEach(item => {
      const fanId = item.turbine_id;
      if (!fanId || fanId === 'TEST01') return;
      if (
        !latestStatusMap[fanId] ||
        new Date(item.last_updated) > new Date(latestStatusMap[fanId].last_updated)
      ) {
        latestStatusMap[fanId] = item;
      }
    });
    
    // 4. 更新状态映射
    const updatedFanStatusMap = {};
    for (let i = 1; i <= 20; i++) {
      const fanId = `F${i.toString().padStart(2, '0')}`;
      const data = latestStatusMap[fanId];
      
      if (data) {
        const dbStatus = data.status;
        let displayStatus;
        let cssClass;
        
        switch(dbStatus) {
          case '并网发电':
            displayStatus = '运行中';
            cssClass = 'running';
            break;
          case '故障':
          case '故障停机':
            displayStatus = '故障';
            cssClass = 'fault';
            break;
          case '已停机':
          case '停机维护':
            displayStatus = '已停机';
            cssClass = 'stopped';
            break;
          case '待机状态':
          default:
            displayStatus = '待机';
            cssClass = 'stopped';
            break;
        }
        
        updatedFanStatusMap[fanId] = {
          status: displayStatus,
          class: cssClass,
          dbStatus: dbStatus,
          powerOutput: Number(data.power_output) || 0
        };
      } else {
        // 保持初始状态
        updatedFanStatusMap[fanId] = initialFanStatusMap[fanId];
      }
    }
    
    console.log('\n3. 数据更新完成');
    console.log('F04更新后状态:', updatedFanStatusMap['F04']);
    console.log('F20更新后状态:', updatedFanStatusMap['F20']);
    
    // 5. 分析可能看到初始状态的原因
    console.log('\n=== 问题分析 ===');
    console.log(`API响应时间：${duration}ms`);
    
    if (duration > 100) {
      console.log('⚠️ 可能原因：API响应较慢，用户在数据加载完成前看到了初始状态');
    }
    
    // 检查是否有风机没有数据
    const missingData = [];
    for (let i = 1; i <= 20; i++) {
      const fanId = `F${i.toString().padStart(2, '0')}`;
      if (!latestStatusMap[fanId]) {
        missingData.push(fanId);
      }
    }
    
    if (missingData.length > 0) {
      console.log('⚠️ 以下风机没有数据库记录：', missingData);
    }
    
    // 6. 检查状态变化
    console.log('\n=== 状态变化对比 ===');
    ['F04', 'F20'].forEach(fanId => {
      const initial = initialFanStatusMap[fanId];
      const updated = updatedFanStatusMap[fanId];
      
      if (initial.status !== updated.status) {
        console.log(`${fanId}: ${initial.status} -> ${updated.status} ✅ 状态已更新`);
      } else {
        console.log(`${fanId}: ${initial.status} -> ${updated.status} ⚠️ 状态未变化`);
      }
    });
    
  } catch (error) {
    console.error('❌ 数据获取失败:', error.message);
    console.log('如果API失败，用户将继续看到初始的"待机"状态');
  }
}

// 测试多次加载以观察时间差
async function testMultipleLoads() {
  console.log('\n=== 测试多次加载的时间差 ===');
  
  const times = [];
  for (let i = 0; i < 5; i++) {
    const start = Date.now();
    try {
      await api.get('/api/turbine-status');
      const duration = Date.now() - start;
      times.push(duration);
      console.log(`第${i + 1}次加载：${duration}ms`);
    } catch (error) {
      console.log(`第${i + 1}次加载：失败`);
    }
  }
  
  if (times.length > 0) {
    const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
    const maxTime = Math.max(...times);
    console.log(`平均响应时间：${avgTime.toFixed(1)}ms`);
    console.log(`最长响应时间：${maxTime}ms`);
    
    if (maxTime > 200) {
      console.log('⚠️ 建议优化：考虑添加loading状态或预加载数据');
    }
  }
}

simulatePageInitialization().then(() => {
  return testMultipleLoads();
}); 