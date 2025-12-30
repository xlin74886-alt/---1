#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
测试Flask API层面的警告创建错误
"""

import requests
import json
from datetime import datetime

def test_api_with_different_data():
    """用不同的数据测试API"""
    base_url = "http://127.0.0.1:5000/api"
    
    # 测试不同的警告数据
    test_cases = [
        {
            'name': '基础测试 - 原有类型',
            'data': {
                'turbine_id': 'F01',
                'alert_type': '风机故障',  # 原有的枚举值
                'alert_level': '重要',
                'alert_time': '2025-01-19 10:00:00',
                'description': '测试原有类型'
            }
        },
        {
            'name': '新类型测试 - 设备故障',
            'data': {
                'turbine_id': 'F01',
                'alert_type': '设备故障',  # 新的枚举值
                'alert_level': '紧急',
                'alert_time': '2025-01-19 10:01:00',
                'description': '测试新类型'
            }
        },
        {
            'name': '简化测试 - 最少字段',
            'data': {
                'turbine_id': 'F01',
                'alert_type': '振动异常',
                'alert_time': '2025-01-19 10:02:00'
            }
        }
    ]
    
    for test_case in test_cases:
        print(f"\n🧪 {test_case['name']}")
        print(f"数据: {json.dumps(test_case['data'], ensure_ascii=False)}")
        
        try:
            response = requests.post(
                f"{base_url}/alerts",
                json=test_case['data'],
                timeout=10
            )
            
            print(f"状态码: {response.status_code}")
            
            if response.status_code == 201:
                print("✅ 成功!")
                result = response.json()
                print(f"创建的ID: {result.get('alert', {}).get('id')}")
            else:
                print(f"❌ 失败: {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"错误信息: {json.dumps(error_data, ensure_ascii=False)}")
                except:
                    print(f"错误文本: {response.text}")
                    
        except Exception as e:
            print(f"❌ 请求异常: {e}")

def test_flask_app_health():
    """测试Flask应用健康状态"""
    base_url = "http://127.0.0.1:5000"
    
    print("🔍 检查Flask应用状态...")
    
    try:
        # 测试健康检查接口
        response = requests.get(f"{base_url}/api/health", timeout=5)
        if response.status_code == 200:
            print("✅ Flask应用运行正常")
        else:
            print(f"⚠️ 健康检查返回: {response.status_code}")
            
        # 测试获取现有警告
        response = requests.get(f"{base_url}/api/alerts", timeout=5)
        if response.status_code == 200:
            data = response.json()
            print(f"✅ 获取警告列表成功，共 {data.get('count', 0)} 条记录")
        else:
            print(f"❌ 获取警告列表失败: {response.status_code}")
            
    except Exception as e:
        print(f"❌ Flask应用连接失败: {e}")

def check_server_logs():
    """给出查看服务器日志的建议"""
    print("\n📋 服务器日志调试建议:")
    print("1. 查看Flask控制台输出中的详细错误信息")
    print("2. 检查是否有Python异常堆栈跟踪")
    print("3. 确认数据库连接是否正常")
    print("4. 检查models.py中的Alerts模型定义")

if __name__ == "__main__":
    print("🌪 Flask API警告创建调试")
    print("=" * 50)
    
    test_flask_app_health()
    test_api_with_different_data()
    check_server_logs() 