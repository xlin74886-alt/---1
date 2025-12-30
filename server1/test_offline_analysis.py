#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
离线分析API测试脚本
"""

import requests
import json
import os
from datetime import datetime

class OfflineAnalysisAPITester:
    """离线分析API测试器"""
    
    def __init__(self, base_url='http://127.0.0.1:5000'):
        self.base_url = base_url
        self.api_base = f"{base_url}/api/offline-analysis"
        
    def test_health_check(self):
        """测试健康检查"""
        print("🔍 测试离线分析服务健康检查...")
        try:
            response = requests.get(f"{self.api_base}/health")
            if response.status_code == 200:
                result = response.json()
                print(f"✅ 健康检查通过")
                print(f"   - 服务状态: {result['service_status']}")
                print(f"   - 支持格式: {result['supported_formats']}")
                print(f"   - 支持分析类型: {result['supported_analysis_types']}")
                print(f"   - 最大文件大小: {result['max_file_size']}")
                return True
            else:
                print(f"❌ 健康检查失败: {response.status_code}")
                return False
        except Exception as e:
            print(f"❌ 健康检查异常: {e}")
            return False
    
    def test_prediction_analysis(self, csv_file='11.csv'):
        """测试预测分析"""
        print("\n📊 测试预测分析...")
        
        if not os.path.exists(csv_file):
            print(f"❌ 找不到测试文件: {csv_file}")
            return False
        
        try:
            with open(csv_file, 'rb') as f:
                files = {'file': f}
                data = {
                    'analysis_type': 'prediction',
                    'model_id': 6
                }
                
                response = requests.post(f"{self.api_base}/upload", files=files, data=data)
                
                if response.status_code == 200:
                    result = response.json()
                    print("✅ 预测分析成功")
                    print(f"   - 文件名: {result['file_info']['filename']}")
                    print(f"   - 数据行数: {result['file_info']['rows']}")
                    print(f"   - 数据列数: {len(result['file_info']['columns'])}")
                    
                    # 显示分析结果统计
                    if 'statistics' in result['analysis_result']:
                        stats = result['analysis_result']['statistics']
                        print(f"   - 预测成功率: {stats['success_rate']:.1f}%")
                        print(f"   - 成功预测: {stats['successful_predictions']} 条")
                        print(f"   - 失败预测: {stats['failed_predictions']} 条")
                        
                        if 'predicted_power_stats' in stats:
                            power_stats = stats['predicted_power_stats']
                            print(f"   - 平均预测功率: {power_stats['mean']:.2f} kW")
                            print(f"   - 功率范围: {power_stats['min']:.2f} - {power_stats['max']:.2f} kW")
                            print(f"   - 总预测功率: {power_stats['total']:.2f} kW")
                        
                        if 'accuracy_metrics' in stats:
                            accuracy = stats['accuracy_metrics']
                            print(f"   - R²分数: {accuracy['r2_score']:.4f}")
                            print(f"   - 平均绝对误差: {accuracy['mae']:.2f} kW")
                            print(f"   - 均方根误差: {accuracy['rmse']:.2f} kW")
                            print(f"   - 平均绝对百分比误差: {accuracy['mape']:.2f}%")
                    
                    # 显示分析报告摘要
                    if 'analysis_report' in result:
                        report = result['analysis_report']
                        if 'analysis_summary' in report:
                            summary = report['analysis_summary']
                            print(f"   - 报告摘要:")
                            for key, value in summary.items():
                                if isinstance(value, dict):
                                    print(f"     - {key}:")
                                    for k, v in value.items():
                                        print(f"       - {k}: {v}")
                                else:
                                    print(f"     - {key}: {value}")
                        
                        # 显示建议
                        if 'recommendations' in report and report['recommendations']:
                            print(f"   - 建议:")
                            for rec in report['recommendations']:
                                print(f"     - {rec}")
                    
                    return True
                else:
                    print(f"❌ 预测分析失败: {response.status_code}")
                    print(f"   - 错误信息: {response.text}")
                    return False
                    
        except Exception as e:
            print(f"❌ 预测分析异常: {e}")
            return False
    
    def test_evaluation_analysis(self, csv_file='11.csv'):
        """测试评估分析"""
        print("\n📈 测试评估分析...")
        
        if not os.path.exists(csv_file):
            print(f"❌ 找不到测试文件: {csv_file}")
            return False
        
        try:
            with open(csv_file, 'rb') as f:
                files = {'file': f}
                data = {
                    'analysis_type': 'evaluation',
                    'model_id': 6
                }
                
                response = requests.post(f"{self.api_base}/upload", files=files, data=data)
                
                if response.status_code == 200:
                    result = response.json()
                    print("✅ 评估分析成功")
                    
                    if 'evaluation_metrics' in result['analysis_result']:
                        metrics = result['analysis_result']['evaluation_metrics']
                        print(f"   - R²分数: {metrics['r2_score']:.4f}")
                        print(f"   - 平均绝对误差: {metrics['mae']:.2f} kW")
                        print(f"   - 均方根误差: {metrics['rmse']:.2f} kW")
                        print(f"   - 平均绝对百分比误差: {metrics['mape']:.2f}%")
                    
                    if 'model_info' in result['analysis_result']:
                        model_info = result['analysis_result']['model_info']
                        print(f"   - 使用模型: {model_info['model_id']} ({model_info['model_type']})")
                        print(f"   - 模型分数: {model_info['score']:.4f}")
                    
                    print(f"   - 评估数据量: {result['analysis_result']['evaluation_size']}")
                    print(f"   - 使用功率列: {result['analysis_result']['power_column_used']}")
                    
                    return True
                else:
                    print(f"❌ 评估分析失败: {response.status_code}")
                    print(f"   - 错误信息: {response.text}")
                    return False
                    
        except Exception as e:
            print(f"❌ 评估分析异常: {e}")
            return False
    
    def test_comparison_analysis(self, csv_file='11.csv'):
        """测试模型对比分析"""
        print("\n🔬 测试模型对比分析...")
        
        if not os.path.exists(csv_file):
            print(f"❌ 找不到测试文件: {csv_file}")
            return False
        
        try:
            with open(csv_file, 'rb') as f:
                files = {'file': f}
                data = {
                    'analysis_type': 'comparison'
                }
                
                response = requests.post(f"{self.api_base}/upload", files=files, data=data)
                
                if response.status_code == 200:
                    result = response.json()
                    print("✅ 模型对比分析成功")
                    
                    if 'best_model' in result['analysis_result']:
                        best = result['analysis_result']['best_model']
                        print(f"   - 最佳模型ID: {best['model_id']}")
                        print(f"   - 最佳模型类型: {best['model_info']['model_type']}")
                        print(f"   - 最佳模型R²: {best['metrics']['r2_score']:.4f}")
                        print(f"   - 最佳模型MAE: {best['metrics']['mae']:.2f} kW")
                    
                    if 'model_comparisons' in result['analysis_result']:
                        comparisons = result['analysis_result']['model_comparisons']
                        print(f"   - 对比模型数量: {len(comparisons)}")
                        
                        print("   - 所有模型性能:")
                        for comp in comparisons:
                            model_id = comp['model_id']
                            r2 = comp['metrics']['r2_score']
                            mae = comp['metrics']['mae']
                            model_type = comp['model_info']['model_type']
                            print(f"     - 模型{model_id} ({model_type}): R²={r2:.4f}, MAE={mae:.2f}")
                    
                    print(f"   - 对比数据量: {result['analysis_result']['comparison_size']}")
                    print(f"   - 使用功率列: {result['analysis_result']['power_column_used']}")
                    
                    return True
                else:
                    print(f"❌ 模型对比分析失败: {response.status_code}")
                    print(f"   - 错误信息: {response.text}")
                    return False
                    
        except Exception as e:
            print(f"❌ 模型对比分析异常: {e}")
            return False
    
    def test_export_results(self, sample_result=None):
        """测试结果导出"""
        print("\n📤 测试结果导出...")
        
        # 使用示例结果数据
        if sample_result is None:
            sample_result = {
                'predictions': [
                    {
                        'row_index': 0,
                        'predicted_power': 13213.82,
                        'input_features': {
                            'windspeed': 8.5,
                            'temperature': 15.0,
                            'humidity': 65.0,
                            'pressure': 1013.25,
                            'winddirection': 270
                        },
                        'actual_power': 13000.0,
                        'error': 213.82,
                        'relative_error': 1.64
                    }
                ]
            }
        
        try:
            # 测试CSV导出
            data = {
                'analysis_result': sample_result,
                'format': 'csv'
            }
            
            response = requests.post(f"{self.api_base}/export-results", json=data)
            
            if response.status_code == 200:
                result = response.json()
                print("✅ CSV导出成功")
                print(f"   - 文件名: {result['filename']}")
                print(f"   - CSV数据长度: {len(result['csv_data'])} 字符")
                
                # 可以选择保存CSV文件
                if 'csv_data' in result:
                    filename = f"exported_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
                    with open(filename, 'w', encoding='utf-8') as f:
                        f.write(result['csv_data'])
                    print(f"   - CSV文件已保存: {filename}")
                
                # 测试JSON导出
                data['format'] = 'json'
                response = requests.post(f"{self.api_base}/export-results", json=data)
                
                if response.status_code == 200:
                    result = response.json()
                    print("✅ JSON导出成功")
                    print(f"   - 文件名: {result['filename']}")
                    return True
                else:
                    print(f"❌ JSON导出失败: {response.status_code}")
                    return False
            else:
                print(f"❌ CSV导出失败: {response.status_code}")
                print(f"   - 错误信息: {response.text}")
                return False
                
        except Exception as e:
            print(f"❌ 结果导出异常: {e}")
            return False
    
    def run_all_tests(self):
        """运行所有测试"""
        print("🚀 开始离线分析API测试")
        print("=" * 60)
        
        tests = [
            ('健康检查', self.test_health_check),
            ('预测分析', self.test_prediction_analysis),
            ('评估分析', self.test_evaluation_analysis),
            ('模型对比分析', self.test_comparison_analysis),
            ('结果导出', self.test_export_results)
        ]
        
        results = []
        for test_name, test_func in tests:
            try:
                result = test_func()
                results.append((test_name, result))
            except Exception as e:
                print(f"❌ {test_name}测试异常: {e}")
                results.append((test_name, False))
        
        # 生成测试报告
        print("\n" + "=" * 60)
        print("📋 测试报告")
        print("=" * 60)
        
        passed = 0
        total = len(results)
        
        for test_name, result in results:
            status = "✅ 通过" if result else "❌ 失败"
            print(f"{test_name}: {status}")
            if result:
                passed += 1
        
        print(f"\n总体结果: {passed}/{total} 测试通过 ({passed/total*100:.1f}%)")
        
        if passed == total:
            print("🎉 所有测试通过！离线分析API工作正常。")
        else:
            print("⚠️ 部分测试失败，请检查服务器日志。")
        
        return passed == total

def main():
    """主函数"""
    print("🔧 离线分析API测试工具")
    print("=" * 60)
    
    # 检查测试文件是否存在
    test_file = '11.csv'
    if not os.path.exists(test_file):
        print(f"⚠️ 测试文件 {test_file} 不存在")
        print("请确保当前目录下有11.csv文件用于测试")
        return
    
    # 创建测试器并运行测试
    tester = OfflineAnalysisAPITester()
    tester.run_all_tests()

if __name__ == "__main__":
    main() 