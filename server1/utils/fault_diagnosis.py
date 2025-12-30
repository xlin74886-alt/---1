"""
故障诊断系统工具类
基于深度学习的风机故障诊断，使用小波变换和CNN模型
"""

import torch
import torch.nn as nn
import numpy as np
import pywt
import matplotlib
matplotlib.use('Agg')  # 使用非交互式后端
import matplotlib.pyplot as plt
from PIL import Image
import io
import logging
import threading
import os
from typing import Tuple, Dict, List, Any

# 配置日志
logger = logging.getLogger(__name__)

class FaultCNN(nn.Module):
    """故障诊断CNN模型"""
    
    def __init__(self, num_classes=4):
        super(FaultCNN, self).__init__()
        self.features = nn.Sequential(
            nn.Conv2d(3, 64, kernel_size=3, padding=1),
            nn.BatchNorm2d(64),
            nn.ReLU(inplace=True),
            nn.MaxPool2d(kernel_size=2, stride=2),
            
            nn.Conv2d(64, 128, kernel_size=3, padding=1),
            nn.BatchNorm2d(128),
            nn.ReLU(inplace=True),
            nn.MaxPool2d(kernel_size=2, stride=2),
            
            nn.Conv2d(128, 256, kernel_size=3, padding=1),
            nn.BatchNorm2d(256),
            nn.ReLU(inplace=True),
            nn.MaxPool2d(kernel_size=2, stride=2),
            
            nn.Conv2d(256, 512, kernel_size=3, padding=1),
            nn.BatchNorm2d(512),
            nn.ReLU(inplace=True),
            nn.MaxPool2d(kernel_size=2, stride=2),
        )
        
        self.classifier = nn.Sequential(
            nn.AdaptiveAvgPool2d((1, 1)),
            nn.Flatten(),
            nn.Linear(512, 256),
            nn.ReLU(inplace=True),
            nn.Dropout(0.5),
            nn.Linear(256, num_classes)
        )
    
    def forward(self, x):
        x = self.features(x)
        x = self.classifier(x)
        return x

