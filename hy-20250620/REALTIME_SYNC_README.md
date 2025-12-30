# 风机实时数据同步功能说明

## 功能概述

本功能实现了风机卡片上的3行数据（转速、振动、温度）与ThreeJsScene中风机tips的实时数据每5秒同步一次。

## 实现原理

1. **ThreeJsScene组件**：每2秒更新一次风机实时数据
2. **Shouye组件**：每5秒从ThreeJsScene同步数据到风机卡片
3. **数据流向**：ThreeJsScene.fanRealtimeData → Shouye.fanRealtimeData → 风机卡片显示

## 数据结构

### ThreeJsScene中的数据格式
```javascript
fanRealtimeData: [
  { 
    id: '1', 
    windSpeed: '18.5', 
    vibration: '2.3', 
    temperature: '45.2' 
  },
  // ... 20个风机数据
]
```

### Shouye中的数据格式
```javascript
fanRealtimeData: {
  F01: { windSpeed: 18.5, vibration: 2.3, temperature: 45.2 },
  F02: { windSpeed: 19.2, vibration: 1.8, temperature: 42.7 },
  // ... F01-F20
}
```

## 测试方法

### 1. 浏览器控制台测试

打开浏览器开发者工具，在控制台中执行：

```javascript
// 开始监控实时数据同步
startDebug()

// 查看当前数据
showData()

// 手动触发同步
triggerSync()

// 停止监控
stopDebug()
```

### 2. 功能验证步骤

1. 打开应用：`http://localhost:5173`
2. 切换到工作台模式（如果不是默认模式）
3. 观察右侧风机实时数据卡片
4. 打开浏览器控制台，执行 `startDebug()`
5. 观察控制台输出，确认数据每5秒更新一次
6. 观察风机卡片数据是否实时变化

### 3. 预期行为

- **正常风机**：数据会根据运行状态动态变化
  - **运行中**：转速18±2rpm，振动2.5±0.8mm/s，温度45±6°C（每2秒动态更新）
  - **停机状态**：转速0.0rpm，振动0.0mm/s，温度35.0°C（**数据固定，不再更新**）

- **故障风机（F004, F020）**：
  - 转速：0.0rpm，振动0.0mm/s，温度32.5°C（**数据固定，不再更新**）

## 文件修改说明

### 主要修改的文件

1. **src/views/Shouye.vue**
   - 添加 `fanRealtimeData` 数据对象
   - 添加 `syncFanRealtimeDataFromThreeJs()` 同步方法
   - 添加 `realtimeDataSyncTimer` 定时器（5秒间隔）
   - 修改所有风机卡片数据绑定为动态数据

2. **src/components/ThreeJsScene.vue**
   - 优化 `updateRealtimeData()` 方法
   - 添加故障风机数据处理逻辑
   - 确保实时数据更新定时器正常运行

3. **src/debug-realtime.js**
   - 调试工具，帮助监控数据同步状态

## 同步时机

- **ThreeJsScene更新**：每2秒更新一次实时数据
- **Shouye同步**：每5秒从ThreeJsScene获取最新数据
- **界面刷新**：Vue响应式系统自动更新显示

## 故障处理

### 常见问题

1. **数据不更新**
   - 检查控制台是否有错误
   - 确认ThreeJsScene组件已正确加载
   - 验证定时器是否正常运行

2. **同步失败**
   - 检查 `window.threeJsComponent` 是否存在
   - 确认 `fanRealtimeData` 数组格式正确
   - 验证数据转换逻辑

3. **性能问题**
   - 5秒同步间隔已经过优化
   - 如需调整，修改 `realtimeDataSyncTimer` 间隔时间

## 扩展功能

### 可配置的同步间隔
```javascript
// 在Shouye组件中添加配置
data() {
  return {
    syncInterval: 5000, // 可配置的同步间隔
    // ...
  }
}
```

### 数据变化监听
```javascript
// 添加数据变化回调
syncFanRealtimeDataFromThreeJs() {
  // 同步逻辑...
  
  // 触发数据变化事件
  this.$emit('realtimeDataUpdated', this.fanRealtimeData);
}
```

## 开发调试

使用调试工具可以实时监控数据同步状态：

```javascript
// 在浏览器控制台中
startDebug() // 开始监控，每秒输出同步状态
```

调试输出示例：
```
📊 组件状态: ThreeJS(✅) Shouye(✅)
🟢 F01(运行): ThreeJS(18.5, 2.3, 45.2) -> Shouye(18.5, 2.3, 45.2)
🔴 F02(停机): ThreeJS(0.0, 0.0, 35.0) -> Shouye(0.0, 0.0, 35.0)
⏸️ 停机状态数据保持静态
```

## 🔄 **数据更新策略**

- **运行状态**：数据持续波动，模拟真实设备运行参数
- **停机/故障状态**：数据保持固定值，避免无意义的数据变化
- **状态切换**：当风机从运行切换到停机时，数据立即变为固定值
- **性能优化**：停机状态下不进行随机数计算，减少CPU消耗

这样就完成了风机实时数据的同步功能！ 