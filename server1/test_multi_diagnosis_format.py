#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
测试多条诊断格式的AI诊断功能
验证新的诊断结构：4条诊断 + 3-4条建议
"""

import requests
import json
from datetime import datetime

def test_multi_diagnosis_format():
    """测试多条诊断格式"""
    print("🔧 测试多条诊断格式AI功能")
    print("=" * 60)
    
    base_url = 'http://127.0.0.1:5000/api'
    
    # 检查服务状态
    try:
        response = requests.get(f'{base_url}/ai-diagnosis/health', timeout=5)
        if response.status_code != 200:
            print("❌ AI服务不可用，请确保Flask应用正在运行")
            return
        print("✅ AI服务连接正常")
    except Exception as e:
        print(f"❌ 无法连接AI服务: {e}")
        return
    
    # 测试风机列表
    test_turbines = ['F01', 'F02', 'F03']
    
    for turbine_id in test_turbines:
        print(f"\n{'='*20} 测试风机 {turbine_id} {'='*20}")
        
        try:
            response = requests.get(f'{base_url}/ai-diagnosis/{turbine_id}', timeout=120)
            
            if response.status_code == 200:
                result = response.json()
                display_multi_diagnosis_result(result)
            elif response.status_code == 404:
                print(f"⚠️  风机 {turbine_id} 无数据")
            else:
                print(f"❌ 请求失败: {response.status_code}")
                print(f"错误信息: {response.text}")
                
        except requests.exceptions.Timeout:
            print(f"⏰ 风机 {turbine_id} 诊断超时")
        except Exception as e:
            print(f"❌ 测试异常: {e}")

def display_multi_diagnosis_result(result):
    """显示多条诊断结果"""
    try:
        turbine_id = result.get('turbine_id', '未知')
        data_summary = result.get('data_summary', {})
        ai_diagnosis = result.get('ai_diagnosis', {})
        
        print(f"✅ 风机 {turbine_id} AI诊断完成")
        
        # 基础信息
        print(f"\n📊 基础信息:")
        print(f"   🔋 健康度: {data_summary.get('health_percentage', 0)}%")
        print(f"   ⚠️  问题设备: {data_summary.get('problem_count', 0)}个")
        print(f"   🚨 近期告警: {data_summary.get('alert_count', 0)}条")
        print(f"   🔄 当前状态: {data_summary.get('current_status', '未知')}")
        
        # 多条AI诊断
        diagnosis = ai_diagnosis.get('diagnosis', [])
        print(f"\n🧠 AI多维度诊断 (共{len(diagnosis)}条):")
        
        if isinstance(diagnosis, list) and len(diagnosis) > 0:
            diagnosis_types = [
                "🔧 设备状态",
                "⚡ 运行性能", 
                "🌡️  温度状况",
                "🚨 告警情况"
            ]
            
            for i, diag in enumerate(diagnosis):
                diag_type = diagnosis_types[i] if i < len(diagnosis_types) else f"📋 诊断{i+1}"
                diag_length = len(diag)
                print(f"   {diag_type}: {diag} ({diag_length}字)")
        else:
            print("   ❌ 诊断格式异常或为空")
        
        # 维护建议
        suggestions = ai_diagnosis.get('suggestions', [])
        print(f"\n💡 维护建议 (共{len(suggestions)}条):")
        
        if suggestions:
            suggestion_icons = ["🔧", "🔍", "📋", "⚙️"]
            for i, suggestion in enumerate(suggestions):
                icon = suggestion_icons[i] if i < len(suggestion_icons) else "📝"
                suggestion_length = len(suggestion)
                print(f"   {icon} {suggestion} ({suggestion_length}字)")
        else:
            print("   ❌ 暂无维护建议")
        
        # 格式质量分析
        analyze_format_quality(diagnosis, suggestions)
        
        # Token使用统计
        token_usage = result.get('token_usage', {})
        if token_usage:
            print(f"\n📈 Token使用统计:")
            print(f"   📤 输入Token: {token_usage.get('prompt_tokens', 0)}")
            print(f"   📥 输出Token: {token_usage.get('completion_tokens', 0)}")
            print(f"   📊 总计Token: {token_usage.get('total_tokens', 0)}")
        
    except Exception as e:
        print(f"❌ 显示结果时出错: {e}")
        print("原始响应:")
        print(json.dumps(result, ensure_ascii=False, indent=2))

def analyze_format_quality(diagnosis, suggestions):
    """分析格式质量"""
    print(f"\n📏 格式质量分析:")
    
    # 诊断条数检查
    expected_diagnosis_count = 4
    actual_diagnosis_count = len(diagnosis) if isinstance(diagnosis, list) else 0
    
    if actual_diagnosis_count == expected_diagnosis_count:
        print(f"   ✅ 诊断条数: {actual_diagnosis_count}/{expected_diagnosis_count}条")
    else:
        print(f"   ⚠️  诊断条数: {actual_diagnosis_count}/{expected_diagnosis_count}条 (不符合预期)")
    
    # 诊断长度分析
    if isinstance(diagnosis, list):
        suitable_diagnosis = 0
        total_length = 0
        
        for diag in diagnosis:
            length = len(diag)
            total_length += length
            if 25 <= length <= 45:
                suitable_diagnosis += 1
        
        avg_length = total_length / len(diagnosis) if diagnosis else 0
        print(f"   📐 诊断平均长度: {avg_length:.1f}字 (目标: 30-40字)")
        print(f"   ✅ 合适长度诊断: {suitable_diagnosis}/{len(diagnosis)}条")
    
    # 建议质量分析
    suitable_suggestions = 0
    expected_suggestion_range = (3, 4)
    
    for suggestion in suggestions:
        if 15 <= len(suggestion) <= 40:
            suitable_suggestions += 1
    
    suggestion_count = len(suggestions)
    if expected_suggestion_range[0] <= suggestion_count <= expected_suggestion_range[1]:
        print(f"   ✅ 建议条数: {suggestion_count}条 (目标: 3-4条)")
    else:
        print(f"   ⚠️  建议条数: {suggestion_count}条 (目标: 3-4条)")
    
    print(f"   ✅ 合适长度建议: {suitable_suggestions}/{suggestion_count}条")

def display_format_comparison():
    """显示新旧格式对比"""
    print("\n📋 格式对比说明")
    print("=" * 60)
    
    comparison = [
        "🔄 格式变化:",
        "   旧格式: 单条诊断 (约80字)",
        "   新格式: 4条诊断 (每条30-40字)",
        "",
        "📊 新格式结构:",
        "   诊断1: 设备状态诊断 - 描述各设备运行状态",
        "   诊断2: 运行性能诊断 - 分析功率、振动等参数",
        "   诊断3: 温度状况诊断 - 评估各设备温度情况",
        "   诊断4: 告警情况诊断 - 总结近期告警状态",
        "",
        "✅ 优势:",
        "   • 信息分类更清晰",
        "   • 便于前端分模块显示",
        "   • 用户阅读体验更好",
        "   • 支持针对性处理",
        "",
        "🎯 预期效果:",
        "   • 每条诊断聚焦特定方面",
        "   • 减少信息冗余",
        "   • 提高诊断精准度",
        "   • 便于维护人员理解"
    ]
    
    for line in comparison:
        print(line)

def main():
    """主函数"""
    print("🚀 多条诊断格式测试")
    print(f"⏰ 测试时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("=" * 60)
    
    try:
        # 显示格式说明
        display_format_comparison()
        
        # 测试新格式
        test_multi_diagnosis_format()
        
    except KeyboardInterrupt:
        print("\n⏹️  测试被用户中断")
    except Exception as e:
        print(f"\n❌ 测试错误: {e}")
    
    print("\n" + "=" * 60)
    print("🎯 测试总结:")
    print("   ✅ 新的多条诊断格式让信息更加清晰")
    print("   ✅ 每条诊断专注特定维度，便于理解")
    print("   ✅ 前端可以分模块展示不同类型的诊断")
    print("   ✅ 维护人员可以快速定位问题领域")
    print("=" * 60)

if __name__ == "__main__":
    main() 