#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
风机功率预测快速测试脚本
快速验证API功能是否正常
"""

import requests
import json
from datetime import datetime

# 服务器配置
BASE_URL = 'http://127.0.0.1:5000/api'
HEADERS = {'Content-Type': 'application/json'}

def test_prediction_api():
    """快速测试功率预测API"""
    
    print("🚀 风机功率预测API快速测试")
    print("=" * 50)
    
    # 1. 健康检查
    print("\n1️⃣ 测试服务健康状态...")
    try:
        response = requests.get(f'{BASE_URL}/power-prediction/health', timeout=10)
        if response.status_code == 200:
            result = response.json()
            print(f"   ✅ 服务状态: {result.get('service_status')}")
            print(f"   📚 模型数量: {result.get('total_models', 0)}")
        else:
            print(f"   ❌ 健康检查失败: HTTP {response.status_code}")
            return
    except Exception as e:
        print(f"   ❌ 连接失败: {str(e)}")
        return
    
    # 2. 获取模型列表
    print("\n2️⃣ 获取可用模型...")
    try:
        response = requests.get(f'{BASE_URL}/power-prediction/models', timeout=10)
        if response.status_code == 200:
            result = response.json()
            models = result.get('models', [])
            print(f"   📋 发现 {len(models)} 个模型:")
            for model in models[:3]:  # 只显示前3个
                print(f"      • ID{model['model_id']}: {model['model_type']} (准确率: {model['score']})")
        else:
            print(f"   ❌ 获取模型失败: HTTP {response.status_code}")
    except Exception as e:
        print(f"   ❌ 获取模型异常: {str(e)}")
    
    # 3. 单点预测测试
    print("\n3️⃣ 测试单点功率预测...")
    test_data = {
        "windspeed": 8.5,
        "temperature": 15.0,
        "humidity": 65.0,
        "pressure": 1013.25,
        "winddirection": 270
    }
    
    try:
        response = requests.post(
            f'{BASE_URL}/power-prediction/predict',
            headers=HEADERS,
            json=test_data,
            timeout=30
        )
        
        if response.status_code == 200:
            result = response.json()
            if result.get('success'):
                prediction = result['prediction']
                model_info = result['model_info']
                print(f"   ✅ 预测成功!")
                print(f"      输入条件: 风速{test_data['windspeed']}m/s, 温度{test_data['temperature']}°C")
                print(f"      预测功率: {prediction} kW")
                print(f"      使用模型: {model_info['model_type']} (ID: {model_info['model_id']})")
            else:
                print(f"   ❌ 预测失败: {result.get('error')}")
        else:
            print(f"   ❌ 预测请求失败: HTTP {response.status_code}")
    except Exception as e:
        print(f"   ❌ 预测异常: {str(e)}")
    
    # 4. 批量预测测试
    print("\n4️⃣ 测试批量功率预测...")
    batch_data = {
        "data_points": [
            {
                "windspeed": 6.0,
                "temperature": 10.0,
                "humidity": 70.0,
                "pressure": 1015.0
            },
            {
                "windspeed": 9.5,
                "temperature": 18.0,
                "humidity": 60.0,
                "pressure": 1012.0,
                "winddirection": 180
            },
            {
                "windspeed": 12.0,
                "temperature": 22.0,
                "humidity": 55.0,
                "pressure": 1008.0,
                "winddirection": 225
            }
        ],
        "turbine_id": "F01"
    }
    
    try:
        response = requests.post(
            f'{BASE_URL}/power-prediction/batch-predict',
            headers=HEADERS,
            json=batch_data,
            timeout=60
        )
        
        if response.status_code == 200:
            result = response.json()
            if result.get('success'):
                summary = result['summary']
                results = result['results']
                
                print(f"   ✅ 批量预测成功!")
                print(f"      预测数据点: {summary['total_points']}")
                print(f"      成功预测: {summary['successful']}")
                print(f"      成功率: {summary['success_rate']}%")
                
                # 显示预测结果
                print(f"      预测结果:")
                for i, res in enumerate([r for r in results if r['success']][:3]):
                    input_data = batch_data['data_points'][res['index']]
                    print(f"        {i+1}. 风速{input_data['windspeed']}m/s → 功率{res['prediction']}kW")
            else:
                print(f"   ❌ 批量预测失败: {result.get('error')}")
        else:
            print(f"   ❌ 批量预测请求失败: HTTP {response.status_code}")
    except Exception as e:
        print(f"   ❌ 批量预测异常: {str(e)}")
    
    # 5. 错误处理测试
    print("\n5️⃣ 测试错误处理...")
    error_data = {"windspeed": 5.0}  # 缺少必需字段
    
    try:
        response = requests.post(
            f'{BASE_URL}/power-prediction/predict',
            headers=HEADERS,
            json=error_data,
            timeout=30
        )
        
        if response.status_code == 400:
            result = response.json()
            print(f"   ✅ 错误处理正常!")
            print(f"      错误信息: {result.get('error', 'Unknown error')}")
        else:
            print(f"   ⚠️ 错误处理异常: 期望400，实际{response.status_code}")
    except Exception as e:
        print(f"   ❌ 错误处理测试异常: {str(e)}")
    
    print("\n" + "=" * 50)
    print("🎯 快速测试完成!")
    print(f"⏰ 测试时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")

def main():
    """主函数"""
    test_prediction_api()

if __name__ == '__main__':
    main() 