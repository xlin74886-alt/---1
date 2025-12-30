"""
寿命预测系统工具类
基于BiLSTM-KAN网络的轴承寿命预测
"""

import os
import sys
import torch
import torch.nn as nn
import numpy as np
import joblib
import logging
import threading
from typing import Tuple, Dict, List, Any, Union
from sklearn.preprocessing import MinMaxScaler
import scipy.fft as fft
import warnings
warnings.filterwarnings("ignore")

# 设置环境变量避免OpenMP冲突
os.environ['KMP_DUPLICATE_LIB_OK'] = 'TRUE'
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '2'

# 添加模型预测目录到系统路径
current_dir = os.path.dirname(os.path.abspath(__file__))
parent_dir = os.path.dirname(current_dir)
model_dir = os.path.join(parent_dir, "模型预测")
if model_dir not in sys.path:
    sys.path.append(model_dir)

# 配置日志
logger = logging.getLogger(__name__)

# 导入KAN网络定义
try:
    from Handwritten_network.kan import KAN
    kan_available = True
except ImportError:
    logger.warning("KAN网络模块导入失败，将使用备用实现")
    kan_available = False

class BiLSTM_ekan(nn.Module):
    """BiLSTM-KAN混合网络模型"""
    
    def __init__(self, input_dim, hidden_dim, num_layers, output_dim):
        super(BiLSTM_ekan, self).__init__()
        self.hidden_dim = hidden_dim
        self.num_layers = num_layers

        # 双向LSTM网络层
        self.lstm = nn.LSTM(input_dim, hidden_dim, num_layers, 
                           batch_first=True, bidirectional=True)
        
        # 全连接层（因为是双向，所以输入是 hidden_dim * 2）
        self.fc1 = nn.Linear(hidden_dim * 2, 32)
        self.dropout = nn.Dropout(0.1)
        
        # KAN层或全连接层
        if kan_available:
            try:
                self.e_kan = KAN([32, 5, output_dim])
                self.use_kan = True
            except Exception as e:
                logger.warning(f"KAN层初始化失败: {e}，使用全连接层")
                self.fc2 = nn.Linear(32, output_dim)
                self.use_kan = False
        else:
            self.fc2 = nn.Linear(32, output_dim)
            self.use_kan = False

    def forward(self, x):
        batch_size = x.size(0)
        device = x.device
        
        # 初始化隐藏状态和细胞状态
        h0 = torch.zeros(self.num_layers * 2, batch_size, self.hidden_dim).to(device)
        c0 = torch.zeros(self.num_layers * 2, batch_size, self.hidden_dim).to(device)
        
        # 前向传播双向LSTM
        lstm_out, (hn, cn) = self.lstm(x, (h0, c0))
        lstm_out = lstm_out[:, -1, :]  # 选取最后一个时间步的输出
        
        # 全连接层
        fc_out = torch.relu(self.fc1(lstm_out))
        dro_out = self.dropout(fc_out)
        
        # KAN层或最终全连接层
        if self.use_kan:
            out = self.e_kan(dro_out)
        else:
            out = self.fc2(dro_out)
        
        return out

