#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
DeepSeek API 故障排除脚本
帮助诊断和解决常见问题
"""

import os
import requests
import json

def check_config_file():
    """检查配置文件"""
    print("🔍 检查配置文件...")
    
    try:
        from deepseek_config import DEEPSEEK_CONFIG
        print("✅ 配置文件导入成功")
        
        # 检查API密钥
        api_key = DEEPSEEK_CONFIG.get('api_key', '')
        if api_key and api_key != '':
            if api_key.startswith('sk-'):
                masked_key = f"{'*' * (len(api_key) - 8)}{api_key[-4:]}"
                print(f"✅ API密钥格式正确: {masked_key}")
                return api_key
            else:
                print("⚠️  API密钥格式可能不正确（应该以'sk-'开头）")
                return api_key
        else:
            print("❌ 配置文件中未设置API密钥")
            return None
            
    except ImportError as e:
        print(f"❌ 无法导入配置文件: {e}")
        return None
    except Exception as e:
        print(f"❌ 配置文件检查失败: {e}")
        return None

def check_environment():
    """检查环境变量"""
    print("\n🔍 检查环境变量...")
    
    api_key = os.getenv('DEEPSEEK_API_KEY')
    if api_key:
        masked_key = f"{'*' * (len(api_key) - 8)}{api_key[-4:]}"
        print(f"✅ 环境变量中找到API密钥: {masked_key}")
        return api_key
    else:
        print("❌ 环境变量中未设置DEEPSEEK_API_KEY")
        return None

def check_network():
    """检查网络连接"""
    print("\n🔍 检查网络连接...")
    
    try:
        # 测试基本网络连接
        response = requests.get("https://www.baidu.com", timeout=5)
        print("✅ 基本网络连接正常")
        
        # 测试DeepSeek API域名
        response = requests.get("https://api.deepseek.com", timeout=10)
        print("✅ DeepSeek API域名可访问")
        return True
        
    except requests.exceptions.Timeout:
        print("❌ 网络连接超时")
        return False
    except requests.exceptions.ConnectionError:
        print("❌ 网络连接失败")
        return False
    except Exception as e:
        print(f"⚠️  网络检查异常: {e}")
        return False

def test_api_key(api_key):
    """测试API密钥"""
    print(f"\n🔍 测试API密钥...")
    
    if not api_key:
        print("❌ 没有API密钥可测试")
        return False
    
    url = "https://api.deepseek.com/v1/chat/completions"
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {api_key}"
    }
    
    payload = {
        "model": "deepseek-chat",
        "messages": [{"role": "user", "content": "Hello"}],
        "max_tokens": 10
    }
    
    try:
        response = requests.post(url, headers=headers, json=payload, timeout=15)
        
        if response.status_code == 200:
            print("✅ API密钥有效，连接成功")
            result = response.json()
            usage = result.get('usage', {})
            print(f"📊 测试用量: {usage}")
            return True
        elif response.status_code == 401:
            print("❌ API密钥无效或已过期")
            error_info = response.json()
            print(f"   错误详情: {error_info.get('error', {}).get('message', '未知错误')}")
            return False
        elif response.status_code == 429:
            print("⚠️  API调用频率限制")
            print("   请稍后再试或检查您的配额")
            return False
        else:
            print(f"❌ API调用失败，状态码: {response.status_code}")
            print(f"   响应内容: {response.text}")
            return False
            
    except requests.exceptions.Timeout:
        print("❌ API请求超时")
        return False
    except Exception as e:
        print(f"❌ API测试异常: {e}")
        return False

def check_dependencies():
    """检查依赖包"""
    print("\n🔍 检查依赖包...")
    
    required_packages = ['requests', 'json']
    missing_packages = []
    
    for package in required_packages:
        try:
            __import__(package)
            print(f"✅ {package} 已安装")
        except ImportError:
            print(f"❌ {package} 未安装")
            missing_packages.append(package)
    
    if missing_packages:
        print(f"\n请安装缺失的包: pip install {' '.join(missing_packages)}")
        return False
    else:
        print("✅ 所有依赖包已安装")
        return True

def provide_solutions():
    """提供解决方案"""
    print("\n" + "="*60)
    print("💡 常见问题解决方案")
    print("="*60)
    
    solutions = [
        {
            "问题": "API密钥无效",
            "解决方案": [
                "1. 检查DeepSeek官网获取正确的API密钥",
                "2. 确保API密钥格式正确（以sk-开头）",
                "3. 检查API密钥是否已过期",
                "4. 确认账户余额充足"
            ]
        },
        {
            "问题": "网络连接失败",
            "解决方案": [
                "1. 检查网络连接是否正常",
                "2. 尝试使用VPN或代理",
                "3. 检查防火墙设置",
                "4. 确认DNS解析正常"
            ]
        },
        {
            "问题": "请求超时",
            "解决方案": [
                "1. 增加timeout参数值",
                "2. 减少max_tokens参数",
                "3. 检查网络延迟",
                "4. 尝试在网络较好的时段访问"
            ]
        },
        {
            "问题": "频率限制",
            "解决方案": [
                "1. 在请求之间添加延迟",
                "2. 减少并发请求数量",
                "3. 检查账户配额限制",
                "4. 升级账户套餐"
            ]
        }
    ]
    
    for solution in solutions:
        print(f"\n🔧 {solution['问题']}:")
        for step in solution['解决方案']:
            print(f"   {step}")

def main():
    """主诊断函数"""
    print("🛠️  DeepSeek API 故障排除工具")
    print("="*60)
    
    # 检查依赖
    if not check_dependencies():
        print("\n❌ 依赖包检查失败，请先安装必要的包")
        return
    
    # 检查配置文件和环境变量
    config_api_key = check_config_file()
    env_api_key = check_environment()
    
    # 确定使用哪个API密钥
    api_key = config_api_key or env_api_key
    
    if not api_key:
        print("\n❌ 未找到API密钥，请设置后重试")
        provide_solutions()
        return
    
    # 检查网络
    if not check_network():
        print("\n❌ 网络连接检查失败")
        provide_solutions()
        return
    
    # 测试API密钥
    if test_api_key(api_key):
        print("\n🎉 所有检查通过！DeepSeek API可以正常使用")
        print("您现在可以运行 python quick_test_deepseek.py 进行快速测试")
    else:
        print("\n❌ API密钥测试失败")
        provide_solutions()

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n⏹️  诊断被用户中断")
    except Exception as e:
        print(f"\n❌ 诊断过程中发生错误: {e}")
        print("请检查您的环境设置") 