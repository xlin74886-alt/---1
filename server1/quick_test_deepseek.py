#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
DeepSeek API 快速测试脚本
用于验证API密钥和基本功能
"""

from test_deepseek_api import DeepSeekAPI
from deepseek_config import DEEPSEEK_CONFIG, WIND_TURBINE_PROMPTS, SAMPLE_DATA
import json

def quick_test():
    """快速测试DeepSeek API"""
    print("🚀 DeepSeek API 快速测试")
    print("=" * 50)
    
    # 显示配置信息
    api_key = DEEPSEEK_CONFIG.get('api_key', '')
    if api_key:
        masked_key = f"{'*' * (len(api_key) - 8)}{api_key[-4:]}" if len(api_key) > 8 else "****"
        print(f"📋 配置信息:")
        print(f"   API密钥: {masked_key}")
        print(f"   基础URL: {DEEPSEEK_CONFIG.get('base_url', 'default')}")
        print(f"   默认模型: {DEEPSEEK_CONFIG.get('default_model', 'default')}")
    else:
        print("❌ 未找到API密钥配置")
        return
    
    # 创建客户端
    client = DeepSeekAPI()
    
    print("\n" + "=" * 50)
    print("🧪 测试1: 基础对话")
    print("=" * 50)
    
    messages = [
        {"role": "user", "content": "你好，请用一句话介绍DeepSeek"}
    ]
    
    result = client.chat_completion(messages, max_tokens=100)
    
    if result:
        content = result['choices'][0]['message']['content']
        usage = result.get('usage', {})
        
        print(f"✅ 测试成功!")
        print(f"📝 AI回复: {content}")
        print(f"🔢 Token使用: {usage}")
    else:
        print("❌ 基础对话测试失败")
        return
    
    print("\n" + "=" * 50)
    print("🧪 测试2: 风机数据分析")
    print("=" * 50)
    
    # 使用配置文件中的示例数据
    turbine_data = SAMPLE_DATA["turbine_with_issues"]
    system_prompt = WIND_TURBINE_PROMPTS["system_analyst"]
    
    messages = [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": f"请简要分析这台风机的状态（50字以内）:\n{json.dumps(turbine_data, ensure_ascii=False, indent=2)}"}
    ]
    
    result = client.chat_completion(
        messages,
        temperature=0.3,
        max_tokens=200
    )
    
    if result:
        content = result['choices'][0]['message']['content']
        usage = result.get('usage', {})
        
        print(f"✅ 风机分析成功!")
        print(f"🔍 AI分析: {content}")
        print(f"🔢 Token使用: {usage}")
    else:
        print("❌ 风机分析测试失败")
    
    print("\n" + "=" * 50)
    print("🎉 快速测试完成!")
    print("=" * 50)

if __name__ == "__main__":
    try:
        quick_test()
    except Exception as e:
        print(f"❌ 测试过程中发生错误: {e}")
        print("请检查API密钥和网络连接") 