class LifespanPredictor:
    """轴承寿命预测器"""
    
    def __init__(self, model_path: str = None):
        """
        初始化寿命预测器
        
        Args:
            model_path: 模型文件路径，如果为None则使用默认路径
        """
        self.model = None
        self.scaler = None
        self.device = None
        self.is_loaded = False
        self.model_lock = threading.Lock()
        
        # 模型参数
        self.input_dim = 2560  # FFT后的完整特征维度（不取一半）
        self.hidden_dim = 128
        self.num_layers = 2
        self.output_dim = 1
        self.sequence_length = 2560  # 原始数据长度
        
        # 设置默认模型路径
        if model_path is None:
            model_path = os.path.join("模型预测", "Save_models", "BiLSTM_KAN_model.joblib")
        
        self.model_path = model_path
        
        # 尝试加载模型
        try:
            self._initialize_model()
        except Exception as e:
            logger.warning(f"寿命预测模型初始化失败: {e}")
    
    def _initialize_model(self):
        """初始化模型"""
        try:
            # 设备配置
            self.device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
            logger.info(f"寿命预测使用设备: {self.device}")
            
            # 检查模型文件是否存在
            if not os.path.exists(self.model_path):
                raise FileNotFoundError(f"模型文件不存在: {self.model_path}")
            
            # 加载模型
            try:
                # 尝试加载joblib格式的模型
                model_data = joblib.load(self.model_path)
                
                if isinstance(model_data, dict):
                    # 如果是字典格式，提取模型和scaler
                    self.model = model_data.get('model')
                    self.scaler = model_data.get('scaler')
                else:
                    # 如果直接是模型对象
                    self.model = model_data
                    # 创建默认的scaler
                    self.scaler = MinMaxScaler(feature_range=(0, 1))
                
            except Exception:
                # 如果joblib加载失败，尝试torch加载
                checkpoint = torch.load(self.model_path, map_location=self.device)
                
                # 创建模型实例
                self.model = BiLSTM_ekan(
                    input_dim=self.input_dim,
                    hidden_dim=self.hidden_dim,
                    num_layers=self.num_layers,
                    output_dim=self.output_dim
                )
                
                # 加载状态字典
                if isinstance(checkpoint, dict):
                    if 'model_state_dict' in checkpoint:
                        state_dict = checkpoint['model_state_dict']
                    elif 'state_dict' in checkpoint:
                        state_dict = checkpoint['state_dict']
                    else:
                        state_dict = checkpoint
                else:
                    state_dict = checkpoint
                
                self.model.load_state_dict(state_dict)
                
                # 创建默认的scaler
                self.scaler = MinMaxScaler(feature_range=(0, 1))
            
            # 确保模型在正确设备上
            if hasattr(self.model, 'to'):
                self.model.to(self.device)
                self.model.eval()
            
            self.is_loaded = True
            logger.info("寿命预测模型加载成功")
            
        except Exception as e:
            logger.error(f"寿命预测模型加载失败: {e}")
            self.is_loaded = False
            raise
    
    def _preprocess_data(self, data: np.ndarray) -> np.ndarray:
        """
        数据预处理：FFT变换和归一化
        
        Args:
            data: 原始振动数据 (2560长度)
            
        Returns:
            预处理后的数据
        """
        try:
            # 确保数据长度为2560
            if len(data) != self.sequence_length:
                if len(data) > self.sequence_length:
                    data = data[:self.sequence_length]
                else:
                    # 零填充
                    data = np.pad(data, (0, self.sequence_length - len(data)), 'constant')
            
            # FFT变换
            fft_data = np.abs(fft.fft(data))
            
            # 使用完整的FFT数据（不取一半，因为原始模型使用完整数据）
            # fft_data = fft_data[:self.input_dim]  # 注释掉这行，使用完整数据
            
            # 归一化
            if self.scaler is not None:
                try:
                    # 尝试使用预训练的scaler
                    fft_data_2d = fft_data.reshape(1, -1)
                    fft_data_normalized = self.scaler.transform(fft_data_2d)
                    fft_data = fft_data_normalized.flatten()
                except Exception as e:
                    # 如果scaler未训练，使用简单归一化
                    logger.warning(f"Scaler未训练，使用简单归一化: {e}")
                    fft_data = (fft_data - fft_data.min()) / (fft_data.max() - fft_data.min() + 1e-8)
            else:
                # 简单归一化到[0,1]
                fft_data = (fft_data - fft_data.min()) / (fft_data.max() - fft_data.min() + 1e-8)
            
            return fft_data
            
        except Exception as e:
            logger.error(f"数据预处理失败: {e}")
            raise
    
    def predict_single(self, data: Union[List[float], np.ndarray]) -> Dict[str, Any]:
        """
        单个序列寿命预测
        
        Args:
            data: 2560长度的振动信号序列
            
        Returns:
            Dict: 预测结果
        """
        if not self.is_loaded:
            raise RuntimeError("寿命预测模型未加载")
        
        try:
            # 数据类型转换
            if isinstance(data, list):
                data = np.array(data, dtype=np.float32)
            elif isinstance(data, np.ndarray):
                data = data.astype(np.float32)
            else:
                raise ValueError("数据类型不支持")
            
            # 验证数据长度
            if len(data) != self.sequence_length:
                logger.warning(f"输入数据长度为{len(data)}，预期为{self.sequence_length}，将进行调整")
            
            # 数据预处理
            processed_data = self._preprocess_data(data)
            
            # 重塑为模型输入格式 [batch_size, seq_len, features]
            model_input = processed_data.reshape(1, 1, -1)
            model_input = torch.from_numpy(model_input).float().to(self.device)
            
            # 模型预测
            with torch.no_grad():
                with self.model_lock:
                    if hasattr(self.model, 'eval'):
                        self.model.eval()
                    
                    prediction = self.model(model_input)
                    
                    if torch.is_tensor(prediction):
                        prediction = prediction.cpu().numpy()
                    
                    # 提取预测值
                    predicted_life = float(prediction[0, 0])
            
            # 健康状态评估
            health_status = self._evaluate_health_status(predicted_life)
            
            # 数据统计
            data_stats = {
                'min': float(data.min()),
                'max': float(data.max()),
                'mean': float(data.mean()),
                'std': float(data.std()),
                'rms': float(np.sqrt(np.mean(data**2)))
            }
            
            # 构建返回结果
            result = {
                'success': True,
                'prediction': {
                    'predicted_life': predicted_life,
                    'life_percentage': min(max(predicted_life * 100, 0), 100),
                    'health_status': health_status['status'],
                    'health_level': health_status['level'],
                    'recommendation': health_status['recommendation'],
                    'urgency': health_status['urgency']
                },
                'data_analysis': {
                    'original_length': len(data),
                    'processed_length': len(processed_data),
                    'data_stats': data_stats,
                    'fft_applied': True
                },
                'model_info': {
                    'model_type': 'BiLSTM-KAN',
                    'device': str(self.device),
                    'sequence_length': self.sequence_length,
                    'feature_dim': self.input_dim
                }
            }
            
            return result
            
        except Exception as e:
            logger.error(f"寿命预测失败: {e}")
            raise
    
    def predict_batch(self, data_list: List[Union[List[float], np.ndarray]]) -> Dict[str, Any]:
        """
        批量寿命预测
        
        Args:
            data_list: 多个2560长度的序列列表
            
        Returns:
            Dict: 批量预测结果
        """
        if not self.is_loaded:
            raise RuntimeError("寿命预测模型未加载")
        
        try:
            results = []
            successful_count = 0
            
            for i, data in enumerate(data_list):
                try:
                    result = self.predict_single(data)
                    results.append({
                        'index': i,
                        'success': True,
                        'predicted_life': result['prediction']['predicted_life'],
                        'life_percentage': result['prediction']['life_percentage'],
                        'health_status': result['prediction']['health_status'],
                        'health_level': result['prediction']['health_level']
                    })
                    successful_count += 1
                except Exception as e:
                    results.append({
                        'index': i,
                        'success': False,
                        'error': str(e)
                    })
            
            # 计算批量统计
            successful_predictions = [r for r in results if r['success']]
            if successful_predictions:
                life_values = [r['predicted_life'] for r in successful_predictions]
                batch_stats = {
                    'mean_life': float(np.mean(life_values)),
                    'min_life': float(np.min(life_values)),
                    'max_life': float(np.max(life_values)),
                    'std_life': float(np.std(life_values))
                }
            else:
                batch_stats = {}
            
            return {
                'success': True,
                'results': results,
                'summary': {
                    'total_processed': len(data_list),
                    'successful': successful_count,
                    'failed': len(data_list) - successful_count,
                    'success_rate': round(successful_count / len(data_list) * 100, 2)
                },
                'batch_statistics': batch_stats
            }
            
        except Exception as e:
            logger.error(f"批量寿命预测失败: {e}")
            raise
    
    def _evaluate_health_status(self, predicted_life: float) -> Dict[str, str]:
        """
        评估健康状态
        
        Args:
            predicted_life: 预测的剩余寿命 (0-1)
            
        Returns:
            Dict: 健康状态信息
        """
        # 健康状态分级
        if predicted_life >= 0.8:
            return {
                'status': '健康',
                'level': 'excellent',
                'recommendation': '设备状态良好，继续正常运行',
                'urgency': 'low'
            }
        elif predicted_life >= 0.6:
            return {
                'status': '良好',
                'level': 'good',
                'recommendation': '设备状态良好，建议定期监测',
                'urgency': 'low'
            }
        elif predicted_life >= 0.4:
            return {
                'status': '注意',
                'level': 'attention',
                'recommendation': '设备开始老化，增加监测频率',
                'urgency': 'medium'
            }
        elif predicted_life >= 0.2:
            return {
                'status': '警告',
                'level': 'warning',
                'recommendation': '设备老化严重，安排维护检修',
                'urgency': 'high'
            }
        else:
            return {
                'status': '危险',
                'level': 'critical',
                'recommendation': '设备接近失效，立即停机检修',
                'urgency': 'critical'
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
            'model_type': 'BiLSTM-KAN',
            'input_requirements': {
                'sequence_length': self.sequence_length,
                'data_type': 'float32',
                'format': 'JSON array',
                'description': '2560长度的振动信号时序数据'
            },
            'output_format': {
                'predicted_life': '预测剩余寿命 (0-1)',
                'life_percentage': '寿命百分比 (0-100%)',
                'health_status': '健康状态评估',
                'recommendation': '维护建议'
            },
            'model_parameters': {
                'input_dim': self.input_dim,
                'hidden_dim': self.hidden_dim,
                'num_layers': self.num_layers,
                'output_dim': self.output_dim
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
            'service_name': 'lifespan_prediction',
            'version': '1.0.0',
            'kan_available': kan_available
        }

# 全局预测器实例
_lifespan_predictor = None

def get_lifespan_predictor() -> LifespanPredictor:
    """
    获取寿命预测器单例
    
    Returns:
        LifespanPredictor: 预测器实例
    """
    global _lifespan_predictor
    if _lifespan_predictor is None:
        _lifespan_predictor = LifespanPredictor()
    return _lifespan_predictor 