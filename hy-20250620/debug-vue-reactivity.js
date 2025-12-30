import axios from 'axios';

const api = axios.create({
  baseURL: 'http://36.212.12.112:5000',
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
  }
});

// 模拟Vue响应式数据更新的问题
async function debugVueReactivity() {
  console.log('=== 调试Vue响应式数据更新问题 ===\n');
  
  try {
    // 1. 模拟初始状态 - 所有风机为"加载中"
    console.log('1. 模拟页面初始化状态');
    const initialFanStatusMap = {};
    for (let i = 1; i <= 20; i++) {
      const fanId = `F${i.toString().padStart(2, '0')}`;
      initialFanStatusMap[fanId] = {
        status: '加载中',
        class: 'loading',
        dbStatus: '加载中',
        isLoading: true
      };
    }
    
    console.log('初始F04状态:', initialFanStatusMap['F04']);
    console.log('初始F20状态:', initialFanStatusMap['F20']);
    
    // 2. 模拟获取真实数据
    console.log('\n2. 获取真实数据...');
    const res = await api.get('/api/turbine-status');
    const statusList = res.data?.turbine_status || res.turbine_status || [];
    
    // 3. 模拟前端数据处理逻辑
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
    
    // 4. 创建新的状态映射（模拟fetchTurbineStatus方法）
    console.log('\n3. 创建新的状态映射...');
    const newFanStatusMap = {};
    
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
        
        newFanStatusMap[fanId] = {
          status: displayStatus,
          class: cssClass,
          dbStatus: dbStatus,
          powerOutput: Number(data.power_output) || 0,
          isLoading: false
        };
      } else {
        newFanStatusMap[fanId] = {
          status: '待机',
          class: 'stopped',
          dbStatus: '待机状态',
          powerOutput: 0,
          isLoading: false
        };
      }
    }
    
    console.log('新F04状态:', newFanStatusMap['F04']);
    console.log('新F20状态:', newFanStatusMap['F20']);
    
    // 5. 模拟Vue数据赋值的问题
    console.log('\n4. 模拟Vue数据更新问题...');
    
    // 模拟方法1：直接赋值（当前的方法）
    console.log('方法1 - 直接赋值:');
    let fanStatusMap1 = { ...initialFanStatusMap };
    fanStatusMap1 = newFanStatusMap; // 这种方式可能在Vue中有问题
    console.log('方法1结果 - F04:', fanStatusMap1['F04']);
    console.log('方法1结果 - F20:', fanStatusMap1['F20']);
    
    // 模拟方法2：逐个属性更新（更好的方法）
    console.log('\n方法2 - 逐个属性更新:');
    let fanStatusMap2 = { ...initialFanStatusMap };
    for (const [fanId, newStatus] of Object.entries(newFanStatusMap)) {
      fanStatusMap2[fanId] = { ...newStatus };
    }
    console.log('方法2结果 - F04:', fanStatusMap2['F04']);
    console.log('方法2结果 - F20:', fanStatusMap2['F20']);
    
    // 模拟方法3：使用Vue.set等方式（在Vue 2中需要）
    console.log('\n方法3 - 强制更新每个属性:');
    let fanStatusMap3 = { ...initialFanStatusMap };
    Object.keys(fanStatusMap3).forEach(fanId => {
      if (newFanStatusMap[fanId]) {
        // 模拟 this.$set 或 Vue.set 的效果
        fanStatusMap3[fanId] = { ...newFanStatusMap[fanId] };
      }
    });
    console.log('方法3结果 - F04:', fanStatusMap3['F04']);
    console.log('方法3结果 - F20:', fanStatusMap3['F20']);
    
    // 6. 检查可能的问题
    console.log('\n5. 问题分析：');
    
    // 检查是否存在引用问题
    const hasReferenceIssue = fanStatusMap1 === initialFanStatusMap;
    console.log('是否存在引用问题:', hasReferenceIssue);
    
    // 检查对象是否正确更新
    const isF04Updated = fanStatusMap1['F04'].status !== '加载中';
    const isF20Updated = fanStatusMap1['F20'].status !== '加载中';
    console.log('F04是否正确更新:', isF04Updated);
    console.log('F20是否正确更新:', isF20Updated);
    
    // 如果有问题，分析原因
    if (!isF04Updated || !isF20Updated) {
      console.log('\n⚠️ 发现问题：');
      console.log('可能原因：');
      console.log('1. Vue响应式系统没有检测到对象变化');
      console.log('2. 数据赋值方式不正确');
      console.log('3. 组件重渲染时机问题');
      console.log('4. 初始数据结构与更新数据结构不一致');
      
      // 验证数据结构一致性
      console.log('\n数据结构验证：');
      console.log('初始F04键:', Object.keys(initialFanStatusMap['F04']));
      console.log('更新F04键:', Object.keys(newFanStatusMap['F04'] || {}));
      
      const hasSameKeys = JSON.stringify(Object.keys(initialFanStatusMap['F04']).sort()) === 
                         JSON.stringify(Object.keys(newFanStatusMap['F04'] || {}).sort());
      console.log('键结构是否一致:', hasSameKeys);
    }
    
    // 7. 建议的解决方案
    console.log('\n6. 建议的解决方案：');
    console.log('1. 使用this.$set强制触发响应式更新');
    console.log('2. 使用this.$forceUpdate()强制重渲染');
    console.log('3. 确保数据结构一致性');
    console.log('4. 添加key属性到v-for循环中');
    console.log('5. 使用计算属性或watch监听数据变化');
    
  } catch (error) {
    console.error('❌ 调试失败:', error.message);
  }
}

// 测试不同的数据更新方式
async function testDataUpdateMethods() {
  console.log('\n=== 测试不同的数据更新方式 ===');
  
  // 模拟一个简单的响应式数据结构
  const testData = {
    F04: { status: '加载中', class: 'loading' },
    F20: { status: '加载中', class: 'loading' }
  };
  
  const newData = {
    F04: { status: '运行中', class: 'running' },
    F20: { status: '运行中', class: 'running' }
  };
  
  console.log('原始数据:', testData);
  console.log('新数据:', newData);
  
  // 测试不同的更新方式
  console.log('\n1. 直接赋值整个对象:');
  let test1 = { ...testData };
  test1 = newData;
  console.log('结果:', test1);
  
  console.log('\n2. 逐个更新属性:');
  let test2 = { ...testData };
  Object.keys(test2).forEach(key => {
    if (newData[key]) {
      test2[key] = { ...newData[key] };
    }
  });
  console.log('结果:', test2);
  
  console.log('\n3. 使用Object.assign:');
  let test3 = { ...testData };
  test3 = Object.assign({}, test3, newData);
  console.log('结果:', test3);
  
  console.log('\n推荐：方法2（逐个更新）最适合Vue的响应式系统');
}

debugVueReactivity().then(() => {
  return testDataUpdateMethods();
}); 