#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import requests
import time

# 服务器配置
BASE_URL = "http://10.18.148.2:5000"

def test_health():
    """测试健康检查接口"""
    print("🔍 测试健康检查接口...")
    try:
        response = requests.get(f"{BASE_URL}/api/health", timeout=10)
        print(f"状态码: {response.status_code}")
        print(f"响应: {response.text}")
        return response.status_code == 200
    except Exception as e:
        print(f"❌ 健康检查失败: {e}")
        return False

def test_document_list():
    """测试文档列表接口"""
    print("\n📋 测试文档列表接口...")
    try:
        response = requests.get(f"{BASE_URL}/api/documents/", timeout=10)
        print(f"状态码: {response.status_code}")
        print(f"响应: {response.text[:200]}...")
        return response.status_code == 200
    except Exception as e:
        print(f"❌ 文档列表测试失败: {e}")
        return False

def test_ecs_files():
    """测试ECS文件列表接口"""
    print("\n🗂️ 测试ECS文件列表接口...")
    try:
        response = requests.get(f"{BASE_URL}/api/documents/ecs/files", timeout=30)
        print(f"状态码: {response.status_code}")
        print(f"响应: {response.text[:200]}...")
        return response.status_code == 200
    except Exception as e:
        print(f"❌ ECS文件列表测试失败: {e}")
        return False

if __name__ == "__main__":
    print("🚀 开始API连通性测试")
    print("="*50)
    
    # 测试基本连通性
    health_ok = test_health()
    
    # 测试文档接口
    doc_list_ok = test_document_list()
    
    # 测试ECS连接
    ecs_ok = test_ecs_files()
    
    print("\n" + "="*50)
    print("📊 测试结果:")
    print(f"健康检查: {'✅' if health_ok else '❌'}")
    print(f"文档列表: {'✅' if doc_list_ok else '❌'}")
    print(f"ECS连接: {'✅' if ecs_ok else '❌'}") 