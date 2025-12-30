from flask import Blueprint, request, jsonify
import pandas as pd
import numpy as np
import pickle
import os
import json
from datetime import datetime
from utils.model_manager import ModelManager
from utils.data_preprocessor import DataPreprocessor

power_prediction_bp = Blueprint('power_prediction', __name__)

# 初始化模型管理器和数据预处理器
model_manager = ModelManager()
data_preprocessor = DataPreprocessor()

@power_prediction_bp.route('/power-prediction/models', methods=['GET'])
def get_available_models():
    """获取可用的预测模型列表"""
    try:
        models_info = model_manager.get_models_info()
        return jsonify({
            'models': models_info,
            'total_count': len(models_info),
            'query_time': datetime.utcnow().isoformat()
        }), 200
    except Exception as e:
        return jsonify({'error': f'获取模型列表失败: {str(e)}'}), 500

@power_prediction_bp.route('/power-prediction/predict', methods=['POST'])
def predict_power():
    """单点功率预测"""
    try:
        data = request.get_json()
        
        # 验证必需字段
        required_fields = ['windspeed', 'temperature', 'humidity', 'pressure']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'缺少必需字段: {field}'}), 400
        
        # 验证数据类型和范围
        validation_rules = {
            'windspeed': (0, 50, "风速应在0-50 m/s范围内"),
            'temperature': (-40, 80, "温度应在-40-80°C范围内"), 
            'humidity': (0, 100, "湿度应在0-100%范围内"),
            'pressure': (900, 1100, "压力应在900-1100 hPa范围内"),
            'winddirection': (0, 360, "风向应在0-360°范围内")
        }
        
        for field, (min_val, max_val, error_msg) in validation_rules.items():
            if field in data:
                try:
                    value = float(data[field])
                    if not (min_val <= value <= max_val):
                        return jsonify({'error': error_msg}), 400
                except (ValueError, TypeError):
                    return jsonify({'error': f'{field}必须是有效的数值'}), 400
        
        # 获取预测参数
        model_id = data.get('model_id')  # 可选，如果不提供则自动选择最优模型
        turbine_id = data.get('turbine_id', 'F01')  # 默认风机1
        
        # 预处理输入数据
        input_features = {
            'windspeed': data['windspeed'],
            'temperature': data['temperature'], 
            'humidity': data['humidity'],
            'pressure': data['pressure'],
            'winddirection': data.get('winddirection', 270),  # 默认风向
        }
        
        # 执行预测
        prediction_result = model_manager.predict_power(
            input_features, 
            model_id=model_id,
            turbine_id=turbine_id
        )
        
        if prediction_result['success']:
            return jsonify({
                'prediction': prediction_result['prediction'],
                'model_info': prediction_result['model_info'],
                'input_features': input_features,
                'prediction_time': datetime.utcnow().isoformat(),
                'confidence_interval': prediction_result.get('confidence_interval'),
                'success': True
            }), 200
        else:
            return jsonify({
                'error': prediction_result['error'],
                'success': False
            }), 400
            
    except Exception as e:
        return jsonify({'error': f'功率预测失败: {str(e)}'}), 500

