#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
AI智能巡检建议接口测试脚本
测试单风机建议、批量建议、健康检查等功能
"""

import requests
import json
import time
from datetime import datetime

# 配置
BASE_URL = 'http://127.0.0.1:5000/api'
HEADERS = {'Content-Type': 'application/json'}

def test_service_health():
    """测试服务健康状态"""
    print("\n🔍 测试服务健康状态")
    print("=" * 50)
    
    try:
        response = requests.get(f'{BASE_URL}/ai-inspection-suggestion/health', timeout=10)
        print(f"状态码: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ 服务状态: {data.get('service_status')}")
            print(f"✅ AI可用: {data.get('ai_available')}")
            print(f"✅ 规则引擎可用: {data.get('fallback_available')}")
            print(f"✅ 支持功能: {', '.join(data.get('supported_features', []))}")
        else:
            print(f"❌ 健康检查失败: {response.text}")
            
    except Exception as e:
        print(f"❌ 健康检查异常: {e}")

def test_single_turbine_suggestion():
    """测试单风机AI巡检建议"""
    print("\n🤖 测试单风机AI巡检建议")
    print("=" * 50)
    
    # 测试风机ID
    turbine_id = "F01"
    
    # 模拟实时状态数据
    test_data = {
        "status_data": {
            "status": "并网发电",
            "power_output": 1450.0,
            "temperature": 45.0,
            "vibration": 0.8,
            "wind_speed": 8.2,
            "pitch_system_status": "正常",
            "yaw_system_status": "正常",
            "main_bearing_status": "预警",
            "gearbox_status": "正常",
            "generator_status": "故障",
            "converter_status": "正常",
            "fan1_status": "正常",
            "fan2_status": "正常",
            "fan3_status": "预警"
        }
    }
    
    try:
        print(f"🔄 为风机 {turbine_id} 生成巡检建议...")
        start_time = time.time()
        
        response = requests.post(
            f'{BASE_URL}/ai-inspection-suggestion/{turbine_id}',
            headers=HEADERS,
            json=test_data,
            timeout=30
        )
        
        end_time = time.time()
        response_time = end_time - start_time
        
        print(f"⏱️ 响应时间: {response_time:.2f}秒")
        print(f"📊 状态码: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            
            if data.get('success'):
                suggestion = data.get('ai_suggestion', {})
                summary = data.get('data_summary', {})
                
                print(f"✅ 建议类型: {data.get('suggestion_type')}")
                print(f"📅 建议巡检时间: {suggestion.get('suggested_date')} ({suggestion.get('suggested_days')}天后)")
                print(f"⚠️ 紧急程度: {suggestion.get('urgency_level')}")
                print(f"🔧 重点关注设备: {', '.join(suggestion.get('focus_devices', []))}")
                print(f"💡 建议理由: {suggestion.get('reason')}")
                print(f"🏥 设备健康度: {summary.get('health_percentage')}%")
                print(f"⚠️ 问题设备数: {summary.get('problem_devices_count')}")
                print(f"🚨 近期告警数: {summary.get('recent_alerts_count')}")
                
                # 显示Token使用情况（如果有）
                token_usage = data.get('token_usage')
                if token_usage:
                    print(f"🎫 Token使用: {token_usage.get('total_tokens', 0)}")
                
                return True
            else:
                print(f"❌ 请求失败: {data.get('error')}")
                return False
        else:
            print(f"❌ HTTP错误: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ 测试异常: {e}")
        return False

def test_single_turbine_without_data():
    """测试不传递实时数据的单风机建议"""
    print("\n📊 测试无实时数据的单风机建议")
    print("=" * 50)
    
    turbine_id = "F01"
    
    try:
        print(f"🔄 为风机 {turbine_id} 生成巡检建议（仅数据库数据）...")
        
        response = requests.post(
            f'{BASE_URL}/ai-inspection-suggestion/{turbine_id}',
            headers=HEADERS,
            json={},  # 空请求体
            timeout=30
        )
        
        print(f"📊 状态码: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            
            if data.get('success'):
                suggestion = data.get('ai_suggestion', {})
                print(f"✅ 建议时间: {suggestion.get('suggested_date')}")
                print(f"⚠️ 紧急程度: {suggestion.get('urgency_level')}")
                print(f"💡 建议理由: {suggestion.get('reason')}")
                return True
            else:
                print(f"❌ 请求失败: {data.get('error')}")
                return False
        else:
            print(f"❌ HTTP错误: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ 测试异常: {e}")
        return False

def test_batch_suggestions():
    """测试批量巡检建议"""
    print("\n📊 测试批量巡检建议")
    print("=" * 50)
    
    # 测试多个风机
    turbine_ids = ["F01", "F02", "F03", "WT001"]
    
    test_data = {
        "turbine_ids": turbine_ids
    }
    
    try:
        print(f"🔄 为 {len(turbine_ids)} 个风机生成批量巡检建议...")
        start_time = time.time()
        
        response = requests.post(
            f'{BASE_URL}/ai-inspection-suggestion/batch',
            headers=HEADERS,
            json=test_data,
            timeout=30
        )
        
        end_time = time.time()
        response_time = end_time - start_time
        
        print(f"⏱️ 响应时间: {response_time:.2f}秒")
        print(f"📊 状态码: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            
            if data.get('success'):
                results = data.get('results', [])
                total_count = data.get('total_count', 0)
                success_count = data.get('success_count', 0)
                
                print(f"✅ 总数: {total_count}, 成功: {success_count}")
                print("\n详细结果:")
                
                for result in results:
                    turbine_id = result.get('turbine_id')
                    if result.get('success'):
                        suggestion = result.get('suggestion', {})
                        summary = result.get('summary', {})
                        
                        print(f"  📋 {turbine_id}:")
                        print(f"    📅 建议: {suggestion.get('suggested_days')}天后 ({suggestion.get('suggested_date')})")
                        print(f"    ⚠️ 紧急程度: {suggestion.get('urgency_level')}")
                        print(f"    🏥 健康度: {summary.get('health_percentage')}%")
                        print(f"    💡 理由: {suggestion.get('reason')}")
                    else:
                        print(f"  ❌ {turbine_id}: {result.get('error')}")
                
                return True
            else:
                print(f"❌ 批量请求失败: {data.get('error')}")
                return False
        else:
            print(f"❌ HTTP错误: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ 测试异常: {e}")
        return False

def test_invalid_turbine():
    """测试无效风机ID"""
    print("\n❌ 测试无效风机ID")
    print("=" * 50)
    
    invalid_turbine_id = "INVALID_TURBINE"
    
    try:
        response = requests.post(
            f'{BASE_URL}/ai-inspection-suggestion/{invalid_turbine_id}',
            headers=HEADERS,
            json={},
            timeout=10
        )
        
        print(f"📊 状态码: {response.status_code}")
        
        if response.status_code == 404:
            print(f"✅ 正确返回404错误")
            data = response.json()
            print(f"💬 错误信息: {data.get('error')}")
            return True
        else:
            print(f"❌ 预期404但得到: {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ 测试异常: {e}")
        return False

def test_performance():
    """性能测试"""
    print("\n⚡ 性能测试")
    print("=" * 50)
    
    turbine_id = "F01"
    test_rounds = 3
    
    times = []
    
    for i in range(test_rounds):
        try:
            print(f"🔄 第 {i+1} 轮测试...")
            start_time = time.time()
            
            response = requests.post(
                f'{BASE_URL}/ai-inspection-suggestion/{turbine_id}',
                headers=HEADERS,
                json={},
                timeout=30
            )
            
            end_time = time.time()
            response_time = end_time - start_time
            times.append(response_time)
            
            print(f"  ⏱️ 响应时间: {response_time:.2f}秒")
            
            if response.status_code != 200:
                print(f"  ❌ 状态码: {response.status_code}")
            
        except Exception as e:
            print(f"  ❌ 异常: {e}")
    
    if times:
        avg_time = sum(times) / len(times)
        max_time = max(times)
        min_time = min(times)
        
        print(f"\n📊 性能统计:")
        print(f"  平均响应时间: {avg_time:.2f}秒")
        print(f"  最大响应时间: {max_time:.2f}秒")
        print(f"  最小响应时间: {min_time:.2f}秒")

def run_all_tests():
    """运行所有测试"""
    print("🚀 AI智能巡检建议接口测试开始")
    print("=" * 60)
    print(f"⏰ 测试时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    
    test_results = []
    
    # 执行各种测试
    tests = [
        ("服务健康检查", test_service_health),
        ("单风机AI建议（含实时数据）", test_single_turbine_suggestion),
        ("单风机建议（仅数据库数据）", test_single_turbine_without_data),
        ("批量巡检建议", test_batch_suggestions),
        ("无效风机ID测试", test_invalid_turbine),
    ]
    
    for test_name, test_func in tests:
        print(f"\n{'='*60}")
        try:
            result = test_func()
            test_results.append((test_name, result))
        except Exception as e:
            print(f"❌ {test_name} 执行异常: {e}")
            test_results.append((test_name, False))
    
    # 性能测试
    test_performance()
    
    # 总结测试结果
    print(f"\n{'='*60}")
    print("📋 测试结果总结")
    print("=" * 60)
    
    for test_name, result in test_results:
        status = "✅ 通过" if result else "❌ 失败"
        print(f"{status} {test_name}")
    
    passed = sum(1 for _, result in test_results if result)
    total = len(test_results)
    
    print(f"\n🎯 总体结果: {passed}/{total} 测试通过")
    
    if passed == total:
        print("🎉 所有测试通过！AI智能巡检建议接口运行正常。")
    else:
        print("⚠️ 部分测试失败，请检查相关功能。")

def display_usage():
    """显示使用说明"""
    print("\n📖 AI智能巡检建议API使用说明")
    print("=" * 60)
    
    usage_info = [
        "🔍 单风机巡检建议:",
        "   POST /api/ai-inspection-suggestion/{turbine_id}",
        "   可选传递 status_data 获得更准确的建议",
        "",
        "📊 批量巡检建议:",
        "   POST /api/ai-inspection-suggestion/batch",
        "   Body: {'turbine_ids': ['F01', 'F02', ...]}",
        "",
        "🏥 服务健康检查:",
        "   GET /api/ai-inspection-suggestion/health",
        "",
        "💡 建议返回格式:",
        "   - suggested_days: 建议天数",
        "   - urgency_level: 紧急程度（低/中/高/紧急）",
        "   - focus_devices: 重点关注设备列表",
        "   - reason: 建议理由",
        "   - suggested_date: 具体建议日期",
        "",
        "🎯 使用场景:",
        "   1. 风机状态监控页面集成巡检建议",
        "   2. 巡检计划管理系统",
        "   3. 运维决策支持",
        "   4. 预防性维护规划",
    ]
    
    for line in usage_info:
        print(line)

if __name__ == '__main__':
    try:
        run_all_tests()
        display_usage()
    except KeyboardInterrupt:
        print("\n\n⏹️ 测试被用户中断")
    except Exception as e:
        print(f"\n\n❌ 测试执行异常: {e}") 