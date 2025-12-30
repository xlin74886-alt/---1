#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
风机控制API测试脚本
"""

import requests
import json
import time

# API基础URL
BASE_URL = 'http://localhost:5000/api'

def test_turbine_control():
    """测试风机控制接口"""
    print("=== 风机控制API测试 ===")
    
    # 测试数据
    test_cases = [
        {'turbine_id': 'F01', 'action': 'start', 'description': '启动风机F01'},
        {'turbine_id': 'F02', 'action': 'stop', 'description': '停止风机F02'},
        {'turbine_id': 'F03', 'action': 'standby', 'description': '风机F03待机'},
        {'turbine_id': 'F04', 'action': 'fault', 'description': '风机F04故障'},
        {'turbine_id': 'INVALID', 'action': 'start', 'description': '测试无效风机ID'},
        {'turbine_id': 'F01', 'action': 'invalid', 'description': '测试无效动作'}
    ]
    
    for i, test_case in enumerate(test_cases, 1):
        print(f"\n--- 测试 {i}: {test_case['description']} ---")
        
        try:
            response = requests.post(
                f'{BASE_URL}/turbine-status/control',
                json={
                    'turbine_id': test_case['turbine_id'],
                    'action': test_case['action']
                },
                timeout=10
            )
            
            print(f"状态码: {response.status_code}")
            print(f"响应内容: {response.text}")
            
            if response.status_code == 200:
                print("✅ 测试通过")
            elif response.status_code in [400, 404]:
                print("⚠️ 预期错误（正常）")
            else:
                print("❌ 意外错误")
                
        except requests.exceptions.RequestException as e:
            print(f"❌ 请求失败: {e}")
        
        # 添加延迟避免请求过快
        time.sleep(0.5)

def test_get_latest_status():
    """测试获取最新状态接口"""
    print("\n=== 获取最新状态API测试 ===")
    
    # 测试获取风机最新状态
    turbine_ids = ['F01', 'F02', 'F03', 999]  # 包含一个无效ID
    
    for turbine_id in turbine_ids:
        print(f"\n--- 获取风机 {turbine_id} 最新状态 ---")
        
        try:
            response = requests.get(
                f'{BASE_URL}/turbine-status/latest/{turbine_id}',
                timeout=10
            )
            
            print(f"状态码: {response.status_code}")
            print(f"响应内容: {response.text}")
            
            if response.status_code == 200:
                print("✅ 测试通过")
            elif response.status_code == 404:
                print("⚠️ 风机不存在（预期错误）")
            else:
                print("❌ 意外错误")
                
        except requests.exceptions.RequestException as e:
            print(f"❌ 请求失败: {e}")
        
        time.sleep(0.5)

def main():
    """主函数"""
    print("开始测试风机控制API...")
    print(f"测试目标: {BASE_URL}")
    
    # 等待服务器启动
    print("\n等待服务器准备就绪...")
    time.sleep(2)
    
    try:
        # 测试服务器连接
        response = requests.get(f'{BASE_URL}/health', timeout=5)
        if response.status_code == 200:
            print("✅ 服务器连接正常")
        else:
            print(f"⚠️ 服务器响应异常: {response.status_code}")
    except requests.exceptions.RequestException as e:
        print(f"❌ 无法连接到服务器: {e}")
        return
    
    # 执行测试
    test_turbine_control()
    test_get_latest_status()
    
    print("\n=== 测试完成 ===")

if __name__ == '__main__':
    main()