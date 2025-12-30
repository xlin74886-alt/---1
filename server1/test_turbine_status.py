import requests
import json
from datetime import datetime
import time

# 服务器配置
BASE_URL = 'http://localhost:5000/api'
HEADERS = {'Content-Type': 'application/json'}

def test_server_connection():
    """测试服务器连接"""
    try:
        response = requests.get(f'{BASE_URL}/health', timeout=5)
        if response.status_code == 200:
            print("✅ 服务器连接正常")
            return True
        else:
            print(f"❌ 服务器响应异常: {response.status_code}")
            return False
    except requests.exceptions.ConnectionError:
        print("❌ 无法连接到服务器，请确保Flask应用正在运行")
        return False
    except Exception as e:
        print(f"❌ 连接测试失败: {e}")
        return False

def get_existing_status_id():
    """获取现有的风机状态记录ID用于测试更新功能"""
    try:
        response = requests.get(f'{BASE_URL}/turbine-status')
        if response.status_code == 200:
            result = response.json()
            if result.get('turbine_status') and len(result['turbine_status']) > 0:
                return result['turbine_status'][0].get('id')
        return None
    except Exception as e:
        print(f"❌ 获取现有记录失败: {e}")
        return None



def test_update_turbine_status(status_id):
    """测试更新风机状态"""
    print(f"\n--- 测试1: 更新风机状态 (ID: {status_id}) ---")
    
    if not status_id:
        print("❌ 没有有效的状态记录ID，跳过更新测试")
        return
    
    update_data = {
        'status': '停机维护',
        'speed': 0.0,
        'power_output': 0.0,
        'temperature': 25.0
    }
    
    try:
        response = requests.put(
            f'{BASE_URL}/turbine-status/{status_id}',
            headers=HEADERS,
            json=update_data
        )
        
        print(f"状态码: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            print("✅ 更新成功")
            print(f"更新后状态: {result.get('status', {}).get('status')}")
            print(f"响应数据: {json.dumps(result, ensure_ascii=False, indent=2)}")
        else:
            print(f"❌ 更新失败")
            print(f"错误信息: {response.text}")
            
    except Exception as e:
        print(f"❌ 请求异常: {e}")

def test_update_nonexistent_status():
    """测试更新不存在的状态记录"""
    print("\n--- 测试2: 更新不存在的状态记录 ---")
    
    update_data = {
        'status': '故障'
    }
    
    try:
        response = requests.put(
            f'{BASE_URL}/turbine-status/99999',  # 不存在的ID
            headers=HEADERS,
            json=update_data
        )
        
        print(f"状态码: {response.status_code}")
        
        if response.status_code == 404:
            print("✅ 正确返回404错误")
            print(f"错误信息: {response.json()}")
        else:
            print(f"❌ 应该返回404错误，实际返回: {response.status_code}")
            
    except Exception as e:
        print(f"❌ 请求异常: {e}")

def run_all_tests():
    """运行所有测试"""
    print("=" * 60)
    print("开始测试 turbine_status_routes.py 更新功能")
    print("=" * 60)
    
    # 检查服务器连接
    if not test_server_connection():
        print("\n❌ 服务器连接失败，请启动Flask应用后重试")
        return
    
    # 等待服务器完全启动
    time.sleep(1)
    
    # 获取现有记录ID用于测试更新
    print("\n--- 获取现有记录用于测试 ---")
    status_id = get_existing_status_id()
    if status_id:
        print(f"✅ 找到现有记录ID: {status_id}")
    else:
        print("❌ 未找到现有记录，请先确保数据库中有风机状态数据")
        return
    
    # 运行更新相关测试
    test_update_turbine_status(status_id)
    test_update_nonexistent_status()
    
    print("\n" + "=" * 60)
    print("更新功能测试完成")
    print("=" * 60)

if __name__ == '__main__':
    run_all_tests()