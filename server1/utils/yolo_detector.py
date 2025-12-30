#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
YOLO图像检测工具类
"""

import os
import cv2
import numpy as np
from PIL import Image
import torch
from ultralytics import YOLO
import logging
from datetime import datetime
import base64
import io

# 配置日志
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class YOLODetector:
    """YOLO图像检测器"""
    
    def __init__(self, model_path="Yolo/best.pt"):
        """
        初始化YOLO检测器
        
        Args:
            model_path: YOLO模型文件路径
        """
        self.model_path = model_path
        self.model = None
        self.device = 'cuda' if torch.cuda.is_available() else 'cpu'
        self.load_model()
    
    def load_model(self):
        """加载YOLO模型"""
        try:
            if not os.path.exists(self.model_path):
                raise FileNotFoundError(f"模型文件不存在: {self.model_path}")
            
            logger.info(f"正在加载YOLO模型: {self.model_path}")
            self.model = YOLO(self.model_path)
            
            # 设置设备
            if hasattr(self.model, 'to'):
                self.model.to(self.device)
            
            logger.info(f"YOLO模型加载成功，使用设备: {self.device}")
            
        except Exception as e:
            logger.error(f"模型加载失败: {e}")
            raise e
    
    def detect_image(self, image_input, confidence=0.5, iou_threshold=0.5, save_result=False):
        """
        检测图像中的目标
        
        Args:
            image_input: 图像输入（文件路径、PIL Image、numpy数组或文件对象）
            confidence: 置信度阈值
            iou_threshold: IOU阈值
            save_result: 是否保存检测结果图像
            
        Returns:
            dict: 检测结果
        """
        try:
            if self.model is None:
                raise ValueError("模型未加载")
            
            # 处理不同类型的图像输入
            image = self._process_image_input(image_input)
            
            # 进行检测
            results = self.model(
                image,
                conf=confidence,
                iou=iou_threshold,
                verbose=False
            )
            
            # 处理检测结果
            detection_result = self._process_detection_results(
                results, image, save_result
            )
            
            return detection_result
            
        except Exception as e:
            logger.error(f"图像检测失败: {e}")
            raise e
    
    def _process_image_input(self, image_input):
        """处理不同类型的图像输入"""
        try:
            # 如果是文件路径
            if isinstance(image_input, str):
                if not os.path.exists(image_input):
                    raise FileNotFoundError(f"图像文件不存在: {image_input}")
                return cv2.imread(image_input)
            
            # 如果是PIL Image
            elif isinstance(image_input, Image.Image):
                return cv2.cvtColor(np.array(image_input), cv2.COLOR_RGB2BGR)
            
            # 如果是numpy数组
            elif isinstance(image_input, np.ndarray):
                return image_input
            
            # 如果是文件对象（从Flask上传）
            elif hasattr(image_input, 'read'):
                # 读取文件内容
                image_bytes = image_input.read()
                # 重置文件指针
                if hasattr(image_input, 'seek'):
                    image_input.seek(0)
                
                # 将字节转换为numpy数组
                nparr = np.frombuffer(image_bytes, np.uint8)
                image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
                
                if image is None:
                    raise ValueError("无法解码图像文件")
                
                return image
            
            else:
                raise ValueError(f"不支持的图像输入类型: {type(image_input)}")
                
        except Exception as e:
            logger.error(f"图像输入处理失败: {e}")
            raise e
    
    def _process_detection_results(self, results, original_image, save_result=False):
        """处理检测结果"""
        try:
            detection_data = {
                'success': True,
                'timestamp': datetime.now().isoformat(),
                'device': self.device,
                'image_info': {
                    'height': original_image.shape[0],
                    'width': original_image.shape[1],
                    'channels': original_image.shape[2] if len(original_image.shape) > 2 else 1
                },
                'detections': [],
                'summary': {
                    'total_objects': 0,
                    'confidence_stats': {}
                }
            }
            
            # 处理每个检测结果
            for result in results:
                if result.boxes is not None:
                    boxes = result.boxes
                    
                    for i in range(len(boxes)):
                        # 获取边界框坐标
                        box = boxes.xyxy[i].cpu().numpy()
                        confidence = float(boxes.conf[i].cpu().numpy())
                        class_id = int(boxes.cls[i].cpu().numpy())
                        
                        # 获取类别名称
                        class_name = result.names[class_id] if result.names else f"class_{class_id}"
                        
                        detection_info = {
                            'class_id': class_id,
                            'class_name': class_name,
                            'confidence': round(confidence, 4),
                            'bbox': {
                                'x1': round(float(box[0]), 2),
                                'y1': round(float(box[1]), 2),
                                'x2': round(float(box[2]), 2),
                                'y2': round(float(box[3]), 2),
                                'width': round(float(box[2] - box[0]), 2),
                                'height': round(float(box[3] - box[1]), 2)
                            }
                        }
                        
                        detection_data['detections'].append(detection_info)
            
            # 计算统计信息
            detection_data['summary']['total_objects'] = len(detection_data['detections'])
            
            if detection_data['detections']:
                confidences = [d['confidence'] for d in detection_data['detections']]
                detection_data['summary']['confidence_stats'] = {
                    'min': round(min(confidences), 4),
                    'max': round(max(confidences), 4),
                    'avg': round(sum(confidences) / len(confidences), 4)
                }
                
                # 按类别统计
                class_counts = {}
                for detection in detection_data['detections']:
                    class_name = detection['class_name']
                    class_counts[class_name] = class_counts.get(class_name, 0) + 1
                
                detection_data['summary']['class_counts'] = class_counts
            
            # 如果需要保存结果图像
            if save_result and detection_data['detections']:
                annotated_image = self._draw_detections(original_image, detection_data['detections'])
                detection_data['annotated_image_base64'] = self._image_to_base64(annotated_image)
            
            return detection_data
            
        except Exception as e:
            logger.error(f"检测结果处理失败: {e}")
            raise e
    
    def _draw_detections(self, image, detections):
        """在图像上绘制检测框"""
        try:
            annotated_image = image.copy()
            
            for detection in detections:
                bbox = detection['bbox']
                class_name = detection['class_name']
                confidence = detection['confidence']
                
                # 绘制边界框
                x1, y1 = int(bbox['x1']), int(bbox['y1'])
                x2, y2 = int(bbox['x2']), int(bbox['y2'])
                
                # 选择颜色（根据类别ID）
                color = self._get_class_color(detection['class_id'])
                
                # 绘制矩形框
                cv2.rectangle(annotated_image, (x1, y1), (x2, y2), color, 2)
                
                # 绘制标签
                label = f"{class_name}: {confidence:.2f}"
                label_size = cv2.getTextSize(label, cv2.FONT_HERSHEY_SIMPLEX, 0.5, 2)[0]
                
                # 绘制标签背景
                cv2.rectangle(
                    annotated_image,
                    (x1, y1 - label_size[1] - 10),
                    (x1 + label_size[0], y1),
                    color,
                    -1
                )
                
                # 绘制标签文本
                cv2.putText(
                    annotated_image,
                    label,
                    (x1, y1 - 5),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.5,
                    (255, 255, 255),
                    2
                )
            
            return annotated_image
            
        except Exception as e:
            logger.error(f"绘制检测框失败: {e}")
            return image
    
    def _get_class_color(self, class_id):
        """根据类别ID获取颜色"""
        colors = [
            (255, 0, 0),    # 红色
            (0, 255, 0),    # 绿色
            (0, 0, 255),    # 蓝色
            (255, 255, 0),  # 黄色
            (255, 0, 255),  # 紫色
            (0, 255, 255),  # 青色
            (255, 165, 0),  # 橙色
            (128, 0, 128),  # 紫红色
            (255, 192, 203), # 粉色
            (128, 128, 128)  # 灰色
        ]
        return colors[class_id % len(colors)]
    
    def _image_to_base64(self, image):
        """将图像转换为base64编码"""
        try:
            # 将BGR转换为RGB
            image_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
            
            # 转换为PIL Image
            pil_image = Image.fromarray(image_rgb)
            
            # 转换为base64
            buffer = io.BytesIO()
            pil_image.save(buffer, format='JPEG', quality=85)
            img_base64 = base64.b64encode(buffer.getvalue()).decode('utf-8')
            
            return img_base64
            
        except Exception as e:
            logger.error(f"图像base64转换失败: {e}")
            return None
    
    def get_model_info(self):
        """获取模型信息"""
        try:
            if self.model is None:
                return {"error": "模型未加载"}
            
            info = {
                'model_path': self.model_path,
                'device': self.device,
                'model_type': 'YOLO',
                'classes': list(self.model.names.values()) if hasattr(self.model, 'names') else [],
                'class_count': len(self.model.names) if hasattr(self.model, 'names') else 0,
                'model_loaded': True
            }
            
            return info
            
        except Exception as e:
            logger.error(f"获取模型信息失败: {e}")
            return {"error": str(e)}

# 全局检测器实例
detector = None

def get_detector():
    """获取检测器实例（单例模式）"""
    global detector
    if detector is None:
        detector = YOLODetector()
    return detector

def quick_detect(image_path, confidence=0.5, save_result=True):
    """快速检测接口"""
    try:
        detector = get_detector()
        result = detector.detect_image(
            image_path, 
            confidence=confidence, 
            save_result=save_result
        )
        return result
    except Exception as e:
        logger.error(f"快速检测失败: {e}")
        return {"success": False, "error": str(e)} 