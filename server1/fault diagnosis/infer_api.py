from flask import Flask, request, jsonify
from flask_cors import CORS
import torch
import torch.nn as nn
import numpy as np
import pywt
import matplotlib
matplotlib.use('Agg')  # 使用非交互式后端
import matplotlib.pyplot as plt
from PIL import Image
import io
import json
import logging
from werkzeug.exceptions import BadRequest
import traceback
import threading

# 配置日志
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# 创建Flask应用
app = Flask(__name__)
CORS(app)  # 允许跨域请求

# 全局变量存储模型
model = None
device = None
class_names = ['ib600_2_new', 'n600_3_2_new', 'ob600_2_new', 'tb600_2_new']
fault_types = ['内圈故障', '正常', '外圈故障', '滚动体故障']

# 添加线程锁，确保matplotlib操作的线程安全
plot_lock = threading.Lock()

# 模型结构定义
class FaultCNN(nn.Module):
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

# 序列到图像的转换（修复版本）
def sequence_to_image(sequence):
    """将1024长度的序列转换为小波变换图像"""
    try:
        # 小波变换参数
        scales = np.arange(1, 65)  # 尺度范围，生成64个尺度
        wavelet = 'cmor1.5-1.0'  # 指定带宽和中心频率参数
        
        # 连续小波变换
        coefficients, frequencies = pywt.cwt(sequence, scales, wavelet)
        
        # 使用线程锁确保matplotlib操作的线程安全
        with plot_lock:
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
            plt.close('all')  # 关闭所有图形
            buf.close()
        
        return image
    except Exception as e:
        logger.error(f"序列转图像失败: {e}")
        raise

# 图像预处理
def preprocess_image(image, size=(224, 224)):
    """预处理图像"""
    try:
        image = image.resize(size)
        image = np.array(image)
        image = image.astype(np.float32) / 255.0
        image = torch.from_numpy(image).permute(2, 0, 1)
        return image
    except Exception as e:
        logger.error(f"图像预处理失败: {e}")
        raise

# 加载模型
def load_model(model_path, device):
    """加载训练好的模型"""
    try:
        model = FaultCNN(num_classes=4)
        model.load_state_dict(torch.load(model_path, map_location=device))
        model.to(device)
        model.eval()
        logger.info(f"模型加载成功，使用设备: {device}")
        return model
    except Exception as e:
        logger.error(f"模型加载失败: {e}")
        raise

# 序列推理函数
def predict_sequence(model, sequence, device):
    """对1024长度的序列进行推理"""
    try:
        # 检查序列长度
        if len(sequence) != 1024:
            raise ValueError(f"序列长度必须为1024，当前长度为{len(sequence)}")
        
        # 转换为小波变换图像
        image = sequence_to_image(sequence)
        
        # 预处理图像
        image_tensor = preprocess_image(image).unsqueeze(0)  # 添加batch维度
        image_tensor = image_tensor.to(device)
        
        # 推理
        with torch.no_grad():
            outputs = model(image_tensor)
            probabilities = torch.softmax(outputs, dim=1)
            predicted_class = torch.argmax(outputs, dim=1).item()
            confidence = probabilities[0, predicted_class].item()
        
        return predicted_class, confidence, probabilities[0].cpu().numpy()
    except Exception as e:
        logger.error(f"推理失败: {e}")
        raise

# 初始化模型
def initialize_model():
    """初始化模型，在应用启动时调用"""
    global model, device
    
    try:
        # 设备配置
        device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
        
        # 模型路径
        model_path = "fault_cnn_model.pth"
        
        # 加载模型
        model = load_model(model_path, device)
        
        logger.info("模型初始化完成")
        return True
    except Exception as e:
        logger.error(f"模型初始化失败: {e}")
        return False

# API路由
@app.route('/health', methods=['GET'])
def health_check():
    """健康检查接口"""
    return jsonify({
        'status': 'healthy',
        'model_loaded': model is not None,
        'device': str(device) if device else 'unknown'
    })

