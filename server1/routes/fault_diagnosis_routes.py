"""
故障诊断API路由
提供基于深度学习的风机故障诊断服务
"""

from flask import Blueprint, request, jsonify
import time
import logging
from datetime import datetime
import json
import traceback

# 配置日志
logger = logging.getLogger(__name__)

# 创建蓝图
fault_diagnosis_bp = Blueprint('fault_diagnosis', __name__)

# 尝试导入故障诊断工具
try:
    from utils.fault_diagnosis import get_fault_predictor
    fault_predictor_available = True
    logger.info("故障诊断模块加载成功")
except ImportError as e:
    fault_predictor_available = False
    logger.warning(f"故障诊断模块加载失败: {e}")

@fault_diagnosis_bp.route('/fault-diagnosis/health', methods=['GET'])
def health_check():
    """
    故障诊断服务健康检查
    
    Returns:
        JSON: 服务状态信息
    """
    try:
        if not fault_predictor_available:
            return jsonify({
                'success': False,
                'status': 'error',
                'service_name': 'fault_diagnosis',
                'message': '故障诊断模块不可用',
                'timestamp': datetime.now().isoformat()
            }), 503
        
        predictor = get_fault_predictor()
        health_info = predictor.get_health_status()
        
        response = {
            'success': True,
            'timestamp': datetime.now().isoformat(),
            'service_name': '故障诊断服务',
            'status': health_info['status'],
            'model_loaded': health_info['model_loaded'],
            'device': health_info['device'],
            'version': health_info['version'],
            'endpoints': {
                'health': '/api/fault-diagnosis/health',
                'model_info': '/api/fault-diagnosis/model-info',
                'predict': '/api/fault-diagnosis/predict',
                'predict_batch': '/api/fault-diagnosis/predict-batch',
                'test': '/api/fault-diagnosis/test'
            }
        }
        
        return jsonify(response)
        
    except Exception as e:
        logger.error(f"故障诊断健康检查失败: {e}")
        logger.error(traceback.format_exc())
        return jsonify({
            'success': False,
            'status': 'error',
            'message': '健康检查失败',
            'error': str(e),
            'timestamp': datetime.now().isoformat()
        }), 500

@fault_diagnosis_bp.route('/fault-diagnosis/model-info', methods=['GET'])
def get_model_info():
    """
    获取故障诊断模型信息
    
    Returns:
        JSON: 模型详细信息
    """
    try:
        if not fault_predictor_available:
            return jsonify({
                'success': False,
                'error': '故障诊断模块不可用',
                'message': '请检查模型文件和依赖库'
            }), 503
        
        predictor = get_fault_predictor()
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

