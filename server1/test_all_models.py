"""
综合AI模型测试脚本
测试故障诊断和寿命预测所有功能
"""

import requests
import json
import numpy as np
import time
from datetime import datetime

# API基础URLs
FAULT_DIAGNOSIS_URL = "http://127.0.0.1:5000/api/fault-diagnosis"
LIFESPAN_PREDICTION_URL = "http://127.0.0.1:5000/api/lifespan-prediction"

def test_fault_diagnosis_basic():
    """测试故障诊断基本功能"""
    print("=" * 60)
    print("⚙️ 测试故障诊断模块")
    print("=" * 60)
    
    try:
        # 健康检查
        response = requests.get(f"{FAULT_DIAGNOSIS_URL}/health")
        if response.status_code != 200:
            print("❌ 故障诊断服务不可用")
            return False
        
        print("✅ 故障诊断服务运行正常")
        
        # 测试预测
        test_data = np.random.normal(0, 1, 1024).tolist()
        prediction_data = {
            "sequence": test_data,
            "turbine_id": "T001"
        }
        
        response = requests.post(
            f"{FAULT_DIAGNOSIS_URL}/predict",
            json=prediction_data,
            headers={'Content-Type': 'application/json'}
        )
        
        if response.status_code == 200:
            result = response.json()
            prediction = result['prediction']
            print(f"✅ 故障诊断预测成功: {prediction['fault_type']} (置信度: {prediction['confidence']:.3f})")
            return True
        else:
            print(f"❌ 故障诊断预测失败: {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ 故障诊断测试出错: {e}")
        return False

def test_lifespan_prediction_basic():
    """测试寿命预测基本功能"""
    print("\n" + "=" * 60)
    print("📊 测试寿命预测模块")
    print("=" * 60)
    
    try:
        # 健康检查
        response = requests.get(f"{LIFESPAN_PREDICTION_URL}/health")
        if response.status_code != 200:
            print("❌ 寿命预测服务不可用")
            return False
        
        print("✅ 寿命预测服务运行正常")
        
        # 测试预测
        test_data = np.random.normal(0, 1, 2560).tolist()
        prediction_data = {
            "data": test_data,
            "bearing_id": "B001"
        }
        
        response = requests.post(
            f"{LIFESPAN_PREDICTION_URL}/predict",
            json=prediction_data,
            headers={'Content-Type': 'application/json'}
        )
        
        if response.status_code == 200:
            result = response.json()
            prediction = result['prediction']
            print(f"✅ 寿命预测成功: {prediction['health_status']} (寿命: {prediction['life_percentage']:.1f}%)")
            return True
        else:
            print(f"❌ 寿命预测失败: {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ 寿命预测测试出错: {e}")
        return False

def test_integrated_analysis():
    """测试综合分析功能"""
    print("\n" + "=" * 60)
    print("🔄 测试综合分析功能")
    print("=" * 60)
    
    try:
        # 生成模拟轴承数据
        fault_data = np.random.normal(0, 1, 1024).tolist()  # 故障诊断数据
        lifespan_data = np.random.normal(0, 1, 2560).tolist()  # 寿命预测数据
        
        # 并行执行两个分析
        print("🔍 执行故障诊断...")
        fault_response = requests.post(
            f"{FAULT_DIAGNOSIS_URL}/predict",
            json={"sequence": fault_data, "turbine_id": "T001"},
            headers={'Content-Type': 'application/json'}
        )
        
        print("📊 执行寿命预测...")
        lifespan_response = requests.post(
            f"{LIFESPAN_PREDICTION_URL}/predict",
            json={"data": lifespan_data, "bearing_id": "B001"},
            headers={'Content-Type': 'application/json'}
        )
        
        # 分析结果
        if fault_response.status_code == 200 and lifespan_response.status_code == 200:
            fault_result = fault_response.json()
            lifespan_result = lifespan_response.json()
            
            # 故障诊断结果
            fault_prediction = fault_result['prediction']
            fault_type = fault_prediction['fault_type']
            fault_confidence = fault_prediction['confidence']
            fault_severity = fault_prediction['severity']
            
            # 寿命预测结果
            lifespan_prediction = lifespan_result['prediction']
            health_status = lifespan_prediction['health_status']
            life_percentage = lifespan_prediction['life_percentage']
            urgency = lifespan_prediction['urgency']
            
            print("\n📋 综合分析报告:")
            print(f"  故障状态: {fault_type} (置信度: {fault_confidence:.3f}, 严重程度: {fault_severity})")
            print(f"  健康状态: {health_status} (剩余寿命: {life_percentage:.1f}%, 紧急程度: {urgency})")
            
            # 综合评估
            if fault_severity in ['critical', 'warning'] or urgency in ['critical', 'high']:
                overall_status = "需要立即关注"
                status_color = "🔴"
            elif fault_severity == 'attention' or urgency == 'medium':
                overall_status = "需要监控"
                status_color = "🟡"
            else:
                overall_status = "状态良好"
                status_color = "🟢"
            
            print(f"  {status_color} 综合评估: {overall_status}")
            
            return True
        else:
            print("❌ 综合分析失败")
            return False
            
    except Exception as e:
        print(f"❌ 综合分析出错: {e}")
        return False

