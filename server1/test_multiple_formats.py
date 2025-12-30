#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import requests
import os
import time
import json

# 服务器配置
BASE_URL = "http://10.18.148.2:5000/api/documents"

def create_test_files():
    """创建多种格式的测试文件"""
    test_files = {}
    
    # 1. 文本文件
    txt_file = "test_document.txt"
    with open(txt_file, 'w', encoding='utf-8') as f:
        f.write("这是一个测试文档\n")
        f.write(f"创建时间: {time.strftime('%Y-%m-%d %H:%M:%S')}\n")
        f.write("文档类型: 技术文档\n")
        f.write("内容: 风机监控系统技术说明")
    test_files['txt'] = txt_file
    
    # 2. JSON文件
    json_file = "test_config.json"
    config_data = {
        "system": "风机监控系统",
        "version": "1.0.0",
        "author": "test_user",
        "created": time.strftime('%Y-%m-%d %H:%M:%S'),
        "settings": {
            "max_wind_speed": 25,
            "min_wind_speed": 3,
            "alert_threshold": 80
        }
    }
    with open(json_file, 'w', encoding='utf-8') as f:
        json.dump(config_data, f, ensure_ascii=False, indent=2)
    test_files['json'] = json_file
    
    # 3. CSV文件
    csv_file = "test_data.csv"
    with open(csv_file, 'w', encoding='utf-8') as f:
        f.write("时间,风速,功率,温度,状态\n")
        f.write("2025-07-07 10:00:00,12.5,850,25.3,正常\n")
        f.write("2025-07-07 10:01:00,13.2,920,25.8,正常\n")
        f.write("2025-07-07 10:02:00,11.8,780,24.9,正常\n")
        f.write("2025-07-07 10:03:00,14.1,1050,26.2,正常\n")
    test_files['csv'] = csv_file
    
    # 4. Markdown文件
    md_file = "test_manual.md"
    with open(md_file, 'w', encoding='utf-8') as f:
        f.write("# 风机监控系统操作手册\n\n")
        f.write("## 系统概述\n")
        f.write("本系统用于监控风力发电机的运行状态。\n\n")
        f.write("## 主要功能\n")
        f.write("- 实时监控风机状态\n")
        f.write("- 功率预测\n")
        f.write("- 故障诊断\n")
        f.write("- 数据分析\n\n")
        f.write("## 操作步骤\n")
        f.write("1. 登录系统\n")
        f.write("2. 选择监控模块\n")
        f.write("3. 查看实时数据\n")
        f.write("4. 分析历史趋势\n")
    test_files['md'] = md_file
    
    # 5. XML文件
    xml_file = "test_settings.xml"
    with open(xml_file, 'w', encoding='utf-8') as f:
        f.write('<?xml version="1.0" encoding="UTF-8"?>\n')
        f.write('<configuration>\n')
        f.write('  <system>\n')
        f.write('    <name>风机监控系统</name>\n')
        f.write('    <version>1.0.0</version>\n')
        f.write(f'    <created>{time.strftime("%Y-%m-%d %H:%M:%S")}</created>\n')
        f.write('  </system>\n')
        f.write('  <database>\n')
        f.write('    <host>mysql3.sqlpub.com</host>\n')
        f.write('    <port>3308</port>\n')
        f.write('    <name>lx0783</name>\n')
        f.write('  </database>\n')
        f.write('</configuration>\n')
    test_files['xml'] = xml_file
    
    return test_files

def upload_file(file_path, file_type):
    """上传单个文件"""
    print(f"\n📤 上传 {file_type.upper()} 文件: {file_path}")
    
    try:
        with open(file_path, 'rb') as file_handle:
            files = {'file': file_handle}
            data = {
                'title': f'{file_type.upper()}测试文档',
                'description': f'测试{file_type}格式文件上传功能',
                'type': get_document_type(file_type),
                'uploaded_by': f'{file_type}_test_user'
            }
            
            start_time = time.time()
            response = requests.post(f"{BASE_URL}/upload", files=files, data=data, timeout=60)
            upload_time = time.time() - start_time
            
            print(f"⏱️ 请求耗时: {upload_time:.2f}秒")
            print(f"📊 响应状态码: {response.status_code}")
            
            if response.status_code == 200:
                result = response.json()
                if result.get('success'):
                    document = result.get('document', {})
                    print(f"✅ {file_type.upper()} 文件上传成功!")
                    print(f"   文档ID: {document.get('id')}")
                    print(f"   标题: {document.get('title')}")
                    print(f"   文件大小: {document.get('file_size')} 字节")
                    print(f"   文件URL: {document.get('file_url')}")
                    return True
                else:
                    print(f"❌ {file_type.upper()} 文件上传失败: {result.get('message')}")
                    return False
            else:
                print(f"❌ HTTP错误: {response.status_code}")
                try:
                    error_info = response.json()
                    print(f"   错误详情: {error_info}")
                except:
                    print(f"   响应内容: {response.text}")
                return False
                
    except Exception as e:
        print(f"❌ {file_type.upper()} 文件上传异常: {str(e)}")
        return False

def get_document_type(file_type):
    """根据文件类型返回文档分类"""
    type_mapping = {
        'txt': 'technical',
        'json': 'technical',
        'csv': 'quality',
        'md': 'manual',
        'xml': 'specification'
    }
    return type_mapping.get(file_type, 'technical')

def cleanup_files(test_files):
    """清理测试文件"""
    print("\n🧹 清理测试文件...")
    for file_type, file_path in test_files.items():
        try:
            if os.path.exists(file_path):
                os.remove(file_path)
                print(f"   ✅ 删除 {file_type}: {file_path}")
        except Exception as e:
            print(f"   ❌ 删除 {file_type} 失败: {e}")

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
                print(f"✅ 统计信息获取成功:")
                print(f"   总文档数: {stats.get('total_count', 0)}")
                print(f"   总大小: {stats.get('total_size', 0)} 字节")
                
                type_stats = stats.get('type_stats', [])
                if type_stats:
                    print(f"   按类型统计:")
                    for stat in type_stats:
                        print(f"     - {stat.get('type')}: {stat.get('count')} 个")
                
                status_stats = stats.get('status_stats', [])
                if status_stats:
                    print(f"   按状态统计:")
                    for stat in status_stats:
                        print(f"     - {stat.get('status')}: {stat.get('count')} 个")
                return True
            else:
                print(f"❌ 获取失败: {result.get('message')}")
        else:
            print(f"❌ HTTP错误: {response.status_code}")
    except Exception as e:
        print(f"❌ 异常: {str(e)}")
    return False

if __name__ == "__main__":
    print("🚀 开始测试多种文件格式上传功能")
    print("="*70)
    
    # 创建测试文件
    print("📝 创建测试文件...")
    test_files = create_test_files()
    print(f"✅ 创建了 {len(test_files)} 个测试文件")
    
    try:
        # 测试上传每种格式
        success_count = 0
        total_count = len(test_files)
        
        for file_type, file_path in test_files.items():
            if upload_file(file_path, file_type):
                success_count += 1
        
        print(f"\n📈 上传结果统计:")
        print(f"   成功: {success_count}/{total_count}")
        print(f"   成功率: {success_count/total_count*100:.1f}%")
        
        # 测试文档统计
        test_document_stats()
        
    finally:
        # 清理测试文件
        cleanup_files(test_files)
    
    print("\n" + "="*70)
    print("✅ 多格式文件上传测试完成!") 