import axios from 'axios';

const api = axios.create({
  baseURL: 'http://36.212.12.112:5000',
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
  }
});

async function debugSpecificFans() {
  console.log('=== 调试F04和F20状态问题 ===\n');
  
  try {
    // 获取所有风机状态
    const res = await api.get('/api/turbine-status');
    const statusList = res.data?.turbine_status || res.turbine_status || [];
    
    console.log(`总共获取到 ${statusList.length} 条状态记录`);
    
    // 查找F04和F20的所有记录
    const f04Records = statusList.filter(item => item.turbine_id === 'F04');
    const f20Records = statusList.filter(item => item.turbine_id === 'F20');
    
    console.log('\n=== F04 状态记录 ===');
    console.log(`F04 记录数量: ${f04Records.length}`);
    f04Records.forEach((record, index) => {
      console.log(`F04 记录 ${index + 1}:`, {
        turbine_id: record.turbine_id,
        status: record.status,
        power_output: record.power_output,
        last_updated: record.last_updated,
        id: record.id
      });
    });
    
    console.log('\n=== F20 状态记录 ===');
    console.log(`F20 记录数量: ${f20Records.length}`);
    f20Records.forEach((record, index) => {
      console.log(`F20 记录 ${index + 1}:`, {
        turbine_id: record.turbine_id,
        status: record.status,
        power_output: record.power_output,
        last_updated: record.last_updated,
        id: record.id
      });
    });
    
    // 模拟前端处理逻辑
    console.log('\n=== 模拟前端处理逻辑 ===');
    
    const latestStatusMap = {};
    statusList.forEach(item => {
      const fanId = item.turbine_id;
      if (!fanId || fanId === 'TEST01') return; // 过滤掉测试数据
      if (
        !latestStatusMap[fanId] ||
        new Date(item.last_updated) > new Date(latestStatusMap[fanId].last_updated)
      ) {
        latestStatusMap[fanId] = item;
      }
    });
    
    // 检查F04和F20的最新状态
    console.log('\nF04最新状态:', latestStatusMap['F04'] || '无数据');
    console.log('F20最新状态:', latestStatusMap['F20'] || '无数据');
    
    // 检查所有风机的最新状态
    console.log('\n=== 所有风机最新状态概览 ===');
    for (let i = 1; i <= 20; i++) {
      const fanId = `F${i.toString().padStart(2, '0')}`;
      const data = latestStatusMap[fanId];
      
      if (data) {
        console.log(`${fanId}: ${data.status} (功率: ${data.power_output}kW, 更新时间: ${data.last_updated})`);
      } else {
        console.log(`${fanId}: ❌ 无数据库记录`);
      }
    }
    
    // 状态映射测试
    console.log('\n=== 状态映射测试 ===');
    const testFans = ['F04', 'F20'];
    
    testFans.forEach(fanId => {
      const data = latestStatusMap[fanId];
      
      if (data) {
        const dbStatus = data.status;
        const powerOutput = Number(data.power_output) || 0;
        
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
        
        console.log(`${fanId} 映射结果:`, {
          数据库状态: dbStatus,
          前端显示: displayStatus,
          CSS类: cssClass,
          功率输出: powerOutput
        });
      } else {
        console.log(`${fanId} 映射结果: 无数据 -> 默认待机状态`);
      }
    });
    
  } catch (error) {
    console.error('❌ 调试失败:', {
      错误信息: error.message,
      状态码: error.response?.status,
      响应数据: error.response?.data
    });
  }
}

debugSpecificFans(); 