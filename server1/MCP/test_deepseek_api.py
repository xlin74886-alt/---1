import requests
import json
import time
import os
from datetime import datetime

# 尝试导入配置文件
try:
    from deepseek_config import DEEPSEEK_CONFIG
    CONFIG_AVAILABLE = True
except ImportError:
    CONFIG_AVAILABLE = False
    DEEPSEEK_CONFIG = {}

class DeepSeekAPI:
    def __init__(self, api_key=None, base_url=None):
        """
        初始化DeepSeek API客户端
        
        Args:
            api_key: DeepSeek API密钥
            base_url: API基础URL
        """
        # 优先级：传入参数 > 配置文件 > 环境变量
        if api_key:
            self.api_key = api_key
        elif CONFIG_AVAILABLE and DEEPSEEK_CONFIG.get('api_key'):
            self.api_key = DEEPSEEK_CONFIG['api_key']
        else:
            self.api_key = os.getenv('DEEPSEEK_API_KEY')
        
        # 设置基础URL
        if base_url:
            self.base_url = base_url
        elif CONFIG_AVAILABLE and DEEPSEEK_CONFIG.get('base_url'):
            self.base_url = DEEPSEEK_CONFIG['base_url']
        else:
            self.base_url = "https://api.deepseek.com/v1"
        
        self.headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {self.api_key}"
        }
        
        if not self.api_key:
            print("⚠️  警告: 未设置API密钥，请设置环境变量 DEEPSEEK_API_KEY 或在配置文件中设置")
        else:
            # 显示API密钥状态（脱敏）
            masked_key = f"{'*' * (len(self.api_key) - 8)}{self.api_key[-4:]}" if len(self.api_key) > 8 else "****"
            print(f"✅ 已加载API密钥: {masked_key}")
    
    def chat_completion(self, messages, model="deepseek-chat", **kwargs):
        """
        调用DeepSeek聊天完成API
        
        Args:
            messages: 消息列表
            model: 模型名称
            **kwargs: 其他参数（temperature, max_tokens等）
        """
        url = f"{self.base_url}/chat/completions"
        
        payload = {
            "model": model,
            "messages": messages,
            **kwargs
        }
        
        try:
            print(f"🚀 发送请求到: {url}")
            print(f"📤 请求数据: {json.dumps(payload, ensure_ascii=False, indent=2)}")
            
            response = requests.post(url, headers=self.headers, json=payload, timeout=120)
            
            print(f"📊 响应状态码: {response.status_code}")
            
            if response.status_code == 200:
                result = response.json()
                print(f"✅ 请求成功!")
                return result
            else:
                print(f"❌ 请求失败: {response.status_code}")
                print(f"错误信息: {response.text}")
                return None
                
        except requests.exceptions.Timeout:
            print("❌ 请求超时")
            return None
        except requests.exceptions.RequestException as e:
            print(f"❌ 请求异常: {e}")
            return None
        except Exception as e:
            print(f"❌ 未知错误: {e}")
            return None

def test_simple_chat():
    """测试简单对话"""
    print("\n" + "="*60)
    print("🧪 测试1: 简单对话")
    print("="*60)
    
    client = DeepSeekAPI()
    
    messages = [
        {"role": "user", "content": "你好，请简单介绍一下你自己"}
    ]
    
    result = client.chat_completion(messages)
    
    if result:
        print(f"📝 AI回复: {result['choices'][0]['message']['content']}")
        print(f"🔢 使用token数: {result.get('usage', {})}")
    else:
        print("❌ 测试失败")

def test_wind_turbine_analysis():
    """测试风机数据分析"""
    print("\n" + "="*60)
    print("🧪 测试2: 风机数据分析")
    print("="*60)
    
    client = DeepSeekAPI()
    
    # 模拟风机数据
    turbine_data = {
        "turbine_id": "F01",
        "devices": {
            "pitch_system": {"status": "正常", "temperature": 42.5},
            "yaw_system": {"status": "预警", "temperature": 55.0},
            "main_bearing": {"status": "正常", "temperature": 45.5},
            "gearbox": {"status": "故障", "temperature": 68.0},
            "generator": {"status": "正常", "temperature": 48.0},
            "converter": {"status": "正常", "temperature": 44.0},
            "fan1": {"status": "正常"},
            "fan2": {"status": "预警"},
            "fan3": {"status": "正常"}
        }
    }
    
    messages = [
        {"role": "system", "content": "你是一个风机监控系统的智能分析助手，专门分析风机设备状态和提供维护建议。"},
        {"role": "user", "content": f"请分析以下风机数据，给出状态评估和维护建议：\n{json.dumps(turbine_data, ensure_ascii=False, indent=2)}"}
    ]
    
    result = client.chat_completion(
        messages, 
        temperature=0.3,  # 降低随机性，更专业的回答
        max_tokens=1000
    )
    
    if result:
        print(f"🔍 AI分析结果:")
        print(result['choices'][0]['message']['content'])
        print(f"\n📊 Token使用情况: {result.get('usage', {})}")
    else:
        print("❌ 分析测试失败")

