#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import requests
import os
import time
import json

# 服务器配置
BASE_URL = "http://10.18.148.2:5000/api/documents"

def create_test_files():
    """创建测试文件"""
    test_files = []
    
    # 创建测试目录
    test_dir = "test_files"
    os.makedirs(test_dir, exist_ok=True)
    
    # 1. 文本文件
    txt_file = os.path.join(test_dir, "测试文档.txt")
    with open(txt_file, 'w', encoding='utf-8') as f:
        f.write("这是一个测试文档\n包含中文内容\n用于测试文件上传功能")
    test_files.append(('txt', txt_file, 'technical'))
    
    # 2. JSON文件
    json_file = os.path.join(test_dir, "配置文件.json")
    with open(json_file, 'w', encoding='utf-8') as f:
        json.dump({
            "name": "测试配置",
            "version": "1.0",
            "description": "这是一个测试JSON文件",
            "settings": {
                "debug": True,
                "timeout": 30
            }
        }, f, ensure_ascii=False, indent=2)
    test_files.append(('json', json_file, 'technical'))
    
    # 3. Markdown文件
    md_file = os.path.join(test_dir, "说明文档.md")
    with open(md_file, 'w', encoding='utf-8') as f:
        f.write("""# 测试说明文档

## 功能介绍
这是一个测试Markdown文档，用于验证文档上传功能。

### 特性
- 支持中文
- 支持多种格式
- 快速上传

#### 注意事项
请确保文件大小不超过限制。
""")
    test_files.append(('md', md_file, 'manual'))
    
    # 4. CSV文件
    csv_file = os.path.join(test_dir, "数据表.csv")
    with open(csv_file, 'w', encoding='utf-8') as f:
        f.write("姓名,年龄,部门\n")
        f.write("张三,25,技术部\n")
        f.write("李四,30,销售部\n")
        f.write("王五,28,人事部\n")
    test_files.append(('csv', csv_file, 'quality'))
    
    # 5. XML文件
    xml_file = os.path.join(test_dir, "配置.xml")
    with open(xml_file, 'w', encoding='utf-8') as f:
        f.write("""<?xml version="1.0" encoding="UTF-8"?>
<configuration>
    <database>
        <host>localhost</host>
        <port>3306</port>
        <name>test_db</name>
    </database>
    <logging>
        <level>INFO</level>
        <file>app.log</file>
    </logging>
</configuration>""")
    test_files.append(('xml', xml_file, 'technical'))
    
    return test_files

def test_upload_file(file_type, file_path, doc_type):
    """测试上传单个文件"""
    print(f"\n📤 测试上传 {file_type.upper()} 文件: {os.path.basename(file_path)}")
    
    try:
        # 获取文件大小
        file_size = os.path.getsize(file_path)
        print(f"文件大小: {file_size} 字节")
        
        # 准备上传数据
        files = {'file': open(file_path, 'rb')}
        data = {
            'title': f'测试{file_type.upper()}文档',
            'description': f'这是一个测试{file_type.upper()}文档，用于验证SCP上传功能',
            'type': doc_type,
            'uploaded_by': 'test_user'
        }
        
        # 记录开始时间
        start_time = time.time()
        
        # 发送上传请求
        print("正在上传...")
        response = requests.post(f"{BASE_URL}/upload", files=files, data=data, timeout=120)
        
        # 计算上传时间
        upload_time = time.time() - start_time
        
        # 关闭文件
        files['file'].close()
        
        print(f"上传耗时: {upload_time:.2f}秒")
        
        if response.status_code == 200:
            result = response.json()
            if result.get('success'):
                print("✅ 上传成功!")
                document = result.get('document', {})
                print(f"   文档ID: {document.get('id')}")
                print(f"   标题: {document.get('title')}")
                print(f"   文件名: {document.get('filename')}")
                print(f"   文件类型: {document.get('file_type')}")
                print(f"   文档类型: {document.get('doc_type')}")
                print(f"   上传时间: {document.get('upload_time')}")
                return document.get('id')
            else:
                print(f"❌ 上传失败: {result.get('message')}")
                return None
        else:
            print(f"❌ HTTP错误: {response.status_code}")
            print(f"响应内容: {response.text}")
            return None
            
    except requests.exceptions.Timeout:
        print("❌ 上传超时")
        return None
    except Exception as e:
        print(f"❌ 上传异常: {str(e)}")
        return None

