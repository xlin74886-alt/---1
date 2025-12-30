// 测试风机状态图表更新功能
console.log('📋 开始测试风机状态图表更新功能');

// 等待页面加载完成
function waitForShouyeComponent() {
  return new Promise((resolve) => {
    const checkInterval = setInterval(() => {
      if (window.shouyeComponent) {
        clearInterval(checkInterval);
        resolve(window.shouyeComponent);
      }
    }, 100);
  });
}

// 模拟不同的风机状态数据
const testStatusData = [
  {
    name: '测试场景1：正常运行',
    data: {
      '并网发电': 15,
      '待机状态': 3,
      '故障': 1,
      '停机维护': 1
    }
  },
  {
    name: '测试场景2：部分故障',
    data: {
      '并网发电': 10,
      '待机状态': 5,
      '故障': 3,
      '故障停机': 1,
      '停机维护': 1
    }
  },
  {
    name: '测试场景3：大部分待机',
    data: {
      '并网发电': 5,
      '待机状态': 12,
      '故障': 2,
      '停机维护': 1
    }
  }
];

// 测试单个风机控制
async function testSingleFanControl() {
  if (!window.shouyeComponent) {
    console.error('❌ Shouye组件不可用');
    return;
  }
  
  console.log('🧪 开始测试单个风机控制和图表更新');
  
  // 测试控制F01风机
  const testFanId = 'F01';
  console.log(`🎯 测试控制风机 ${testFanId}`);
  
  try {
    // 模拟点击启停按钮
    await window.shouyeComponent.handleFanCardControl(testFanId, 'start-stop');
    console.log(`✅ 风机 ${testFanId} 控制命令已发送`);
    
    // 等待一段时间观察图表是否更新
    setTimeout(() => {
      console.log('📊 检查图表是否已更新...');
    }, 1000);
    
  } catch (error) {
    console.error(`❌ 风机 ${testFanId} 控制测试失败:`, error);
  }
}

// 测试批量控制
async function testBatchControl() {
  if (!window.shouyeComponent) {
    console.error('❌ Shouye组件不可用');
    return;
  }
  
  console.log('🧪 开始测试批量控制和图表更新');
  
  try {
    // 测试批量停机
    console.log('🎯 测试批量停机');
    await window.shouyeComponent.handleWorkbenchBatchControl('stop-all');
    console.log('✅ 批量停机命令已发送');
    
    // 等待3秒
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // 测试批量启动
    console.log('🎯 测试批量启动');
    await window.shouyeComponent.handleWorkbenchBatchControl('start-all');
    console.log('✅ 批量启动命令已发送');
    
  } catch (error) {
    console.error('❌ 批量控制测试失败:', error);
  }
}

// 运行测试
async function runChartUpdateTest() {
  try {
    console.log('⏳ 等待Shouye组件准备就绪...');
    const shouyeComponent = await waitForShouyeComponent();
    console.log('✅ Shouye组件已准备就绪');
    
    // 依次测试不同的状态数据
    for (let i = 0; i < testStatusData.length; i++) {
      const scenario = testStatusData[i];
      console.log(`🧪 测试 ${scenario.name}`);
      console.log('📊 状态数据:', scenario.data);
      
      // 测试直接更新方法
      const success = shouyeComponent.updateFanStatusChartDirectly(scenario.data);
      
      if (success) {
        console.log(`✅ ${scenario.name} - 图表更新成功`);
      } else {
        console.error(`❌ ${scenario.name} - 图表更新失败`);
      }
      
      // 等待2秒以便观察效果
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
    
    console.log('🎉 所有测试场景完成');
    
    // 添加手动测试按钮
    addTestButtons();
    
  } catch (error) {
    console.error('❌ 测试过程中出现错误:', error);
  }
}

// 添加测试按钮到页面
function addTestButtons() {
  const testContainer = document.createElement('div');
  testContainer.style.cssText = `
    position: fixed;
    top: 10px;
    right: 10px;
    z-index: 10000;
    background: rgba(255, 255, 255, 0.9);
    padding: 15px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    font-family: Arial, sans-serif;
    min-width: 220px;
  `;
  
  const title = document.createElement('h4');
  title.textContent = '图表测试工具';
  title.style.cssText = 'margin: 0 0 10px 0; color: #333; font-size: 14px;';
  testContainer.appendChild(title);
  
  // 状态场景测试按钮
  testStatusData.forEach((scenario, index) => {
    const button = document.createElement('button');
    button.textContent = `状态场景${index + 1}`;
    button.style.cssText = `
      display: block;
      width: 100%;
      margin: 5px 0;
      padding: 8px 12px;
      background: #4e8cff;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 12px;
    `;
    
    button.onclick = () => {
      console.log(`🎯 手动触发 ${scenario.name}`);
      if (window.shouyeComponent) {
        window.shouyeComponent.updateFanStatusChartDirectly(scenario.data);
      }
    };
    
    button.onmouseover = () => button.style.background = '#3366cc';
    button.onmouseout = () => button.style.background = '#4e8cff';
    
    testContainer.appendChild(button);
  });
  
  // 分隔线
  const separator = document.createElement('hr');
  separator.style.cssText = 'margin: 10px 0; border: 0; border-top: 1px solid #ddd;';
  testContainer.appendChild(separator);
  
  // 风机控制测试按钮
  const singleFanButton = document.createElement('button');
  singleFanButton.textContent = '测试单个风机控制';
  singleFanButton.style.cssText = `
    display: block;
    width: 100%;
    margin: 5px 0;
    padding: 8px 12px;
    background: #28a745;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 12px;
  `;
  
  singleFanButton.onclick = testSingleFanControl;
  singleFanButton.onmouseover = () => singleFanButton.style.background = '#218838';
  singleFanButton.onmouseout = () => singleFanButton.style.background = '#28a745';
  testContainer.appendChild(singleFanButton);
  
  const batchControlButton = document.createElement('button');
  batchControlButton.textContent = '测试批量控制';
  batchControlButton.style.cssText = `
    display: block;
    width: 100%;
    margin: 5px 0;
    padding: 8px 12px;
    background: #ffc107;
    color: #212529;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 12px;
  `;
  
  batchControlButton.onclick = testBatchControl;
  batchControlButton.onmouseover = () => batchControlButton.style.background = '#e0a800';
  batchControlButton.onmouseout = () => batchControlButton.style.background = '#ffc107';
  testContainer.appendChild(batchControlButton);
  
  // 添加关闭按钮
  const closeButton = document.createElement('button');
  closeButton.textContent = '关闭';
  closeButton.style.cssText = `
    display: block;
    width: 100%;
    margin: 10px 0 0 0;
    padding: 6px 12px;
    background: #6c757d;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 12px;
  `;
  
  closeButton.onclick = () => {
    document.body.removeChild(testContainer);
  };
  
  testContainer.appendChild(closeButton);
  document.body.appendChild(testContainer);
  
  console.log('🎮 测试按钮已添加到页面右上角');
}

// 如果页面已加载，立即运行测试；否则等待DOMContentLoaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', runChartUpdateTest);
} else {
  runChartUpdateTest();
}

// 导出测试函数供控制台调用
window.testChartUpdate = runChartUpdateTest;
window.testStatusData = testStatusData;
window.testSingleFanControl = testSingleFanControl;
window.testBatchControl = testBatchControl; 