def test_code_generation():
    """测试代码生成"""
    print("\n" + "="*60)
    print("🧪 测试3: 代码生成")
    print("="*60)
    
    client = DeepSeekAPI()
    
    messages = [
        {"role": "user", "content": """
请帮我生成一个Python函数，用于计算风机设备的健康度评分。

要求：
1. 输入是设备状态字典，包含9个设备的状态（正常/预警/故障/停机）
2. 评分规则：正常=100分，预警=70分，故障=30分，停机=0分
3. 返回总体健康度百分比
4. 包含详细的注释和错误处理

设备列表：pitch_system, yaw_system, main_bearing, gearbox, generator, converter, fan1, fan2, fan3
"""}
    ]
    
    result = client.chat_completion(
        messages,
        temperature=0.2,
        max_tokens=1500
    )
    
    if result:
        print(f"💻 生成的代码:")
        print(result['choices'][0]['message']['content'])
        print(f"\n📊 Token使用情况: {result.get('usage', {})}")
    else:
        print("❌ 代码生成测试失败")

def test_streaming_chat():
    """测试流式对话（如果支持）"""
    print("\n" + "="*60)
    print("🧪 测试4: 流式对话")
    print("="*60)
    
    client = DeepSeekAPI()
    
    messages = [
        {"role": "user", "content": "请详细解释风力发电机的工作原理，包括各个主要组件的作用"}
    ]
    
    # 注意：这里假设DeepSeek支持stream参数，如果不支持会fallback到普通模式
    result = client.chat_completion(
        messages,
        stream=False,  # 大多数API实现中，流式需要特殊处理
        temperature=0.5,
        max_tokens=2000
    )
    
    if result:
        print(f"📚 详细解释:")
        print(result['choices'][0]['message']['content'])
    else:
        print("❌ 流式对话测试失败")

def test_multiple_conversations():
    """测试多轮对话"""
    print("\n" + "="*60)
    print("🧪 测试5: 多轮对话")
    print("="*60)
    
    client = DeepSeekAPI()
    
    # 模拟多轮对话
    conversation = [
        {"role": "system", "content": "你是一个风机维护专家，请回答用户关于风机维护的问题。"},
        {"role": "user", "content": "风机齿轮箱温度过高应该怎么处理？"},
    ]
    
    # 第一轮对话
    print("👤 用户: 风机齿轮箱温度过高应该怎么处理？")
    result1 = client.chat_completion(conversation, temperature=0.3)
    
    if result1:
        ai_response = result1['choices'][0]['message']['content']
        print(f"🤖 AI: {ai_response}")
        
        # 添加AI回复到对话历史
        conversation.append({"role": "assistant", "content": ai_response})
        
        # 第二轮对话
        conversation.append({"role": "user", "content": "那么预防齿轮箱过热的措施有哪些？"})
        print("\n👤 用户: 那么预防齿轮箱过热的措施有哪些？")
        
        result2 = client.chat_completion(conversation, temperature=0.3)
        
        if result2:
            print(f"🤖 AI: {result2['choices'][0]['message']['content']}")
            print(f"\n📊 第二轮Token使用: {result2.get('usage', {})}")
        else:
            print("❌ 第二轮对话失败")
    else:
        print("❌ 多轮对话测试失败")