@power_prediction_bp.route('/power-prediction/batch-predict', methods=['POST'])
def batch_predict_power():
    """批量功率预测"""
    try:
        data = request.get_json()
        
        # 验证数据格式
        if 'data_points' not in data or not isinstance(data['data_points'], list):
            return jsonify({'error': '请提供data_points数组'}), 400
        
        if len(data['data_points']) == 0:
            return jsonify({'error': 'data_points不能为空'}), 400
        
        model_id = data.get('model_id')
        turbine_id = data.get('turbine_id', 'F01')
        
        results = []
        
        for idx, point in enumerate(data['data_points']):
            try:
                # 验证每个数据点
                required_fields = ['windspeed', 'temperature', 'humidity', 'pressure']
                for field in required_fields:
                    if field not in point:
                        results.append({
                            'index': idx,
                            'error': f'缺少字段: {field}',
                            'success': False
                        })
                        continue
                
                # 预处理输入数据
                input_features = {
                    'windspeed': point['windspeed'],
                    'temperature': point['temperature'],
                    'humidity': point['humidity'], 
                    'pressure': point['pressure'],
                    'winddirection': point.get('winddirection', 270),
                }
                
                # 执行预测
                prediction_result = model_manager.predict_power(
                    input_features,
                    model_id=model_id,
                    turbine_id=turbine_id
                )
                
                if prediction_result['success']:
                    results.append({
                        'index': idx,
                        'prediction': prediction_result['prediction'],
                        'input_features': input_features,
                        'success': True
                    })
                else:
                    results.append({
                        'index': idx,
                        'error': prediction_result['error'],
                        'success': False
                    })
                    
            except Exception as e:
                results.append({
                    'index': idx,
                    'error': str(e),
                    'success': False
                })
        
        # 统计结果
        successful_predictions = [r for r in results if r['success']]
        failed_predictions = [r for r in results if not r['success']]
        
        return jsonify({
            'results': results,
            'summary': {
                'total_points': len(data['data_points']),
                'successful': len(successful_predictions),
                'failed': len(failed_predictions),
                'success_rate': round(len(successful_predictions) / len(data['data_points']) * 100, 2)
            },
            'prediction_time': datetime.utcnow().isoformat(),
            'model_used': model_manager.get_model_info(model_id, turbine_id),
            'success': True
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'批量预测失败: {str(e)}'}), 500

@power_prediction_bp.route('/power-prediction/evaluate', methods=['POST'])
def evaluate_model():
    """模型评估接口"""
    try:
        data = request.get_json()
        
        # 验证输入
        if 'test_data' not in data:
            return jsonify({'error': '请提供test_data测试数据'}), 400
        
        model_id = data.get('model_id')
        turbine_id = data.get('turbine_id', 'F01')
        
        # 执行模型评估
        evaluation_result = model_manager.evaluate_model(
            data['test_data'], 
            model_id=model_id,
            turbine_id=turbine_id
        )
        
        if evaluation_result['success']:
            return jsonify({
                'evaluation_metrics': evaluation_result['metrics'],
                'model_info': evaluation_result['model_info'],
                'test_size': evaluation_result['test_size'],
                'evaluation_time': datetime.utcnow().isoformat(),
                'success': True
            }), 200
        else:
            return jsonify({
                'error': evaluation_result['error'],
                'success': False
            }), 400
            
    except Exception as e:
        return jsonify({'error': f'模型评估失败: {str(e)}'}), 500

@power_prediction_bp.route('/power-prediction/model-comparison', methods=['POST'])
def compare_models():
    """模型对比接口"""
    try:
        data = request.get_json()
        
        if 'test_data' not in data:
            return jsonify({'error': '请提供test_data测试数据'}), 400
        
        turbine_id = data.get('turbine_id', 'F01')
        model_ids = data.get('model_ids', [])  # 如果为空则比较所有模型
        
        # 执行模型对比
        comparison_result = model_manager.compare_models(
            data['test_data'],
            turbine_id=turbine_id,
            model_ids=model_ids
        )
        
        if comparison_result['success']:
            return jsonify({
                'model_comparisons': comparison_result['comparisons'],
                'best_model': comparison_result['best_model'],
                'test_size': comparison_result['test_size'],
                'comparison_time': datetime.utcnow().isoformat(),
                'success': True
            }), 200
        else:
            return jsonify({
                'error': comparison_result['error'],
                'success': False
            }), 400
            
    except Exception as e:
        return jsonify({'error': f'模型对比失败: {str(e)}'}), 500

@power_prediction_bp.route('/power-prediction/health', methods=['GET'])
def health_check():
    """预测服务健康检查"""
    try:
        # 检查模型加载状态
        model_status = model_manager.check_models_status()
        
        return jsonify({
            'service_status': 'healthy',
            'models_loaded': model_status['loaded_count'],
            'total_models': model_status['total_count'],
            'available_models': model_status['available_models'],
            'check_time': datetime.utcnow().isoformat(),
            'success': True
        }), 200
        
    except Exception as e:
        return jsonify({
            'service_status': 'unhealthy',
            'error': str(e),
            'check_time': datetime.utcnow().isoformat(),
            'success': False
        }), 500 