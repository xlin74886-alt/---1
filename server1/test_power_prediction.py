#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
风机功率预测API测试文件
使用11.csv数据集进行全面测试
"""

import requests
import json
import pandas as pd
import numpy as np
from datetime import datetime
import sys
import os

# 添加项目根目录到Python路径
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from utils.data_preprocessor import DataPreprocessor

# 服务器配置
BASE_URL = 'http://127.0.0.1:5000/api'
HEADERS = {'Content-Type': 'application/json'}

class PowerPredictionTester:
    """功率预测测试客户端"""
    
    def __init__(self, base_url=BASE_URL, csv_file='11.csv'):
        self.base_url = base_url
        self.headers = HEADERS
        self.csv_file = csv_file
        self.data_preprocessor = DataPreprocessor()
        self.test_results = []
    
    def print_separator(self, title):
        """打印分隔符"""
        print("\n" + "="*60)
        print(f"🧪 {title}")
        print("="*60)
    
    def log_result(self, test_name, success, details=None):
        """记录测试结果"""
        result = {
            'test_name': test_name,
            'success': success,
            'timestamp': datetime.now().isoformat(),
            'details': details
        }
        self.test_results.append(result)
        
        status = "✅ 成功" if success else "❌ 失败"
        print(f"{status} - {test_name}")
        if details:
            print(f"    详情: {details}")
    
    def test_health_check(self):
        """测试服务健康检查"""
        self.print_separator("服务健康检查")
        
        try:
            response = requests.get(f'{self.base_url}/power-prediction/health', timeout=10)
            
            if response.status_code == 200:
                result = response.json()
                print(f"📊 服务状态: {result.get('service_status', 'unknown')}")
                print(f"📚 已加载模型: {result.get('models_loaded', 0)}/{result.get('total_models', 0)}")
                
                available_models = result.get('available_models', [])
                print(f"🎯 可用模型:")
                for model in available_models:
                    status = "已加载" if model.get('is_loaded') else "未加载"
                    print(f"    - 模型{model.get('model_id')}: {model.get('model_type')} (准确率: {model.get('score')}) [{status}]")
                
                self.log_result("健康检查", True, f"服务状态: {result.get('service_status')}")
                return True
            else:
                self.log_result("健康检查", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("健康检查", False, str(e))
            return False
    
    def test_get_models(self):
        """测试获取模型列表"""
        self.print_separator("获取模型列表")
        
        try:
            response = requests.get(f'{self.base_url}/power-prediction/models', timeout=10)
            
            if response.status_code == 200:
                result = response.json()
                models = result.get('models', [])
                
                print(f"📋 发现 {len(models)} 个预测模型:")
                for model in models:
                    print(f"    🔹 模型ID: {model['model_id']}")
                    print(f"       类型: {model['model_type']}")
                    print(f"       准确率: {model['score']}")
                    print(f"       数据集: {model.get('dataset_name', 'N/A')}")
                    print(f"       状态: {'已加载' if model.get('is_loaded') else '未加载'}")
                    print(f"       备注: {model.get('comment', 'N/A')}")
                    print()
                
                self.log_result("获取模型列表", True, f"找到 {len(models)} 个模型")
                return models
            else:
                self.log_result("获取模型列表", False, f"HTTP {response.status_code}: {response.text}")
                return []
                
        except Exception as e:
            self.log_result("获取模型列表", False, str(e))
            return []
    
    def test_single_prediction(self):
        """测试单点功率预测"""
        self.print_separator("单点功率预测测试")
        
        # 测试用例
        test_cases = [
            {
                "name": "正常风况",
                "data": {
                    "windspeed": 8.5,
                    "temperature": 15.0,
                    "humidity": 65.0,
                    "pressure": 1013.25,
                    "winddirection": 270
                }
            },
            {
                "name": "低风速",
                "data": {
                    "windspeed": 3.2,
                    "temperature": 10.0,
                    "humidity": 70.0,
                    "pressure": 1015.0
                }
            },
            {
                "name": "高风速",
                "data": {
                    "windspeed": 12.8,
                    "temperature": 20.0,
                    "humidity": 55.0,
                    "pressure": 1010.0,
                    "winddirection": 180
                }
            }
        ]
        
        for case in test_cases:
            print(f"\n🎯 测试案例: {case['name']}")
            try:
                response = requests.post(
                    f'{self.base_url}/power-prediction/predict',
                    headers=self.headers,
                    json=case['data'],
                    timeout=30
                )
                
                if response.status_code == 200:
                    result = response.json()
                    if result.get('success'):
                        prediction = result['prediction']
                        model_info = result['model_info']
                        
                        print(f"    ⚡ 预测功率: {prediction} kW")
                        print(f"    🤖 使用模型: {model_info['model_type']} (ID: {model_info['model_id']})")
                        print(f"    📊 模型准确率: {model_info['score']}")
                        
                        self.log_result(f"单点预测-{case['name']}", True, f"预测功率: {prediction} kW")
                    else:
                        print(f"    ❌ 预测失败: {result.get('error')}")
                        self.log_result(f"单点预测-{case['name']}", False, result.get('error'))
                else:
                    print(f"    ❌ HTTP错误: {response.status_code}")
                    self.log_result(f"单点预测-{case['name']}", False, f"HTTP {response.status_code}")
                    
            except Exception as e:
                print(f"    ❌ 异常: {str(e)}")
                self.log_result(f"单点预测-{case['name']}", False, str(e))
    
    def test_batch_prediction(self):
        """测试批量功率预测"""
        self.print_separator("批量功率预测测试")
        
        try:
            # 从CSV文件加载测试数据
            print("📁 从11.csv加载测试数据...")
            test_data = self.data_preprocessor.create_test_data_from_csv(self.csv_file, sample_size=10)
            
            if not test_data:
                self.log_result("批量预测", False, "无法从CSV加载测试数据")
                return
            
            # 移除power字段用于预测
            prediction_data = []
            actual_powers = []
            for point in test_data:
                actual_powers.append(point.pop('power'))  # 保存实际功率用于对比
                prediction_data.append(point)
            
            print(f"📊 准备预测 {len(prediction_data)} 个数据点...")
            
            payload = {
                'data_points': prediction_data,
                'turbine_id': 'F01'
            }
            
            response = requests.post(
                f'{self.base_url}/power-prediction/batch-predict',
                headers=self.headers,
                json=payload,
                timeout=60
            )
            
            if response.status_code == 200:
                result = response.json()
                
                if result.get('success'):
                    summary = result['summary']
                    results = result['results']
                    
                    print(f"✅ 批量预测完成!")
                    print(f"    📈 总数据点: {summary['total_points']}")
                    print(f"    ✅ 成功预测: {summary['successful']}")
                    print(f"    ❌ 失败预测: {summary['failed']}")
                    print(f"    📊 成功率: {summary['success_rate']}%")
                    
                    # 显示部分预测结果
                    print(f"\n📋 预测结果样例 (前5个):")
                    successful_results = [r for r in results if r['success']][:5]
                    
                    for i, res in enumerate(successful_results):
                        actual = actual_powers[res['index']]
                        predicted = res['prediction']
                        error = abs(actual - predicted) / max(actual, 1) * 100
                        
                        print(f"    {i+1}. 实际: {actual:.0f}kW, 预测: {predicted:.0f}kW, 误差: {error:.1f}%")
                    
                    self.log_result("批量预测", True, f"成功率: {summary['success_rate']}%")
                else:
                    self.log_result("批量预测", False, result.get('error'))
            else:
                self.log_result("批量预测", False, f"HTTP {response.status_code}")
                
        except Exception as e:
            self.log_result("批量预测", False, str(e))
    
    def test_model_evaluation(self):
        """测试模型评估"""
        self.print_separator("模型评估测试")
        
        try:
            # 从CSV加载测试数据
            print("📁 从11.csv加载评估数据...")
            test_data = self.data_preprocessor.create_test_data_from_csv(self.csv_file, sample_size=50)
            
            if not test_data:
                self.log_result("模型评估", False, "无法加载评估数据")
                return
            
            print(f"📊 使用 {len(test_data)} 个数据点进行模型评估...")
            
            payload = {
                'test_data': test_data,
                'turbine_id': 'F01'
            }
            
            response = requests.post(
                f'{self.base_url}/power-prediction/evaluate',
                headers=self.headers,
                json=payload,
                timeout=60
            )
            
            if response.status_code == 200:
                result = response.json()
                
                if result.get('success'):
                    metrics = result['evaluation_metrics']
                    model_info = result['model_info']
                    
                    print(f"🎯 评估结果 (模型ID: {model_info['model_id']}):")
                    print(f"    📊 R² 分数: {metrics['r2_score']}")
                    print(f"    📏 平均绝对误差 (MAE): {metrics['mae']:.2f}")
                    print(f"    📐 均方根误差 (RMSE): {metrics['rmse']:.2f}")
                    print(f"    📈 平均绝对百分比误差 (MAPE): {metrics['mape']:.2f}%")
                    print(f"    🎲 测试样本数: {result['test_size']}")
                    
                    self.log_result("模型评估", True, f"R²: {metrics['r2_score']}, MAPE: {metrics['mape']}%")
                else:
                    self.log_result("模型评估", False, result.get('error'))
            else:
                self.log_result("模型评估", False, f"HTTP {response.status_code}")
                
        except Exception as e:
            self.log_result("模型评估", False, str(e))
    
    def test_model_comparison(self):
        """测试模型对比"""
        self.print_separator("模型对比测试")
        
        try:
            # 从CSV加载测试数据
            print("📁 从11.csv加载对比数据...")
            test_data = self.data_preprocessor.create_test_data_from_csv(self.csv_file, sample_size=30)
            
            if not test_data:
                self.log_result("模型对比", False, "无法加载对比数据")
                return
            
            print(f"📊 使用 {len(test_data)} 个数据点进行模型对比...")
            
            payload = {
                'test_data': test_data,
                'turbine_id': 'F01'  # 对比风机1的所有模型
            }
            
            response = requests.post(
                f'{self.base_url}/power-prediction/model-comparison',
                headers=self.headers,
                json=payload,
                timeout=90
            )
            
            if response.status_code == 200:
                result = response.json()
                
                if result.get('success'):
                    comparisons = result['model_comparisons']
                    best_model = result['best_model']
                    
                    print(f"🏆 模型对比结果:")
                    print(f"    📊 对比模型数: {len(comparisons)}")
                    print(f"    🎯 最佳模型: ID {best_model['model_id']} ({best_model['model_info']['model_type']})")
                    print()
                    
                    print("📋 详细对比结果:")
                    for i, comp in enumerate(comparisons, 1):
                        model_info = comp['model_info']
                        metrics = comp['metrics']
                        
                        print(f"    {i}. 模型ID {model_info['model_id']} ({model_info['model_type']})")
                        print(f"       R²: {metrics['r2_score']:.4f} | MAPE: {metrics['mape']:.2f}% | RMSE: {metrics['rmse']:.2f}")
                    
                    self.log_result("模型对比", True, f"对比了{len(comparisons)}个模型，最佳R²: {best_model['metrics']['r2_score']}")
                else:
                    self.log_result("模型对比", False, result.get('error'))
            else:
                self.log_result("模型对比", False, f"HTTP {response.status_code}")
                
        except Exception as e:
            self.log_result("模型对比", False, str(e))
    
    def test_error_cases(self):
        """测试错误情况处理"""
        self.print_separator("错误情况测试")
        
        error_cases = [
            {
                "name": "缺少必需字段",
                "data": {"windspeed": 5.0},  # 缺少其他必需字段
                "endpoint": "predict"
            },
            {
                "name": "无效数据类型",
                "data": {
                    "windspeed": "invalid",
                    "temperature": 15.0,
                    "humidity": 65.0,
                    "pressure": 1013.25
                },
                "endpoint": "predict"
            },
            {
                "name": "超出范围的值",
                "data": {
                    "windspeed": 100.0,  # 超出正常风速范围
                    "temperature": 15.0,
                    "humidity": 65.0,
                    "pressure": 1013.25
                },
                "endpoint": "predict"
            },
            {
                "name": "空的批量数据",
                "data": {"data_points": []},
                "endpoint": "batch-predict"
            }
        ]
        
        for case in error_cases:
            print(f"\n❌ 测试错误案例: {case['name']}")
            
            try:
                response = requests.post(
                    f'{self.base_url}/power-prediction/{case["endpoint"]}',
                    headers=self.headers,
                    json=case['data'],
                    timeout=30
                )
                
                # 期望这些请求会失败
                if response.status_code == 400:
                    result = response.json()
                    print(f"    ✅ 正确识别错误: {result.get('error', 'Unknown error')}")
                    self.log_result(f"错误处理-{case['name']}", True, "正确返回400错误")
                else:
                    print(f"    ⚠️ 未按预期失败: HTTP {response.status_code}")
                    self.log_result(f"错误处理-{case['name']}", False, f"应该返回400，实际: {response.status_code}")
                    
            except Exception as e:
                print(f"    ❌ 异常: {str(e)}")
                self.log_result(f"错误处理-{case['name']}", False, str(e))
    
    def run_all_tests(self):
        """运行所有测试"""
        print("🚀 开始风机功率预测API全面测试")
        print(f"📅 测试时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        print(f"🌐 测试服务器: {self.base_url}")
        print(f"📊 测试数据集: {self.csv_file}")
        
        # 检查测试数据文件是否存在
        if not os.path.exists(self.csv_file):
            print(f"❌ 测试数据文件不存在: {self.csv_file}")
            return
        
        # 执行所有测试
        test_functions = [
            self.test_health_check,
            self.test_get_models,
            self.test_single_prediction,
            self.test_batch_prediction,
            self.test_model_evaluation,
            self.test_model_comparison,
            self.test_error_cases
        ]
        
        for test_func in test_functions:
            try:
                test_func()
            except Exception as e:
                print(f"❌ 测试异常: {test_func.__name__} - {str(e)}")
        
        # 生成测试报告
        self.generate_test_report()
    
    def generate_test_report(self):
        """生成测试报告"""
        self.print_separator("测试报告")
        
        total_tests = len(self.test_results)
        successful_tests = len([r for r in self.test_results if r['success']])
        failed_tests = total_tests - successful_tests
        success_rate = (successful_tests / total_tests * 100) if total_tests > 0 else 0
        
        print(f"📊 测试统计:")
        print(f"    🧪 总测试数: {total_tests}")
        print(f"    ✅ 成功测试: {successful_tests}")
        print(f"    ❌ 失败测试: {failed_tests}")
        print(f"    📈 成功率: {success_rate:.1f}%")
        
        if failed_tests > 0:
            print(f"\n❌ 失败测试详情:")
            for result in self.test_results:
                if not result['success']:
                    print(f"    • {result['test_name']}: {result.get('details', 'No details')}")
        
        # 保存测试报告
        report_file = f"test_report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
        try:
            with open(report_file, 'w', encoding='utf-8') as f:
                json.dump({
                    'test_summary': {
                        'total_tests': total_tests,
                        'successful_tests': successful_tests,
                        'failed_tests': failed_tests,
                        'success_rate': success_rate,
                        'test_time': datetime.now().isoformat()
                    },
                    'test_results': self.test_results
                }, f, ensure_ascii=False, indent=2)
            
            print(f"\n📄 测试报告已保存: {report_file}")
        except Exception as e:
            print(f"⚠️ 保存测试报告失败: {str(e)}")

def main():
    """主函数"""
    tester = PowerPredictionTester()
    tester.run_all_tests()

if __name__ == '__main__':
    main() 