def test_get_documents():
    """测试获取文档列表"""
    print("\n📋 测试获取文档列表...")
    
    try:
        response = requests.get(f"{BASE_URL}/")
        
        if response.status_code == 200:
            result = response.json()
            if result.get('success'):
                documents = result.get('documents', [])
                pagination = result.get('pagination', {})
                
                print("✅ 获取文档列表成功!")
                print(f"   总数量: {pagination.get('total', 0)}")
                print(f"   当前页: {pagination.get('page', 1)}")
                print(f"   每页数量: {pagination.get('per_page', 20)}")
                
                if documents:
                    print("\n最近上传的文档:")
                    for i, doc in enumerate(documents[:5], 1):
                        print(f"   {i}. {doc.get('title')} ({doc.get('filename')})")
                        print(f"      类型: {doc.get('doc_type')}, 大小: {doc.get('file_size')} 字节")
                
                return documents
            else:
                print(f"❌ 获取失败: {result.get('message')}")
                return []
        else:
            print(f"❌ HTTP错误: {response.status_code}")
            return []
            
    except Exception as e:
        print(f"❌ 获取异常: {str(e)}")
        return []

def test_get_document_detail(doc_id):
    """测试获取文档详情"""
    print(f"\n📄 测试获取文档详情 (ID: {doc_id})...")
    
    try:
        response = requests.get(f"{BASE_URL}/{doc_id}")
        
        if response.status_code == 200:
            result = response.json()
            if result.get('success'):
                document = result.get('document', {})
                print("✅ 获取文档详情成功!")
                print(f"   ID: {document.get('id')}")
                print(f"   标题: {document.get('title')}")
                print(f"   文件名: {document.get('filename')}")
                print(f"   文件大小: {document.get('file_size')} 字节")
                print(f"   文件类型: {document.get('file_type')}")
                print(f"   文档类型: {document.get('doc_type')}")
                print(f"   状态: {document.get('status')}")
                print(f"   描述: {document.get('description')}")
                print(f"   上传者: {document.get('uploaded_by')}")
                print(f"   上传时间: {document.get('upload_time')}")
                print(f"   查看次数: {document.get('view_count')}")
                print(f"   下载次数: {document.get('download_count')}")
                return document
            else:
                print(f"❌ 获取失败: {result.get('message')}")
                return None
        else:
            print(f"❌ HTTP错误: {response.status_code}")
            return None
            
    except Exception as e:
        print(f"❌ 获取异常: {str(e)}")
        return None

def test_download_document(doc_id):
    """测试文档下载"""
    print(f"\n📥 测试文档下载 (ID: {doc_id})...")
    
    try:
        response = requests.post(f"{BASE_URL}/{doc_id}/download")
        
        if response.status_code == 200:
            result = response.json()
            if result.get('success'):
                print("✅ 生成下载链接成功!")
                print(f"   下载链接: {result.get('download_url')}")
                print(f"   文件名: {result.get('filename')}")
                return result.get('download_url')
            else:
                print(f"❌ 生成下载链接失败: {result.get('message')}")
                return None
        else:
            print(f"❌ HTTP错误: {response.status_code}")
            return None
            
    except Exception as e:
        print(f"❌ 下载异常: {str(e)}")
        return None

