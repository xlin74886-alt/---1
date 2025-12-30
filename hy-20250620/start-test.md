# 🚀 Shouye.vue 后端对接完成 - 快速测试指南

## ✅ 已完成的对接内容

### 1. API配置文件
- **`src/api/index.js`** - axios基础配置
- **`src/api/windFarm.js`** - 完整的风电场API服务

### 2. 已对接的功能
- ✅ 综合数据面板 - 动态计算显示
- ✅ 风机状态管理 - 支持20台风机状态显示
- ✅ 发电量统计图表 - 日/月统计数据
- ✅ 告警列表 - 实时告警显示
- ✅ 待办事项 - 任务管理
- ✅ 风机控制 - 单个/批量控制
- ✅ 自动数据刷新 - 多频率自动更新
- ✅ 错误处理 - 完善的异常处理机制
- ✅ 模拟数据备选 - API失败时使用模拟数据

## 🧪 快速测试步骤

### 步骤1: 启动后端服务
确保您的Flask后端服务运行在 `http://localhost:5000`

### 步骤2: 运行Python测试脚本
```bash
python your_test_script.py
```

### 步骤3: 启动前端开发服务器
```bash
npm run dev
```

### 步骤4: 在浏览器中测试
1. 打开 `http://localhost:5173`
2. 查看首页综合数据是否正确显示
3. 测试风机控制按钮功能
4. 检查告警列表和待办事项
5. 切换日/月发电量图表

## 🔧 API端点映射

| 功能 | 前端调用 | 后端端点 |
|------|----------|----------|
| 风机信息 | `turbineInfoAPI.getAll()` | `GET /api/turbines` |
| 风机状态 | `windTurbineStatusAPI.getAll()` | `GET /api/turbine-status` |
| 发电量 | `powerGenerationAPI.getAll()` | `GET /api/power-generation` |
| 告警列表 | `alertsAPI.getUnresolved()` | `GET /api/alerts?is_resolved=false` |
| 待办事项 | `todoListAPI.getPending()` | `GET /api/todos?status=待处理` |
| 风机控制 | `windTurbineStatusAPI.control()` | `POST /api/turbine-status/control` |

## 📊 数据流程

```
前端启动 → 初始化数据获取 → API并行调用 → 数据处理 → 界面更新
    ↓
定时刷新 → 30秒(综合数据) / 2分钟(告警) / 10分钟(发电量)
    ↓
用户操作 → 风机控制 → API调用 → 状态更新 → 界面同步
```

## 🛠️ 调试方法

### 浏览器控制台测试
```javascript
// 打开浏览器控制台(F12)，运行以下命令测试API：

// 测试风机状态API
fetch('http://localhost:5000/api/turbine-status')
  .then(r => r.json())
  .then(console.log)

// 测试告警API
fetch('http://localhost:5000/api/alerts')
  .then(r => r.json())
  .then(console.log)

// 测试待办事项API
fetch('http://localhost:5000/api/todos')
  .then(r => r.json())
  .then(console.log)
```

### 网络请求监控
1. 打开浏览器开发者工具
2. 切换到 Network 标签
3. 筛选 XHR/Fetch 请求
4. 观察API调用状态和响应数据

## 🎯 特性亮点

1. **智能数据处理** - 自动适配不同的API响应格式
2. **错误恢复机制** - API失败时自动使用模拟数据
3. **实时状态同步** - 与3D场景双向同步
4. **性能优化** - 并行API调用，减少加载时间
5. **用户体验** - 加载状态提示，操作反馈

## 🐛 故障排除

### 常见问题及解决方案

1. **API连接失败**
   - 检查后端服务是否运行在 localhost:5000
   - 查看浏览器控制台的错误信息

2. **数据显示不正确**
   - 检查后端返回的数据格式
   - 查看控制台的API响应日志

3. **风机控制不生效**
   - 确认控制API端点是否正确实现
   - 检查请求参数格式

## 📈 下一步扩展

- [ ] 添加历史数据查询功能
- [ ] 实现用户权限管理
- [ ] 添加数据导出功能
- [ ] 集成WebSocket实时通信
- [ ] 添加移动端适配

---

**🎉 恭喜！Shouye.vue已成功与后端完全对接！** 