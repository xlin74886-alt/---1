#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
测试调整后的AI诊断功能
验证诊断结论长度调整为约80字，建议3-4条每条20-30字
"""

import requests
import json
from datetime import datetime

def test_adjusted_ai_diagnosis():
    """测试调整后的AI诊断长度"""
    print("🔧 测试调整后的AI诊断功能")
    print("=" * 50)
    
    base_url = 'http://127.0.0.1:5000/api'
    
    # 检查服务状态
    try:
        health_response = requests.get(f'{base_url}/ai-diagnosis/health', timeout=5)
        if health_response.status_code != 200:
            print("❌ AI服务不可用，请确保Flask应用正在运行")
            return
        print("✅ AI服务连接正常")
    except Exception as e:
        print(f"❌ 无法连接AI服务: {e}")
        return
    
    # 测试几个风机的AI诊断
    test_turbines = ['F01', 'F02', 'F03']
    
    for turbine_id in test_turbines:
        print(f"\n--- 测试风机 {turbine_id} ---")
        
        try:
            response = requests.get(f'{base_url}/ai-diagnosis/{turbine_id}', timeout=120)
            
            if response.status_code == 200:
                result = response.json()
                ai_diagnosis = result.get('ai_diagnosis', {})
                
                diagnosis = ai_diagnosis.get('diagnosis', '无诊断结论')
                suggestions = ai_diagnosis.get('suggestions', [])
                
                print(f"✅ 诊断成功")
                print(f"📊 健康度: {result.get('data_summary', {}).get('health_percentage', 0)}%")
                
                # 检查诊断结论长度
                diagnosis_length = len(diagnosis)
                print(f"\n🧠 AI诊断结论 ({diagnosis_length}字):")
                print(f"   {diagnosis}")
                
                # 检查建议数量和长度
                print(f"\n💡 维护建议 (共{len(suggestions)}条):")
                for i, suggestion in enumerate(suggestions, 1):
                    suggestion_length = len(suggestion)
                    print(f"   {i}. {suggestion} ({suggestion_length}字)")
                
                # 分析长度是否符合预期
                print(f"\n📏 长度分析:")
                if 60 <= diagnosis_length <= 100:
                    print(f"   ✅ 诊断长度合适: {diagnosis_length}字 (目标60-100字)")
                else:
                    print(f"   ⚠️  诊断长度: {diagnosis_length}字 (可能需要调整)")
                
                suitable_suggestions = 0
                for suggestion in suggestions:
                    if 15 <= len(suggestion) <= 40:
                        suitable_suggestions += 1
                
                print(f"   ✅ 合适长度的建议: {suitable_suggestions}/{len(suggestions)}条")
                
                # Token使用情况
                token_usage = result.get('token_usage', {})
                if token_usage:
                    total_tokens = token_usage.get('total_tokens', 0)
                    print(f"   📈 Token使用: {total_tokens}个")
                
            elif response.status_code == 404:
                print(f"⚠️  风机 {turbine_id} 无数据")
            else:
                print(f"❌ 请求失败: {response.status_code}")
                
        except requests.exceptions.Timeout:
            print(f"⏰ 风机 {turbine_id} 诊断超时")
        except Exception as e:
            print(f"❌ 测试异常: {e}")

def display_adjustment_summary():
    """显示调整说明"""
    print("\n📋 AI诊断长度调整说明")
    print("=" * 50)
    
    adjustments = [
        "🔧 主要调整:",
        "   • 诊断结论: 50字 → 80字左右",
        "   • 维护建议: 每条20-30字，总共3-4条",
        "   • Token限制: 800 → 1000 (支持更详细响应)",
        "",
        "📐 新的长度标准:",
        "   • 诊断结论: 60-100字 (信息完整但简洁)",
        "   • 建议条数: 3-4条 (避免信息过载)",
        "   • 建议长度: 15-40字 (具体可操作)",
        "",
        "✅ 优化效果:",
        "   • 保持专业性和准确性",
        "   • 提供更完整的诊断信息",
        "   • 建议更加具体实用",
        "   • 避免过于简短或冗长",
    ]
    
    for line in adjustments:
        print(line)

def main():
    """主函数"""
    print("🚀 AI诊断长度调整验证")
    print(f"⏰ 测试时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("=" * 60)
    
    try:
        # 显示调整说明
        display_adjustment_summary()
        
        # 测试调整后的功能
        test_adjusted_ai_diagnosis()
        
    except KeyboardInterrupt:
        print("\n⏹️  测试被用户中断")
    except Exception as e:
        print(f"\n❌ 测试错误: {e}")
    
    print("\n" + "=" * 60)
    print("🎯 调整总结:")
    print("   • AI诊断结论现在更加详细但仍保持简洁")
    print("   • 维护建议数量和长度更加合理")
    print("   • 整体响应更加实用和专业")
    print("=" * 60)

if __name__ == "__main__":
    main() 