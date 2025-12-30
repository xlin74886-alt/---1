#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
故障诊断API测试脚本
用于测试infer_api.py中的各个接口
"""

import requests
import json
import numpy as np
import time
import sys

# API服务地址
BASE_URL = "http://localhost:5000"

def test_health():
    """测试健康检查接口"""
    print("=" * 50)
    print("测试健康检查接口")
    print("=" * 50)
    
    try:
        response = requests.get(f"{BASE_URL}/health", timeout=10)
        result = response.json()
        
        print(f"状态码: {response.status_code}")
        print(f"响应内容: {json.dumps(result, indent=2, ensure_ascii=False)}")
        
        if response.status_code == 200 and result.get('status') == 'healthy':
            print("✓ 健康检查通过")
            return True
        else:
            print("✗ 健康检查失败")
            return False
            
    except requests.exceptions.RequestException as e:
        print(f"✗ 健康检查请求失败: {e}")
        return False

def test_model_info():
    """测试模型信息接口"""
    print("\n" + "=" * 50)
    print("测试模型信息接口")
    print("=" * 50)
    
    try:
        response = requests.get(f"{BASE_URL}/model_info", timeout=10)
        result = response.json()
        
        print(f"状态码: {response.status_code}")
        print(f"响应内容: {json.dumps(result, indent=2, ensure_ascii=False)}")
        
        if response.status_code == 200 and result.get('model_loaded'):
            print("✓ 模型信息获取成功")
            return True
        else:
            print("✗ 模型信息获取失败")
            return False
            
    except requests.exceptions.RequestException as e:
        print(f"✗ 模型信息请求失败: {e}")
        return False

def test_predict_single():
    """测试单次预测接口"""
    print("\n" + "=" * 50)
    print("测试单次预测接口")
    print("=" * 50)
    
    # 生成1024长度的测试数据
    test_data = np.random.randn(1024).tolist()
    payload = {"sequence": test_data}
    
    try:
        response = requests.post(
            f"{BASE_URL}/predict",
            json=payload,
            headers={'Content-Type': 'application/json'},
            timeout=30
        )
        result = response.json()
        
        print(f"状态码: {response.status_code}")
        print(f"输入数据长度: {len(test_data)}")
        print(f"数据范围: [{min(test_data):.4f}, {max(test_data):.4f}]")
        
        if response.status_code == 200 and result.get('success'):
            print("✓ 单次预测成功")
            print(f"预测结果: {result['prediction']['fault_type']}")
            print(f"置信度: {result['prediction']['confidence']:.4f}")
            print(f"可靠性: {result['prediction']['reliability_text']}")
            return True
        else:
            print("✗ 单次预测失败")
            print(f"错误信息: {result.get('error', '未知错误')}")
            return False
            
    except requests.exceptions.RequestException as e:
        print(f"✗ 单次预测请求失败: {e}")
        return False

def test_predict_batch():
    """测试批量预测接口"""
    print("\n" + "=" * 50)
    print("测试批量预测接口")
    print("=" * 50)
    
    # 生成3个1024长度的测试数据
    test_sequences = [
        np.random.randn(1024).tolist(),
        np.random.randn(1024).tolist(),
        np.random.randn(1024).tolist()
    ]
    payload = {"sequences": test_sequences}
    
    try:
        response = requests.post(
            f"{BASE_URL}/predict_batch",
            json=payload,
            headers={'Content-Type': 'application/json'},
            timeout=60
        )
        result = response.json()
        
        print(f"状态码: {response.status_code}")
        print(f"输入序列数量: {len(test_sequences)}")
        
        if response.status_code == 200 and result.get('success'):
            print("✓ 批量预测成功")
            print(f"处理序列数量: {result['total_processed']}")
            
            for i, res in enumerate(result['results']):
                if res.get('success'):
                    print(f"序列 {i+1}: {res['fault_type']} (置信度: {res['confidence']:.4f})")
                else:
                    print(f"序列 {i+1}: 失败 - {res.get('error', '未知错误')}")
            return True
        else:
            print("✗ 批量预测失败")
            print(f"错误信息: {result.get('error', '未知错误')}")
            return False
            
    except requests.exceptions.RequestException as e:
        print(f"✗ 批量预测请求失败: {e}")
        return False

def test_error_handling():
    """测试错误处理"""
    print("\n" + "=" * 50)
    print("测试错误处理")
    print("=" * 50)
    
    # 测试错误的数据长度
    print("测试错误的序列长度...")
    test_data = np.random.randn(512).tolist()  # 错误长度
    payload = {"sequence": test_data}
    
    try:
        response = requests.post(
            f"{BASE_URL}/predict",
            json=payload,
            headers={'Content-Type': 'application/json'},
            timeout=10
        )
        result = response.json()
        
        if response.status_code == 400 and not result.get('success'):
            print("✓ 错误处理正常 - 序列长度检查")
            print(f"错误信息: {result.get('message', '未知错误')}")
        else:
            print("✗ 错误处理异常")
            
    except requests.exceptions.RequestException as e:
        print(f"✗ 错误处理测试失败: {e}")

def test_invalid_endpoint():
    """测试无效端点"""
    print("\n测试无效端点...")
    
    try:
        response = requests.get(f"{BASE_URL}/invalid_endpoint", timeout=10)
        
        if response.status_code == 404:
            print("✓ 404错误处理正常")
        else:
            print(f"✗ 404错误处理异常: {response.status_code}")
            
    except requests.exceptions.RequestException as e:
        print(f"✗ 无效端点测试失败: {e}")

def main():
    """主函数"""
    print("故障诊断API测试")
    print("Python 3.9环境\n")
    
    print(f"测试目标: {BASE_URL}")
    print("请确保API服务已启动 (python infer_api.py)")
    
    # 等待用户确认
    try:
        input("\n按Enter键开始测试...")
    except KeyboardInterrupt:
        print("\n测试已取消")
        sys.exit(0)
    
    # 执行测试
    tests = [
        ("健康检查", test_health),
        ("模型信息", test_model_info),
        ("单次预测", test_predict_single),
        ("批量预测", test_predict_batch),
        ("错误处理", test_error_handling),
        ("无效端点", test_invalid_endpoint)
    ]
    
    passed = 0
    total = len(tests)
    
    start_time = time.time()
    
    for name, test_func in tests:
        try:
            if test_func():
                passed += 1
        except Exception as e:
            print(f"✗ {name}测试异常: {e}")
    
    end_time = time.time()
    
    # 输出测试结果
    print("\n" + "=" * 50)
    print("测试结果汇总")
    print("=" * 50)
    
    print(f"总测试数: {total}")
    print(f"通过测试: {passed}")
    print(f"失败测试: {total - passed}")
    print(f"成功率: {passed/total*100:.1f}%")
    print(f"测试耗时: {end_time - start_time:.2f}秒")
    
    if passed == total:
        print("\n✓ 所有测试通过！API服务运行正常")
        sys.exit(0)
    else:
        print(f"\n✗ {total - passed}个测试失败，请检查API服务")
        sys.exit(1)

if __name__ == "__main__":
    main() 