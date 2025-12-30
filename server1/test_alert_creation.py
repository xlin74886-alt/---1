#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
测试警告创建API - 调试脚本
"""

import requests
import json
from datetime import datetime

def test_alert_creation():
    """测试警告创建API"""
    base_url = "http://127.0.0.1:5000/api"
    
    # 测试数据
    test_alert = {
        'turbine_id': 'F01',
        'alert_type': '设备故障',
        'alert_level': '紧急',
        'alert_time': '2025-01-19 09:45:00',
        'description': '测试警告创建功能'
    }
    
    print("🧪 测试警告创建API")
    print(f"请求数据: {json.dumps(test_alert, ensure_ascii=False, indent=2)}")
    
    try:
        response = requests.post(
            f"{base_url}/alerts",
            json=test_alert,
            timeout=10
        )
        
        print(f"\n📊 响应状态码: {response.status_code}")
        print(f"📊 响应头: {dict(response.headers)}")
        
        try:
            response_data = response.json()
            print(f"📊 响应内容: {json.dumps(response_data, ensure_ascii=False, indent=2)}")
        except:
            print(f"📊 响应内容(文本): {response.text}")
            
        if response.status_code == 201:
            print("✅ 警告创建成功!")
        else:
            print(f"❌ 警告创建失败: {response.status_code}")
            
    except requests.exceptions.ConnectionError:
        print("❌ 连接失败: Flask服务器未运行")
    except requests.exceptions.Timeout:
        print("❌ 请求超时")
    except Exception as e:
        print(f"❌ 请求异常: {e}")

def test_turbine_status_check():
    """检查wind_turbine_status表中是否有F01的记录"""
    base_url = "http://127.0.0.1:5000/api"
    
    print("\n🔍 检查wind_turbine_status表中的数据")
    
    try:
        response = requests.get(f"{base_url}/turbine-status", timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            statuses = data.get('statuses', [])
            
            # 查找F01风机
            f01_found = False
            for status in statuses:
                if status.get('turbine_id') == 'F01':
                    f01_found = True
                    print(f"✅ 找到F01风机状态记录: {status}")
                    break
            
            if not f01_found:
                print("❌ 在wind_turbine_status表中未找到F01的记录")
                print("📋 当前表中的风机ID:")
                for status in statuses[:5]:  # 显示前5条
                    print(f"   - {status.get('turbine_id')}")
                if len(statuses) > 5:
                    print(f"   ... 还有 {len(statuses) - 5} 条记录")
        else:
            print(f"❌ 获取风机状态失败: {response.status_code}")
            
    except Exception as e:
        print(f"❌ 检查异常: {e}")

def check_foreign_key_constraint():
    """检查外键约束问题"""
    print("\n🔗 检查外键约束")
    print("数据库表alerts有外键约束:")
    print("CONSTRAINT `alerts_ibfk_1` FOREIGN KEY (`turbine_id`) REFERENCES `wind_turbine_status` (`turbine_id`)")
    print("这意味着创建警告时，turbine_id必须在wind_turbine_status表中存在")

if __name__ == "__main__":
    print("🌪 风力发电机警告创建调试工具")
    print("=" * 50)
    
    test_alert_creation()
    test_turbine_status_check()
    check_foreign_key_constraint()
    
    print("\n💡 可能的解决方案:")
    print("1. 如果F01在wind_turbine_status表中不存在，需要先创建状态记录")
    print("2. 或者删除alerts表的外键约束") 
    print("3. 检查turbine_id字段的数据类型是否匹配") 