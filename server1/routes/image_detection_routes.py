#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
图像检测API路由
"""

from flask import Blueprint, request, jsonify
import os
import tempfile
import time
from datetime import datetime
import logging

# 配置日志
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# 创建蓝图
image_detection_bp = Blueprint('image_detection', __name__)

# 导入检测器
try:
    from utils.yolo_detector import get_detector
    detector_available = True
    logger.info("YOLO检测器模块加载成功")
except ImportError as e:
    logger.error(f"YOLO检测器模块加载失败: {e}")
    detector_available = False

@image_detection_bp.route('/image-detection/health', methods=['GET'])
def health_check():
    """健康检查接口"""
    try:
        if not detector_available:
            return jsonify({
                'success': False,
                'service_status': '检测器不可用',
                'error': '无法加载YOLO检测器模块'
            }), 500
        
        # 获取模型信息
        detector = get_detector()
        model_info = detector.get_model_info()
        
        return jsonify({
            'success': True,
            'service_status': '图像检测服务正常',
            'timestamp': datetime.now().isoformat(),
            'model_info': model_info,
            'supported_formats': ['jpg', 'jpeg', 'png', 'bmp', 'tiff'],
            'endpoints': {
                'detect': '/api/image-detection/detect',
                'batch_detect': '/api/image-detection/batch-detect',
                'model_info': '/api/image-detection/model-info'
            }
        })
        
    except Exception as e:
        logger.error(f"健康检查失败: {e}")
        return jsonify({
            'success': False,
            'service_status': '服务异常',
            'error': str(e)
        }), 500

@image_detection_bp.route('/image-detection/model-info', methods=['GET'])
def get_model_info():
    """获取模型信息"""
    try:
        if not detector_available:
            return jsonify({
                'success': False,
                'error': '检测器不可用'
            }), 500
        
        detector = get_detector()
        model_info = detector.get_model_info()
        
        return jsonify({
            'success': True,
            'timestamp': datetime.now().isoformat(),
            'model_info': model_info
        })
        
    except Exception as e:
        logger.error(f"获取模型信息失败: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@image_detection_bp.route('/image-detection/detect', methods=['POST'])
def detect_image():
    """图像检测接口"""
    start_time = time.time()
    
    try:
        if not detector_available:
            return jsonify({
                'success': False,
                'error': '检测器不可用'
            }), 500
        
        # 检查是否有上传的文件
        if 'image' not in request.files:
            return jsonify({
                'success': False,
                'error': '请上传图像文件'
            }), 400
        
        file = request.files['image']
        if file.filename == '':
            return jsonify({
                'success': False,
                'error': '未选择文件'
            }), 400
        
        # 检查文件格式
        allowed_extensions = {'jpg', 'jpeg', 'png', 'bmp', 'tiff', 'gif'}
        if not _allowed_file(file.filename, allowed_extensions):
            return jsonify({
                'success': False,
                'error': f'不支持的文件格式。支持的格式: {", ".join(allowed_extensions)}'
            }), 400
        
        # 获取参数
        confidence = float(request.form.get('confidence', 0.5))
        iou_threshold = float(request.form.get('iou_threshold', 0.5))
        save_result = request.form.get('save_result', 'true').lower() == 'true'
        
        # 验证参数范围
        if not (0.0 <= confidence <= 1.0):
            return jsonify({
                'success': False,
                'error': '置信度阈值必须在0.0-1.0之间'
            }), 400
        
        if not (0.0 <= iou_threshold <= 1.0):
            return jsonify({
                'success': False,
                'error': 'IOU阈值必须在0.0-1.0之间'
            }), 400
        
        # 获取检测器
        detector = get_detector()
        
        # 进行检测
        detection_result = detector.detect_image(
            file,
            confidence=confidence,
            iou_threshold=iou_threshold,
            save_result=save_result
        )
        
        # 添加API相关信息
        detection_result.update({
            'api_info': {
                'processing_time': round(time.time() - start_time, 3),
                'endpoint': '/api/image-detection/detect',
                'parameters': {
                    'confidence': confidence,
                    'iou_threshold': iou_threshold,
                    'save_result': save_result
                },
                'file_info': {
                    'filename': file.filename,
                    'content_type': file.content_type
                }
            }
        })
        
        logger.info(f"图像检测完成，处理时间: {time.time() - start_time:.3f}s")
        
        return jsonify(detection_result)
        
    except Exception as e:
        logger.error(f"图像检测失败: {e}")
        return jsonify({
            'success': False,
            'error': str(e),
            'processing_time': round(time.time() - start_time, 3)
        }), 500

@image_detection_bp.route('/image-detection/batch-detect', methods=['POST'])
def batch_detect_images():
    """批量图像检测接口"""
    start_time = time.time()
    
    try:
        if not detector_available:
            return jsonify({
                'success': False,
                'error': '检测器不可用'
            }), 500
        
        # 检查是否有上传的文件
        if 'images' not in request.files:
            return jsonify({
                'success': False,
                'error': '请上传图像文件'
            }), 400
        
        files = request.files.getlist('images')
        if not files or all(f.filename == '' for f in files):
            return jsonify({
                'success': False,
                'error': '未选择文件'
            }), 400
        
        # 限制批量处理数量
        max_batch_size = 10
        if len(files) > max_batch_size:
            return jsonify({
                'success': False,
                'error': f'批量处理最多支持{max_batch_size}个文件'
            }), 400
        
        # 获取参数
        confidence = float(request.form.get('confidence', 0.5))
        iou_threshold = float(request.form.get('iou_threshold', 0.5))
        save_result = request.form.get('save_result', 'false').lower() == 'true'
        
        # 验证参数
        if not (0.0 <= confidence <= 1.0):
            return jsonify({
                'success': False,
                'error': '置信度阈值必须在0.0-1.0之间'
            }), 400
        
        if not (0.0 <= iou_threshold <= 1.0):
            return jsonify({
                'success': False,
                'error': 'IOU阈值必须在0.0-1.0之间'
            }), 400
        
        # 获取检测器
        detector = get_detector()
        
        # 批量处理
        batch_results = {
            'success': True,
            'timestamp': datetime.now().isoformat(),
            'batch_info': {
                'total_files': len(files),
                'processed_files': 0,
                'failed_files': 0,
                'processing_time': 0
            },
            'results': [],
            'failed_results': [],
            'summary': {
                'total_objects': 0,
                'class_counts': {}
            }
        }
        
        allowed_extensions = {'jpg', 'jpeg', 'png', 'bmp', 'tiff', 'gif'}
        
        for i, file in enumerate(files):
            try:
                # 检查文件格式
                if not _allowed_file(file.filename, allowed_extensions):
                    batch_results['failed_results'].append({
                        'filename': file.filename,
                        'error': '不支持的文件格式'
                    })
                    batch_results['batch_info']['failed_files'] += 1
                    continue
                
                # 重置文件指针
                file.seek(0)
                
                # 进行检测
                detection_result = detector.detect_image(
                    file,
                    confidence=confidence,
                    iou_threshold=iou_threshold,
                    save_result=save_result
                )
                
                # 添加文件信息
                detection_result['file_info'] = {
                    'filename': file.filename,
                    'index': i + 1
                }
                
                batch_results['results'].append(detection_result)
                batch_results['batch_info']['processed_files'] += 1
                
                # 更新统计信息
                if detection_result.get('detections'):
                    batch_results['summary']['total_objects'] += len(detection_result['detections'])
                    
                    for detection in detection_result['detections']:
                        class_name = detection['class_name']
                        batch_results['summary']['class_counts'][class_name] = \
                            batch_results['summary']['class_counts'].get(class_name, 0) + 1
                
            except Exception as e:
                logger.error(f"处理文件 {file.filename} 失败: {e}")
                batch_results['failed_results'].append({
                    'filename': file.filename,
                    'error': str(e)
                })
                batch_results['batch_info']['failed_files'] += 1
        
        # 更新处理时间
        batch_results['batch_info']['processing_time'] = round(time.time() - start_time, 3)
        
        # 检查是否有任何成功的结果
        if batch_results['batch_info']['processed_files'] == 0:
            batch_results['success'] = False
            batch_results['error'] = '没有成功处理的文件'
            return jsonify(batch_results), 400
        
        logger.info(f"批量检测完成，处理{batch_results['batch_info']['processed_files']}个文件，"
                   f"耗时: {batch_results['batch_info']['processing_time']}s")
        
        return jsonify(batch_results)
        
    except Exception as e:
        logger.error(f"批量图像检测失败: {e}")
        return jsonify({
            'success': False,
            'error': str(e),
            'processing_time': round(time.time() - start_time, 3)
        }), 500

def _allowed_file(filename, allowed_extensions):
    """检查文件扩展名是否允许"""
    if not filename:
        return False
    
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in allowed_extensions

@image_detection_bp.route('/image-detection/test', methods=['GET'])
def test_endpoint():
    """测试端点"""
    return jsonify({
        'success': True,
        'message': '图像检测API测试成功',
        'timestamp': datetime.now().isoformat(),
        'detector_available': detector_available
    })

# 错误处理
@image_detection_bp.errorhandler(413)
def file_too_large(error):
    """文件过大错误处理"""
    return jsonify({
        'success': False,
        'error': '上传的文件过大，请压缩后重试'
    }), 413

@image_detection_bp.errorhandler(415)
def unsupported_media_type(error):
    """不支持的媒体类型错误处理"""
    return jsonify({
        'success': False,
        'error': '不支持的文件类型'
    }), 415 