@app.route('/predict', methods=['POST'])
def predict():
    """故障诊断预测接口"""
    try:
        # 检查模型是否已加载
        if model is None:
            return jsonify({
                'success': False,
                'error': '模型未加载',
                'message': '请先初始化模型'
            }), 500
        
        # 获取请求数据
        data = request.get_json()
        if not data:
            return jsonify({
                'success': False,
                'error': '无效的请求数据',
                'message': '请发送JSON格式的数据'
            }), 400
        
        # 检查数据格式
        if 'sequence' not in data:
            return jsonify({
                'success': False,
                'error': '缺少序列数据',
                'message': '请在请求中包含"sequence"字段'
            }), 400
        
        # 获取序列数据
        sequence = data['sequence']
        
        # 数据类型转换
        if isinstance(sequence, list):
            sequence = np.array(sequence, dtype=np.float32)
        elif isinstance(sequence, str):
            # 如果是字符串，尝试解析为数组
            try:
                sequence = np.array(json.loads(sequence), dtype=np.float32)
            except:
                return jsonify({
                    'success': False,
                    'error': '序列数据格式错误',
                    'message': '无法解析序列数据'
                }), 400
        
        # 验证序列长度
        if len(sequence) != 1024:
            return jsonify({
                'success': False,
                'error': '序列长度错误',
                'message': f'序列长度必须为1024，当前长度为{len(sequence)}'
            }), 400
        
        # 进行推理
        pred_class, confidence, probs = predict_sequence(model, sequence, device)
        
        # 构建详细结果
        class_probabilities = {}
        for i, (class_name, fault_type, prob) in enumerate(zip(class_names, fault_types, probs)):
            class_probabilities[class_name] = {
                'fault_type': fault_type,
                'probability': float(prob),
                'is_predicted': i == pred_class
            }
        
        # 评估预测可靠性
        reliability = 'high' if confidence > 0.8 else 'medium' if confidence > 0.6 else 'low'
        reliability_text = '高' if confidence > 0.8 else '中等' if confidence > 0.6 else '低'
        
        # 检查前两个类别的概率差
        sorted_probs = np.sort(probs)[::-1]
        prob_diff = float(sorted_probs[0] - sorted_probs[1])
        
        # 返回结果
        result = {
            'success': True,
            'prediction': {
                'predicted_class': class_names[pred_class],
                'fault_type': fault_types[pred_class],
                'confidence': float(confidence),
                'reliability': reliability,
                'reliability_text': reliability_text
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
            'message': '推理完成'
        }
        
        return jsonify(result)
        
    except Exception as e:
        logger.error(f"预测接口错误: {e}")
        logger.error(traceback.format_exc())
        return jsonify({
            'success': False,
            'error': '内部服务器错误',
            'message': str(e)
        }), 500

@app.route('/predict_batch', methods=['POST'])
def predict_batch():
    """批量预测接口"""
    try:
        # 检查模型是否已加载
        if model is None:
            return jsonify({
                'success': False,
                'error': '模型未加载'
            }), 500
        
        # 获取请求数据
        data = request.get_json()
        if not data or 'sequences' not in data:
            return jsonify({
                'success': False,
                'error': '缺少序列数据',
                'message': '请在请求中包含"sequences"字段'
            }), 400
        
        sequences = data['sequences']
        results = []
        
        # 批量处理
        for i, sequence in enumerate(sequences):
            try:
                if isinstance(sequence, list):
                    sequence = np.array(sequence, dtype=np.float32)
                
                if len(sequence) != 1024:
                    results.append({
                        'index': i,
                        'success': False,
                        'error': f'序列长度错误: {len(sequence)}'
                    })
                    continue
                
                pred_class, confidence, probs = predict_sequence(model, sequence, device)
                
                results.append({
                    'index': i,
                    'success': True,
                    'predicted_class': class_names[pred_class],
                    'fault_type': fault_types[pred_class],
                    'confidence': float(confidence),
                    'probabilities': [float(p) for p in probs]
                })
                
            except Exception as e:
                results.append({
                    'index': i,
                    'success': False,
                    'error': str(e)
                })
        
        return jsonify({
            'success': True,
            'results': results,
            'total_processed': len(results)
        })
        
    except Exception as e:
        logger.error(f"批量预测接口错误: {e}")
        return jsonify({
            'success': False,
            'error': '内部服务器错误',
            'message': str(e)
        }), 500

@app.route('/model_info', methods=['GET'])
def model_info():
    """获取模型信息"""
    return jsonify({
        'model_loaded': model is not None,
        'device': str(device) if device else 'unknown',
        'class_names': class_names,
        'fault_types': fault_types,
        'input_requirements': {
            'sequence_length': 1024,
            'data_type': 'float32',
            'format': 'JSON array'
        }
    })

# 错误处理
@app.errorhandler(404)
def not_found(error):
    return jsonify({
        'success': False,
        'error': '接口不存在',
        'message': '请检查URL路径'
    }), 404

@app.errorhandler(405)
def method_not_allowed(error):
    return jsonify({
        'success': False,
        'error': '方法不允许',
        'message': '请使用正确的HTTP方法'
    }), 405

@app.errorhandler(500)
def internal_error(error):
    return jsonify({
        'success': False,
        'error': '内部服务器错误',
        'message': '服务器处理请求时发生错误'
    }), 500

# 应用启动
if __name__ == '__main__':
    # 初始化模型
    if initialize_model():
        logger.info("启动Flask应用...")
        app.run(
            host='0.0.0.0',
            port=5000,
            debug=True,
            threaded=True
        )
    else:
        logger.error("模型初始化失败，无法启动应用")
