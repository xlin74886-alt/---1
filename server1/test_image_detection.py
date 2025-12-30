#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
图像检测API测试脚本
"""

import requests
import json
import time
import os
from datetime import datetime

def test_image_detection_api():
    """测试图像检测API"""
    print("🔍 图像检测API测试")
    print("=" * 60)
    
    base_url = "http://127.0.0.1:5000/api/image-detection"
    
    # 1. 测试健康检查
    print("1️⃣ 测试健康检查")
    try:
        response = requests.get(f"{base_url}/health", timeout=10)
        if response.status_code == 200:
            result = response.json()
            print(f"✅ 健康检查成功")
            print(f"   - 服务状态: {result['service_status']}")
            print(f"   - 支持格式: {result['supported_formats']}")
            if 'model_info' in result:
                model_info = result['model_info']
                print(f"   - 模型设备: {model_info.get('device', 'N/A')}")
                print(f"   - 检测类别数: {model_info.get('class_count', 'N/A')}")
        else:
            print(f"❌ 健康检查失败: HTTP {response.status_code}")
            print(f"   响应: {response.text[:200]}")
    except Exception as e:
        print(f"❌ 健康检查错误: {e}")
    
    print()
    
    # 2. 测试模型信息
    print("2️⃣ 测试模型信息")
    try:
        response = requests.get(f"{base_url}/model-info", timeout=10)
        if response.status_code == 200:
            result = response.json()
            print(f"✅ 获取模型信息成功")
            model_info = result['model_info']
            print(f"   - 模型路径: {model_info.get('model_path', 'N/A')}")
            print(f"   - 模型类型: {model_info.get('model_type', 'N/A')}")
            print(f"   - 运行设备: {model_info.get('device', 'N/A')}")
            print(f"   - 检测类别: {model_info.get('classes', [])}")
        else:
            print(f"❌ 获取模型信息失败: HTTP {response.status_code}")
    except Exception as e:
        print(f"❌ 模型信息错误: {e}")
    
    print()
    
    # 3. 测试检测端点
    print("3️⃣ 测试检测端点")
    try:
        response = requests.get(f"{base_url}/test", timeout=5)
        if response.status_code == 200:
            result = response.json()
            print(f"✅ 检测端点正常: {result['message']}")
            print(f"   - 检测器可用: {result['detector_available']}")
        else:
            print(f"❌ 检测端点异常: HTTP {response.status_code}")
    except Exception as e:
        print(f"❌ 检测端点错误: {e}")
    
    print()
    
    # 4. 创建测试图像（如果没有的话）
    print("4️⃣ 准备测试图像")
    test_image_path = create_test_image()
    if test_image_path:
        print(f"✅ 测试图像已准备: {test_image_path}")
        
        # 5. 测试单张图像检测
        print("\n5️⃣ 测试单张图像检测")
        test_single_image_detection(base_url, test_image_path)
        
        # 6. 测试批量检测
        print("\n6️⃣ 测试批量图像检测")
        test_batch_image_detection(base_url, test_image_path)
        
        # 清理测试文件
        cleanup_test_files(test_image_path)
    else:
        print("❌ 无法准备测试图像，跳过检测测试")
    
    print("\n" + "=" * 60)
    print("🎯 图像检测API测试完成")

def test_single_image_detection(base_url, image_path):
    """测试单张图像检测"""
    try:
        with open(image_path, 'rb') as f:
            files = {'image': f}
            data = {
                'confidence': 0.5,
                'iou_threshold': 0.5,
                'save_result': 'true'
            }
            
            start_time = time.time()
            response = requests.post(
                f"{base_url}/detect", 
                files=files, 
                data=data,
                timeout=30
            )
            processing_time = time.time() - start_time
        
        if response.status_code == 200:
            result = response.json()
            if result['success']:
                print(f"✅ 单张图像检测成功")
                print(f"   - 处理时间: {processing_time:.3f}s")
                print(f"   - 检测到对象: {result['summary']['total_objects']}个")
                print(f"   - 图像尺寸: {result['image_info']['width']}x{result['image_info']['height']}")
                
                if result['detections']:
                    print(f"   - 检测详情:")
                    for i, det in enumerate(result['detections'][:3]):  # 只显示前3个
                        print(f"     {i+1}. {det['class_name']}: {det['confidence']:.3f}")
                
                if 'annotated_image_base64' in result:
                    print(f"   - 标注图像: 已生成base64编码")
                
                # 保存检测结果
                save_detection_result(result, "single_detection_result.json")
            else:
                print(f"❌ 检测失败: {result.get('error', '未知错误')}")
        else:
            print(f"❌ 检测请求失败: HTTP {response.status_code}")
            print(f"   响应: {response.text[:200]}")
            
    except Exception as e:
        print(f"❌ 单张图像检测错误: {e}")

def test_batch_image_detection(base_url, image_path):
    """测试批量图像检测"""
    try:
        # 创建多个相同的测试图像
        files = []
        for i in range(3):
            files.append(('images', open(image_path, 'rb')))
        
        data = {
            'confidence': 0.5,
            'iou_threshold': 0.5,
            'save_result': 'false'
        }
        
        start_time = time.time()
        response = requests.post(
            f"{base_url}/batch-detect", 
            files=files, 
            data=data,
            timeout=60
        )
        processing_time = time.time() - start_time
        
        # 关闭文件
        for _, file in files:
            file.close()
        
        if response.status_code == 200:
            result = response.json()
            if result['success']:
                print(f"✅ 批量图像检测成功")
                print(f"   - 处理时间: {processing_time:.3f}s")
                print(f"   - 总文件数: {result['batch_info']['total_files']}")
                print(f"   - 成功处理: {result['batch_info']['processed_files']}个")
                print(f"   - 失败文件: {result['batch_info']['failed_files']}个")
                print(f"   - 总检测对象: {result['summary']['total_objects']}个")
                
                if result['summary']['class_counts']:
                    print(f"   - 类别统计: {result['summary']['class_counts']}")
                
                # 保存批量检测结果
                save_detection_result(result, "batch_detection_result.json")
            else:
                print(f"❌ 批量检测失败: {result.get('error', '未知错误')}")
        else:
            print(f"❌ 批量检测请求失败: HTTP {response.status_code}")
            print(f"   响应: {response.text[:200]}")
            
    except Exception as e:
        print(f"❌ 批量图像检测错误: {e}")

def create_test_image():
    """创建测试图像"""
    try:
        # 检查是否有现成的图像文件
        test_images = ['test.jpg', 'test.png', 'sample.jpg', 'sample.png']
        for img in test_images:
            if os.path.exists(img):
                return img
        
        # 如果没有现成的图像，创建一个简单的测试图像
        try:
            from PIL import Image, ImageDraw
            import numpy as np
            
            # 创建一个简单的测试图像
            width, height = 640, 480
            image = Image.new('RGB', (width, height), color='lightblue')
            draw = ImageDraw.Draw(image)
            
            # 画一些简单的图形
            draw.rectangle([100, 100, 200, 200], fill='red', outline='black')
            draw.ellipse([300, 150, 400, 250], fill='green', outline='black')
            draw.rectangle([450, 200, 550, 350], fill='yellow', outline='black')
            
            # 保存图像
            test_path = 'test_image.jpg'
            image.save(test_path, 'JPEG')
            return test_path
            
        except ImportError:
            print("⚠️ PIL模块不可用，无法创建测试图像")
            return None
            
    except Exception as e:
        print(f"⚠️ 创建测试图像失败: {e}")
        return None

def save_detection_result(result, filename):
    """保存检测结果到文件"""
    try:
        with open(filename, 'w', encoding='utf-8') as f:
            json.dump(result, f, indent=2, ensure_ascii=False)
        print(f"   - 结果已保存到: {filename}")
    except Exception as e:
        print(f"   - 保存结果失败: {e}")

def cleanup_test_files(*files):
    """清理测试文件"""
    for file in files:
        try:
            if file and os.path.exists(file) and file.startswith('test_'):
                os.remove(file)
        except:
            pass

def test_api_connectivity():
    """测试API基础连通性"""
    print("🌐 测试API连通性...")
    try:
        response = requests.get('http://127.0.0.1:5000/', timeout=5)
        print(f"✅ 服务器连接正常: HTTP {response.status_code}")
        return True
    except requests.exceptions.ConnectionError:
        print("❌ 无法连接到服务器 (127.0.0.1:5000)")
        print("💡 请确保Flask服务器正在运行: python app.py")
        return False
    except Exception as e:
        print(f"❌ 连接测试失败: {e}")
        return False

if __name__ == "__main__":
    print("🚀 启动图像检测API测试")
    print(f"⏰ 测试时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print()
    
    # 首先测试基础连通性
    if test_api_connectivity():
        print()
        test_image_detection_api()
    else:
        print("\n❌ 无法连接到服务器，请先启动Flask应用")
        print("   运行命令: python app.py")
    
    print(f"\n⏰ 测试结束: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}") 