def test_batch_processing():
    """测试批量处理功能"""
    print("\n" + "=" * 60)
    print("📦 测试批量处理功能")
    print("=" * 60)
    
    try:
        # 故障诊断批量测试
        print("🔍 故障诊断批量测试...")
        fault_sequences = []
        for i in range(3):
            fault_sequences.append(np.random.normal(0, 1, 1024).tolist())
        
        fault_batch_data = {
            "sequences": fault_sequences,
            "turbine_ids": ["T001", "T002", "T003"],
            "batch_name": "test_batch"
        }
        
        fault_response = requests.post(
            f"{FAULT_DIAGNOSIS_URL}/predict-batch",
            json=fault_batch_data,
            headers={'Content-Type': 'application/json'}
        )
        
        # 寿命预测批量测试
        print("📊 寿命预测批量测试...")
        lifespan_data_list = []
        for i in range(3):
            lifespan_data_list.append(np.random.normal(0, 1, 2560).tolist())
        
        lifespan_batch_data = {
            "data_list": lifespan_data_list,
            "bearing_ids": ["B001", "B002", "B003"],
            "batch_name": "test_batch"
        }
        
        lifespan_response = requests.post(
            f"{LIFESPAN_PREDICTION_URL}/predict-batch",
            json=lifespan_batch_data,
            headers={'Content-Type': 'application/json'}
        )
        
        # 检查结果
        fault_success = fault_response.status_code == 200
        lifespan_success = lifespan_response.status_code == 200
        
        if fault_success:
            fault_summary = fault_response.json()['summary']
            print(f"✅ 故障诊断批量处理: {fault_summary['successful']}/{fault_summary['total_processed']} 成功")
        
        if lifespan_success:
            lifespan_summary = lifespan_response.json()['summary']
            print(f"✅ 寿命预测批量处理: {lifespan_summary['successful']}/{lifespan_summary['total_processed']} 成功")
        
        return fault_success and lifespan_success
        
    except Exception as e:
        print(f"❌ 批量处理测试出错: {e}")
        return False

def test_performance():
    """测试性能表现"""
    print("\n" + "=" * 60)
    print("⚡ 测试性能表现")
    print("=" * 60)
    
    try:
        # 故障诊断性能测试
        print("🔍 故障诊断性能测试...")
        fault_data = np.random.normal(0, 1, 1024).tolist()
        
        start_time = time.time()
        fault_response = requests.post(
            f"{FAULT_DIAGNOSIS_URL}/predict",
            json={"sequence": fault_data, "turbine_id": "T001"},
            headers={'Content-Type': 'application/json'}
        )
        fault_time = time.time() - start_time
        
        # 寿命预测性能测试
        print("📊 寿命预测性能测试...")
        lifespan_data = np.random.normal(0, 1, 2560).tolist()
        
        start_time = time.time()
        lifespan_response = requests.post(
            f"{LIFESPAN_PREDICTION_URL}/predict",
            json={"data": lifespan_data, "bearing_id": "B001"},
            headers={'Content-Type': 'application/json'}
        )
        lifespan_time = time.time() - start_time
        
        # 性能报告
        print(f"\n⏱️ 性能报告:")
        print(f"  故障诊断响应时间: {fault_time:.3f}秒")
        print(f"  寿命预测响应时间: {lifespan_time:.3f}秒")
        
        # 性能评估
        fault_fast = fault_time < 2.0  # 故障诊断应该在2秒内
        lifespan_fast = lifespan_time < 3.0  # 寿命预测应该在3秒内
        
        if fault_fast and lifespan_fast:
            print("✅ 性能表现良好")
            return True
        else:
            print("⚠️ 性能需要优化")
            return False
            
    except Exception as e:
        print(f"❌ 性能测试出错: {e}")
        return False

def main():
    """主测试函数"""
    print("🚀 综合AI模型测试")
    print(f"测试时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("测试范围: 故障诊断 + 寿命预测")
    
    # 等待服务启动
    print("\n等待服务启动...")
    time.sleep(2)
    
    # 执行所有测试
    test_results = []
    
    test_results.append(("故障诊断基础", test_fault_diagnosis_basic()))
    test_results.append(("寿命预测基础", test_lifespan_prediction_basic()))
    test_results.append(("综合分析", test_integrated_analysis()))
    test_results.append(("批量处理", test_batch_processing()))
    test_results.append(("性能测试", test_performance()))
    
    # 显示测试总结
    print("\n" + "=" * 80)
    print("📊 综合测试结果总结")
    print("=" * 80)
    
    passed = 0
    total = len(test_results)
    
    for test_name, result in test_results:
        status = "✅ 通过" if result else "❌ 失败"
        print(f"{test_name:15} : {status}")
        if result:
            passed += 1
    
    print(f"\n总体结果: {passed}/{total} 测试通过")
    
    if passed == total:
        print("🎉 所有AI模型都集成成功！系统可以投入使用！")
        print("\n🔧 可用服务:")
        print("  • 故障诊断API: http://127.0.0.1:5000/api/fault-diagnosis/")
        print("  • 寿命预测API: http://127.0.0.1:5000/api/lifespan-prediction/")
    else:
        print("⚠️ 部分测试失败，请检查相关功能")
    
    return passed == total

if __name__ == "__main__":
    success = main()
    exit(0 if success else 1) 