def test_list_ecs_files():
    """测试列出ECS服务器文件"""
    print("\n🗂️ 测试列出ECS服务器文件...")
    
    try:
        response = requests.get(f"{BASE_URL}/ecs/files")
        
        if response.status_code == 200:
            result = response.json()
            if result.get('success'):
                files = result.get('files', [])
                print("✅ 获取ECS文件列表成功!")
                print(f"   文件数量: {len(files)}")
                
                if files:
                    print("\n服务器上的文件:")
                    for i, file_info in enumerate(files[:10], 1):  # 只显示前10个
                        print(f"   {i}. {file_info.get('name')}")
                        print(f"      大小: {file_info.get('size')} 字节")
                        print(f"      修改时间: {file_info.get('modified')}")
                    
                    if len(files) > 10:
                        print(f"   ... 还有 {len(files) - 10} 个文件")
                
                return files
            else:
                print(f"❌ 获取失败: {result.get('message')}")
                return []
        else:
            print(f"❌ HTTP错误: {response.status_code}")
            return []
            
    except Exception as e:
        print(f"❌ 获取异常: {str(e)}")
        return []

def test_document_stats():
    """测试文档统计"""
    print("\n📊 测试文档统计...")
    
    try:
        response = requests.get(f"{BASE_URL}/stats")
        
        if response.status_code == 200:
            result = response.json()
            if result.get('success'):
                stats = result.get('stats', {})
                print("✅ 获取统计信息成功!")
                print(f"   总文档数: {stats.get('total_count', 0)}")
                print(f"   总文件大小: {stats.get('total_size', 0)} 字节")
                
                type_stats = stats.get('type_stats', [])
                if type_stats:
                    print("\n按类型统计:")
                    for stat in type_stats:
                        print(f"   {stat.get('type')}: {stat.get('count')} 个")
                
                status_stats = stats.get('status_stats', [])
                if status_stats:
                    print("\n按状态统计:")
                    for stat in status_stats:
                        print(f"   {stat.get('status')}: {stat.get('count')} 个")
                
                return stats
            else:
                print(f"❌ 获取失败: {result.get('message')}")
                return None
        else:
            print(f"❌ HTTP错误: {response.status_code}")
            return None
            
    except Exception as e:
        print(f"❌ 获取异常: {str(e)}")
        return None

def cleanup_test_files(test_files):
    """清理测试文件"""
    print("\n🧹 清理测试文件...")
    
    for file_type, file_path, doc_type in test_files:
        try:
            if os.path.exists(file_path):
                os.remove(file_path)
                print(f"✅ 删除文件: {os.path.basename(file_path)}")
        except Exception as e:
            print(f"❌ 删除文件失败: {file_path}, 错误: {e}")
    
    # 删除测试目录
    try:
        test_dir = "test_files"
        if os.path.exists(test_dir):
            os.rmdir(test_dir)
            print(f"✅ 删除目录: {test_dir}")
    except Exception as e:
        print(f"❌ 删除目录失败: {e}")

def main():
    """主测试函数"""
    print("🚀 开始文档上传功能测试 (使用SCP)")
    print("="*60)
    
    # 创建测试文件
    test_files = create_test_files()
    uploaded_doc_ids = []
    
    try:
        # 测试上传每个文件
        for file_type, file_path, doc_type in test_files:
            doc_id = test_upload_file(file_type, file_path, doc_type)
            if doc_id:
                uploaded_doc_ids.append(doc_id)
            
            # 每次上传后稍等一下
            time.sleep(1)
        
        # 测试获取文档列表
        documents = test_get_documents()
        
        # 测试获取文档详情和下载
        if uploaded_doc_ids:
            test_doc_id = uploaded_doc_ids[0]
            test_get_document_detail(test_doc_id)
            test_download_document(test_doc_id)
        
        # 测试ECS文件列表
        test_list_ecs_files()
        
        # 测试统计信息
        test_document_stats()
        
        print("\n" + "="*60)
        print("📋 测试总结:")
        print(f"   创建测试文件: {len(test_files)} 个")
        print(f"   成功上传文件: {len(uploaded_doc_ids)} 个")
        print(f"   失败上传文件: {len(test_files) - len(uploaded_doc_ids)} 个")
        
        if uploaded_doc_ids:
            print(f"   已上传文档ID: {uploaded_doc_ids}")
        
    finally:
        # 清理测试文件
        cleanup_test_files(test_files)
    
    print("\n✅ 测试完成!")

if __name__ == "__main__":
    main() 