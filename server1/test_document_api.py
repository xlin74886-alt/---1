import requests
import json
import os
from datetime import datetime

# 测试配置
BASE_URL = "http://localhost:5000/api"

def create_test_files():
    """创建多种格式的测试文件"""
    test_files = []
    
    # 1. 创建TXT文件
    txt_file = "test_document.txt"
    with open(txt_file, 'w', encoding='utf-8') as f:
        f.write(f"这是一个测试文档\n创建时间: {datetime.now()}\n内容: 用于测试文档上传功能的示例文件")
    test_files.append(txt_file)
    print(f"✅ 创建TXT文件: {txt_file}")
    
    # 2. 创建JSON文件
    json_file = "test_config.json"
    config_data = {
        "name": "测试配置",
        "version": "1.0",
        "settings": {
            "debug": True,
            "timeout": 30
        },
        "created_at": datetime.now().isoformat()
    }
    with open(json_file, 'w', encoding='utf-8') as f:
        json.dump(config_data, f, ensure_ascii=False, indent=2)
    test_files.append(json_file)
    print(f"✅ 创建JSON文件: {json_file}")
    
    # 3. 创建Markdown文件
    md_file = "test_readme.md"
    with open(md_file, 'w', encoding='utf-8') as f:
        f.write("""# 测试文档

## 概述
这是一个用于测试的Markdown文档。

## 功能特性
- 支持多种文件格式
- 自动文件类型检测
- 安全文件上传

## 使用说明
1. 选择文件
2. 填写文档信息
3. 点击上传

### 注意事项
> 请确保文件大小不超过50MB

**创建时间**: """ + datetime.now().strftime('%Y-%m-%d %H:%M:%S'))
    test_files.append(md_file)
    print(f"✅ 创建Markdown文件: {md_file}")
    
    # 4. 创建CSV文件
    csv_file = "test_data.csv"
    with open(csv_file, 'w', encoding='utf-8') as f:
        f.write("ID,名称,类型,状态,创建时间\n")
        f.write("1,测试文档1,manual,draft,2025-01-07\n")
        f.write("2,测试文档2,technical,published,2025-01-07\n")
        f.write("3,测试文档3,safety,reviewing,2025-01-07\n")
    test_files.append(csv_file)
    print(f"✅ 创建CSV文件: {csv_file}")
    
    # 5. 创建XML文件
    xml_file = "test_config.xml"
    with open(xml_file, 'w', encoding='utf-8') as f:
        f.write("""<?xml version="1.0" encoding="UTF-8"?>
<configuration>
    <name>测试配置</name>
    <version>1.0</version>
    <settings>
        <debug>true</debug>
        <timeout>30</timeout>
    </settings>
    <created_at>""" + datetime.now().isoformat() + """</created_at>
</configuration>""")
    test_files.append(xml_file)
    print(f"✅ 创建XML文件: {xml_file}")
    
    return test_files

def test_get_document_config():
    """测试获取文档配置"""
    print("\n🔧 测试获取文档配置...")
    try:
        response = requests.get(f"{BASE_URL}/documents/config")
        print(f"状态码: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ 获取配置成功")
            print(f"最大文件大小: {data['config']['max_file_size_mb']} MB")
            print(f"支持的文件类型: {data['config']['allowed_extensions']}")
            return True
        else:
            print(f"❌ 获取配置失败: {response.text}")
            return False
    except Exception as e:
        print(f"❌ 获取配置错误: {e}")
        return False

def test_upload_document(file_path, doc_name, doc_type="manual"):
    """测试上传文档"""
    print(f"\n📤 测试上传文档: {file_path}")
    try:
        # 准备上传数据
        with open(file_path, 'rb') as f:
            files = {'file': f}
            data = {
                'name': doc_name,
                'type': doc_type,
                'status': 'draft',
                'description': f'测试上传的{doc_name}',
                'uploader_id': 1,
                'uploader_name': '测试用户'
            }
            
            response = requests.post(f"{BASE_URL}/documents/upload", files=files, data=data)
        
        print(f"状态码: {response.status_code}")
        print(f"响应内容: {response.text[:200]}...")
        
        if response.status_code == 201:
            result = response.json()
            if 'document' in result:
                print(f"✅ 文档上传成功")
                print(f"文档ID: {result['document']['id']}")
                print(f"文档名称: {result['document']['name']}")
                print(f"文件扩展名: {result['document']['file_extension']}")
                print(f"文件大小: {result['document']['file_size']} 字节")
                print(f"文件URL: {result['document']['file_url']}")
                return result['document']['id']
            else:
                print(f"❌ 响应中缺少document字段: {result}")
                return None
        else:
            print(f"❌ 文档上传失败: {response.text}")
            return None
    except Exception as e:
        print(f"❌ 文档上传错误: {e}")
        return None

