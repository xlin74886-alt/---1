# 风机功率预测 - 离线分析故障排除指南

## 问题症状
- 离线分析功能不工作
- API状态显示"未连接"
- 点击"开始分析"没有反应或报错

## 解决步骤

### 第一步：检查后端服务

#### 1.1 检查Python环境
```bash
python --version
```
- 确保Python版本 >= 3.7

#### 1.2 安装必需依赖
在项目根目录运行：
```bash
# Windows
install-backend-deps.bat

# 或手动安装
pip install flask flask-cors pandas
```

#### 1.3 启动后端服务
```bash
python simple-backend.py
```

看到以下输出表示成功：
```
🚀 启动风机功率预测后端服务...
📍 服务地址: http://127.0.0.1:5000
🔗 健康检查: http://127.0.0.1:5000/api/offline-analysis/health
⚡ 请确保已安装依赖: pip install flask flask-cors pandas
 * Running on http://127.0.0.1:5000
```

### 第二步：测试连接

#### 2.1 在浏览器中测试
打开：http://127.0.0.1:5000
应该看到JSON响应：
```json
{
  "message": "风机功率预测后端服务",
  "status": "running",
  "timestamp": "..."
}
```

#### 2.2 测试API健康检查
打开：http://127.0.0.1:5000/api/offline-analysis/health
应该看到：
```json
{
  "success": true,
  "service_status": "healthy",
  "message": "离线分析服务运行正常"
}
```

#### 2.3 在前端测试连接
1. 打开AI预测页面
2. 点击"重新测试"按钮
3. 查看浏览器控制台输出

### 第三步：准备测试数据

使用提供的测试文件：`test-offline-analysis.csv`

文件格式应包含列：
- WINDSPEED（风速）
- TEMPERATURE（温度）
- HUMIDITY（湿度）
- PRESSURE（气压）
- PREPOWER（实际功率，可选）

### 第四步：常见问题解决

#### 4.1 端口被占用
```bash
# 检查端口5000是否被占用
netstat -ano | findstr :5000

# 如果被占用，可以：
# 1. 杀死占用进程
# 2. 或修改simple-backend.py中的端口号
```

#### 4.2 CORS跨域问题
确保后端代码中有：
```python
from flask_cors import CORS
CORS(app)
```

#### 4.3 防火墙问题
- Windows：确保允许Python程序通过防火墙
- 或者关闭防火墙进行测试

#### 4.4 浏览器缓存问题
- 清空浏览器缓存
- 或使用隐私模式/无痕模式

### 第五步：调试模式

#### 5.1 启用详细日志
在前端页面按F12打开开发者工具，查看Console选项卡：
- 🔍 查看API调用日志
- ❌ 查看错误信息
- 📊 查看网络请求状态

#### 5.2 后端调试
运行simple-backend.py时，终端会显示：
- 请求详情
- 文件处理信息
- 错误堆栈

### 第六步：验证成功

当一切正常时：
1. ✅ API状态显示"已连接"
2. ✅ 可以成功上传CSV文件
3. ✅ 点击"开始分析"有响应
4. ✅ 显示预测结果弹窗

## 技术支持

如果按照以上步骤仍无法解决问题，请：

1. 检查浏览器控制台的完整错误信息
2. 检查后端终端的错误输出
3. 确认网络连接正常
4. 尝试重启浏览器和后端服务

## 文件清单

- `simple-backend.py` - 简化版后端服务器
- `test-offline-analysis.csv` - 测试数据文件
- `install-backend-deps.bat` - 依赖安装脚本
- `README-离线分析故障排除.md` - 本故障排除指南

## 技术规格

- 后端：Flask + Python 3.7+
- 前端：Vue 3 + Fetch API
- 数据格式：CSV
- 通信协议：HTTP/JSON
- 端口：5000（默认） 