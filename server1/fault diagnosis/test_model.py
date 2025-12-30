import torch
import torch.nn as nn
import numpy as np
import pywt
import matplotlib.pyplot as plt
from PIL import Image
import io
import os
import pandas as pd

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

# 序列到图像的转换
def sequence_to_image(sequence):
    """将1024长度的序列转换为小波变换图像"""
    # 小波变换参数
    scales = np.arange(1, 65)  # 尺度范围，生成64个尺度
    wavelet = 'cmor1.5-1.0'  # 指定带宽和中心频率参数
    
    # 连续小波变换
    coefficients, frequencies = pywt.cwt(sequence, scales, wavelet)
    
    # 转换为图像（不保存到文件，直接在内存中处理）
    plt.figure(figsize=(10, 6))
    plt.imshow(np.abs(coefficients), aspect='auto', cmap='jet')
    plt.axis('off')
    plt.tight_layout()
    
    # 将图像保存到内存缓冲区
    buf = io.BytesIO()
    plt.savefig(buf, format='png', dpi=100, bbox_inches='tight')
    buf.seek(0)
    
    # 从缓冲区读取图像
    image = Image.open(buf).convert('RGB')
    plt.close()
    
    return image

# 图像预处理
def preprocess_image(image, size=(224, 224)):
    """预处理图像"""
    image = image.resize(size)
    image = np.array(image)
    image = image.astype(np.float32) / 255.0
    image = torch.from_numpy(image).permute(2, 0, 1)
    return image

# 加载模型
def load_model(model_path, device):
    model = FaultCNN(num_classes=4)
    model.load_state_dict(torch.load(model_path, map_location=device))
    model.to(device)
    model.eval()
    return model

# 序列推理函数
def predict_sequence(model, sequence, device):
    """对1024长度的序列进行推理"""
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

# 主测试函数
def main():
    # 设备配置
    device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
    print(f"使用设备: {device}")
    
    # 模型路径
    model_path = "fault_cnn_model.pth"
    
    # 加载模型
    print("正在加载模型...")
    model = load_model(model_path, device)
    print("模型加载完成!")
    
    # 类别名称
    class_names = ['ib600_2_new', 'n600_3_2_new', 'ob600_2_new', 'tb600_2_new']
    fault_types = ['内圈故障', '正常', '外圈故障', '滚动体故障']
    
    # CSV文件路径
    csv_path = "dataset/600/ib600_2_new.csv"
    
    if os.path.exists(csv_path):
        print(f"\n从CSV文件读取数据: {csv_path}")
        
        # 读取CSV文件的第1行
        df = pd.read_csv(csv_path, header=None)
        sequence = df.iloc[0].values  # 取第一行
        
        print(f"序列长度: {len(sequence)}")
        print(f"序列数据范围: [{sequence.min():.4f}, {sequence.max():.4f}]")
        
        # 进行推理
        try:
            pred_class, confidence, probs = predict_sequence(model, sequence, device)
            
            print(f"\n========== 推理结果 ==========")
            print(f"预测类别: {class_names[pred_class]}")
            print(f"故障类型: {fault_types[pred_class]}")
            print(f"置信度: {confidence:.4f}")
            print(f"\n各类别概率:")
            for i, (class_name, fault_type, prob) in enumerate(zip(class_names, fault_types, probs)):
                marker = " ← 预测结果" if i == pred_class else ""
                print(f"  {class_name} ({fault_type}): {prob:.4f}{marker}")
            
            # 预测可靠性评估
            print(f"\n========== 预测评估 ==========")
            if confidence > 0.8:
                print("预测可靠性: 高")
            elif confidence > 0.6:
                print("预测可靠性: 中等")
            else:
                print("预测可靠性: 低")
                
            # 检查前两个类别的概率差
            sorted_probs = np.sort(probs)[::-1]
            prob_diff = sorted_probs[0] - sorted_probs[1]
            print(f"最高与次高概率差: {prob_diff:.4f}")
            
            if prob_diff < 0.2:
                print("注意: 前两个类别概率接近，预测可能不够确定")
                
        except Exception as e:
            print(f"推理过程中出错: {e}")
            
    else:
        print(f"文件不存在: {csv_path}")
        print("请确保CSV文件路径正确")

if __name__ == "__main__":
    main()