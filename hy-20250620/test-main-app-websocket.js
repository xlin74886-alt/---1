// 测试主应用WebSocket连接
import { io } from 'socket.io-client';

console.log('🔧 开始测试主应用WebSocket连接...');

// 测试连接
const socket = io('http://36.212.12.112:5050', {
  transports: ['websocket', 'polling']
});

socket.on('connect', () => {
  console.log('✅ 主应用WebSocket连接成功');
  console.log('📡 Socket ID:', socket.id);
});

socket.on('disconnect', () => {
  console.log('❌ 主应用WebSocket连接断开');
});

socket.on('connect_error', (error) => {
  console.error('❌ 主应用WebSocket连接错误:', error);
});

socket.on('turbine_update', (data) => {
  console.log('📡 主应用收到风机数据:', data);
  console.log('📊 风机数量:', data.turbines.length);
  
  // 显示前3台风机的数据
  if (data.turbines.length > 0) {
    console.log('🔍 样本数据 (前3台):');
    data.turbines.slice(0, 3).forEach((turbine, index) => {
      console.log(`  风机 ${index + 1}:`, {
        id: turbine.id,
        status: turbine.status,
        power: turbine.power,
        speed: turbine.speed,
        temperature: turbine.temperature
      });
    });
  }
});

// 5秒后断开连接
setTimeout(() => {
  console.log('🔌 断开连接...');
  socket.disconnect();
  process.exit(0);
}, 5000); 