class FaultDiagnosisPredictor:
    """故障诊断预测器"""
    
    def __init__(self, model_path: str = None):
        """
        初始化故障诊断预测器
        
        Args:
            model_path: 模型文件路径，如果为None则使用默认路径
        """
        self.model = None
        self.device = None
        self.is_loaded = False
        self.plot_lock = threading.Lock()
        
        # 故障类别定义
        self.class_names = ['ib600_2_new', 'n600_3_2_new', 'ob600_2_new', 'tb600_2_new']
        self.fault_types = ['内圈故障', '正常', '外圈故障', '滚动体故障']
        self.fault_descriptions = {
            'ib600_2_new': '轴承内圈故障，需要立即检查和维修',
            'n600_3_2_new': '设备运行正常，无需特殊处理',
            'ob600_2_new': '轴承外圈故障，建议安排维护',
            'tb600_2_new': '轴承滚动体故障，需要专业检测'
        }
        
        # 设置默认模型路径
        if model_path is None:
            model_path = os.path.join("fault diagnosis", "fault_cnn_model.pth")
        
        self.model_path = model_path
        
        # 尝试加载模型
        try:
            self._initialize_model()
        except Exception as e:
            logger.warning(f"故障诊断模型初始化失败: {e}")
    
    def _initialize_model(self):
        """初始化模型"""
        try:
            # 设备配置
            self.device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
            logger.info(f"故障诊断使用设备: {self.device}")
            
            # 检查模型文件是否存在
            if not os.path.exists(self.model_path):
                raise FileNotFoundError(f"模型文件不存在: {self.model_path}")
            
            # 加载模型
            self.model = FaultCNN(num_classes=4)
            
            # 加载checkpoint
            checkpoint = torch.load(self.model_path, map_location=self.device)
            
            # 处理不同格式的checkpoint
            if isinstance(checkpoint, dict):
                if 'model_state_dict' in checkpoint:
                    # 如果是训练checkpoint格式，提取model_state_dict
                    state_dict = checkpoint['model_state_dict']
                else:
                    # 如果是直接的state_dict
                    state_dict = checkpoint
            else:
                # 如果是直接的模型对象
                state_dict = checkpoint
            
            self.model.load_state_dict(state_dict)
            self.model.to(self.device)
            self.model.eval()
            
            self.is_loaded = True
            logger.info("故障诊断模型加载成功")
            
        except Exception as e:
            logger.error(f"故障诊断模型加载失败: {e}")
            self.is_loaded = False
            raise
    
    def _sequence_to_image(self, sequence: np.ndarray) -> Image.Image:
        """
        将1024长度的序列转换为小波变换图像
        
        Args:
            sequence: 1024长度的振动信号序列
            
        Returns:
            PIL.Image: 转换后的图像
        """
        try:
            # 小波变换参数
            scales = np.arange(1, 65)  # 尺度范围，生成64个尺度
            wavelet = 'cmor1.5-1.0'  # 指定带宽和中心频率参数
            
            # 连续小波变换
            coefficients, frequencies = pywt.cwt(sequence, scales, wavelet)
            
            # 使用线程锁确保matplotlib操作的线程安全
            with self.plot_lock:
                # 创建新的图形
                fig = plt.figure(figsize=(10, 6))
                plt.imshow(np.abs(coefficients), aspect='auto', cmap='jet')
                plt.axis('off')
                plt.tight_layout()
                
                # 将图像保存到内存缓冲区
                buf = io.BytesIO()
                plt.savefig(buf, format='png', dpi=100, bbox_inches='tight')
                buf.seek(0)
                
                # 从缓冲区读取图像
                image = Image.open(buf).convert('RGB')
                
                # 重要：显式关闭图形和清理资源
                plt.close(fig)
                plt.close('all')
                buf.close()
            
            return image
        except Exception as e:
            logger.error(f"序列转图像失败: {e}")
            raise
    
    def _preprocess_image(self, image: Image.Image, size: Tuple[int, int] = (224, 224)) -> torch.Tensor:
        """
        预处理图像
        
        Args:
            image: PIL图像
            size: 目标尺寸
            
        Returns:
            torch.Tensor: 预处理后的图像张量
        """
        try:
            image = image.resize(size)
            image = np.array(image)
            image = image.astype(np.float32) / 255.0
            image = torch.from_numpy(image).permute(2, 0, 1)
            return image
        except Exception as e:
            logger.error(f"图像预处理失败: {e}")
            raise
    
    def predict_single(self, sequence: List[float] or np.ndarray) -> Dict[str, Any]:
        """
        单个序列故障诊断预测
        
        Args:
            sequence: 1024长度的振动信号序列
            
        Returns:
            Dict: 预测结果
        """
        if not self.is_loaded:
            raise RuntimeError("故障诊断模型未加载")
        
        try:
            # 数据类型转换
            if isinstance(sequence, list):
                sequence = np.array(sequence, dtype=np.float32)
            elif isinstance(sequence, np.ndarray):
                sequence = sequence.astype(np.float32)
            else:
                raise ValueError("序列数据类型不支持")
            
            # 验证序列长度
            if len(sequence) != 1024:
                raise ValueError(f"序列长度必须为1024，当前长度为{len(sequence)}")
            
            # 转换为小波变换图像
            image = self._sequence_to_image(sequence)
            
            # 预处理图像
            image_tensor = self._preprocess_image(image).unsqueeze(0)  # 添加batch维度
            image_tensor = image_tensor.to(self.device)
            
            # 推理
            with torch.no_grad():
                outputs = self.model(image_tensor)
                probabilities = torch.softmax(outputs, dim=1)
                predicted_class = torch.argmax(outputs, dim=1).item()
                confidence = probabilities[0, predicted_class].item()
                probs = probabilities[0].cpu().numpy()
            
            # 构建详细结果
            class_probabilities = {}
            for i, (class_name, fault_type, prob) in enumerate(zip(self.class_names, self.fault_types, probs)):
                class_probabilities[class_name] = {
                    'fault_type': fault_type,
                    'probability': float(prob),
                    'is_predicted': i == predicted_class,
                    'description': self.fault_descriptions[class_name]
                }
            
            # 评估预测可靠性
            reliability = 'high' if confidence > 0.8 else 'medium' if confidence > 0.6 else 'low'
            reliability_text = '高' if confidence > 0.8 else '中等' if confidence > 0.6 else '低'
            
            # 检查前两个类别的概率差
            sorted_probs = np.sort(probs)[::-1]
            prob_diff = float(sorted_probs[0] - sorted_probs[1])
            
            # 故障严重程度评估
            severity = self._evaluate_severity(predicted_class, confidence)
            
            # 构建返回结果
            result = {
                'success': True,
                'prediction': {
                    'predicted_class': self.class_names[predicted_class],
                    'fault_type': self.fault_types[predicted_class],
                    'description': self.fault_descriptions[self.class_names[predicted_class]],
                    'confidence': float(confidence),
                    'reliability': reliability,
                    'reliability_text': reliability_text,
                    'severity': severity['level'],
                    'severity_text': severity['text'],
                    'recommendation': severity['recommendation']
                },
                'probabilities': class_probabilities,
                'analysis': {
                    'top_prob_difference': prob_diff,
                    'is_uncertain': prob_diff < 0.2,
                    'data_range': {
                        'min': float(sequence.min()),
                        'max': float(sequence.max()),
                        'mean': float(sequence.mean()),
                        'std': float(sequence.std())
                    }
                },
                'device': str(self.device),
                'processing_time': None  # 在路由中计算
            }
            
            return result
            
        except Exception as e:
            logger.error(f"故障诊断预测失败: {e}")
            raise
    
    def predict_batch(self, sequences: List[List[float]]) -> Dict[str, Any]:
        """
        批量故障诊断预测
        
        Args:
            sequences: 多个1024长度的序列列表
            
        Returns:
            Dict: 批量预测结果
        """
        if not self.is_loaded:
            raise RuntimeError("故障诊断模型未加载")
        
        try:
            results = []
            successful_count = 0
            
            for i, sequence in enumerate(sequences):
                try:
                    result = self.predict_single(sequence)
                    results.append({
                        'index': i,
                        'success': True,
                        'predicted_class': result['prediction']['predicted_class'],
                        'fault_type': result['prediction']['fault_type'],
                        'confidence': result['prediction']['confidence'],
                        'severity': result['prediction']['severity'],
                        'probabilities': [prob['probability'] for prob in result['probabilities'].values()]
                    })
                    successful_count += 1
                except Exception as e:
                    results.append({
                        'index': i,
                        'success': False,
                        'error': str(e)
                    })
            
            return {
                'success': True,
                'results': results,
                'summary': {
                    'total_processed': len(sequences),
                    'successful': successful_count,
                    'failed': len(sequences) - successful_count
                }
            }
            
        except Exception as e:
            logger.error(f"批量故障诊断预测失败: {e}")
            raise
    
    def _evaluate_severity(self, predicted_class: int, confidence: float) -> Dict[str, str]:
        """
        评估故障严重程度
        
        Args:
            predicted_class: 预测的类别索引
            confidence: 预测置信度
            
        Returns:
            Dict: 严重程度信息
        """
        class_name = self.class_names[predicted_class]
        
        # 根据故障类型和置信度评估严重程度
        if class_name == 'n600_3_2_new':  # 正常
            return {
                'level': 'normal',
                'text': '正常',
                'recommendation': '继续正常运行，定期监测'
            }
        elif class_name == 'ib600_2_new':  # 内圈故障
            if confidence > 0.8:
                return {
                    'level': 'critical',
                    'text': '严重',
                    'recommendation': '立即停机检查，安排紧急维修'
                }
            else:
                return {
                    'level': 'warning',
                    'text': '警告',
                    'recommendation': '尽快安排检查和维修'
                }
        elif class_name == 'ob600_2_new':  # 外圈故障
            if confidence > 0.8:
                return {
                    'level': 'warning',
                    'text': '警告',
                    'recommendation': '安排维护，监控运行状态'
                }
            else:
                return {
                    'level': 'attention',
                    'text': '注意',
                    'recommendation': '加强监测，准备维护计划'
                }
        elif class_name == 'tb600_2_new':  # 滚动体故障
            if confidence > 0.8:
                return {
                    'level': 'warning',
                    'text': '警告',
                    'recommendation': '安排专业检测，准备更换轴承'
                }
            else:
                return {
                    'level': 'attention',
                    'text': '注意',
                    'recommendation': '密切监控，联系技术支持'
                }
        
        return {
            'level': 'unknown',
            'text': '未知',
            'recommendation': '请联系技术支持进行诊断'
        }
    
    def get_model_info(self) -> Dict[str, Any]:
        """
        获取模型信息
        
        Returns:
            Dict: 模型信息
        """
        return {
            'model_loaded': self.is_loaded,
            'device': str(self.device) if self.device else 'unknown',
            'model_path': self.model_path,
            'class_names': self.class_names,
            'fault_types': self.fault_types,
            'fault_descriptions': self.fault_descriptions,
            'input_requirements': {
                'sequence_length': 1024,
                'data_type': 'float32',
                'format': 'JSON array',
                'description': '1024长度的振动信号时序数据'
            },
            'output_format': {
                'prediction': '预测结果详情',
                'probabilities': '各类别概率',
                'analysis': '数据分析结果',
                'severity': '故障严重程度评估'
            }
        }
    
    def get_health_status(self) -> Dict[str, Any]:
        """
        获取服务健康状态
        
        Returns:
            Dict: 健康状态信息
        """
        return {
            'status': 'healthy' if self.is_loaded else 'error',
            'model_loaded': self.is_loaded,
            'device': str(self.device) if self.device else 'unknown',
            'service_name': 'fault_diagnosis',
            'version': '1.0.0'
        }

# 全局预测器实例
_fault_predictor = None

def get_fault_predictor() -> FaultDiagnosisPredictor:
    """
    获取故障诊断预测器单例
    
    Returns:
        FaultDiagnosisPredictor: 预测器实例
    """
    global _fault_predictor
    if _fault_predictor is None:
        _fault_predictor = FaultDiagnosisPredictor()
    return _fault_predictor 