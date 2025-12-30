#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import requests
import os
import time

# 服务器配置
BASE_URL = "http://10.18.148.2:5000/api/documents"

def test_improved_upload():
    """测试改进后的ECS上传功能"""
    print("🧪 创建测试文件...")
    
    # 创建一个测试文件
    test_file = "improved_test.txt"
    with open(test_file, 'w', encoding='utf-8') as f:
        f.write("这是改进后的ECS上传测试文件\n包含多行内容\n测试重试机制和连接稳定性")
    
    file_handle = None
    try:
        print(f"📤 测试改进后的上传功能: {test_file}")
        
        # 准备上传数据
        file_handle = open(test_file, 'rb')
        files = {'file': file_handle}
        data = {
            'title': '改进后的测试文档',
            'description': '测试改进后的ECS上传功能，包含重试机制',
            'type': 'technical',
            'uploaded_by': 'improved_test_user'
        }
        
        print("正在发送请求到改进后的上传接口...")
        start_time = time.time()
        
        # 使用正常的上传接口（已改进）
        response = requests.post(f"{BASE_URL}/upload", files=files, data=data, timeout=120)
        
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
                print(f"上传时间: {document.get('upload_time')}")
                print(f"上传者: {document.get('uploaded_by')}")
                return document.get('id')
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
        print("❌ 请求超时（120秒）")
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

def test_ecs_file_list():
    """测试ECS文件列表功能"""
    print("\n🗂️ 测试ECS文件列表...")
    try:
        response = requests.get(f"{BASE_URL}/ecs/files", timeout=30)
        print(f"状态码: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            if result.get('success'):
                files = result.get('files', [])
                print(f"✅ 找到 {len(files)} 个文件")
                for i, file_info in enumerate(files, 1):
                    print(f"  {i}. {file_info.get('name')} ({file_info.get('size')}) - {file_info.get('modified')}")
                return files
            else:
                print(f"❌ 获取失败: {result.get('message')}")
        else:
            print(f"❌ HTTP错误: {response.status_code}")
            try:
                error_info = response.json()
                print(f"错误详情: {error_info}")
            except:
                print(f"响应内容: {response.text}")
    except Exception as e:
        print(f"❌ 异常: {str(e)}")
    return []

def test_multiple_files():
    """测试上传多个文件"""
    print("\n📁 测试上传多个文件...")
    
    file_types = [
        ('test1.txt', 'text/plain', '第一个测试文件'),
        ('test2.md', 'text/markdown', '# 第二个测试文件\n这是markdown格式'),
        ('test3.json', 'application/json', '{"message": "第三个测试文件", "type": "json"}')
    ]
    
    uploaded_ids = []
    
    for filename, content_type, content in file_types:
        print(f"\n📤 上传文件: {filename}")
        
        # 创建测试文件
        with open(filename, 'w', encoding='utf-8') as f:
            f.write(content)
        
        try:
            with open(filename, 'rb') as f:
                files = {'file': f}
                data = {
                    'title': f'多文件测试 - {filename}',
                    'description': f'批量上传测试文件 {filename}',
                    'type': 'technical',
                    'uploaded_by': 'batch_test_user'
                }
                
                response = requests.post(f"{BASE_URL}/upload", files=files, data=data, timeout=60)
                
                if response.status_code == 200:
                    result = response.json()
                    if result.get('success'):
                        doc_id = result.get('document', {}).get('id')
                        uploaded_ids.append(doc_id)
                        print(f"✅ {filename} 上传成功，ID: {doc_id}")
                    else:
                        print(f"❌ {filename} 上传失败: {result.get('message')}")
                else:
                    print(f"❌ {filename} HTTP错误: {response.status_code}")
        
        except Exception as e:
            print(f"❌ {filename} 上传异常: {e}")
        
        finally:
            # 清理测试文件
            try:
                os.remove(filename)
            except:
                pass
    
    print(f"\n📊 批量上传结果: 成功上传 {len(uploaded_ids)} 个文件")
    return uploaded_ids

if __name__ == "__main__":
    print("🚀 开始测试改进后的ECS上传功能")
    print("="*60)
    
    # 测试单个文件上传
    doc_id = test_improved_upload()
    
    # 测试ECS文件列表
    test_ecs_file_list()
    
    # 测试多个文件上传
    test_multiple_files()
    
    # 再次检查文件列表
    print("\n🔄 再次检查ECS文件列表...")
    test_ecs_file_list()
    
    print("\n" + "="*60)
    print("✅ 测试完成!") 