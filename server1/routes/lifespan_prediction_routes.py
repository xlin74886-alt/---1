"""
寿命预测API路由
提供基于BiLSTM-KAN网络的轴承寿命预测服务
"""

from flask import Blueprint, request, jsonify
import time
import logging
from datetime import datetime
import traceback

# 配置日志
logger = logging.getLogger(__name__)

# 创建蓝图
lifespan_prediction_bp = Blueprint('lifespan_prediction', __name__)

# 尝试导入寿命预测工具
try:
    from utils.lifespan_prediction import get_lifespan_predictor
    lifespan_predictor_available = True
    logger.info("寿命预测模块加载成功")
except ImportError as e:
    lifespan_predictor_available = False
    logger.warning(f"寿命预测模块加载失败: {e}")

@lifespan_prediction_bp.route('/lifespan-prediction/health', methods=['GET'])
def health_check():
    """
    寿命预测服务健康检查
    
    Returns:
        JSON: 服务状态信息
    """
    try:
        if not lifespan_predictor_available:
            return jsonify({
                'success': False,
                'status': 'error',
                'service_name': 'lifespan_prediction',
                'message': '寿命预测模块不可用',
                'timestamp': datetime.now().isoformat()
            }), 503
        
        predictor = get_lifespan_predictor()
        health_info = predictor.get_health_status()
        
        response = {
            'success': True,
            'timestamp': datetime.now().isoformat(),
            'service_name': '轴承寿命预测服务',
            'status': health_info['status'],
            'model_loaded': health_info['model_loaded'],
            'device': health_info['device'],
            'version': health_info['version'],
            'kan_available': health_info['kan_available'],
            'endpoints': {
                'health': '/api/lifespan-prediction/health',
                'model_info': '/api/lifespan-prediction/model-info',
                'predict': '/api/lifespan-prediction/predict',
                'predict_batch': '/api/lifespan-prediction/predict-batch',
                'test': '/api/lifespan-prediction/test'
            }
        }
        
        return jsonify(response)
        
    except Exception as e:
        logger.error(f"寿命预测健康检查失败: {e}")
        logger.error(traceback.format_exc())
        return jsonify({
            'success': False,
            'status': 'error',
            'message': '健康检查失败',
            'error': str(e),
            'timestamp': datetime.now().isoformat()
        }), 500

@lifespan_prediction_bp.route('/lifespan-prediction/model-info', methods=['GET'])
def get_model_info():
    """
    获取寿命预测模型信息
    
    Returns:
        JSON: 模型详细信息
    """
    try:
        if not lifespan_predictor_available:
            return jsonify({
                'success': False,
                'error': '寿命预测模块不可用',
                'message': '请检查模型文件和依赖库'
            }), 503
        
        predictor = get_lifespan_predictor()
        model_info = predictor.get_model_info()
        
        response = {
            'success': True,
            'timestamp': datetime.now().isoformat(),
            'model_info': model_info
        }
        
        return jsonify(response)
        
    except Exception as e:
        logger.error(f"获取模型信息失败: {e}")
        return jsonify({
            'success': False,
            'error': '获取模型信息失败',
            'message': str(e),
            'timestamp': datetime.now().isoformat()
        }), 500

