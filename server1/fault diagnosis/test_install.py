#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
故障诊断系统依赖验证脚本
Python 3.9环境测试
"""

import sys
import subprocess
import importlib

def check_python_version():
    """检查Python版本"""
    print("=" * 50)
    print("Python版本检查")
    print("=" * 50)
    
    version = sys.version_info
    print(f"当前Python版本: {version.major}.{version.minor}.{version.micro}")
    
    if version.major == 3 and version.minor >= 9:
        print("✓ Python版本符合要求")
        return True
    else:
        print("✗ Python版本不符合要求，需要Python 3.9+")
        return False

def check_package(package_name, import_name=None):
    """检查单个包是否安装"""
    if import_name is None:
        import_name = package_name
    
    try:
        module = importlib.import_module(import_name)
        version = getattr(module, '__version__', 'unknown')
        print(f"✓ {package_name}: {version}")
        return True
    except ImportError:
        print(f"✗ {package_name}: 未安装")
        return False

def check_torch_cuda():
    """检查PyTorch和CUDA支持"""
    try:
        import torch
        print(f"✓ PyTorch版本: {torch.__version__}")
        print(f"✓ CUDA可用: {torch.cuda.is_available()}")
        if torch.cuda.is_available():
            print(f"✓ CUDA版本: {torch.version.cuda}")
            print(f"✓ GPU数量: {torch.cuda.device_count()}")
            for i in range(torch.cuda.device_count()):
                print(f"  GPU {i}: {torch.cuda.get_device_name(i)}")
        return True
    except ImportError:
        print("✗ PyTorch未安装")
        return False

def test_core_functionality():
    """测试核心功能"""
    print("\n" + "=" * 50)
    print("核心功能测试")
    print("=" * 50)
    
    try:
        # 测试数据处理
        import numpy as np
        import pandas as pd
        
        # 测试小波变换
        import pywt
        
        # 测试图像处理
        from PIL import Image
        import matplotlib.pyplot as plt
        
        # 测试机器学习
        from sklearn.model_selection import train_test_split
        
        # 测试Flask
        from flask import Flask
        
        # 测试HTTP请求
        import requests
        
        print("✓ 所有核心功能模块导入成功")
        
        # 简单功能测试
        # 1. 数据处理测试
        data = np.random.randn(1024)
        df = pd.DataFrame({'data': data})
        print("✓ 数据处理功能正常")
        
        # 2. 小波变换测试
        scales = np.arange(1, 10)
        coefficients, _ = pywt.cwt(data[:100], scales, 'cmor1.5-1.0')
        print("✓ 小波变换功能正常")
        
        # 3. 图像处理测试
        test_image = Image.new('RGB', (100, 100), color='red')
        print("✓ 图像处理功能正常")
        
        # 4. Flask测试
        app = Flask(__name__)
        print("✓ Flask应用创建成功")
        
        # 5. Requests测试
        # 简单测试requests库是否可用
        import requests
        print("✓ HTTP请求库可用")
        
        return True
        
    except Exception as e:
        print(f"✗ 核心功能测试失败: {e}")
        return False

def main():
    """主函数"""
    print("故障诊断系统 - 环境验证")
    print("Python 3.9环境检查\n")
    
    # 检查Python版本
    if not check_python_version():
        sys.exit(1)
    
    print("\n" + "=" * 50)
    print("依赖包检查")
    print("=" * 50)
    
    # 核心依赖包列表
    packages = [
        ('torch', 'torch'),
        ('torchvision', 'torchvision'),
        ('numpy', 'numpy'),
        ('scipy', 'scipy'),
        ('pandas', 'pandas'),
        ('PyWavelets', 'pywt'),
        ('Pillow', 'PIL'),
        ('matplotlib', 'matplotlib'),
        ('scikit-learn', 'sklearn'),
        ('Flask', 'flask'),
        ('Flask-CORS', 'flask_cors'),
        ('requests', 'requests'),
    ]
    
    failed_packages = []
    
    for package_name, import_name in packages:
        if not check_package(package_name, import_name):
            failed_packages.append(package_name)
    
    # 特殊检查PyTorch和CUDA
    print("\n" + "=" * 50)
    print("PyTorch和CUDA检查")
    print("=" * 50)
    check_torch_cuda()
    
    # 测试核心功能
    if not test_core_functionality():
        sys.exit(1)
    
    print("\n" + "=" * 50)
    print("验证结果")
    print("=" * 50)
    
    if failed_packages:
        print(f"✗ 以下包未安装: {', '.join(failed_packages)}")
        print("\n安装命令:")
        print("pip install -r requirements.txt")
        sys.exit(1)
    else:
        print("✓ 所有依赖包安装正确")
        print("✓ 核心功能测试通过")
        print("✓ 环境配置完成，可以运行故障诊断系统")

if __name__ == "__main__":
    main() 