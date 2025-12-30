#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
维修上报API测试脚本
测试所有维修上报相关的API接口，包括图片上传
"""

import requests
import json
from datetime import datetime
import tempfile
import os
from PIL import Image

def create_test_image():
    """创建测试图片"""
    # 创建一个简单的测试图片
    img = Image.new('RGB', (400, 300), color='red')
    
    # 创建临时文件
    temp_file = tempfile.NamedTemporaryFile(suffix='.jpg', delete=False)
    img.save(temp_file.name, 'JPEG')
    
    return temp_file.name

def test_maintenance_report_api():
    """测试维修上报API的所有功能"""
    base_url = "http://127.0.0.1:5000/api"
    
    print("🧪 维修上报API测试（包含图片上传）")
    print("=" * 70)
    
    # 测试1: 上传维修问题图片
    print("\n1. 📸 测试图片上传功能")
    test_image_path = None
    uploaded_image_url = None
    
    try:
        # 创建测试图片
        test_image_path = create_test_image()
        print(f"   创建测试图片: {test_image_path}")
        
        # 上传图片
        with open(test_image_path, 'rb') as img_file:
            files = {'image': ('test_maintenance.jpg', img_file, 'image/jpeg')}
            response = requests.post(f"{base_url}/maintenance-reports/upload-image", files=files)
        
        print(f"   状态码: {response.status_code}")
        if response.status_code == 200:
            result = response.json()
            print(f"   ✅ 图片上传成功: {result['message']}")
            print(f"   🔗 图片URL: {result['image_url']}")
            print(f"   📊 文件信息:")
            print(f"      - 原始文件名: {result['file_info']['original_name']}")
            print(f"      - 存储文件名: {result['file_info']['stored_name']}")
            print(f"      - 文件大小: {result['file_info']['size']} 字节")
            uploaded_image_url = result['image_url']
        else:
            print(f"   ❌ 图片上传失败: {response.text}")
    
    except Exception as e:
        print(f"   ❌ 图片上传测试失败: {e}")
    
    finally:
        # 清理测试图片
        if test_image_path and os.path.exists(test_image_path):
            os.unlink(test_image_path)
            print(f"   🧹 清理测试图片: {test_image_path}")
    
    # 测试2: 创建带图片的维修上报记录
    print("\n2. ✨ 创建带图片的维修上报记录")
    create_data = {
        "turbine_id": "F01",
        "image_url": uploaded_image_url,  # 使用上传的图片URL
        "main_problem": "叶片损伤",
        "problem_description": "发现3号叶片边缘有明显裂纹，长度约30cm，位置在距离叶尖2米处。裂纹沿着叶片边缘延伸，可能影响空气动力学性能。建议立即停机检修。已上传现场照片。",
        "reporter": "张三",
        "priority": "高"
    }
    
    try:
        response = requests.post(f"{base_url}/maintenance-reports", json=create_data)
        print(f"   状态码: {response.status_code}")
        if response.status_code == 201:
            result = response.json()
            print(f"   ✅ 创建成功: {result['message']}")
            print(f"   📝 记录ID: {result['report']['id']}")
            print(f"   🖼️ 图片URL: {result['report']['image_url']}")
            report_id = result['report']['id']
        else:
            print(f"   ❌ 创建失败: {response.text}")
            return
    except Exception as e:
        print(f"   ❌ 请求失败: {e}")
        return
    
    # 测试3: 获取维修上报记录列表
    print("\n3. 📋 获取维修上报记录列表")
    try:
        response = requests.get(f"{base_url}/maintenance-reports")
        print(f"   状态码: {response.status_code}")
        if response.status_code == 200:
            result = response.json()
            print(f"   ✅ 获取成功: 共{result['pagination']['total']}条记录")
            print(f"   📊 统计信息:")
            print(f"      - 待处理: {result['summary']['pending_count']}条")
            print(f"      - 处理中: {result['summary']['processing_count']}条")
            print(f"      - 已完成: {result['summary']['completed_count']}条")
        else:
            print(f"   ❌ 获取失败: {response.text}")
    except Exception as e:
        print(f"   ❌ 请求失败: {e}")
    
    # 测试4: 获取单个维修记录详情
    print("\n4. 🔍 获取单个维修记录详情")
    try:
        response = requests.get(f"{base_url}/maintenance-reports/{report_id}")
        print(f"   状态码: {response.status_code}")
        if response.status_code == 200:
            result = response.json()
            report = result['report']
            print(f"   ✅ 获取成功")
            print(f"   📋 记录详情:")
            print(f"      - 风机编号: {report['turbine_id']}")
            print(f"      - 主要问题: {report['main_problem']}")
            print(f"      - 处理状态: {report['status']}")
            print(f"      - 优先级: {report['priority']}")
            print(f"      - 上报人: {report['reporter']}")
            print(f"      - 图片URL: {report['image_url']}")
        else:
            print(f"   ❌ 获取失败: {response.text}")
    except Exception as e:
        print(f"   ❌ 请求失败: {e}")
    
    # 测试5: 更新维修记录状态
    print("\n5. 🔄 更新维修记录状态")
    update_data = {
        "status": "处理中",
        "priority": "紧急",
        "problem_description": "发现3号叶片边缘有明显裂纹，长度约30cm。经进一步检查，裂纹有扩大趋势，已安排维修人员前往现场。预计修复时间：2-3天。"
    }
    
    try:
        response = requests.put(f"{base_url}/maintenance-reports/{report_id}", json=update_data)
        print(f"   状态码: {response.status_code}")
        if response.status_code == 200:
            result = response.json()
            print(f"   ✅ 更新成功: {result['message']}")
            print(f"   📊 新状态: {result['report']['status']}")
            print(f"   🚨 新优先级: {result['report']['priority']}")
        else:
            print(f"   ❌ 更新失败: {response.text}")
    except Exception as e:
        print(f"   ❌ 请求失败: {e}")
    
    # 测试6: 按条件查询维修记录
    print("\n6. 🔍 按条件查询维修记录")
    query_params = {
        'turbine_id': 'F01',
        'status': '处理中',
        'priority': '紧急'
    }
    
    try:
        response = requests.get(f"{base_url}/maintenance-reports", params=query_params)
        print(f"   状态码: {response.status_code}")
        if response.status_code == 200:
            result = response.json()
            print(f"   ✅ 查询成功: 符合条件的记录{len(result['reports'])}条")
            for report in result['reports']:
                print(f"      📋 {report['turbine_id']} - {report['main_problem']} ({report['status']})")
        else:
            print(f"   ❌ 查询失败: {response.text}")
    except Exception as e:
        print(f"   ❌ 请求失败: {e}")
    
    # 测试7: 获取维修统计信息
    print("\n7. 📊 获取维修统计信息")
    try:
        response = requests.get(f"{base_url}/maintenance-reports/statistics")
        print(f"   状态码: {response.status_code}")
        if response.status_code == 200:
            result = response.json()
            stats = result['statistics']
            print(f"   ✅ 获取成功")
            print(f"   📊 统计信息:")
            print(f"      - 总记录数: {stats['total_reports']}")
            print(f"      - 状态分布: {stats['status_distribution']}")
            print(f"      - 优先级分布: {stats['priority_distribution']}")
            print(f"      - 风机分布: {stats['turbine_distribution']}")
            print(f"      - 上报人分布: {stats['reporter_distribution']}")
        else:
            print(f"   ❌ 获取失败: {response.text}")
    except Exception as e:
        print(f"   ❌ 请求失败: {e}")
    
    # 测试8: 创建更多测试数据
    print("\n8. 📝 创建更多测试数据")
    additional_reports = [
        {
            "turbine_id": "F02",
            "main_problem": "振动异常",
            "problem_description": "运行时振动明显增大，主轴承可能存在磨损",
            "reporter": "李四",
            "priority": "中"
        },
        {
            "turbine_id": "F03",
            "main_problem": "温度过高",
            "problem_description": "发电机温度持续超过80°C，散热系统故障",
            "reporter": "王五",
            "priority": "紧急"
        },
        {
            "turbine_id": "F04",
            "image_url": "https://example.com/images/f04_gearbox.jpg",
            "main_problem": "齿轮箱异响",
            "problem_description": "齿轮箱运行时发出异常噪音，可能是齿轮磨损或润滑不足",
            "reporter": "赵六",
            "priority": "高"
        }
    ]
    
    created_count = 0
    for report_data in additional_reports:
        try:
            response = requests.post(f"{base_url}/maintenance-reports", json=report_data)
            if response.status_code == 201:
                created_count += 1
                result = response.json()
                print(f"   ✅ 创建 {report_data['turbine_id']} - {report_data['main_problem']}")
        except Exception as e:
            print(f"   ❌ 创建失败: {e}")
    
    print(f"   📊 成功创建 {created_count} 条测试记录")
    
    # 测试9: 分页查询
    print("\n9. 📄 分页查询测试")
    try:
        response = requests.get(f"{base_url}/maintenance-reports", params={'page': 1, 'per_page': 2})
        print(f"   状态码: {response.status_code}")
        if response.status_code == 200:
            result = response.json()
            pagination = result['pagination']
            print(f"   ✅ 分页查询成功")
            print(f"   📊 分页信息:")
            print(f"      - 当前页: {pagination['page']}")
            print(f"      - 每页数量: {pagination['per_page']}")
            print(f"      - 总记录数: {pagination['total']}")
            print(f"      - 总页数: {pagination['pages']}")
            print(f"      - 有下一页: {pagination['has_next']}")
        else:
            print(f"   ❌ 分页查询失败: {response.text}")
    except Exception as e:
        print(f"   ❌ 请求失败: {e}")
    
    print("\n" + "=" * 70)
    print("🎉 维修上报API测试完成！")

if __name__ == "__main__":
    test_maintenance_report_api() 