@lifespan_prediction_bp.route('/lifespan-prediction/predict', methods=['POST'])
def predict_lifespan():
    """
    单个序列寿命预测
    
    请求格式:
        {
            "data": [2560个数值的数组],
            "bearing_id": "可选的轴承ID",
            "timestamp": "可选的时间戳"
        }
    
    Returns:
        JSON: 预测结果
    """
    start_time = time.time()
    
    try:
        if not lifespan_predictor_available:
            return jsonify({
                'success': False,
                'error': '寿命预测模块不可用',
                'message': '请检查模型文件和依赖库'
            }), 503
        
        # 获取请求数据
        data = request.get_json()
        if not data:
            return jsonify({
                'success': False,
                'error': '无效的请求数据',
                'message': '请发送JSON格式的数据'
            }), 400
        
        # 检查必需字段
        if 'data' not in data:
            return jsonify({
                'success': False,
                'error': '缺少数据字段',
                'message': '请在请求中包含"data"字段'
            }), 400
        
        vibration_data = data['data']
        bearing_id = data.get('bearing_id', 'unknown')
        input_timestamp = data.get('timestamp', datetime.now().isoformat())
        
        # 数据类型和长度验证
        if not isinstance(vibration_data, list):
            return jsonify({
                'success': False,
                'error': '数据格式错误',
                'message': '数据必须是数组格式'
            }), 400
        
        if len(vibration_data) != 2560:
            return jsonify({
                'success': False,
                'error': '数据长度错误',
                'message': f'数据长度必须为2560，当前长度为{len(vibration_data)}'
            }), 400
        
        # 进行预测
        predictor = get_lifespan_predictor()
        result = predictor.predict_single(vibration_data)
        
        # 计算处理时间
        processing_time = time.time() - start_time
        result['processing_time'] = round(processing_time, 4)
        
        # 添加请求信息
        result['request_info'] = {
            'bearing_id': bearing_id,
            'input_timestamp': input_timestamp,
            'data_length': len(vibration_data),
            'endpoint': '/api/lifespan-prediction/predict'
        }
        
        result['timestamp'] = datetime.now().isoformat()
        
        logger.info(f"寿命预测完成 - 轴承:{bearing_id}, 预测寿命:{result['prediction']['life_percentage']:.1f}%, 状态:{result['prediction']['health_status']}")
        
        return jsonify(result)
        
    except ValueError as e:
        # 数据验证错误
        logger.warning(f"寿命预测数据验证失败: {e}")
        return jsonify({
            'success': False,
            'error': '数据验证失败',
            'message': str(e),
            'timestamp': datetime.now().isoformat()
        }), 400
        
    except RuntimeError as e:
        # 模型运行时错误
        logger.error(f"寿命预测模型错误: {e}")
        return jsonify({
            'success': False,
            'error': '模型预测失败',
            'message': str(e),
            'timestamp': datetime.now().isoformat()
        }), 500
        
    except Exception as e:
        logger.error(f"寿命预测失败: {e}")
        logger.error(traceback.format_exc())
        return jsonify({
            'success': False,
            'error': '内部服务器错误',
            'message': str(e),
            'timestamp': datetime.now().isoformat(),
            'processing_time': round(time.time() - start_time, 4)
        }), 500

