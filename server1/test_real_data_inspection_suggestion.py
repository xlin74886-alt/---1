#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
基于真实数据库数据的AI智能巡检建议测试脚本
使用wind_turbines和alerts表的真实数据进行测试
"""

import requests
import json
import time
from datetime import datetime, date
from collections import defaultdict

# 配置
BASE_URL = 'http://127.0.0.1:5000/api'
HEADERS = {'Content-Type': 'application/json'}

# 真实数据库中的风机列表
REAL_TURBINES = [
    'F01', 'F02', 'F03', 'F04', 'F05', 'F06', 'F07', 'F08', 'F09', 'F10',
    'F11', 'F12', 'F13', 'F14', 'F15', 'F16', 'F17', 'F18', 'F19', 'F20'
]

# 数据库中的真实数据（用于验证AI建议的准确性）
TURBINE_DATA = {
    'F01': {'last_inspection': '2025-07-10', 'difficulty': '低', 'failure_rate': 2.35, 'recent_alerts': 1},
    'F02': {'last_inspection': '2024-06-02', 'difficulty': '中', 'failure_rate': 1.45, 'recent_alerts': 0},
    'F03': {'last_inspection': '2024-06-03', 'difficulty': '高', 'failure_rate': 3.67, 'recent_alerts': 1}, # 紧急告警
    'F04': {'last_inspection': '2024-06-04', 'difficulty': '低', 'failure_rate': 2.89, 'recent_alerts': 1},
    'F05': {'last_inspection': '2024-06-05', 'difficulty': '中', 'failure_rate': 1.23, 'recent_alerts': 0},
    'F06': {'last_inspection': '2025-07-10', 'difficulty': '高', 'failure_rate': 4.56, 'recent_alerts': 0},
    'F07': {'last_inspection': '2024-06-07', 'difficulty': '低', 'failure_rate': 2.78, 'recent_alerts': 0},
    'F08': {'last_inspection': '2024-06-08', 'difficulty': '中', 'failure_rate': 1.89, 'recent_alerts': 1},
    'F09': {'last_inspection': '2024-06-09', 'difficulty': '高', 'failure_rate': 3.45, 'recent_alerts': 0},
    'F10': {'last_inspection': '2024-06-10', 'difficulty': '低', 'failure_rate': 2.12, 'recent_alerts': 0},
    'F11': {'last_inspection': '2024-06-11', 'difficulty': '中', 'failure_rate': 1.56, 'recent_alerts': 0},
    'F12': {'last_inspection': '2024-06-12', 'difficulty': '高', 'failure_rate': 3.89, 'recent_alerts': 1}, # 重要告警
    'F13': {'last_inspection': '2024-06-13', 'difficulty': '低', 'failure_rate': 2.45, 'recent_alerts': 0},
    'F14': {'last_inspection': '2024-06-14', 'difficulty': '中', 'failure_rate': 1.34, 'recent_alerts': 0},
    'F15': {'last_inspection': '2024-06-15', 'difficulty': '高', 'failure_rate': 4.12, 'recent_alerts': 1},
    'F16': {'last_inspection': '2024-06-16', 'difficulty': '低', 'failure_rate': 2.67, 'recent_alerts': 0},
    'F17': {'last_inspection': '2024-06-17', 'difficulty': '中', 'failure_rate': 1.78, 'recent_alerts': 0},
    'F18': {'last_inspection': '2024-06-18', 'difficulty': '高', 'failure_rate': 3.56, 'recent_alerts': 1}, # 紧急告警
    'F19': {'last_inspection': '2024-06-19', 'difficulty': '低', 'failure_rate': 2.23, 'recent_alerts': 0},
    'F20': {'last_inspection': '2024-06-20', 'difficulty': '中', 'failure_rate': 1.89, 'recent_alerts': 0}
}

# 关键风机（有未解决告警的）
CRITICAL_TURBINES = ['F03', 'F12', 'F18']

def calculate_days_since_inspection(last_inspection_str):
    """计算距离上次巡检的天数"""
    try:
        last_date = datetime.strptime(last_inspection_str, '%Y-%m-%d').date()
        today = date.today()
        return (today - last_date).days
    except:
        return None

def test_critical_turbines():
    """测试有紧急告警的风机"""
    print("\n🚨 测试关键风机（有未解决告警）")
    print("=" * 60)
    
    results = {}
    
    for turbine_id in CRITICAL_TURBINES:
        print(f"\n🔍 测试风机 {turbine_id}")
        print("-" * 30)
        
        turbine_info = TURBINE_DATA[turbine_id]
        days_since = calculate_days_since_inspection(turbine_info['last_inspection'])
        
        print(f"📊 风机信息:")
        print(f"  上次巡检: {turbine_info['last_inspection']} ({days_since}天前)")
        print(f"  故障率: {turbine_info['failure_rate']}%")
        print(f"  巡检难度: {turbine_info['difficulty']}")
        print(f"  近期告警: {turbine_info['recent_alerts']}条")
        
        try:
            response = requests.post(
                f'{BASE_URL}/ai-inspection-suggestion/{turbine_id}',
                headers=HEADERS,
                json={},
                timeout=30
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success'):
                    suggestion = data.get('ai_suggestion', {})
                    summary = data.get('data_summary', {})
                    
                    print(f"✅ AI建议:")
                    print(f"  建议时间: {suggestion.get('suggested_days')}天后 ({suggestion.get('suggested_date')})")
                    print(f"  紧急程度: {suggestion.get('urgency_level')}")
                    print(f"  重点设备: {', '.join(suggestion.get('focus_devices', []))}")
                    print(f"  建议理由: {suggestion.get('reason')}")
                    print(f"  建议类型: {data.get('suggestion_type')}")
                    
                    # 验证建议合理性
                    suggested_days = suggestion.get('suggested_days', 30)
                    urgency = suggestion.get('urgency_level', '中')
                    
                    # 评估建议是否合理
                    is_reasonable = True
                    if days_since > 365 and suggested_days > 14:  # 超过一年未巡检应该紧急
                        is_reasonable = False
                    if turbine_info['failure_rate'] > 3.5 and suggested_days > 21:  # 高故障率应该频繁巡检
                        is_reasonable = False
                    if turbine_info['recent_alerts'] > 0 and suggested_days > 14:  # 有告警应该尽快巡检
                        is_reasonable = False
                    
                    print(f"🎯 建议合理性: {'✅ 合理' if is_reasonable else '⚠️ 可能不合理'}")
                    
                    results[turbine_id] = {
                        'success': True,
                        'suggested_days': suggested_days,
                        'urgency': urgency,
                        'reasonable': is_reasonable,
                        'days_since': days_since
                    }
                else:
                    print(f"❌ 获取建议失败: {data.get('error')}")
                    results[turbine_id] = {'success': False, 'error': data.get('error')}
            else:
                print(f"❌ HTTP错误: {response.status_code}")
                results[turbine_id] = {'success': False, 'error': f'HTTP {response.status_code}'}
                
        except Exception as e:
            print(f"❌ 请求异常: {e}")
            results[turbine_id] = {'success': False, 'error': str(e)}
    
    return results

def test_long_overdue_turbines():
    """测试长期未巡检的风机"""
    print("\n⏰ 测试长期未巡检风机")
    print("=" * 60)
    
    # 找出超过300天未巡检的风机
    overdue_turbines = []
    for turbine_id, info in TURBINE_DATA.items():
        days_since = calculate_days_since_inspection(info['last_inspection'])
        if days_since and days_since > 300:
            overdue_turbines.append((turbine_id, days_since))
    
    overdue_turbines.sort(key=lambda x: x[1], reverse=True)  # 按天数倒序
    
    print(f"发现 {len(overdue_turbines)} 个长期未巡检风机:")
    for turbine_id, days in overdue_turbines:
        print(f"  {turbine_id}: {days}天前")
    
    results = {}
    
    # 测试前5个最久未巡检的风机
    for turbine_id, days_since in overdue_turbines[:5]:
        print(f"\n🔍 测试风机 {turbine_id} (上次巡检: {days_since}天前)")
        
        try:
            response = requests.post(
                f'{BASE_URL}/ai-inspection-suggestion/{turbine_id}',
                headers=HEADERS,
                json={},
                timeout=30
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success'):
                    suggestion = data.get('ai_suggestion', {})
                    suggested_days = suggestion.get('suggested_days', 30)
                    urgency = suggestion.get('urgency_level', '中')
                    
                    print(f"  建议: {suggested_days}天后巡检，紧急程度: {urgency}")
                    
                    # 长期未巡检的风机应该建议尽快巡检
                    is_urgent_enough = suggested_days <= 14 and urgency in ['高', '紧急']
                    print(f"  评估: {'✅ 建议合理' if is_urgent_enough else '⚠️ 应该更紧急'}")
                    
                    results[turbine_id] = {
                        'success': True,
                        'suggested_days': suggested_days,
                        'urgency': urgency,
                        'days_since': days_since,
                        'urgent_enough': is_urgent_enough
                    }
                else:
                    print(f"  ❌ 失败: {data.get('error')}")
                    results[turbine_id] = {'success': False}
            else:
                print(f"  ❌ HTTP错误: {response.status_code}")
                results[turbine_id] = {'success': False}
                
        except Exception as e:
            print(f"  ❌ 异常: {e}")
            results[turbine_id] = {'success': False}
    
    return results

def test_recent_inspected_turbines():
    """测试最近已巡检的风机"""
    print("\n✅ 测试最近已巡检风机")
    print("=" * 60)
    
    # 找出最近巡检的风机
    recent_turbines = []
    for turbine_id, info in TURBINE_DATA.items():
        days_since = calculate_days_since_inspection(info['last_inspection'])
        if days_since and days_since < 30:  # 30天内巡检过的
            recent_turbines.append((turbine_id, days_since))
    
    recent_turbines.sort(key=lambda x: x[1])  # 按天数升序
    
    print(f"发现 {len(recent_turbines)} 个最近已巡检风机:")
    for turbine_id, days in recent_turbines:
        print(f"  {turbine_id}: {days}天前")
    
    results = {}
    
    for turbine_id, days_since in recent_turbines:
        print(f"\n🔍 测试风机 {turbine_id} (上次巡检: {days_since}天前)")
        
        try:
            response = requests.post(
                f'{BASE_URL}/ai-inspection-suggestion/{turbine_id}',
                headers=HEADERS,
                json={},
                timeout=30
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success'):
                    suggestion = data.get('ai_suggestion', {})
                    suggested_days = suggestion.get('suggested_days', 30)
                    urgency = suggestion.get('urgency_level', '中')
                    
                    print(f"  建议: {suggested_days}天后巡检，紧急程度: {urgency}")
                    
                    # 最近巡检过的风机应该建议较晚的下次巡检时间
                    is_appropriate = suggested_days >= 21 and urgency in ['低', '中']
                    print(f"  评估: {'✅ 建议合理' if is_appropriate else '⚠️ 可能过于频繁'}")
                    
                    results[turbine_id] = {
                        'success': True,
                        'suggested_days': suggested_days,
                        'urgency': urgency,
                        'days_since': days_since,
                        'appropriate': is_appropriate
                    }
                else:
                    print(f"  ❌ 失败: {data.get('error')}")
                    results[turbine_id] = {'success': False}
            else:
                print(f"  ❌ HTTP错误: {response.status_code}")
                results[turbine_id] = {'success': False}
                
        except Exception as e:
            print(f"  ❌ 异常: {e}")
            results[turbine_id] = {'success': False}
    
    return results

def test_batch_all_turbines():
    """批量测试所有20个风机"""
    print("\n📊 批量测试所有20个风机")
    print("=" * 60)
    
    try:
        response = requests.post(
            f'{BASE_URL}/ai-inspection-suggestion/batch',
            headers=HEADERS,
            json={'turbine_ids': REAL_TURBINES},
            timeout=60
        )
        
        if response.status_code == 200:
            data = response.json()
            if data.get('success'):
                results = data.get('results', [])
                total_count = data.get('total_count', 0)
                success_count = data.get('success_count', 0)
                
                print(f"✅ 批量处理结果: {success_count}/{total_count} 成功")
                
                # 分析结果
                urgency_stats = defaultdict(int)
                days_stats = []
                
                print(f"\n📋 详细结果:")
                for result in results:
                    turbine_id = result.get('turbine_id')
                    if result.get('success'):
                        suggestion = result.get('suggestion', {})
                        summary = result.get('summary', {})
                        
                        suggested_days = suggestion.get('suggested_days', 0)
                        urgency = suggestion.get('urgency_level', '未知')
                        
                        urgency_stats[urgency] += 1
                        days_stats.append(suggested_days)
                        
                        # 获取风机真实信息用于对比
                        real_info = TURBINE_DATA.get(turbine_id, {})
                        days_since = calculate_days_since_inspection(real_info.get('last_inspection', ''))
                        
                        print(f"  {turbine_id}: {suggested_days}天后 ({urgency}) [实际{days_since}天未检]")
                    else:
                        print(f"  {turbine_id}: 失败 - {result.get('error')}")
                
                # 统计分析
                print(f"\n📈 统计分析:")
                print(f"  紧急程度分布:")
                for urgency, count in urgency_stats.items():
                    print(f"    {urgency}: {count}个")
                
                if days_stats:
                    avg_days = sum(days_stats) / len(days_stats)
                    print(f"  平均建议天数: {avg_days:.1f}天")
                    print(f"  建议天数范围: {min(days_stats)}-{max(days_stats)}天")
                
                return True
            else:
                print(f"❌ 批量请求失败: {data.get('error')}")
                return False
        else:
            print(f"❌ HTTP错误: {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ 请求异常: {e}")
        return False

def analyze_ai_recommendations():
    """分析AI建议的合理性"""
    print("\n🧠 AI建议合理性分析")
    print("=" * 60)
    
    # 测试不同类型的风机
    test_cases = [
        ('F03', '高故障率+紧急告警+长期未检'),
        ('F18', '高故障率+紧急告警+长期未检'),
        ('F12', '高故障率+重要告警+长期未检'),
        ('F01', '中等故障率+已解决告警+最近已检'),
        ('F06', '最高故障率+无告警+最近已检'),
        ('F05', '最低故障率+无告警+长期未检')
    ]
    
    for turbine_id, description in test_cases:
        print(f"\n🔍 {turbine_id} ({description})")
        print("-" * 40)
        
        real_info = TURBINE_DATA[turbine_id]
        days_since = calculate_days_since_inspection(real_info['last_inspection'])
        
        print(f"实际情况: 故障率{real_info['failure_rate']}%, {days_since}天未检, {real_info['recent_alerts']}个告警")
        
        try:
            response = requests.post(
                f'{BASE_URL}/ai-inspection-suggestion/{turbine_id}',
                headers=HEADERS,
                json={},
                timeout=30
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success'):
                    suggestion = data.get('ai_suggestion', {})
                    print(f"AI建议: {suggestion.get('suggested_days')}天后, {suggestion.get('urgency_level')}, {suggestion.get('reason')}")
                    
                    # 评估建议合理性
                    expected_urgency = 'unknown'
                    if 'F03' in turbine_id or 'F18' in turbine_id:
                        expected_urgency = '紧急'
                    elif 'F12' in turbine_id:
                        expected_urgency = '高'
                    elif 'F01' in turbine_id or 'F06' in turbine_id:
                        expected_urgency = '中'
                    
                    actual_urgency = suggestion.get('urgency_level')
                    print(f"期望紧急度: {expected_urgency}, 实际: {actual_urgency}")
                    
                else:
                    print(f"❌ 失败: {data.get('error')}")
            else:
                print(f"❌ HTTP错误: {response.status_code}")
                
        except Exception as e:
            print(f"❌ 异常: {e}")

def run_comprehensive_test():
    """运行综合测试"""
    print("🚀 基于真实数据的AI智能巡检建议综合测试")
    print("=" * 80)
    print(f"⏰ 测试时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print(f"📊 测试数据: 20个风机，8条告警记录")
    
    # 执行各项测试
    tests = [
        ("关键风机测试", test_critical_turbines),
        ("长期未巡检风机测试", test_long_overdue_turbines),
        ("最近已巡检风机测试", test_recent_inspected_turbines),
        ("批量测试所有风机", test_batch_all_turbines),
        ("AI建议合理性分析", analyze_ai_recommendations)
    ]
    
    test_results = []
    
    for test_name, test_func in tests:
        print(f"\n{'='*80}")
        print(f"执行: {test_name}")
        try:
            result = test_func()
            test_results.append((test_name, True))
            print(f"✅ {test_name} 完成")
        except Exception as e:
            print(f"❌ {test_name} 异常: {e}")
            test_results.append((test_name, False))
    
    # 总结
    print(f"\n{'='*80}")
    print("📋 测试总结")
    print("=" * 80)
    
    for test_name, success in test_results:
        status = "✅ 完成" if success else "❌ 失败"
        print(f"{status} {test_name}")
    
    print(f"\n🎯 基于真实数据的AI巡检建议测试完成")
    print("💡 建议根据测试结果优化AI算法参数")

if __name__ == '__main__':
    try:
        run_comprehensive_test()
    except KeyboardInterrupt:
        print("\n\n⏹️ 测试被用户中断")
    except Exception as e:
        print(f"\n\n❌ 测试执行异常: {e}") 