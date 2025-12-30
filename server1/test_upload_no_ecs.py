#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import requests
import os
import time

# 服务器配置
BASE_URL = "http://10.18.148.2:5000/api/documents"

def test_upload_without_ecs():
    """测试上传接口（不实际上传到ECS）"""
    print("🧪 创建测试文件...")
    
    # 创建一个小的测试文件
    test_file = "tiny_test.txt"
    with open(test_file, 'w', encoding='utf-8') as f:
        f.write("小测试文件内容")
    
    file_handle = None
    try:
        print(f"📤 测试上传接口: {test_file}")
        
        # 准备上传数据
        file_handle = open(test_file, 'rb')
        files = {'file': file_handle}
        data = {
            'title': '微型测试文档',
            'description': '这是一个微型测试文档',
            'type': 'technical',
            'uploaded_by': 'test_user'
        }
        
        print("正在发送请求到测试接口...")
        start_time = time.time()
        
        # 使用测试上传接口
        response = requests.post(f"{BASE_URL}/test-upload", files=files, data=data, timeout=30)
        
        upload_time = time.time() - start_time
        print(f"请求耗时: {upload_time:.2f}秒")
        
        print(f"响应状态码: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            print(f"✅ 接口调用成功!")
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
        print("❌ 请求超时")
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

def test_document_list_after_upload():
    """测试上传后的文档列表"""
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
                
                for i, doc in enumerate(documents, 1):
                    print(f"  {i}. {doc.get('title')} ({doc.get('filename')})")
                    print(f"     大小: {doc.get('file_size')} 字节, 类型: {doc.get('doc_type')}")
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

def test_document_detail(doc_id):
    """测试获取文档详情"""
    if not doc_id:
        return
    
    print(f"\n📄 测试获取文档详情 (ID: {doc_id})...")
    try:
        response = requests.get(f"{BASE_URL}/{doc_id}", timeout=10)
        print(f"状态码: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            if result.get('success'):
                document = result.get('document', {})
                print("✅ 获取文档详情成功!")
                print(f"ID: {document.get('id')}")
                print(f"标题: {document.get('title')}")
                print(f"文件名: {document.get('filename')}")
                print(f"文件大小: {document.get('file_size')} 字节")
                print(f"文件类型: {document.get('file_type')}")
                print(f"文档类型: {document.get('doc_type')}")
                print(f"状态: {document.get('status')}")
                print(f"描述: {document.get('description')}")
                print(f"上传者: {document.get('uploaded_by')}")
                print(f"上传时间: {document.get('upload_time')}")
                print(f"查看次数: {document.get('view_count')}")
                print(f"下载次数: {document.get('download_count')}")
                return document
            else:
                print(f"❌ 获取失败: {result.get('message')}")
        else:
            print(f"❌ HTTP错误: {response.status_code}")
    except Exception as e:
        print(f"❌ 异常: {str(e)}")
    return None

def test_document_stats():
    """测试文档统计"""
    print("\n📊 测试文档统计...")
    try:
        response = requests.get(f"{BASE_URL}/stats", timeout=10)
        print(f"状态码: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            if result.get('success'):
                stats = result.get('stats', {})
                print("✅ 获取统计信息成功!")
                print(f"总文档数: {stats.get('total_count', 0)}")
                print(f"总文件大小: {stats.get('total_size', 0)} 字节")
                
                type_stats = stats.get('type_stats', [])
                if type_stats:
                    print("\n按类型统计:")
                    for stat in type_stats:
                        print(f"  {stat.get('type')}: {stat.get('count')} 个")
                
                status_stats = stats.get('status_stats', [])
                if status_stats:
                    print("\n按状态统计:")
                    for stat in status_stats:
                        print(f"  {stat.get('status')}: {stat.get('count')} 个")
                
                return stats
            else:
                print(f"❌ 获取失败: {result.get('message')}")
        else:
            print(f"❌ HTTP错误: {response.status_code}")
    except Exception as e:
        print(f"❌ 异常: {str(e)}")
    return None

if __name__ == "__main__":
    print("🚀 开始文档管理功能测试（跳过ECS上传）")
    print("="*60)
    
    # 测试上传
    doc_id = test_upload_without_ecs()
    
    # 测试文档列表
    test_document_list_after_upload()
    
    # 测试文档详情
    test_document_detail(doc_id)
    
    # 测试统计信息
    test_document_stats()
    
    print("\n" + "="*60)
    print("✅ 测试完成!") 