@lifespan_prediction_bp.route('/lifespan-prediction/predict-batch', methods=['POST'])
def predict_lifespan_batch():
    """
    批量寿命预测
    
    请求格式:
        {
            "data_list": [
                [序列1的2560个数值],
                [序列2的2560个数值],
                [序列3的2560个数值]
            ],
            "bearing_ids": ["可选的轴承ID列表"],
            "batch_name": "可选的批次名称"
        }
    
    Returns:
        JSON: 批量预测结果
    """
    start_time = time.time()
    
    try:
        if not lifespan_predictor_available:
            return jsonify({
                'success': False,
                'error': '寿命预测模块不可用',
                'message': '请检查模型文件和依赖库'
            }), 503
        
        # 获取请求数据
        data = request.get_json()
        if not data:
            return jsonify({
                'success': False,
                'error': '无效的请求数据',
                'message': '请发送JSON格式的数据'
            }), 400
        
        # 检查必需字段
        if 'data_list' not in data:
            return jsonify({
                'success': False,
                'error': '缺少数据列表',
                'message': '请在请求中包含"data_list"字段'
            }), 400
        
        data_list = data['data_list']
        bearing_ids = data.get('bearing_ids', [])
        batch_name = data.get('batch_name', f'batch_{int(time.time())}')
        
        # 数据验证
        if not isinstance(data_list, list) or len(data_list) == 0:
            return jsonify({
                'success': False,
                'error': '数据列表格式错误',
                'message': '数据列表必须是非空数组'
            }), 400
        
        # 批量大小限制
        if len(data_list) > 20:  # 限制批量大小
            return jsonify({
                'success': False,
                'error': '批量大小超限',
                'message': f'批量预测最多支持20个序列，当前数量:{len(data_list)}'
            }), 400
        
        # 进行批量预测
        predictor = get_lifespan_predictor()
        result = predictor.predict_batch(data_list)
        
        # 计算处理时间
        processing_time = time.time() - start_time
        
        # 添加轴承ID信息
        if bearing_ids and len(bearing_ids) >= len(data_list):
            for i, item in enumerate(result['results']):
                if item['success']:
                    item['bearing_id'] = bearing_ids[i]
        
        # 构建最终响应
        response = {
            'success': True,
            'timestamp': datetime.now().isoformat(),
            'batch_info': {
                'batch_name': batch_name,
                'total_sequences': len(data_list),
                'processing_time': round(processing_time, 4)
            },
            'results': result['results'],
            'summary': result['summary'],
            'batch_statistics': result['batch_statistics'],
            'endpoint': '/api/lifespan-prediction/predict-batch'
        }
        
        logger.info(f"批量寿命预测完成 - 批次:{batch_name}, 总数:{len(data_list)}, 成功:{result['summary']['successful']}")
        
        return jsonify(response)
        
    except Exception as e:
        logger.error(f"批量寿命预测失败: {e}")
        logger.error(traceback.format_exc())
        return jsonify({
            'success': False,
            'error': '批量预测失败',
            'message': str(e),
            'timestamp': datetime.now().isoformat(),
            'processing_time': round(time.time() - start_time, 4)
        }), 500

@lifespan_prediction_bp.route('/lifespan-prediction/test', methods=['GET'])
def test_endpoint():
    """
    寿命预测服务测试接口
    使用预定义的测试数据进行快速验证
    
    Returns:
        JSON: 测试结果
    """
    try:
        if not lifespan_predictor_available:
            return jsonify({
                'success': False,
                'message': '寿命预测模块不可用',
                'test_passed': False
            }), 503
        
        predictor = get_lifespan_predictor()
        
        # 检查模型是否加载
        if not predictor.is_loaded:
            return jsonify({
                'success': False,
                'message': '寿命预测模型未加载',
                'test_passed': False
            })
        
        # 生成测试数据 (2560长度的随机序列)
        import numpy as np
        test_data = np.random.normal(0, 1, 2560).tolist()
        
        # 进行测试预测
        start_time = time.time()
        result = predictor.predict_single(test_data)
        processing_time = time.time() - start_time
        
        # 返回测试结果
        test_result = {
            'success': True,
            'message': '寿命预测API测试成功',
            'test_passed': True,
            'timestamp': datetime.now().isoformat(),
            'test_info': {
                'data_length': len(test_data),
                'processing_time': round(processing_time, 4),
                'predicted_life': result['prediction']['predicted_life'],
                'life_percentage': result['prediction']['life_percentage'],
                'health_status': result['prediction']['health_status'],
                'device': result['model_info']['device']
            },
            'service_status': {
                'model_loaded': True,
                'predictor_available': True,
                'endpoint_functional': True
            }
        }
        
        return jsonify(test_result)
        
    except Exception as e:
        logger.error(f"寿命预测测试失败: {e}")
        return jsonify({
            'success': False,
            'message': f'寿命预测测试失败: {str(e)}',
            'test_passed': False,
            'timestamp': datetime.now().isoformat()
        }), 500