def test_upload_unsupported_file():
    """测试上传不支持的文件类型"""
    print(f"\n🚫 测试上传不支持的文件类型...")
    
    # 创建一个.exe文件（不支持的类型）
    exe_file = "test_program.exe"
    with open(exe_file, 'wb') as f:
        f.write(b"fake exe content")
    
    try:
        with open(exe_file, 'rb') as f:
            files = {'file': f}
            data = {
                'name': '测试程序',
                'type': 'manual',
                'status': 'draft',
                'description': '测试不支持的文件类型',
                'uploader_id': 1,
                'uploader_name': '测试用户'
            }
            
            response = requests.post(f"{BASE_URL}/documents/upload", files=files, data=data)
        
        print(f"状态码: {response.status_code}")
        if response.status_code == 400:
            result = response.json()
            print(f"✅ 正确拒绝不支持的文件类型")
            print(f"错误信息: {result['message']}")
        else:
            print(f"❌ 应该拒绝不支持的文件类型，但返回: {response.text}")
            
    except Exception as e:
        print(f"❌ 测试错误: {e}")
    finally:
        # 清理测试文件
        if os.path.exists(exe_file):
            os.remove(exe_file)

def test_upload_large_file():
    """测试上传超大文件"""
    print(f"\n📏 测试上传超大文件...")
    
    # 创建一个大文件（模拟超过50MB的限制）
    large_file = "large_test.txt"
    try:
        # 创建一个1MB的文件用于测试（实际生产中是50MB限制）
        with open(large_file, 'w') as f:
            # 写入大量数据
            for i in range(100000):
                f.write(f"这是第{i}行测试数据，用于模拟大文件上传测试。\n")
        
        file_size = os.path.getsize(large_file)
        print(f"测试文件大小: {file_size / 1024:.2f} KB")
        
        with open(large_file, 'rb') as f:
            files = {'file': f}
            data = {
                'name': '大文件测试',
                'type': 'manual',
                'status': 'draft',
                'description': '测试大文件上传',
                'uploader_id': 1,
                'uploader_name': '测试用户'
            }
            
            response = requests.post(f"{BASE_URL}/documents/upload", files=files, data=data)
        
        print(f"状态码: {response.status_code}")
        if response.status_code == 201:
            result = response.json()
            print(f"✅ 大文件上传成功")
            print(f"文档ID: {result['document']['id']}")
        elif response.status_code == 400:
            result = response.json()
            print(f"✅ 正确拒绝超大文件")
            print(f"错误信息: {result['message']}")
        else:
            print(f"❌ 意外的响应: {response.text}")
            
    except Exception as e:
        print(f"❌ 测试错误: {e}")
    finally:
        # 清理测试文件
        if os.path.exists(large_file):
            os.remove(large_file)

def test_get_documents():
    """测试获取文档列表"""
    print("\n📑 测试获取文档列表...")
    try:
        response = requests.get(f"{BASE_URL}/documents")
        print(f"状态码: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ 获取文档列表成功")
            print(f"总数: {data['total']}")
            print(f"当前页: {data['current_page']}")
            for doc in data['documents']:
                print(f"  - ID: {doc['id']}, 名称: {doc['name']}, 类型: {doc['file_extension']}")
            return True
        else:
            print(f"❌ 获取文档列表失败: {response.text}")
            return False
    except Exception as e:
        print(f"❌ 获取文档列表错误: {e}")
        return False

def cleanup_files(file_list):
    """清理测试文件"""
    print("\n🧹 清理测试文件...")
    for file_path in file_list:
        if os.path.exists(file_path):
            os.remove(file_path)
            print(f"删除: {file_path}")

def main():
    """主测试函数"""
    print("🚀 开始多格式文档上传测试...")
    
    # 创建测试文件
    test_files = create_test_files()
    uploaded_docs = []
    
    try:
        # 测试基础配置
        test_get_document_config()
        
        # 测试上传不同格式的文件
        file_configs = [
            ("test_document.txt", "TXT测试文档", "manual"),
            ("test_config.json", "JSON配置文件", "technical"), 
            ("test_readme.md", "Markdown说明文档", "manual"),
            ("test_data.csv", "CSV数据文件", "technical"),
            ("test_config.xml", "XML配置文件", "technical")
        ]
        
        for file_path, doc_name, doc_type in file_configs:
            if os.path.exists(file_path):
                doc_id = test_upload_document(file_path, doc_name, doc_type)
                if doc_id:
                    uploaded_docs.append(doc_id)
        
        # 测试边界情况
        test_upload_unsupported_file()
        test_upload_large_file()
        
        # 查看上传结果
        test_get_documents()
        
        print(f"\n✅ 多格式文档上传测试完成!")
        print(f"成功上传 {len(uploaded_docs)} 个文档")
        
    finally:
        # 清理测试文件
        cleanup_files(test_files)

if __name__ == "__main__":
    main() 