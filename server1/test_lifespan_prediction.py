"""
寿命预测API测试脚本
测试集成后的寿命预测功能
"""

import requests
import json
import numpy as np
import time
from datetime import datetime

# API基础URL
BASE_URL = "http://127.0.0.1:5000/api/lifespan-prediction"

def test_health_check():
    """测试健康检查接口"""
    print("=" * 50)
    print("🔍 测试健康检查接口")
    print("=" * 50)
    
    try:
        response = requests.get(f"{BASE_URL}/health")
        print(f"状态码: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print("✅ 健康检查成功")
            print(f"服务状态: {data.get('status', 'unknown')}")
            print(f"模型已加载: {data.get('model_loaded', False)}")
            print(f"运行设备: {data.get('device', 'unknown')}")
            print(f"KAN可用: {data.get('kan_available', False)}")
            print(f"可用接口: {list(data.get('endpoints', {}).keys())}")
        else:
            print(f"❌ 健康检查失败: {response.text}")
        
        return response.status_code == 200
        
    except Exception as e:
        print(f"❌ 健康检查出错: {e}")
        return False

def test_model_info():
    """测试模型信息接口"""
    print("\n" + "=" * 50)
    print("📋 测试模型信息接口")
    print("=" * 50)
    
    try:
        response = requests.get(f"{BASE_URL}/model-info")
        print(f"状态码: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print("✅ 获取模型信息成功")
            model_info = data.get('model_info', {})
            
            print(f"模型类型: {model_info.get('model_type', 'unknown')}")
            print(f"模型路径: {model_info.get('model_path', 'unknown')}")
            print(f"输入要求: {model_info.get('input_requirements', {})}")
            print(f"模型参数: {model_info.get('model_parameters', {})}")
            
        else:
            print(f"❌ 获取模型信息失败: {response.text}")
            
        return response.status_code == 200
        
    except Exception as e:
        print(f"❌ 获取模型信息出错: {e}")
        return False

def test_single_prediction():
    """测试单个序列预测"""
    print("\n" + "=" * 50)
    print("🎯 测试单个序列预测接口")
    print("=" * 50)
    
    try:
        # 生成测试数据 - 2560长度的随机序列
        test_data = np.random.normal(0, 1, 2560).tolist()
        
        # 构建请求数据
        request_data = {
            "data": test_data,
            "bearing_id": "B001", 
            "timestamp": datetime.now().isoformat()
        }
        
        print(f"发送数据长度: {len(test_data)}")
        print("开始预测...")
        
        start_time = time.time()
        response = requests.post(
            f"{BASE_URL}/predict",
            json=request_data,
            headers={'Content-Type': 'application/json'}
        )
        end_time = time.time()
        
        print(f"状态码: {response.status_code}")
        print(f"请求耗时: {end_time - start_time:.4f}秒")
        
        if response.status_code == 200:
            data = response.json()
            print("✅ 单个预测成功")
            
            # 预测结果
            prediction = data.get('prediction', {})
            print(f"预测寿命: {prediction.get('predicted_life', 0):.4f}")
            print(f"寿命百分比: {prediction.get('life_percentage', 0):.1f}%")
            print(f"健康状态: {prediction.get('health_status', 'unknown')}")
            print(f"健康等级: {prediction.get('health_level', 'unknown')}")
            print(f"紧急程度: {prediction.get('urgency', 'unknown')}")
            print(f"建议: {prediction.get('recommendation', 'unknown')}")
            
            # 数据分析
            analysis = data.get('data_analysis', {})
            print(f"原始数据长度: {analysis.get('original_length', 0)}")
            print(f"处理后长度: {analysis.get('processed_length', 0)}")
            print(f"处理时间: {data.get('processing_time', 0)}秒")
            
        else:
            print(f"❌ 单个预测失败: {response.text}")
            
        return response.status_code == 200
        
    except Exception as e:
        print(f"❌ 单个预测出错: {e}")
        return False

def test_batch_prediction():
    """测试批量预测"""
    print("\n" + "=" * 50)
    print("📊 测试批量预测接口")
    print("=" * 50)
    
    try:
        # 生成3个测试序列
        data_list = []
        for i in range(3):
            data = np.random.normal(0, 1, 2560).tolist()
            data_list.append(data)
        
        # 构建请求数据
        request_data = {
            "data_list": data_list,
            "bearing_ids": ["B001", "B002", "B003"],
            "batch_name": "test_batch_001"
        }
        
        print(f"发送序列数量: {len(data_list)}")
        print("开始批量预测...")
        
        start_time = time.time()
        response = requests.post(
            f"{BASE_URL}/predict-batch",
            json=request_data,
            headers={'Content-Type': 'application/json'}
        )
        end_time = time.time()
        
        print(f"状态码: {response.status_code}")
        print(f"请求耗时: {end_time - start_time:.4f}秒")
        
        if response.status_code == 200:
            data = response.json()
            print("✅ 批量预测成功")
            
            # 批量信息
            batch_info = data.get('batch_info', {})
            print(f"批次名称: {batch_info.get('batch_name', 'unknown')}")
            print(f"总序列数: {batch_info.get('total_sequences', 0)}")
            print(f"处理时间: {batch_info.get('processing_time', 0)}秒")
            
            # 汇总信息
            summary = data.get('summary', {})
            print(f"成功预测: {summary.get('successful', 0)}")
            print(f"失败预测: {summary.get('failed', 0)}")
            print(f"成功率: {summary.get('success_rate', 0)}%")
            
            # 显示每个预测结果
            results = data.get('results', [])
            print("\n预测结果详情:")
            for i, result in enumerate(results[:3]):  # 只显示前3个
                if result.get('success', False):
                    print(f"  序列{i+1}: 寿命{result.get('life_percentage', 0):.1f}% - {result.get('health_status', 'unknown')}")
                else:
                    print(f"  序列{i+1}: 预测失败 - {result.get('error', 'unknown')}")
                    
            # 批量统计
            batch_stats = data.get('batch_statistics', {})
            if batch_stats:
                print(f"\n批量统计:")
                print(f"  平均寿命: {batch_stats.get('mean_life', 0):.4f}")
                print(f"  寿命范围: {batch_stats.get('min_life', 0):.4f} - {batch_stats.get('max_life', 0):.4f}")
                    
        else:
            print(f"❌ 批量预测失败: {response.text}")
            
        return response.status_code == 200
        
    except Exception as e:
        print(f"❌ 批量预测出错: {e}")
        return False

def test_api_test_endpoint():
    """测试API测试接口"""
    print("\n" + "=" * 50)
    print("🧪 测试API测试接口")
    print("=" * 50)
    
    try:
        response = requests.get(f"{BASE_URL}/test")
        print(f"状态码: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print("✅ API测试成功")
            print(f"测试通过: {data.get('test_passed', False)}")
            print(f"消息: {data.get('message', 'unknown')}")
            
            test_info = data.get('test_info', {})
            print(f"测试结果: 寿命{test_info.get('life_percentage', 0):.1f}% - {test_info.get('health_status', 'unknown')}")
            print(f"处理时间: {test_info.get('processing_time', 0)}秒")
            print(f"运行设备: {test_info.get('device', 'unknown')}")
            
        else:
            print(f"❌ API测试失败: {response.text}")
            
        return response.status_code == 200
        
    except Exception as e:
        print(f"❌ API测试出错: {e}")
        return False

def test_health_trend_analysis():
    """测试健康趋势分析接口"""
    print("\n" + "=" * 50)
    print("📈 测试健康趋势分析接口")
    print("=" * 50)
    
    try:
        # 生成5个时序数据
        data_list = []
        timestamps = []
        
        for i in range(5):
            data = np.random.normal(0, 1, 2560).tolist()
            data_list.append(data)
            
            # 生成时间戳（间隔1小时）
            timestamp = datetime.now().replace(hour=i).isoformat()
            timestamps.append(timestamp)
        
        # 构建请求数据
        request_data = {
            "data_list": data_list,
            "timestamps": timestamps,
            "bearing_id": "B001"
        }
        
        print(f"分析序列数量: {len(data_list)}")
        print("开始趋势分析...")
        
        start_time = time.time()
        response = requests.post(
            f"{BASE_URL}/analyze-health-trend",
            json=request_data,
            headers={'Content-Type': 'application/json'}
        )
        end_time = time.time()
        
        print(f"状态码: {response.status_code}")
        print(f"请求耗时: {end_time - start_time:.4f}秒")
        
        if response.status_code == 200:
            data = response.json()
            print("✅ 趋势分析成功")
            
            trend_analysis = data.get('trend_analysis', {})
            trend_summary = trend_analysis.get('trend_summary', {})
            
            print(f"轴承ID: {trend_analysis.get('bearing_id', 'unknown')}")
            print(f"分析序列数: {trend_analysis.get('sequence_count', 0)}")
            print(f"主要健康状态: {trend_summary.get('dominant_health_status', 'unknown')}")
            print(f"平均寿命百分比: {trend_summary.get('average_life_percentage', 0):.1f}%")
            print(f"趋势方向: {trend_summary.get('trend_direction', 'unknown')}")
            
            life_range = trend_summary.get('life_range', {})
            print(f"寿命范围: {life_range.get('min', 0):.1f}% - {life_range.get('max', 0):.1f}%")
            
            health_distribution = trend_summary.get('health_distribution', {})
            print(f"健康状态分布: {health_distribution}")
            
        else:
            print(f"❌ 趋势分析失败: {response.text}")
            
        return response.status_code == 200
        
    except Exception as e:
        print(f"❌ 趋势分析出错: {e}")
        return False

def test_error_handling():
    """测试错误处理"""
    print("\n" + "=" * 50)
    print("⚠️ 测试错误处理")
    print("=" * 50)
    
    test_cases = [
        {
            "name": "缺少数据字段",
            "data": {"bearing_id": "B001"},
            "expected_code": 400
        },
        {
            "name": "数据长度错误",
            "data": {"data": [1, 2, 3]},  # 长度不足2560
            "expected_code": 400
        },
        {
            "name": "数据格式错误",
            "data": {"data": "invalid_data"},
            "expected_code": 400
        }
    ]
    
    passed_tests = 0
    
    for test_case in test_cases:
        print(f"\n测试: {test_case['name']}")
        
        try:
            response = requests.post(
                f"{BASE_URL}/predict",
                json=test_case['data'],
                headers={'Content-Type': 'application/json'}
            )
            
            if response.status_code == test_case['expected_code']:
                print(f"✅ 错误处理正确 (状态码: {response.status_code})")
                passed_tests += 1
            else:
                print(f"❌ 期望状态码 {test_case['expected_code']}, 实际 {response.status_code}")
                
        except Exception as e:
            print(f"❌ 测试出错: {e}")
    
    print(f"\n错误处理测试结果: {passed_tests}/{len(test_cases)} 通过")
    return passed_tests == len(test_cases)

def main():
    """主测试函数"""
    print("🚀 开始寿命预测API测试")
    print(f"测试时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    
    # 等待服务启动
    print("\n等待服务启动...")
    time.sleep(2)
    
    # 执行所有测试
    test_results = []
    
    test_results.append(("健康检查", test_health_check()))
    test_results.append(("模型信息", test_model_info()))
    test_results.append(("单个预测", test_single_prediction()))
    test_results.append(("批量预测", test_batch_prediction()))
    test_results.append(("API测试", test_api_test_endpoint()))
    test_results.append(("趋势分析", test_health_trend_analysis()))
    test_results.append(("错误处理", test_error_handling()))
    
    # 显示测试总结
    print("\n" + "=" * 60)
    print("📊 测试结果总结")
    print("=" * 60)
    
    passed = 0
    total = len(test_results)
    
    for test_name, result in test_results:
        status = "✅ 通过" if result else "❌ 失败"
        print(f"{test_name:15} : {status}")
        if result:
            passed += 1
    
    print(f"\n总体结果: {passed}/{total} 测试通过")
    
    if passed == total:
        print("🎉 所有测试都通过了！寿命预测API集成成功！")
    else:
        print("⚠️ 部分测试失败，请检查相关功能")
    
    return passed == total

if __name__ == "__main__":
    success = main()
    exit(0 if success else 1) 