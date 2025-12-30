#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import requests
import os
import time

# 服务器配置
BASE_URL = "http://10.18.148.2:5000/api/documents"

def test_simple_upload():
    """测试简单直接上传功能"""
    print("🧪 创建测试文件...")
    
    # 创建一个测试文件
    test_file = "simple_test.txt"
    with open(test_file, 'w', encoding='utf-8') as f:
        f.write("这是简单直接上传测试文件\n")
        f.write(f"创建时间: {time.strftime('%Y-%m-%d %H:%M:%S')}\n")
        f.write("测试内容: 直接上传到ECS服务器")
    
    file_handle = None
    try:
        print(f"📤 测试简单上传功能: {test_file}")
        
        # 准备上传数据
        file_handle = open(test_file, 'rb')
        files = {'file': file_handle}
        data = {
            'title': '简单上传测试文档',
            'description': '测试直接上传到ECS功能',
            'type': 'technical',
            'uploaded_by': 'simple_test_user'
        }
        
        print("正在发送请求到上传接口...")
        start_time = time.time()
        
        # 发送上传请求
        response = requests.post(f"{BASE_URL}/upload", files=files, data=data, timeout=60)
        
        upload_time = time.time() - start_time
        print(f"请求耗时: {upload_time:.2f}秒")
        
        print(f"响应状态码: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            print(f"✅ 上传成功!")
            print(f"响应消息: {result.get('message')}")
            if result.get('success'):
                document = result.get('document', {})
                print(f"文档ID: {document.get('id')}")
                print(f"标题: {document.get('title')}")
                print(f"文件名: {document.get('filename')}")
                print(f"文件大小: {document.get('file_size')} 字节")
                print(f"文件类型: {document.get('file_type')}")
                print(f"文档类型: {document.get('doc_type')}")
                print(f"状态: {document.get('status')}")
                print(f"上传时间: {document.get('upload_time')}")
                print(f"上传者: {document.get('uploaded_by')}")
                print(f"文件URL: {document.get('file_url')}")
                return document
            else:
                print(f"❌ 上传失败: {result.get('message')}")
                return None
        else:
            print(f"❌ HTTP错误: {response.status_code}")
            try:
                error_info = response.json()
                print(f"错误详情: {error_info}")
            except:
                print(f"响应内容: {response.text}")
            return None
            
    except requests.exceptions.Timeout:
        print("❌ 请求超时（60秒）")
        return None
    except Exception as e:
        print(f"❌ 异常: {str(e)}")
        return None
    finally:
        # 确保文件句柄被正确关闭
        if file_handle:
            file_handle.close()
            print("🔒 文件句柄已关闭")
        
        # 清理测试文件
        try:
            if os.path.exists(test_file):
                os.remove(test_file)
                print(f"🧹 清理文件: {test_file}")
        except Exception as e:
            print(f"⚠️ 删除文件时出错: {e}")

def test_document_list():
    """测试文档列表"""
    print("\n📋 测试文档列表...")
    try:
        response = requests.get(f"{BASE_URL}/", timeout=10)
        print(f"状态码: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            if result.get('success'):
                documents = result.get('documents', [])
                pagination = result.get('pagination', {})
                print(f"✅ 找到 {len(documents)} 个文档")
                print(f"总数量: {pagination.get('total', 0)}")
                
                for i, doc in enumerate(documents[:5], 1):  # 显示前5个文档
                    status_emoji = {
                        'published': '✅',
                        'reviewing': '🔄',
                        'draft': '❌',
                        'archived': '📦'
                    }.get(doc.get('status'), '❓')
                    
                    print(f"  {i}. {status_emoji} {doc.get('title')} ({doc.get('filename')})")
                    print(f"     状态: {doc.get('status')}, 大小: {doc.get('file_size')} 字节")
                    print(f"     上传时间: {doc.get('upload_time')}")
                    print(f"     上传者: {doc.get('uploaded_by')}")
                return documents
            else:
                print(f"❌ 获取失败: {result.get('message')}")
        else:
            print(f"❌ HTTP错误: {response.status_code}")
    except Exception as e:
        print(f"❌ 异常: {str(e)}")
    return []

def test_ecs_file_list():
    """测试ECS文件列表"""
    print("\n🗂️ 测试ECS文件列表...")
    try:
        response = requests.get(f"{BASE_URL}/ecs/files", timeout=30)
        print(f"状态码: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            if result.get('success'):
                files = result.get('files', [])
                print(f"✅ ECS服务器上找到 {len(files)} 个文件")
                for i, file_info in enumerate(files[-5:], 1):  # 显示最后5个文件
                    print(f"  {i}. {file_info.get('name')} ({file_info.get('size')}) - {file_info.get('modified')}")
                return files
            else:
                print(f"❌ 获取失败: {result.get('message')}")
        else:
            print(f"❌ HTTP错误: {response.status_code}")
    except Exception as e:
        print(f"❌ 异常: {str(e)}")
    return []

if __name__ == "__main__":
    print("🚀 开始测试简单直接上传功能")
    print("="*60)
    
    # 测试简单上传
    doc = test_simple_upload()
    
    # 测试文档列表
    test_document_list()
    
    # 测试ECS文件列表
    test_ecs_file_list()
    
    print("\n" + "="*60)
    print("✅ 测试完成!") 