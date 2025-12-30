# DeepSeek API 测试使用指南

## 📋 文件说明

本目录包含了调用DeepSeek API的完整测试方案：

- `test_deepseek_api.py` - 主要测试文件，包含7个不同的测试场景
- `deepseek_config.py` - 配置文件，包含API设置和示例数据
- `README_DeepSeek.md` - 本使用说明文件

## 🚀 快速开始

### 1. 安装依赖

```bash
pip install requests
```

### 2. 设置API密钥

#### 方法一：环境变量（推荐）
```bash
# Windows PowerShell
$env:DEEPSEEK_API_KEY="your-api-key-here"

# Windows CMD
set DEEPSEEK_API_KEY=your-api-key-here

# Linux/macOS
export DEEPSEEK_API_KEY="your-api-key-here"
```

#### 方法二：直接在配置文件中设置
编辑 `deepseek_config.py` 文件：
```python
DEEPSEEK_CONFIG = {
    "api_key": "your-api-key-here",  # 直接在这里设置
    # ... 其他配置
}
```

### 3. 验证配置

```bash
python deepseek_config.py
```

### 4. 运行测试

```bash
python test_deepseek_api.py
```

## 🧪 测试内容

### 测试1: 简单对话
- 测试基本的AI对话功能
- 验证API连接和认证

### 测试2: 风机数据分析
- 使用风机监控数据测试AI分析能力
- 获取专业的设备状态评估和维护建议

### 测试3: 代码生成
- 测试AI生成Python代码的能力
- 生成风机健康度计算函数

### 测试4: 流式对话
- 测试流式响应（如果支持）
- 获取详细的技术解释

### 测试5: 多轮对话
- 测试上下文理解能力
- 模拟真实的技术咨询场景

### 测试6: 不同参数设置
- 测试不同temperature值的效果
- 比较回复的随机性和专业性

### 测试7: 错误处理
- 测试无效API密钥的处理
- 测试空消息的处理

## 📊 参数说明

### 核心参数

| 参数 | 说明 | 范围 | 推荐值 |
|------|------|------|--------|
| `temperature` | 控制回复随机性 | 0.0-1.0 | 专业分析：0.2-0.3<br>创意生成：0.7-0.9 |
| `max_tokens` | 最大响应长度 | 1-4096 | 简单问答：500<br>详细分析：1500 |
| `model` | 使用的模型 | - | `deepseek-chat` |

### 系统提示词

配置文件提供了3种专业角色的提示词：

1. **system_analyst** - 风机监控系统分析师
2. **maintenance_expert** - 风机维护专家  
3. **code_generator** - Python开发工程师

## 💡 使用技巧

### 1. 优化Token使用
```python
# 控制回复长度
result = client.chat_completion(
    messages, 
    max_tokens=800,  # 适当限制长度
    temperature=0.3  # 降低随机性
)
```

### 2. 专业分析场景
```python
# 使用专业系统提示词
messages = [
    {"role": "system", "content": WIND_TURBINE_PROMPTS["system_analyst"]},
    {"role": "user", "content": "分析风机数据..."}
]
```

### 3. 多轮对话管理
```python
# 维护对话历史
conversation = [
    {"role": "system", "content": "你是风机专家..."},
    {"role": "user", "content": "第一个问题"},
    {"role": "assistant", "content": "AI回复"},
    {"role": "user", "content": "后续问题"}
]
```

### 4. 错误重试机制
```python
import time

def call_with_retry(client, messages, max_retries=3):
    for attempt in range(max_retries):
        result = client.chat_completion(messages)
        if result:
            return result
        time.sleep(2 ** attempt)  # 指数退避
    return None
```

## 🔧 自定义测试

### 创建自己的测试函数

```python
from test_deepseek_api import DeepSeekAPI
from deepseek_config import WIND_TURBINE_PROMPTS, SAMPLE_DATA

def my_custom_test():
    """自定义测试函数"""
    client = DeepSeekAPI()
    
    # 使用配置文件中的数据
    turbine_data = SAMPLE_DATA["turbine_with_issues"]
    system_prompt = WIND_TURBINE_PROMPTS["maintenance_expert"]
    
    messages = [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": f"分析这台风机: {turbine_data}"}
    ]
    
    result = client.chat_completion(
        messages,
        temperature=0.2,
        max_tokens=1200
    )
    
    if result:
        print("AI分析结果:")
        print(result['choices'][0]['message']['content'])

# 运行自定义测试
if __name__ == "__main__":
    my_custom_test()
```

### 批量测试多个风机

```python
def batch_analyze_turbines():
    """批量分析多台风机"""
    client = DeepSeekAPI()
    
    # 模拟多台风机数据
    turbines = [
        SAMPLE_DATA["turbine_normal"],
        SAMPLE_DATA["turbine_with_issues"],
        # 添加更多风机数据...
    ]
    
    for turbine in turbines:
        print(f"\n分析风机 {turbine['turbine_id']}:")
        print("-" * 40)
        
        messages = [
            {"role": "system", "content": WIND_TURBINE_PROMPTS["system_analyst"]},
            {"role": "user", "content": f"快速评估风机状态: {turbine}"}
        ]
        
        result = client.chat_completion(
            messages,
            temperature=0.1,  # 更一致的分析结果
            max_tokens=500
        )
        
        if result:
            print(result['choices'][0]['message']['content'])
        
        time.sleep(1)  # 避免请求过于频繁
```

## 📈 监控API使用

### Token使用统计

```python
def track_token_usage():
    """跟踪Token使用情况"""
    total_tokens = 0
    
    # 在每次调用后累计
    result = client.chat_completion(messages)
    if result and 'usage' in result:
        tokens = result['usage'].get('total_tokens', 0)
        total_tokens += tokens
        print(f"本次使用: {tokens} tokens, 总计: {total_tokens} tokens")
```

### 成本估算

```python
def estimate_cost(total_tokens, cost_per_1k_tokens=0.002):
    """估算API调用成本"""
    cost = (total_tokens / 1000) * cost_per_1k_tokens
    print(f"预估成本: ${cost:.4f} (基于 {total_tokens} tokens)")
```

## ⚠️ 注意事项

1. **API限制**：注意DeepSeek的频率限制和配额限制
2. **Token管理**：监控Token使用，避免超出预算
3. **错误处理**：在生产环境中添加完善的错误处理和重试机制
4. **安全性**：不要在代码中硬编码API密钥，使用环境变量
5. **网络超时**：设置合理的超时时间，处理网络异常

## 🔗 相关链接

- [DeepSeek官方文档](https://platform.deepseek.com/docs)
- [API参考文档](https://platform.deepseek.com/api-docs)
- [价格信息](https://platform.deepseek.com/pricing)

## 🆘 故障排除

### 常见问题

**Q: API密钥无效错误**
```
A: 检查环境变量设置，确保API密钥正确无误
```

**Q: 请求超时**
```
A: 检查网络连接，增加timeout参数值
```

**Q: Token超出限制**
```
A: 减少max_tokens参数，或分批处理长文本
```

**Q: 频率限制错误**
```
A: 在请求之间添加延迟，减少并发请求
```

### 调试技巧

1. **开启详细日志**：设置详细的请求和响应日志
2. **逐步测试**：从简单测试开始，逐步增加复杂度
3. **参数调优**：根据实际需求调整temperature和max_tokens
4. **监控使用量**：定期检查API使用情况和费用

---

现在您可以开始使用DeepSeek API了！如有问题，请参考故障排除部分或查看官方文档。 