@fault_diagnosis_bp.route('/fault-diagnosis/predict', methods=['POST'])
def predict_fault():
    """
    单个序列故障诊断预测
    
    请求格式:
        {
            "sequence": [1024个数值的数组],
            "turbine_id": "可选的风机ID",
            "timestamp": "可选的时间戳"
        }
    
    Returns:
        JSON: 预测结果
    """
    start_time = time.time()
    
    try:
        if not fault_predictor_available:
            return jsonify({
                'success': False,
                'error': '故障诊断模块不可用',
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
        if 'sequence' not in data:
            return jsonify({
                'success': False,
                'error': '缺少序列数据',
                'message': '请在请求中包含"sequence"字段'
            }), 400
        
        sequence = data['sequence']
        turbine_id = data.get('turbine_id', 'unknown')
        input_timestamp = data.get('timestamp', datetime.now().isoformat())
        
        # 数据类型和长度验证
        if not isinstance(sequence, list):
            return jsonify({
                'success': False,
                'error': '序列数据格式错误',
                'message': '序列数据必须是数组格式'
            }), 400
        
        if len(sequence) != 1024:
            return jsonify({
                'success': False,
                'error': '序列长度错误',
                'message': f'序列长度必须为1024，当前长度为{len(sequence)}'
            }), 400
        
        # 进行预测
        predictor = get_fault_predictor()
        result = predictor.predict_single(sequence)
        
        # 计算处理时间
        processing_time = time.time() - start_time
        result['processing_time'] = round(processing_time, 4)
        
        # 添加请求信息
        result['request_info'] = {
            'turbine_id': turbine_id,
            'input_timestamp': input_timestamp,
            'sequence_length': len(sequence),
            'endpoint': '/api/fault-diagnosis/predict'
        }
        
        result['timestamp'] = datetime.now().isoformat()
        
        logger.info(f"故障诊断预测完成 - 风机:{turbine_id}, 结果:{result['prediction']['fault_type']}, 置信度:{result['prediction']['confidence']:.4f}")
        
        return jsonify(result)
        
    except ValueError as e:
        # 数据验证错误
        logger.warning(f"故障诊断数据验证失败: {e}")
        return jsonify({
            'success': False,
            'error': '数据验证失败',
            'message': str(e),
            'timestamp': datetime.now().isoformat()
        }), 400
        
    except RuntimeError as e:
        # 模型运行时错误
        logger.error(f"故障诊断模型错误: {e}")
        return jsonify({
            'success': False,
            'error': '模型预测失败',
            'message': str(e),
            'timestamp': datetime.now().isoformat()
        }), 500
        
    except Exception as e:
        logger.error(f"故障诊断预测失败: {e}")
        logger.error(traceback.format_exc())
        return jsonify({
            'success': False,
            'error': '内部服务器错误',
            'message': str(e),
            'timestamp': datetime.now().isoformat(),
            'processing_time': round(time.time() - start_time, 4)
        }), 500

@fault_diagnosis_bp.route('/fault-diagnosis/predict-batch', methods=['POST'])
def predict_fault_batch():
    """
    批量故障诊断预测
    
    请求格式:
        {
            "sequences": [
                [序列1的1024个数值],
                [序列2的1024个数值],
                [序列3的1024个数值]
            ],
            "turbine_ids": ["可选的风机ID列表"],
            "batch_name": "可选的批次名称"
        }
    
    Returns:
        JSON: 批量预测结果
    """
    start_time = time.time()
    
    try:
        if not fault_predictor_available:
            return jsonify({
                'success': False,
                'error': '故障诊断模块不可用',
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
        if 'sequences' not in data:
            return jsonify({
                'success': False,
                'error': '缺少序列数据',
                'message': '请在请求中包含"sequences"字段'
            }), 400
        
        sequences = data['sequences']
        turbine_ids = data.get('turbine_ids', [])
        batch_name = data.get('batch_name', f'batch_{int(time.time())}')
        
        # 数据验证
        if not isinstance(sequences, list) or len(sequences) == 0:
            return jsonify({
                'success': False,
                'error': '序列数据格式错误',
                'message': '序列数据必须是非空数组'
            }), 400
        
        # 批量大小限制
        if len(sequences) > 50:  # 限制批量大小
            return jsonify({
                'success': False,
                'error': '批量大小超限',
                'message': f'批量预测最多支持50个序列，当前数量:{len(sequences)}'
            }), 400
        
        # 进行批量预测
        predictor = get_fault_predictor()
        result = predictor.predict_batch(sequences)
        
        # 计算处理时间
        processing_time = time.time() - start_time
        
        # 添加风机ID信息
        if turbine_ids and len(turbine_ids) >= len(sequences):
            for i, item in enumerate(result['results']):
                if item['success']:
                    item['turbine_id'] = turbine_ids[i]
        
        # 构建最终响应
        response = {
            'success': True,
            'timestamp': datetime.now().isoformat(),
            'batch_info': {
                'batch_name': batch_name,
                'total_sequences': len(sequences),
                'processing_time': round(processing_time, 4)
            },
            'results': result['results'],
            'summary': {
                **result['summary'],
                'success_rate': round(result['summary']['successful'] / result['summary']['total_processed'] * 100, 2)
            },
            'endpoint': '/api/fault-diagnosis/predict-batch'
        }
        
        logger.info(f"批量故障诊断完成 - 批次:{batch_name}, 总数:{len(sequences)}, 成功:{result['summary']['successful']}")
        
        return jsonify(response)
        
    except Exception as e:
        logger.error(f"批量故障诊断失败: {e}")
        logger.error(traceback.format_exc())
        return jsonify({
            'success': False,
            'error': '批量预测失败',
            'message': str(e),
            'timestamp': datetime.now().isoformat(),
            'processing_time': round(time.time() - start_time, 4)
        }), 500

@fault_diagnosis_bp.route('/fault-diagnosis/test', methods=['GET'])
def test_endpoint():
    """
    故障诊断服务测试接口
    使用预定义的测试数据进行快速验证
    
    Returns:
        JSON: 测试结果
    """
    try:
        if not fault_predictor_available:
            return jsonify({
                'success': False,
                'message': '故障诊断模块不可用',
                'test_passed': False
            }), 503
        
        predictor = get_fault_predictor()
        
        # 检查模型是否加载
        if not predictor.is_loaded:
            return jsonify({
                'success': False,
                'message': '故障诊断模型未加载',
                'test_passed': False
            })
        
        # 生成测试数据 (1024长度的随机序列)
        import numpy as np
        test_sequence = np.random.normal(0, 1, 1024).tolist()
        
        # 进行测试预测
        start_time = time.time()
        result = predictor.predict_single(test_sequence)
        processing_time = time.time() - start_time
        
        # 返回测试结果
        test_result = {
            'success': True,
            'message': '故障诊断API测试成功',
            'test_passed': True,
            'timestamp': datetime.now().isoformat(),
            'test_info': {
                'sequence_length': len(test_sequence),
                'processing_time': round(processing_time, 4),
                'predicted_fault': result['prediction']['fault_type'],
                'confidence': result['prediction']['confidence'],
                'device': result['device']
            },
            'service_status': {
                'model_loaded': True,
                'predictor_available': True,
                'endpoint_functional': True
            }
        }
        
        return jsonify(test_result)
        
    except Exception as e:
        logger.error(f"故障诊断测试失败: {e}")
        return jsonify({
            'success': False,
            'message': f'故障诊断测试失败: {str(e)}',
            'test_passed': False,
            'timestamp': datetime.now().isoformat()
        }), 500

@fault_diagnosis_bp.route('/fault-diagnosis/analyze-trend', methods=['POST'])
def analyze_fault_trend():
    """
    分析故障趋势（扩展功能）
    
    请求格式:
        {
            "sequences": [多个1024长度的序列],
            "timestamps": ["对应的时间戳列表"],
            "turbine_id": "风机ID"
        }
    
    Returns:
        JSON: 故障趋势分析结果
    """
    try:
        if not fault_predictor_available:
            return jsonify({
                'success': False,
                'error': '故障诊断模块不可用'
            }), 503
        
        data = request.get_json()
        if not data or 'sequences' not in data:
            return jsonify({
                'success': False,
                'error': '缺少序列数据'
            }), 400
        
        sequences = data['sequences']
        timestamps = data.get('timestamps', [])
        turbine_id = data.get('turbine_id', 'unknown')
        
        if len(sequences) < 2:
            return jsonify({
                'success': False,
                'error': '趋势分析至少需要2个序列'
            }), 400
        
        # 批量预测
        predictor = get_fault_predictor()
        batch_result = predictor.predict_batch(sequences)
        
        # 分析趋势
        trend_analysis = {
            'turbine_id': turbine_id,
            'sequence_count': len(sequences),
            'predictions': [],
            'trend_summary': {}
        }
        
        fault_counts = {}
        confidence_trend = []
        
        for i, result in enumerate(batch_result['results']):
            if result['success']:
                fault_type = result['fault_type']
                confidence = result['confidence']
                
                # 统计故障类型
                fault_counts[fault_type] = fault_counts.get(fault_type, 0) + 1
                confidence_trend.append(confidence)
                
                trend_analysis['predictions'].append({
                    'index': i,
                    'timestamp': timestamps[i] if i < len(timestamps) else None,
                    'fault_type': fault_type,
                    'confidence': confidence,
                    'severity': result.get('severity', 'unknown')
                })
        
        # 计算趋势统计
        if confidence_trend:
            trend_analysis['trend_summary'] = {
                'dominant_fault': max(fault_counts.items(), key=lambda x: x[1])[0],
                'fault_distribution': fault_counts,
                'average_confidence': round(sum(confidence_trend) / len(confidence_trend), 4),
                'confidence_stability': round(np.std(confidence_trend), 4) if len(confidence_trend) > 1 else 0,
                'total_analyzed': len(confidence_trend)
            }
        
        response = {
            'success': True,
            'timestamp': datetime.now().isoformat(),
            'trend_analysis': trend_analysis
        }
        
        return jsonify(response)
        
    except Exception as e:
        logger.error(f"故障趋势分析失败: {e}")
        return jsonify({
            'success': False,
            'error': '趋势分析失败',
            'message': str(e)
        }), 500

# 错误处理器
@fault_diagnosis_bp.errorhandler(404)
def not_found(error):
    return jsonify({
        'success': False,
        'error': '接口不存在',
        'message': '请检查URL路径',
        'available_endpoints': [
            '/api/fault-diagnosis/health',
            '/api/fault-diagnosis/model-info',
            '/api/fault-diagnosis/predict',
            '/api/fault-diagnosis/predict-batch',
            '/api/fault-diagnosis/test',
            '/api/fault-diagnosis/analyze-trend'
        ]
    }), 404

@fault_diagnosis_bp.errorhandler(405)
def method_not_allowed(error):
    return jsonify({
        'success': False,
        'error': '方法不允许',
        'message': '请使用正确的HTTP方法'
    }), 405

@fault_diagnosis_bp.errorhandler(413)
def request_entity_too_large(error):
    return jsonify({
        'success': False,
        'error': '请求数据过大',
        'message': '请减少序列数量或数据大小'
    }), 413 