import requests
import json
from datetime import datetime

# 服务器地址
BASE_URL = "http://127.0.0.1:5000"

def test_create_turbine_status_with_devices():
    """测试创建包含设备状态的风机记录"""
    print("\n=== 测试创建包含设备状态的风机记录 ===")
    
    test_data = {
        "turbine_id": "F99",
        "status": "并网发电",
        "speed": 18.5,
        "wind_speed": 8.2,
        "temperature": 42.0,
        "vibration": 0.7,
        "power_output": 1450.0,
        # 设备状态
        "pitch_system_status": "正常",
        "yaw_system_status": "正常", 
        "main_bearing_status": "预警",
        "gearbox_status": "正常",
        "generator_status": "故障",
        "converter_status": "正常",
        # 设备温度
        "pitch_system_temp": 42.5,
        "yaw_system_temp": 38.0,
        "main_bearing_temp": 45.5,
        "gearbox_temp": 57.0,
        "generator_temp": 48.0,
        "converter_temp": 44.0,
        # 风扇状态
        "fan1_status": "正常",
        "fan2_status": "正常",
        "fan3_status": "预警"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/turbine-status", json=test_data)
        print(f"状态码: {response.status_code}")
        print(f"响应: {json.dumps(response.json(), ensure_ascii=False, indent=2)}")
    except Exception as e:
        print(f"请求失败: {e}")

def test_device_status_overview():
    """测试获取设备状态概览"""
    print("\n=== 测试获取设备状态概览 ===")
    
    try:
        response = requests.get(f"{BASE_URL}/device-status-overview")
        print(f"状态码: {response.status_code}")
        print(f"响应: {json.dumps(response.json(), ensure_ascii=False, indent=2)}")
    except Exception as e:
        print(f"请求失败: {e}")

def test_device_status_statistics():
    """测试获取设备状态统计"""
    print("\n=== 测试获取设备状态统计 ===")
    
    try:
        response = requests.get(f"{BASE_URL}/device-status-statistics")
        print(f"状态码: {response.status_code}")
        print(f"响应: {json.dumps(response.json(), ensure_ascii=False, indent=2)}")
    except Exception as e:
        print(f"请求失败: {e}")

def test_fault_warning_devices():
    """测试获取故障预警设备"""
    print("\n=== 测试获取故障预警设备 ===")
    
    try:
        response = requests.get(f"{BASE_URL}/fault-warning-devices")
        print(f"状态码: {response.status_code}")
        print(f"响应: {json.dumps(response.json(), ensure_ascii=False, indent=2)}")
    except Exception as e:
        print(f"请求失败: {e}")

def test_device_temperature_monitoring():
    """测试获取设备温度监控"""
    print("\n=== 测试获取设备温度监控 ===")
    
    try:
        # 测试所有设备温度
        response = requests.get(f"{BASE_URL}/device-temperature-monitoring")
        print(f"全部设备温度 - 状态码: {response.status_code}")
        print(f"响应: {json.dumps(response.json(), ensure_ascii=False, indent=2)}")
        
        # 测试指定风机的温度
        response = requests.get(f"{BASE_URL}/device-temperature-monitoring?turbine_id=F01")
        print(f"\nF01风机温度 - 状态码: {response.status_code}")
        print(f"响应: {json.dumps(response.json(), ensure_ascii=False, indent=2)}")
        
        # 测试指定设备类型的温度
        response = requests.get(f"{BASE_URL}/device-temperature-monitoring?device_type=gearbox")
        print(f"\n齿轮箱温度 - 状态码: {response.status_code}")
        print(f"响应: {json.dumps(response.json(), ensure_ascii=False, indent=2)}")
        
    except Exception as e:
        print(f"请求失败: {e}")

def test_update_device_status():
    """测试更新设备状态"""
    print("\n=== 测试更新设备状态 ===")
    
    # 先获取一个记录ID
    try:
        response = requests.get(f"{BASE_URL}/turbine-status?turbine_id=F99")
        if response.status_code == 200:
            records = response.json().get('turbine_status', [])
            if records:
                record_id = records[0]['id']
                
                # 更新数据
                update_data = {
                    "generator_status": "正常",
                    "generator_temp": 45.0,
                    "main_bearing_status": "正常"
                }
                
                response = requests.put(f"{BASE_URL}/turbine-status/{record_id}", json=update_data)
                print(f"状态码: {response.status_code}")
                print(f"响应: {json.dumps(response.json(), ensure_ascii=False, indent=2)}")
            else:
                print("没有找到可更新的记录")
        else:
            print("获取记录失败")
    except Exception as e:
        print(f"请求失败: {e}")

if __name__ == "__main__":
    print("开始测试设备状态API接口...")
    
    # 测试创建记录
    test_create_turbine_status_with_devices()
    
    # 测试查询接口
    test_device_status_overview()
    test_device_status_statistics()
    test_fault_warning_devices()
    test_device_temperature_monitoring()
    
    # 测试更新接口
    test_update_device_status()
    
    print("\n所有测试完成！") 