@lifespan_prediction_bp.route('/lifespan-prediction/analyze-health-trend', methods=['POST'])
def analyze_health_trend():
    """
    分析健康趋势（扩展功能）
    
    请求格式:
        {
            "data_list": [多个2560长度的序列],
            "timestamps": ["对应的时间戳列表"],
            "bearing_id": "轴承ID"
        }
    
    Returns:
        JSON: 健康趋势分析结果
    """
    try:
        if not lifespan_predictor_available:
            return jsonify({
                'success': False,
                'error': '寿命预测模块不可用'
            }), 503
        
        data = request.get_json()
        if not data or 'data_list' not in data:
            return jsonify({
                'success': False,
                'error': '缺少数据列表'
            }), 400
        
        data_list = data['data_list']
        timestamps = data.get('timestamps', [])
        bearing_id = data.get('bearing_id', 'unknown')
        
        if len(data_list) < 2:
            return jsonify({
                'success': False,
                'error': '趋势分析至少需要2个序列'
            }), 400
        
        # 批量预测
        predictor = get_lifespan_predictor()
        batch_result = predictor.predict_batch(data_list)
        
        # 分析趋势
        trend_analysis = {
            'bearing_id': bearing_id,
            'sequence_count': len(data_list),
            'predictions': [],
            'trend_summary': {}
        }
        
        health_levels = {}
        life_values = []
        
        for i, result in enumerate(batch_result['results']):
            if result['success']:
                health_level = result['health_level']
                life_percentage = result['life_percentage']
                
                # 统计健康状态
                health_levels[health_level] = health_levels.get(health_level, 0) + 1
                life_values.append(life_percentage)
                
                trend_analysis['predictions'].append({
                    'index': i,
                    'timestamp': timestamps[i] if i < len(timestamps) else None,
                    'predicted_life': result['predicted_life'],
                    'life_percentage': life_percentage,
                    'health_status': result['health_status'],
                    'health_level': health_level
                })
        
        # 计算趋势统计
        if life_values:
            # 计算趋势方向
            if len(life_values) >= 3:
                # 简单线性趋势计算
                x = list(range(len(life_values)))
                y = life_values
                n = len(x)
                sum_x = sum(x)
                sum_y = sum(y)
                sum_xy = sum(xi * yi for xi, yi in zip(x, y))
                sum_x2 = sum(xi * xi for xi in x)
                
                slope = (n * sum_xy - sum_x * sum_y) / (n * sum_x2 - sum_x * sum_x)
                trend_direction = 'improving' if slope > 0.1 else 'degrading' if slope < -0.1 else 'stable'
            else:
                trend_direction = 'insufficient_data'
            
            trend_analysis['trend_summary'] = {
                'dominant_health_status': max(health_levels.items(), key=lambda x: x[1])[0],
                'health_distribution': health_levels,
                'average_life_percentage': round(sum(life_values) / len(life_values), 2),
                'life_range': {
                    'min': min(life_values),
                    'max': max(life_values)
                },
                'trend_direction': trend_direction,
                'total_analyzed': len(life_values)
            }
        
        response = {
            'success': True,
            'timestamp': datetime.now().isoformat(),
            'trend_analysis': trend_analysis
        }
        
        return jsonify(response)
        
    except Exception as e:
        logger.error(f"健康趋势分析失败: {e}")
        return jsonify({
            'success': False,
            'error': '趋势分析失败',
            'message': str(e)
        }), 500

# 错误处理器
@lifespan_prediction_bp.errorhandler(404)
def not_found(error):
    return jsonify({
        'success': False,
        'error': '接口不存在',
        'message': '请检查URL路径',
        'available_endpoints': [
            '/api/lifespan-prediction/health',
            '/api/lifespan-prediction/model-info',
            '/api/lifespan-prediction/predict',
            '/api/lifespan-prediction/predict-batch',
            '/api/lifespan-prediction/test',
            '/api/lifespan-prediction/analyze-health-trend'
        ]
    }), 404

@lifespan_prediction_bp.errorhandler(405)
def method_not_allowed(error):
    return jsonify({
        'success': False,
        'error': '方法不允许',
        'message': '请使用正确的HTTP方法'
    }), 405

@lifespan_prediction_bp.errorhandler(413)
def request_entity_too_large(error):
    return jsonify({
        'success': False,
        'error': '请求数据过大',
        'message': '请减少序列数量或数据大小'
    }), 413 