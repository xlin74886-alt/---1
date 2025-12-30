#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
测试离线分析接口处理11.csv文件
"""

import requests
import json
import time

def test_offline_analysis_11csv():
    """测试离线分析接口处理11.csv"""
    print("🧪 测试离线分析接口处理11.csv...")
    
    # API端点
    url = "http://127.0.0.1:5000/api/offline-analysis/upload"
    
    # 准备文件和参数
    files = {'file': open('11.csv', 'rb')}
    data = {
        'model_id': 6,
        'analysis_type': 'prediction',
        'batch_size': 500  # 较小的批大小以避免超时
    }
    
    print(f"📁 上传文件: 11.csv")
    print(f"🔧 参数: {data}")
    
    try:
        # 发送请求
        print("🚀 开始上传和分析...")
        start_time = time.time()
        
        response = requests.post(url, files=files, data=data, timeout=300)  # 5分钟超时
        
        elapsed_time = time.time() - start_time
        print(f"⏱️ 处理耗时: {elapsed_time:.2f} 秒")
        
        if response.status_code == 200:
            result = response.json()
            
            if result['success']:
                print("✅ 离线分析成功！")
                
                # 打印文件信息
                file_info = result['file_info']
                print(f"📊 文件信息:")
                print(f"  - 文件名: {file_info['filename']}")
                print(f"  - 行数: {file_info['rows']}")
                print(f"  - 列数: {len(file_info['columns'])}")
                
                # 打印分析结果
                analysis_result = result['analysis_result']
                if 'statistics' in analysis_result:
                    stats = analysis_result['statistics']
                    print(f"📈 分析统计:")
                    print(f"  - 成功预测: {stats['successful_predictions']}")
                    print(f"  - 失败预测: {stats['failed_predictions']}")
                    print(f"  - 成功率: {stats['success_rate']:.2f}%")
                    
                    if 'predicted_power_stats' in stats:
                        power_stats = stats['predicted_power_stats']
                        print(f"📊 功率预测统计:")
                        print(f"  - 平均功率: {power_stats['mean']:.2f} kW")
                        print(f"  - 最小功率: {power_stats['min']:.2f} kW")
                        print(f"  - 最大功率: {power_stats['max']:.2f} kW")
                        print(f"  - 总功率: {power_stats['total']:.2f} kW")
                    
                    if 'accuracy_metrics' in stats:
                        accuracy = stats['accuracy_metrics']
                        print(f"🎯 准确性指标:")
                        print(f"  - MAE: {accuracy['mae']:.2f} kW")
                        print(f"  - RMSE: {accuracy['rmse']:.2f} kW")
                        print(f"  - MAPE: {accuracy['mape']:.2f}%")
                        print(f"  - R²: {accuracy['r2_score']:.4f}")
                
                # 打印处理信息
                if 'processing_info' in analysis_result:
                    proc_info = analysis_result['processing_info']
                    print(f"⚙️ 处理信息:")
                    print(f"  - 总批次: {proc_info['total_batches']}")
                    print(f"  - 批大小: {proc_info['batch_size']}")
                    print(f"  - 预测数量: {proc_info['predictions_count']}")
                    print(f"  - 失败数量: {proc_info['failed_count']}")
                
                return True
                
            else:
                print(f"❌ 分析失败: {result.get('error', '未知错误')}")
                return False
        else:
            print(f"❌ HTTP错误: {response.status_code}")
            try:
                error_info = response.json()
                print(f"错误信息: {error_info.get('error', '未知错误')}")
            except:
                print(f"响应内容: {response.text[:500]}")
            return False
            
    except requests.exceptions.Timeout:
        print("❌ 请求超时！可能文件太大或处理时间过长")
        return False
    except requests.exceptions.ConnectionError:
        print("❌ 连接错误！请确保服务器正在运行")
        return False
    except Exception as e:
        print(f"❌ 测试失败: {e}")
        return False
    finally:
        files['file'].close()

def test_health_check():
    """测试健康检查"""
    print("\n🔍 测试健康检查...")
    
    try:
        response = requests.get("http://127.0.0.1:5000/api/offline-analysis/health", timeout=10)
        
        if response.status_code == 200:
            result = response.json()
            print("✅ 离线分析服务健康")
            print(f"📋 支持的格式: {result.get('supported_formats', [])}")
            print(f"📋 支持的分析类型: {result.get('supported_analysis_types', [])}")
            print(f"📋 最大文件大小: {result.get('max_file_size', 'N/A')}")
            return True
        else:
            print(f"❌ 健康检查失败: {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ 健康检查错误: {e}")
        return False

if __name__ == "__main__":
    print("🧪 离线分析11.csv测试开始")
    print("=" * 50)
    
    # 先进行健康检查
    if test_health_check():
        print("\n" + "=" * 50)
        # 然后测试文件分析
        if test_offline_analysis_11csv():
            print("\n🎉 所有测试通过！")
        else:
            print("\n❌ 文件分析测试失败")
    else:
        print("\n❌ 服务器不可用")
    
    print("=" * 50) 