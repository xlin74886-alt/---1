// 停机状态数据静态化测试脚本
function testStaticDataBehavior() {
  console.log('🧪 开始测试停机状态数据静态化功能...');
  
  // 检查组件是否存在
  if (!window.threeJsComponent || !window.shouye) {
    console.error('❌ 组件未找到，请确保页面已完全加载');
    return;
  }

  const threeJs = window.threeJsComponent;
  const shouye = window.shouye;
  
  // 测试数据
  const testFans = [1, 2, 3, 4]; // 测试前4台风机
  let testResults = {};
  
  console.log('📊 当前风机状态:');
  testFans.forEach(fanIndex => {
    const isRunning = threeJs.fanStatusArr[fanIndex];
    const fanData = threeJs.fanRealtimeData[fanIndex - 1];
    console.log(`F${fanIndex.toString().padStart(2, '0')}: ${isRunning ? '🟢运行' : '🔴停机'} - 数据(${fanData.windSpeed}, ${fanData.vibration}, ${fanData.temperature})`);
    
    testResults[fanIndex] = {
      isRunning,
      initialData: {
        windSpeed: fanData.windSpeed,
        vibration: fanData.vibration,
        temperature: fanData.temperature
      },
      samples: []
    };
  });

  console.log('\n⏱️ 开始监控数据变化（10秒）...');
  
  let sampleCount = 0;
  const maxSamples = 5;
  
  const testInterval = setInterval(() => {
    sampleCount++;
    console.log(`\n📈 采样 ${sampleCount}/${maxSamples}:`);
    
    testFans.forEach(fanIndex => {
      const fanData = threeJs.fanRealtimeData[fanIndex - 1];
      const currentData = {
        windSpeed: fanData.windSpeed,
        vibration: fanData.vibration,
        temperature: fanData.temperature
      };
      
      testResults[fanIndex].samples.push(currentData);
      
      const isRunning = testResults[fanIndex].isRunning;
      const statusIcon = isRunning ? '🟢' : '🔴';
      console.log(`  ${statusIcon} F${fanIndex.toString().padStart(2, '0')}: (${currentData.windSpeed}, ${currentData.vibration}, ${currentData.temperature})`);
    });
    
    if (sampleCount >= maxSamples) {
      clearInterval(testInterval);
      analyzeResults();
    }
  }, 2000);
  
  function analyzeResults() {
    console.log('\n📋 测试结果分析:');
    
    testFans.forEach(fanIndex => {
      const result = testResults[fanIndex];
      const fanId = `F${fanIndex.toString().padStart(2, '0')}`;
      
      console.log(`\n🔍 ${fanId} (${result.isRunning ? '运行中' : '停机状态'}):`);
      
      // 检查数据是否有变化
      let hasChanges = false;
      const firstSample = result.samples[0];
      
      for (let i = 1; i < result.samples.length; i++) {
        const sample = result.samples[i];
        if (sample.windSpeed !== firstSample.windSpeed ||
            sample.vibration !== firstSample.vibration ||
            sample.temperature !== firstSample.temperature) {
          hasChanges = true;
          break;
        }
      }
      
      if (result.isRunning) {
        if (hasChanges) {
          console.log(`  ✅ 运行状态 - 数据正常动态更新`);
        } else {
          console.log(`  ⚠️ 运行状态 - 数据异常静态（应该动态更新）`);
        }
      } else {
        if (!hasChanges) {
          console.log(`  ✅ 停机状态 - 数据正确保持静态`);
          console.log(`  📌 固定值: 转速${firstSample.windSpeed}rpm, 振动${firstSample.vibration}mm/s, 温度${firstSample.temperature}°C`);
        } else {
          console.log(`  ❌ 停机状态 - 数据异常变化（应该保持静态）`);
        }
      }
      
      // 显示样本数据
      console.log(`  📊 样本数据:`, result.samples.map(s => `(${s.windSpeed},${s.vibration},${s.temperature})`).join(' '));
    });
    
    console.log('\n🎯 测试完成！');
  }
}

// 风机控制测试
function testFanControl() {
  console.log('🎮 风机控制测试');
  
  if (!window.shouye) {
    console.error('❌ Shouye组件未找到');
    return;
  }
  
  const testFanId = 'F02';
  const currentStatus = window.shouye.fanStatusMap[testFanId];
  
  console.log(`📍 当前${testFanId}状态: ${currentStatus.status} (${currentStatus.class})`);
  
  // 切换状态
  console.log(`🔄 切换${testFanId}状态...`);
  window.shouye.handleFanCardControl(testFanId, 'start-stop');
  
  setTimeout(() => {
    const newStatus = window.shouye.fanStatusMap[testFanId];
    console.log(`📍 新的${testFanId}状态: ${newStatus.status} (${newStatus.class})`);
    console.log('💡 现在可以观察数据是否按预期变化');
  }, 1000);
}

// 暴露到全局
window.testStaticData = testStaticDataBehavior;
window.testFanControl = testFanControl;

console.log(`
🧪 停机状态数据静态化测试工具已加载
使用以下命令:
- testStaticData() : 测试数据静态化行为
- testFanControl(): 测试风机控制功能
`); 