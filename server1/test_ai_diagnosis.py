#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
风机AI诊断接口测试脚本
测试集成到Flask应用中的DeepSeek AI诊断功能
"""

import requests
import json
import time
from datetime import datetime

# 服务器配置
BASE_URL = 'http://127.0.0.1:5000/api'
HEADERS = {'Content-Type': 'application/json'}

def test_ai_service_health():
    """测试AI诊断服务状态"""
    print("🔍 测试AI诊断服务状态...")
    print("=" * 50)
    
    try:
        response = requests.get(f'{BASE_URL}/ai-diagnosis/health', timeout=10)
        print(f"状态码: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            print("✅ AI诊断服务状态检查成功")
            print(f"服务状态: {result.get('status')}")
            print(f"API可用性: {result.get('api_available')}")
            print(f"消息: {result.get('message')}")
            return True
        else:
            print(f"❌ AI服务状态检查失败: {response.status_code}")
            print(f"错误响应: {response.text}")
            return False
            
    except requests.exceptions.ConnectionError:
        print("❌ 无法连接到服务器，请确保Flask应用正在运行")
        return False
    except Exception as e:
        print(f"❌ 请求异常: {e}")
        return False

def test_single_ai_diagnosis():
    """测试单个风机AI诊断"""
    print("\n🧠 测试单个风机AI诊断...")
    print("=" * 50)
    
    # 测试风机ID（您可以根据实际数据修改）
    test_turbine_ids = ['F01', 'F02', 'F03']
    
    for turbine_id in test_turbine_ids:
        print(f"\n--- 测试风机 {turbine_id} ---")
        
        try:
            response = requests.get(f'{BASE_URL}/ai-diagnosis/{turbine_id}', timeout=120)
            print(f"状态码: {response.status_code}")
            
            if response.status_code == 200:
                result = response.json()
                print(f"✅ 风机 {turbine_id} AI诊断成功")
                
                # 显示关键信息
                data_summary = result.get('data_summary', {})
                ai_diagnosis = result.get('ai_diagnosis', {})
                
                print(f"\n📊 数据摘要:")
                print(f"   健康度: {data_summary.get('health_percentage', 0)}%")
                print(f"   问题设备数: {data_summary.get('problem_count', 0)}")
                print(f"   告警数量: {data_summary.get('alert_count', 0)}")
                print(f"   当前状态: {data_summary.get('current_status', '未知')}")
                
                print(f"\n🔍 AI诊断:")
                print(f"   诊断结论: {ai_diagnosis.get('diagnosis', '无')}")
                
                suggestions = ai_diagnosis.get('suggestions', [])
                print(f"\n💡 维护建议:")
                for i, suggestion in enumerate(suggestions, 1):
                    print(f"   {i}. {suggestion}")
                
                # 显示Token使用情况
                token_usage = result.get('token_usage', {})
                if token_usage:
                    print(f"\n📈 Token使用: {token_usage}")
                    
            elif response.status_code == 404:
                print(f"⚠️  风机 {turbine_id} 无数据或不存在")
            elif response.status_code == 503:
                print(f"❌ AI诊断服务不可用")
                break
            else:
                print(f"❌ 请求失败: {response.status_code}")
                print(f"错误响应: {response.text}")
                
        except requests.exceptions.Timeout:
            print(f"⏰ 风机 {turbine_id} 诊断请求超时")
        except Exception as e:
            print(f"❌ 请求异常: {e}")
        
        time.sleep(2)  # 避免请求过于频繁

def test_batch_diagnosis():
    """测试批量AI诊断"""
    print("\n🔄 测试批量AI诊断...")
    print("=" * 50)
    
    # 批量测试的风机ID
    batch_turbine_ids = ['F01', 'F02', 'F03', 'F04', 'F05']
    
    try:
        payload = {
            'turbine_ids': batch_turbine_ids
        }
        
        response = requests.post(
            f'{BASE_URL}/ai-diagnosis/batch',
            headers=HEADERS,
            json=payload,
            timeout=60
        )
        
        print(f"状态码: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            print("✅ 批量AI诊断成功")
            
            batch_results = result.get('batch_results', [])
            total_count = result.get('total_count', 0)
            
            print(f"\n📊 批量诊断结果 (总计: {total_count}个风机):")
            
            for item in batch_results:
                turbine_id = item.get('turbine_id')
                status = item.get('status')
                
                if status == 'success':
                    health = item.get('health_percentage', 0)
                    problem_count = item.get('problem_count', 0)
                    diagnosis = item.get('quick_diagnosis', '无')
                    
                    print(f"   {turbine_id}: 健康度{health}% | 问题{problem_count}个 | {diagnosis}")
                else:
                    message = item.get('message', '未知错误')
                    print(f"   {turbine_id}: ❌ {message}")
                    
        else:
            print(f"❌ 批量诊断失败: {response.status_code}")
            print(f"错误响应: {response.text}")
            
    except Exception as e:
        print(f"❌ 批量诊断异常: {e}")

def test_api_integration():
    """测试API集成情况"""
    print("\n🔗 测试API集成情况...")
    print("=" * 50)
    
    # 测试基础API是否正常
    try:
        # 测试健康检查
        response = requests.get(f'{BASE_URL}/health', timeout=5)
        if response.status_code == 200:
            print("✅ 基础健康检查接口正常")
        else:
            print("❌ 基础健康检查接口异常")
        
        # 测试风机列表接口
        response = requests.get(f'{BASE_URL}/turbine-list', timeout=10)
        if response.status_code == 200:
            result = response.json()
            turbine_count = result.get('count', 0)
            print(f"✅ 风机列表接口正常，共 {turbine_count} 台风机")
            
            # 显示前几台风机
            turbine_list = result.get('turbine_list', [])
            if turbine_list:
                print("   可用风机:")
                for turbine in turbine_list[:5]:  # 显示前5台
                    turbine_id = turbine.get('turbine_id')
                    health = turbine.get('health_percentage', 0)
                    print(f"     {turbine_id} (健康度: {health}%)")
                if len(turbine_list) > 5:
                    print(f"     ... 还有 {len(turbine_list) - 5} 台风机")
        else:
            print("❌ 风机列表接口异常")
        
    except Exception as e:
        print(f"❌ API集成测试异常: {e}")

def display_api_usage():
    """显示API使用说明"""
    print("\n📖 AI诊断API使用说明")
    print("=" * 60)
    
    usage_info = [
        "🔍 单个风机诊断:",
        "   GET /api/ai-diagnosis/{turbine_id}",
        "   示例: GET /api/ai-diagnosis/F01",
        "",
        "🔄 批量风机诊断:",
        "   POST /api/ai-diagnosis/batch",
        "   Body: {'turbine_ids': ['F01', 'F02', 'F03']}",
        "",
        "🏥 AI服务健康检查:",
        "   GET /api/ai-diagnosis/health",
        "",
        "📝 响应数据结构:",
        "   - turbine_id: 风机编号",
        "   - data_summary: 数据摘要（健康度、问题数等）",
        "   - ai_diagnosis: AI分析结果",
        "     - diagnosis: 诊断结论数组（4条，每条30-40字）",
        "       * 设备状态诊断",
        "       * 运行性能诊断", 
        "       * 温度状况诊断",
        "       * 告警情况诊断",
        "     - suggestions: 维护建议列表（3-4条，每条20-30字）",
        "   - detailed_data: 详细的风机数据",
        "   - token_usage: AI服务Token使用情况",
        "",
        "💡 使用建议:",
        "   1. 首先检查AI服务健康状态",
        "   2. 单个风机诊断适合详细分析",
        "   3. 批量诊断适合快速概览",
        "   4. 注意监控Token使用量",
    ]
    
    for line in usage_info:
        print(line)

def main():
    """主测试函数"""
    print("🚀 风机AI诊断功能测试")
    print(f"⏰ 测试时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("=" * 60)
    
    try:
        # 1. 检查AI服务状态
        if not test_ai_service_health():
            print("\n❌ AI服务不可用，无法继续测试")
            return
        
        # 2. 测试API集成
        test_api_integration()
        
        # 3. 测试单个风机诊断
        test_single_ai_diagnosis()
        
        # 4. 测试批量诊断
        test_batch_diagnosis()
        
        # 5. 显示使用说明
        display_api_usage()
        
    except KeyboardInterrupt:
        print("\n⏹️  测试被用户中断")
    except Exception as e:
        print(f"\n❌ 测试过程中发生错误: {e}")
    
    print("\n" + "=" * 60)
    print("🎉 AI诊断功能测试完成!")
    print("💡 现在您可以在前端中调用这些接口进行风机智能诊断")
    print("=" * 60)

if __name__ == "__main__":
    main() 