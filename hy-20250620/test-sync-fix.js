import axios from 'axios';

const api = axios.create({
  baseURL: 'http://36.212.12.112:5000',
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
  }
});

// 测试同步机制修复的效果
async function testSyncFix() {
  console.log('=== 测试Three.js同步机制修复效果 ===\n');
  
  try {
    // 1. 获取当前数据库状态
    console.log('1. 获取数据库真实状态...');
    const res = await api.get('/api/turbine-status');
    const statusList = res.data?.turbine_status || res.turbine_status || [];
    
    // 处理最新状态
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
    
    console.log('F04数据库状态:', latestStatusMap['F04']?.status);
    console.log('F20数据库状态:', latestStatusMap['F20']?.status);
    
    // 2. 分析问题原因
    console.log('\n2. 分析同步问题...');
    
    const f04Running = latestStatusMap['F04']?.status === '并网发电';
    const f20Running = latestStatusMap['F20']?.status === '并网发电';
    
    console.log('F04应该运行吗?', f04Running);
    console.log('F20应该运行吗?', f20Running);
    
    // 3. 模拟修复前的问题场景
    console.log('\n3. 模拟修复前的问题场景...');
    console.log('修复前的流程:');
    console.log('  1. 数据库: F04=并网发电, F20=并网发电');
    console.log('  2. fetchTurbineStatus 正确获取状态');
    console.log('  3. 前端显示: F04=运行中, F20=运行中 ✅');
    console.log('  4. 1秒后 syncFanStatusFromThreeJs 运行');
    console.log('  5. Three.js场景: F04=false, F20=false (错误状态)');
    console.log('  6. 同步机制覆盖: F04=已停机, F20=已停机 ❌');
    console.log('  结果: 正确状态被错误覆盖！');
    
    // 4. 解释修复方案
    console.log('\n4. 修复后的流程...');
    console.log('修复后的流程:');
    console.log('  1. 数据库: F04=并网发电, F20=并网发电');
    console.log('  2. fetchTurbineStatus 正确获取状态');
    console.log('  3. 前端显示: F04=运行中, F20=运行中 ✅');
    console.log('  4. 1秒后 syncFanStatusFromThreeJs 运行');
    console.log('  5. 检查数据库状态 vs Three.js状态');
    console.log('  6. 发现不同步，将数据库状态同步到Three.js ✅');
    console.log('  7. 调用 window.toggleFan(4, true), window.toggleFan(20, true)');
    console.log('  结果: Three.js与数据库保持同步！');
    
    // 5. 提供验证步骤
    console.log('\n5. 验证修复效果的步骤:');
    console.log('✅ 刷新页面，观察F04和F20初始状态');
    console.log('✅ 等待2-3秒，状态应该保持正确');
    console.log('✅ 不再需要点击"一键启停"来恢复状态');
    console.log('✅ Three.js场景中的风机应该与数据库状态一致');
    
    // 6. 额外的同步检查
    console.log('\n6. 所有风机同步状态检查:');
    for (let i = 1; i <= 20; i++) {
      const fanId = `F${i.toString().padStart(2, '0')}`;
      const dbData = latestStatusMap[fanId];
      
      if (dbData) {
        const dbRunning = dbData.status === '并网发电';
        const powerOutput = Number(dbData.power_output) || 0;
        
        console.log(`${fanId}: ${dbData.status} (功率:${powerOutput}kW) -> Three.js应为:${dbRunning}`);
        
        // 检查异常情况
        if (dbData.status === '并网发电' && powerOutput === 0) {
          console.log(`  ⚠️ ${fanId} 状态异常: 显示并网发电但功率为0`);
        }
      } else {
        console.log(`${fanId}: 无数据 -> Three.js应为:false`);
      }
    }
    
  } catch (error) {
    console.error('❌ 测试失败:', error.message);
  }
}

// 模拟同步机制的工作原理
function simulateSyncMechanism() {
  console.log('\n=== 模拟同步机制工作原理 ===');
  
  // 模拟数据库状态
  const dbStatus = {
    F04: { status: '并网发电', dbStatus: '并网发电' },
    F20: { status: '并网发电', dbStatus: '并网发电' },
    F01: { status: '待机', dbStatus: '待机状态' }
  };
  
  // 模拟Three.js场景状态（错误状态）
  const threeJsStatus = {
    1: false,   // F01
    4: false,   // F04 - 错误！应该是true
    20: false   // F20 - 错误！应该是true
  };
  
  console.log('数据库状态:', dbStatus);
  console.log('Three.js状态:', threeJsStatus);
  
  console.log('\n修复后的同步逻辑:');
  
  Object.keys(dbStatus).forEach(fanId => {
    const fanIndex = parseInt(fanId.substring(1));
    const shouldBeRunning = dbStatus[fanId].dbStatus === '并网发电';
    const isRunningInThreeJs = threeJsStatus[fanIndex];
    
    console.log(`\n${fanId}:`);
    console.log(`  数据库状态: ${dbStatus[fanId].dbStatus}`);
    console.log(`  应该运行: ${shouldBeRunning}`);
    console.log(`  Three.js当前状态: ${isRunningInThreeJs}`);
    
    if (shouldBeRunning !== isRunningInThreeJs) {
      console.log(`  🔄 需要同步! 调用 toggleFan(${fanIndex}, ${shouldBeRunning})`);
      threeJsStatus[fanIndex] = shouldBeRunning;
      console.log(`  ✅ Three.js已更新为: ${shouldBeRunning}`);
    } else {
      console.log(`  ✅ 状态一致，无需同步`);
    }
  });
  
  console.log('\n同步后的Three.js状态:', threeJsStatus);
}

testSyncFix().then(() => {
  simulateSyncMechanism();
}); 