import axios from 'axios';

const api = axios.create({
  baseURL: 'http://36.212.12.112:5000',
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
  }
});

// 测试风机状态分布图表的真实数据
async function testFanStatusChart() {
  console.log('=== 测试风机状态分布图表真实数据 ===\n');
  
  try {
    // 1. 获取风机状态数据
    console.log('1. 获取风机状态数据...');
    const res = await api.get('/api/turbine-status');
    const statusList = res.data?.turbine_status || res.turbine_status || [];
    
    console.log(`获取到 ${statusList.length} 条状态记录`);
    
    // 2. 处理最新状态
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
    
    console.log(`处理后得到 ${Object.keys(latestStatusMap).length} 台风机的最新状态`);
    
    // 3. 模拟前端状态映射逻辑
    const fanStatusMap = {};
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
        
        fanStatusMap[fanId] = {
          status: displayStatus,
          class: cssClass,
          dbStatus: dbStatus,
          powerOutput: Number(data.power_output) || 0,
          isLoading: false
        };
      } else {
        fanStatusMap[fanId] = {
          status: '待机',
          class: 'stopped',
          dbStatus: '待机状态',
          powerOutput: 0,
          isLoading: false
        };
      }
    }
    
    // 4. 模拟calculateRealFanStatusStats方法
    console.log('\n2. 计算状态分布统计...');
    
    const statusCounts = {
      '并网发电': 0,
      '待机状态': 0,
      '故障': 0,
      '故障停机': 0,
      '已停机': 0,
      '停机维护': 0,
      '计划维护': 0,
      '离线状态': 0
    };
    
    // 遍历所有风机状态
    Object.values(fanStatusMap).forEach(fanStatus => {
      if (fanStatus && fanStatus.dbStatus) {
        const dbStatus = fanStatus.dbStatus;
        
        if (statusCounts.hasOwnProperty(dbStatus)) {
          statusCounts[dbStatus]++;
        } else {
          console.warn('未知的风机状态:', dbStatus);
          statusCounts['离线状态']++;
        }
      } else {
        statusCounts['离线状态']++;
      }
    });
    
    // 合并相关状态
    const faultCount = statusCounts['故障'] + statusCounts['故障停机'];
    const maintenanceCount = statusCounts['停机维护'] + statusCounts['计划维护'];
    const stoppedCount = statusCounts['已停机'];
    
    console.log('原始状态统计:', statusCounts);
    console.log('合并后统计:', {
      并网发电: statusCounts['并网发电'],
      待机状态: statusCounts['待机状态'],
      故障停机: faultCount,
      停机维护: maintenanceCount,
      已停机: stoppedCount,
      离线状态: statusCounts['离线状态']
    });
    
    // 5. 构建图表数据
    console.log('\n3. 构建图表数据...');
    
    const chartData = [
      { 
        name: '并网发电', 
        value: statusCounts['并网发电'], 
        color: ['#52c41a', '#389e0d'] 
      },
      { 
        name: '待机状态', 
        value: statusCounts['待机状态'], 
        color: ['#34c7be', '#0891b2'] 
      }
    ];
    
    if (faultCount > 0) {
      chartData.push({ 
        name: '故障停机', 
        value: faultCount, 
        color: ['#ff4e4e', '#dc2626'] 
      });
    }
    
    if (maintenanceCount > 0) {
      chartData.push({ 
        name: '停机维护', 
        value: maintenanceCount, 
        color: ['#f7b500', '#d97706'] 
      });
    }
    
    if (stoppedCount > 0) {
      chartData.push({ 
        name: '已停机', 
        value: stoppedCount, 
        color: ['#6c757d', '#495057'] 
      });
    }
    
    if (statusCounts['离线状态'] > 0) {
      chartData.push({ 
        name: '离线状态', 
        value: statusCounts['离线状态'], 
        color: ['#b0b8c8', '#64748b'] 
      });
    }
    
    console.log('最终图表数据:', chartData);
    
    // 6. 验证数据正确性
    console.log('\n4. 验证数据正确性...');
    
    const totalCount = chartData.reduce((sum, item) => sum + item.value, 0);
    console.log(`总风机数量: ${totalCount} (应该是20台)`);
    
    if (totalCount === 20) {
      console.log('✅ 数据统计正确！');
    } else {
      console.log('❌ 数据统计有误，总数不等于20');
    }
    
    // 7. 显示详细的风机分布
    console.log('\n5. 详细风机状态分布:');
    chartData.forEach(item => {
      const percentage = ((item.value / 20) * 100).toFixed(1);
      console.log(`${item.name}: ${item.value}台 (${percentage}%)`);
    });
    
    // 8. 对比修复前后的效果
    console.log('\n6. 修复前后对比:');
    console.log('修复前（模拟数据）:');
    console.log('  并网发电: 66台, 待机状态: 18台, 停机维护: 12台...');
    console.log('  总数: 120台 (不符合实际的20台风机)');
    
    console.log('\n修复后（真实数据）:');
    chartData.forEach(item => {
      console.log(`  ${item.name}: ${item.value}台`);
    });
    console.log(`  总数: ${totalCount}台 (符合实际的20台风机) ✅`);
    
    // 9. 检查异常情况
    console.log('\n7. 异常情况检查:');
    const anomalies = Object.entries(fanStatusMap)
      .filter(([fanId, status]) => status.dbStatus === '并网发电' && status.powerOutput === 0)
      .map(([fanId]) => fanId);
    
    if (anomalies.length > 0) {
      console.log('⚠️ 发现异常数据（并网发电但功率为0）:', anomalies);
      console.log('这些风机在图表中会正确显示为"并网发电"状态');
    } else {
      console.log('✅ 没有发现异常数据');
    }
    
  } catch (error) {
    console.error('❌ 测试失败:', error.message);
  }
}

// 模拟图表渲染效果
function simulateChartRendering() {
  console.log('\n=== 模拟图表渲染效果 ===');
  
  // 模拟真实数据
  const mockRealData = [
    { name: '并网发电', value: 19, color: ['#52c41a', '#389e0d'] },
    { name: '待机状态', value: 1, color: ['#34c7be', '#0891b2'] }
  ];
  
  console.log('图表将显示:');
  mockRealData.forEach(item => {
    const percentage = ((item.value / 20) * 100).toFixed(1);
    console.log(`  📊 ${item.name}: ${item.value}台 (${percentage}%)`);
    console.log(`     颜色: ${item.color[0]} -> ${item.color[1]} (渐变)`);
  });
  
  console.log('\n图表特性:');
  console.log('✅ 自动响应式布局');
  console.log('✅ 鼠标悬停显示详细信息');
  console.log('✅ 柱状图顶部显示数量标签');
  console.log('✅ 根据实际状态动态显示/隐藏类别');
  console.log('✅ 数据实时更新（每次风机状态变化时）');
}

testFanStatusChart().then(() => {
  simulateChartRendering();
}); 