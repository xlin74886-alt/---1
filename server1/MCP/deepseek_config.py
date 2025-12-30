# DeepSeek API 配置文件
import os

# API配置
DEEPSEEK_CONFIG = {
    # API基础信息
    "api_key": os.getenv('DEEPSEEK_API_KEY', 'sk-59e4e65b4fa54a8e9289ee194314c2cf'),  # 从环境变量读取，或直接在这里设置
    "base_url": "https://api.deepseek.com/v1",
    
    # 默认模型参数
    "default_model": "deepseek-chat",
    "default_temperature": 0.7,
    "default_max_tokens": 1000,
    
    # 请求配置
    "timeout": 120,  # 增加到120秒，让分析有更多时间
    "retry_times": 3,
    "retry_delay": 1,
}

# 风机相关的系统提示词
WIND_TURBINE_PROMPTS = {
    "system_analyst": "你是一个专业的风机监控系统分析师，具有丰富的风力发电设备维护经验。请基于提供的数据进行专业分析。",
    
    "maintenance_expert": "你是一个风机维护专家，专门负责风力发电机的故障诊断和维护建议。请提供实用的维护方案。",
    
    "code_generator": "你是一个专业的Python开发工程师，专门开发风机监控系统。请生成高质量、可维护的代码。",
}

# 快速测试用的示例数据
SAMPLE_DATA = {
    "turbine_normal": {
        "turbine_id": "F01",
        "status": "并网发电",
        "devices": {
            "pitch_system": {"status": "正常", "temperature": 42.5},
            "yaw_system": {"status": "正常", "temperature": 38.0},
            "main_bearing": {"status": "正常", "temperature": 45.5},
            "gearbox": {"status": "正常", "temperature": 55.0},
            "generator": {"status": "正常", "temperature": 48.0},
            "converter": {"status": "正常", "temperature": 44.0},
            "fan1": {"status": "正常"},
            "fan2": {"status": "正常"},
            "fan3": {"status": "正常"}
        }
    },
    
    "turbine_with_issues": {
        "turbine_id": "F05",
        "status": "并网发电",
        "devices": {
            "pitch_system": {"status": "预警", "temperature": 48.5},
            "yaw_system": {"status": "正常", "temperature": 38.0},
            "main_bearing": {"status": "故障", "temperature": 65.5},
            "gearbox": {"status": "预警", "temperature": 68.0},
            "generator": {"status": "正常", "temperature": 48.0},
            "converter": {"status": "正常", "temperature": 44.0},
            "fan1": {"status": "正常"},
            "fan2": {"status": "故障"},
            "fan3": {"status": "预警"}
        }
    }
}

def get_api_key():
    """获取API密钥"""
    api_key = DEEPSEEK_CONFIG["api_key"]
    if not api_key:
        print("⚠️  未设置API密钥!")
        print("请选择以下方式之一设置API密钥:")
        print("1. 设置环境变量: export DEEPSEEK_API_KEY='your-key'")
        print("2. 在 deepseek_config.py 中直接设置")
        print("3. 运行时输入")
        
        choice = input("\n选择设置方式 (1/2/3): ").strip()
        
        if choice == "1":
            print("请在终端运行: export DEEPSEEK_API_KEY='your-api-key'")
            return None
        elif choice == "2":
            print("请编辑 deepseek_config.py 文件，在 DEEPSEEK_CONFIG 中设置 api_key")
            return None
        elif choice == "3":
            api_key = input("请输入API密钥: ").strip()
            return api_key
        else:
            print("无效选择")
            return None
    
    return api_key

def validate_config():
    """验证配置"""
    print("🔍 验证DeepSeek配置...")
    
    api_key = get_api_key()
    if not api_key:
        return False
    
    print(f"✅ API密钥: {'*' * (len(api_key) - 4)}{api_key[-4:]}")
    print(f"✅ 基础URL: {DEEPSEEK_CONFIG['base_url']}")
    print(f"✅ 默认模型: {DEEPSEEK_CONFIG['default_model']}")
    
    return True

if __name__ == "__main__":
    # 运行配置验证
    if validate_config():
        print("\n🎉 配置验证成功! 可以开始使用DeepSeek API了")
    else:
        print("\n❌ 配置验证失败，请检查设置") 