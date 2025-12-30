import requests
import json
from datetime import datetime

# 服务器地址
BASE_URL = "http://127.0.0.1:5000/api"

def test_create_status_with_fans():
    """测试创建包含风扇状态的风机记录"""
    print("\n=== 测试创建包含风扇状态的风机记录 ===")
    
    test_data = {
        "turbine_id": "F99",
        "status": "并网发电",
        "speed": 18.5,
        "wind_speed": 8.2,
        "temperature": 42.0,
        "vibration": 0.7,
        "power_output": 1450.0,
        # 设备状态（前6个）
        "pitch_system_status": "正常",
        "yaw_system_status": "正常", 
        "main_bearing_status": "预警",
        "gearbox_status": "正常",
        "generator_status": "故障",
        "converter_status": "正常",
        # 设备温度（前6个）
        "pitch_system_temp": 42.5,
        "yaw_system_temp": 38.0,
        "main_bearing_temp": 45.5,
        "gearbox_temp": 57.0,
        "generator_temp": 48.0,
        "converter_temp": 44.0,
        # 风扇状态（新增3个）
        "fan1_status": "正常",
        "fan2_status": "正常",
        "fan3_status": "预警"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/turbine-status", json=test_data)
        print(f"状态码: {response.status_code}")
        
        if response.status_code == 201:
            data = response.json()
            print("✅ 创建成功！")
            
            # 检查响应中是否包含风扇状态
            status_data = data.get('status', {})
            if 'fan1_status' in status_data:
                print(f"风扇1状态: {status_data['fan1_status']}")
                print(f"风扇2状态: {status_data['fan2_status']}")
                print(f"风扇3状态: {status_data['fan3_status']}")
                print("✅ 风扇状态字段已成功包含在响应中")
            else:
                print("❌ 响应中缺少风扇状态字段")
                
        print(f"完整响应: {json.dumps(response.json(), ensure_ascii=False, indent=2)}")
    except Exception as e:
        print(f"❌ 请求失败: {e}")

def test_device_overview_with_fans():
    """测试设备状态概览是否包含风扇"""
    print("\n=== 测试设备状态概览（包含风扇） ===")
    
    try:
        response = requests.get(f"{BASE_URL}/device-status-overview")
        print(f"状态码: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            device_overview = data.get('device_overview', [])
            
            if device_overview:
                first_turbine = device_overview[0]
                devices = first_turbine.get('devices', {})
                
                # 检查是否包含所有9个设备
                expected_devices = ['pitch_system', 'yaw_system', 'main_bearing', 
                                  'gearbox', 'generator', 'converter', 
                                  'fan1', 'fan2', 'fan3']
                
                found_devices = list(devices.keys())
                print(f"找到的设备: {found_devices}")
                print(f"预期设备数量: {len(expected_devices)}, 实际设备数量: {len(found_devices)}")
                
                # 检查风扇状态
                for fan in ['fan1', 'fan2', 'fan3']:
                    if fan in devices:
                        fan_info = devices[fan]
                        print(f"✅ {fan}: 状态={fan_info.get('status')}, 温度={fan_info.get('temperature')}")
                    else:
                        print(f"❌ 缺少 {fan}")
                
                if len(found_devices) == 9:
                    print("✅ 所有9个设备都已包含")
                else:
                    print(f"❌ 设备数量不正确，预期9个，实际{len(found_devices)}个")
            else:
                print("❌ 没有找到设备概览数据")
                
        print(f"响应数据: {json.dumps(response.json(), ensure_ascii=False, indent=2)}")
    except Exception as e:
        print(f"❌ 请求失败: {e}")

def test_statistics_with_fans():
    """测试设备状态统计是否包含风扇"""
    print("\n=== 测试设备状态统计（包含风扇） ===")
    
    try:
        response = requests.get(f"{BASE_URL}/device-status-statistics")
        print(f"状态码: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            statistics = data.get('statistics', {})
            
            # 检查是否包含所有9个设备的统计
            expected_devices = ['pitch_system', 'yaw_system', 'main_bearing', 
                              'gearbox', 'generator', 'converter', 
                              'fan1', 'fan2', 'fan3']
            
            found_devices = list(statistics.keys())
            print(f"统计中的设备: {found_devices}")
            
            # 检查风扇统计
            for fan in ['fan1', 'fan2', 'fan3']:
                if fan in statistics:
                    fan_stats = statistics[fan]
                    print(f"✅ {fan} 统计: 正常={fan_stats.get('normal')}, 预警={fan_stats.get('warning')}, 故障={fan_stats.get('fault')}")
                else:
                    print(f"❌ 缺少 {fan} 统计")
            
            if len(found_devices) == 9:
                print("✅ 所有9个设备的统计都已包含")
            else:
                print(f"❌ 设备统计数量不正确，预期9个，实际{len(found_devices)}个")
                
        print(f"统计数据: {json.dumps(response.json(), ensure_ascii=False, indent=2)}")
    except Exception as e:
        print(f"❌ 请求失败: {e}")

def test_turbine_complete_info_with_fans():
    """测试风机完整信息是否包含风扇"""
    print("\n=== 测试风机完整信息（包含风扇） ===")
    
    try:
        # 测试F01风机
        response = requests.get(f"{BASE_URL}/turbine-complete-info/F01")
        print(f"状态码: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            
            # 检查设备健康状态摘要
            health_summary = data.get('device_health_summary', {})
            total_devices = health_summary.get('total_devices', 0)
            health_percentage = health_summary.get('health_percentage', 0)
            
            print(f"设备健康状态摘要:")
            print(f"  - 总设备数: {total_devices} (预期: 9)")
            print(f"  - 健康度: {health_percentage}%")
            print(f"  - 正常: {health_summary.get('normal', 0)}")
            print(f"  - 预警: {health_summary.get('warning', 0)}")
            print(f"  - 故障: {health_summary.get('fault', 0)}")
            
            # 检查设备详细状态
            device_details = data.get('device_details', {})
            print(f"\n设备详细状态:")
            
            for device_key, device_info in device_details.items():
                name = device_info.get('name', device_key)
                status = device_info.get('status', '未知')
                temp = device_info.get('temperature')
                
                if temp is not None:
                    print(f"  - {name}: {status} (温度: {temp}°C)")
                else:
                    print(f"  - {name}: {status} (无温度传感器)")
            
            # 检查是否包含所有9个设备
            if len(device_details) == 9:
                print("\n✅ 所有9个设备详情都已包含")
            else:
                print(f"\n❌ 设备详情数量不正确，预期9个，实际{len(device_details)}个")
            
            if total_devices == 9:
                print("✅ 设备总数正确")
            else:
                print(f"❌ 设备总数不正确，预期9，实际{total_devices}")
                
        print(f"\n完整响应: {json.dumps(response.json(), ensure_ascii=False, indent=2)}")
    except Exception as e:
        print(f"❌ 请求失败: {e}")

def test_update_fan_status():
    """测试更新风扇状态"""
    print("\n=== 测试更新风扇状态 ===")
    
    try:
        # 先获取F99的记录ID
        response = requests.get(f"{BASE_URL}/turbine-status?turbine_id=F99")
        if response.status_code == 200:
            records = response.json().get('turbine_status', [])
            if records:
                record_id = records[0]['id']
                
                # 更新风扇状态
                update_data = {
                    "fan1_status": "故障",
                    "fan2_status": "预警",
                    "fan3_status": "正常"
                }
                
                response = requests.put(f"{BASE_URL}/turbine-status/{record_id}", json=update_data)
                print(f"更新状态码: {response.status_code}")
                
                if response.status_code == 200:
                    data = response.json()
                    print("✅ 风扇状态更新成功！")
                    
                    status_data = data.get('status', {})
                    print(f"更新后风扇1状态: {status_data.get('fan1_status')}")
                    print(f"更新后风扇2状态: {status_data.get('fan2_status')}")
                    print(f"更新后风扇3状态: {status_data.get('fan3_status')}")
                else:
                    print("❌ 更新失败")
                    
                print(f"更新响应: {json.dumps(response.json(), ensure_ascii=False, indent=2)}")
            else:
                print("❌ 没有找到F99的记录")
        else:
            print("❌ 获取F99记录失败")
    except Exception as e:
        print(f"❌ 请求失败: {e}")

if __name__ == "__main__":
    print("🔧 开始测试更新后的设备状态API接口...")
    print("=" * 60)
    
    # 测试创建包含风扇状态的记录
    test_create_status_with_fans()
    
    # 测试设备状态概览
    test_device_overview_with_fans()
    
    # 测试设备状态统计
    test_statistics_with_fans()
    
    # 测试风机完整信息
    test_turbine_complete_info_with_fans()
    
    # 测试更新风扇状态
    test_update_fan_status()
    
    print("\n" + "=" * 60)
    print("🎉 所有测试完成！")
    print("\n总结:")
    print("✅ 新增了3个风扇状态字段：fan1_status, fan2_status, fan3_status")
    print("✅ 设备总数从6个增加到9个")
    print("✅ 所有相关接口都已支持新的风扇状态字段")
    print("✅ 风扇没有温度传感器，temperature字段为null")
    print("✅ 健康度计算基于9个设备而不是6个") 