def test_different_parameters():
    """测试不同参数设置"""
    print("\n" + "="*60)
    print("🧪 测试6: 不同参数设置")
    print("="*60)
    
    client = DeepSeekAPI()
    
    question = "简单解释一下风力发电的基本原理"
    
    # 测试不同的temperature值
    temperatures = [0.1, 0.5, 0.9]
    
    for temp in temperatures:
        print(f"\n🌡️  Temperature = {temp}")
        print("-" * 40)
        
        messages = [{"role": "user", "content": question}]
        
        result = client.chat_completion(
            messages,
            temperature=temp,
            max_tokens=300
        )
        
        if result:
            content = result['choices'][0]['message']['content']
            print(f"📝 回复: {content[:200]}{'...' if len(content) > 200 else ''}")
        else:
            print("❌ 请求失败")
        
        time.sleep(1)  # 避免请求过于频繁

def test_error_handling():
    """测试错误处理"""
    print("\n" + "="*60)
    print("🧪 测试7: 错误处理")
    print("="*60)
    
    # 测试无效API密钥
    print("🔐 测试无效API密钥...")
    invalid_client = DeepSeekAPI(api_key="invalid_key")
    
    messages = [{"role": "user", "content": "测试消息"}]
    result = invalid_client.chat_completion(messages)
    
    if not result:
        print("✅ 正确处理了无效API密钥")
    else:
        print("⚠️  意外成功，可能API密钥验证有问题")
    
    # 测试空消息
    print("\n📝 测试空消息...")
    valid_client = DeepSeekAPI()
    empty_result = valid_client.chat_completion([])
    
    if not empty_result:
        print("✅ 正确处理了空消息")
    else:
        print("⚠️  空消息也得到了响应")

def show_api_usage_tips():
    """显示API使用提示"""
    print("\n" + "="*60)
    print("💡 DeepSeek API 使用提示")
    print("="*60)
    
    tips = [
        "1. 🔑 设置环境变量: export DEEPSEEK_API_KEY='your-api-key'",
        "2. 🌡️  temperature参数控制回复的随机性 (0.0-1.0)",
        "3. 📝 max_tokens控制回复的最大长度",
        "4. 💰 注意Token消耗，合理设置max_tokens",
        "5. 🕒 添加适当的请求间隔，避免频率限制",
        "6. 🛡️  在生产环境中添加重试机制",
        "7. 📊 监控API使用量和成本",
        "8. 🔄 对于长对话，考虑清理历史消息以节省Token"
    ]
    
    for tip in tips:
        print(tip)

def main():
    """主测试函数"""
    print("🚀 DeepSeek API 测试开始")
    print(f"⏰ 测试时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    
    # 显示使用提示
    show_api_usage_tips()
    
    # 检查API密钥
    api_key = None
    if CONFIG_AVAILABLE and DEEPSEEK_CONFIG.get('api_key'):
        api_key = DEEPSEEK_CONFIG['api_key']
        print(f"\n✅ 从配置文件读取到API密钥")
    else:
        api_key = os.getenv('DEEPSEEK_API_KEY')
        if api_key:
            print(f"\n✅ 从环境变量读取到API密钥")
    
    if not api_key:
        print(f"\n⚠️  警告: 未找到API密钥")
        print("请选择以下方式之一设置API密钥:")
        print("1. 在 deepseek_config.py 中设置 api_key 字段")
        print("2. 设置环境变量: export DEEPSEEK_API_KEY='your-api-key'")
        print("3. 继续测试（将会失败，但可以验证错误处理）")
        
        # 询问是否继续测试
        choice = input("\n选择操作 (1/2/3): ").lower()
        if choice == "1":
            print("请编辑 deepseek_config.py 文件，在 DEEPSEEK_CONFIG 中设置 'api_key' 字段")
            return
        elif choice == "2":
            print("请在终端运行: export DEEPSEEK_API_KEY='your-api-key'")
            return
        elif choice != "3":
            print("测试取消")
            return
    
    try:
        # 运行所有测试
        test_simple_chat()
        time.sleep(2)
        
        test_wind_turbine_analysis()
        time.sleep(2)
        
        test_code_generation()
        time.sleep(2)
        
        test_streaming_chat()
        time.sleep(2)
        
        test_multiple_conversations()
        time.sleep(2)
        
        test_different_parameters()
        time.sleep(2)
        
        test_error_handling()
        
    except KeyboardInterrupt:
        print("\n⏹️  测试被用户中断")
    except Exception as e:
        print(f"\n❌ 测试过程中发生错误: {e}")
    
    print("\n" + "="*60)
    print("🎉 DeepSeek API 测试完成!")
    print("="*60)

if __name__ == "__main__":
    main() 