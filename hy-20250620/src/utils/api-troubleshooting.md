# API 配置和故障排除指南

## 🔍 当前问题分析

根据控制台错误信息，以下API返回500错误：
- `api/power-prediction/health` 
- `api/offline-analysis/health`

而图像检测API配置为：`http://127.0.0.1:5000/api/image-detection/health`

## 🛠️ 解决方案

### 1. 检查后端服务状态

首先确认您的后端服务实际运行在哪个端口：

```bash
# 检查端口占用情况
netstat -tlnp | grep :5000
netstat -tlnp | grep :8000
netstat -tlnp | grep :3000

# 或者使用lsof (Linux/Mac)
lsof -i :5000
lsof -i :8000
lsof -i :3000
```

### 2. 测试API端点

使用curl或浏览器直接测试：

```bash
# 测试图像检测API
curl http://127.0.0.1:5000/api/image-detection/health

# 测试功率预测API (如果在不同端口)
curl http://127.0.0.1:8000/api/power-prediction/health
curl http://127.0.0.1:3000/api/power-prediction/health

# 测试离线分析API
curl http://127.0.0.1:8000/api/offline-analysis/health
curl http://127.0.0.1:3000/api/offline-analysis/health
```

### 3. 修改API配置

根据您的实际后端配置，修改 `src/utils/api-config.js` 中的URL：

#### 场景1：所有API都在同一个服务器 (如端口8000)
```javascript
development: {
  powerPrediction: {
    baseURL: 'http://127.0.0.1:8000',  // 修改这里
    endpoints: {
      health: '/api/power-prediction/health',
      // ...
    }
  },
  offlineAnalysis: {
    baseURL: 'http://127.0.0.1:8000',  // 修改这里  
    endpoints: {
      health: '/api/offline-analysis/health',
      // ...
    }
  },
  imageDetection: {
    baseURL: 'http://127.0.0.1:5000',  // 保持不变
    // ...
  }
}
```

#### 场景2：所有API都在前端同一域名下
```javascript
development: {
  powerPrediction: {
    baseURL: '',  // 使用相对路径
    endpoints: {
      health: '/api/power-prediction/health',
      // ...
    }
  },
  offlineAnalysis: {
    baseURL: '',  // 使用相对路径
    endpoints: {
      health: '/api/offline-analysis/health', 
      // ...
    }
  },
  imageDetection: {
    baseURL: 'http://127.0.0.1:5000',  // 图像检测仍然独立
    // ...
  }
}
```

### 4. 创建环境配置文件

在项目根目录创建 `.env.development` 文件：

```bash
# 开发环境API配置
VUE_APP_IMAGE_DETECTION_URL=http://127.0.0.1:5000
VUE_APP_MAIN_API_URL=http://127.0.0.1:8000
VUE_APP_API_DEBUG=true
```

然后修改 `api-config.js` 使用环境变量：

```javascript
imageDetection: {
  baseURL: process.env.VUE_APP_IMAGE_DETECTION_URL || 'http://127.0.0.1:5000',
  // ...
},
powerPrediction: {
  baseURL: process.env.VUE_APP_MAIN_API_URL || '',
  // ...
}
```

### 5. 代理配置 (如果需要)

如果您的前端和后端在不同域名，在 `vue.config.js` 中添加代理：

```javascript
module.exports = {
  devServer: {
    proxy: {
      '/api/power-prediction': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true
      },
      '/api/offline-analysis': {
        target: 'http://127.0.0.1:8000', 
        changeOrigin: true
      },
      '/api/image-detection': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true
      }
    }
  }
}
```

### 6. 浏览器扩展错误

控制台中的 "Extension context invalidated" 错误可以忽略，这是浏览器扩展的问题，不影响您的应用。

## 🔧 调试步骤

1. **确认后端端口**：运行 `netstat -tlnp | grep :端口号`
2. **测试直接访问**：在浏览器中访问 API 健康检查端点
3. **检查网络面板**：在浏览器开发者工具的 Network 标签页查看具体的请求和响应
4. **查看后端日志**：检查后端服务的错误日志
5. **临时修改配置**：在 `api-config.js` 中临时硬编码正确的URL进行测试

## 📝 建议的配置检查清单

- [ ] 确认图像检测API运行在 `http://127.0.0.1:5000`
- [ ] 确认其他API运行的实际端口
- [ ] 修改 `api-config.js` 中的 baseURL
- [ ] 测试所有健康检查端点
- [ ] 重新启动前端开发服务器
- [ ] 清除浏览器缓存

## 🆘 快速修复

如果您急需修复，可以临时在 `src/utils/api-config.js` 中将所有 baseURL 改为完整的URL：

```javascript
// 临时修复 - 请替换为您的实际后端地址
development: {
  powerPrediction: {
    baseURL: 'http://127.0.0.1:8000',  // 或您的实际后端地址
    // ...
  },
  offlineAnalysis: {
    baseURL: 'http://127.0.0.1:8000',  // 或您的实际后端地址
    // ...
  }
}
```

## 📞 需要帮助？

请提供以下信息：
1. 您的后端服务实际运行端口
2. `curl` 测试的结果
3. 浏览器 Network 面板的具体错误信息
4. 后端服务的日志信息 