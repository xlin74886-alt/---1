import requests
import json
from datetime import datetime, date

# API基础URL
BASE_URL = 'http://localhost:5000/api'

def test_health():
    """测试健康检查"""
    print("\n=== 测试健康检查 ===")
    response = requests.get(f'{BASE_URL}/health')
    print(f"状态码: {response.status_code}")
    print(f"响应: {response.json()}")

def test_turbine_info():
    """测试风机基础信息API"""
    print("\n=== 测试风机基础信息 ===")
    
    # 创建风机信息
    turbine_data = {
        'turbine_id': 'WT001',
        'model': 'GE 2.5-120',
        'capacity': 2.5,
        'installation_date': '2023-01-15',
        'location': '风场A区',
        'manufacturer': 'GE'
    }
    
    print("\n1. 创建风机信息:")
    response = requests.post(f'{BASE_URL}/turbines', json=turbine_data)
    print(f"状态码: {response.status_code}")
    print(f"响应: {response.json()}")
    
    # 获取所有风机信息
    print("\n2. 获取所有风机信息:")
    response = requests.get(f'{BASE_URL}/turbines')
    print(f"状态码: {response.status_code}")
    print(f"响应: {response.json()}")
    
    # 获取单个风机信息
    print("\n3. 获取单个风机信息:")
    response = requests.get(f'{BASE_URL}/turbines/WT001')
    print(f"状态码: {response.status_code}")
    print(f"响应: {response.json()}")
    
    # 更新风机信息
    print("\n4. 更新风机信息:")
    update_data = {'location': '风场B区'}
    response = requests.put(f'{BASE_URL}/turbines/WT001', json=update_data)
    print(f"状态码: {response.status_code}")
    print(f"响应: {response.json()}")

def test_power_generation():
    """测试发电量API"""
    print("\n=== 测试发电量记录 ===")
    
    # 创建发电量记录
    power_data = {
        'date': '2024-06-20',
        'daily_power': 125.5,
        'monthly_power': 3500.0,
        'total_power': 45000.0
    }
    
    print("\n1. 创建发电量记录:")
    response = requests.post(f'{BASE_URL}/power-generation', json=power_data)
    print(f"状态码: {response.status_code}")
    print(f"响应: {response.json()}")
    
    # 获取发电量记录
    print("\n2. 获取发电量记录:")
    response = requests.get(f'{BASE_URL}/power-generation')
    print(f"状态码: {response.status_code}")
    print(f"响应: {response.json()}")
    
    # 按日期范围查询
    print("\n3. 按日期范围查询:")
    response = requests.get(f'{BASE_URL}/power-generation?start_date=2024-06-01&end_date=2024-06-30')
    print(f"状态码: {response.status_code}")
    print(f"响应: {response.json()}")

def test_turbine_status():
    """测试风机状态API"""
    print("\n=== 测试风机状态 ===")
    
    # 创建风机状态记录
    status_data = {
        'turbine_id': 'WT001',
        'status': '并网发电',
        'speed': 15.5,
        'wind_speed': 8.2,
        'temperature': 45.3,
        'vibration': 2.1,
        'power_output': 2200.0
    }
    
    print("\n1. 创建风机状态记录:")
    response = requests.post(f'{BASE_URL}/turbine-status', json=status_data)
    print(f"状态码: {response.status_code}")
    print(f"响应: {response.json()}")
    
    # 获取风机状态记录
    print("\n2. 获取所有风机状态:")
    response = requests.get(f'{BASE_URL}/turbine-status')
    print(f"状态码: {response.status_code}")
    print(f"响应: {response.json()}")
    
    # 按风机ID查询
    print("\n3. 按风机ID查询状态:")
    response = requests.get(f'{BASE_URL}/turbine-status?turbine_id=WT001')
    print(f"状态码: {response.status_code}")
    print(f"响应: {response.json()}")

def test_alerts():
    """测试告警API"""
    print("\n=== 测试告警管理 ===")
    
    # 创建告警
    alert_data = {
        'turbine_id': 'WT001',
        'alert_type': '温度过高',
        'alert_level': '重要',
        'alert_time': '2024-06-20 14:30:00',
        'description': '风机温度超过正常范围，需要检查冷却系统',
        'is_resolved': False
    }
    
    print("\n1. 创建告警:")
    response = requests.post(f'{BASE_URL}/alerts', json=alert_data)
    print(f"状态码: {response.status_code}")
    print(f"响应: {response.json()}")
    alert_id = response.json().get('alert', {}).get('id')
    
    # 获取告警列表
    print("\n2. 获取所有告警:")
    response = requests.get(f'{BASE_URL}/alerts')
    print(f"状态码: {response.status_code}")
    print(f"响应: {response.json()}")
    
    # 按条件查询告警
    print("\n3. 按风机ID查询告警:")
    response = requests.get(f'{BASE_URL}/alerts?turbine_id=WT001')
    print(f"状态码: {response.status_code}")
    print(f"响应: {response.json()}")
    
    # 更新告警状态
    if alert_id:
        print("\n4. 解决告警:")
        update_data = {'is_resolved': True}
        response = requests.put(f'{BASE_URL}/alerts/{alert_id}', json=update_data)
        print(f"状态码: {response.status_code}")
        print(f"响应: {response.json()}")

def test_todos():
    """测试待办事项API"""
    print("\n=== 测试待办事项 ===")
    
    # 创建待办事项
    todo_data = {
        'turbine_id': 'WT001',
        'task_type': '定期维护',
        'task_content': '检查风机叶片和齿轮箱润滑情况',
        'assignee': '张工程师',
        'due_date': '2024-06-25',
        'status': '待处理'
    }
    
    print("\n1. 创建待办事项:")
    response = requests.post(f'{BASE_URL}/todos', json=todo_data)
    print(f"状态码: {response.status_code}")
    print(f"响应: {response.json()}")
    todo_id = response.json().get('todo', {}).get('id')
    
    # 获取待办事项列表
    print("\n2. 获取所有待办事项:")
    response = requests.get(f'{BASE_URL}/todos')
    print(f"状态码: {response.status_code}")
    print(f"响应: {response.json()}")
    
    # 按状态查询
    print("\n3. 按状态查询待办事项:")
    response = requests.get(f'{BASE_URL}/todos?status=待处理')
    print(f"状态码: {response.status_code}")
    print(f"响应: {response.json()}")
    
    # 更新待办事项
    if todo_id:
        print("\n4. 更新待办事项状态:")
        update_data = {'status': '处理中'}
        response = requests.put(f'{BASE_URL}/todos/{todo_id}', json=update_data)
        print(f"状态码: {response.status_code}")
        print(f"响应: {response.json()}")

def test_turbine_control():
    """测试风机控制API"""
    print("\n=== 测试风机控制 ===")
    
    # 首先确保有风机存在
    turbine_data = {
        'turbine_id': 'WT001',
        'model': 'GE 2.5-120',
        'capacity': 2.5,
        'installation_date': '2023-01-15',
        'location': '风场A区',
        'manufacturer': 'GE'
    }
    
    print("\n1. 创建测试风机:")
    response = requests.post(f'{BASE_URL}/turbines', json=turbine_data)
    print(f"状态码: {response.status_code}")
    
    # 创建初始状态
    status_data = {
        'turbine_id': 'WT001',
        'status': '并网发电',
        'speed': 15.5,
        'wind_speed': 8.2,
        'temperature': 45.3,
        'vibration': 2.1,
        'power_output': 2200.0
    }
    
    print("\n2. 创建初始状态:")
    response = requests.post(f'{BASE_URL}/turbine-status', json=status_data)
    print(f"状态码: {response.status_code}")
    
    # 测试各种控制操作
    control_actions = [
        {'action': 'stop', 'description': '停机操作'},
        {'action': 'reset', 'description': '重置操作'},
        {'action': 'start', 'description': '启动操作'},
        {'action': 'maintenance', 'description': '维护模式'}
    ]
    
    for i, control in enumerate(control_actions, 3):
        print(f"\n{i}. {control['description']}:")
        control_data = {
            'turbine_id': 'WT001',
            'action': control['action']
        }
        
        response = requests.post(f'{BASE_URL}/turbine-status/control', json=control_data)
        print(f"状态码: {response.status_code}")
        print(f"响应: {response.json()}")
    
    # 测试无效操作
    print("\n7. 测试无效控制动作:")
    invalid_control = {
        'turbine_id': 'WT001',
        'action': 'invalid_action'
    }
    response = requests.post(f'{BASE_URL}/turbine-status/control', json=invalid_control)
    print(f"状态码: {response.status_code}")
    print(f"响应: {response.json()}")
    
    # 测试不存在的风机
    print("\n8. 测试控制不存在的风机:")
    nonexistent_control = {
        'turbine_id': 'WT999',
        'action': 'start'
    }
    response = requests.post(f'{BASE_URL}/turbine-status/control', json=nonexistent_control)
    print(f"状态码: {response.status_code}")
    print(f"响应: {response.json()}")

def test_comprehensive_scenario():
    """综合测试场景"""
    print("\n=== 综合测试场景 ===")
    
    # 1. 创建多个风机
    turbines = [
        {'turbine_id': 'WT002', 'model': 'Vestas V120', 'capacity': 2.2, 'location': '风场C区'},
        {'turbine_id': 'WT003', 'model': 'Siemens SG 2.6', 'capacity': 2.6, 'location': '风场D区'}
    ]
    
    print("\n1. 批量创建风机:")
    for turbine in turbines:
        response = requests.post(f'{BASE_URL}/turbines', json=turbine)
        print(f"创建风机 {turbine['turbine_id']}: {response.status_code}")
    
    # 2. 为每个风机创建状态记录
    print("\n2. 创建风机状态记录:")
    for i, turbine_id in enumerate(['WT002', 'WT003'], 2):
        status_data = {
            'turbine_id': turbine_id,
            'status': '并网发电',
            'speed': 14.0 + i,
            'wind_speed': 7.5 + i * 0.5,
            'temperature': 42.0 + i,
            'power_output': 2000.0 + i * 100
        }
        response = requests.post(f'{BASE_URL}/turbine-status', json=status_data)
        print(f"创建 {turbine_id} 状态: {response.status_code}")
    
    # 3. 创建一些告警
    print("\n3. 创建告警记录:")
    alerts = [
        {
            'turbine_id': 'WT002',
            'alert_type': '振动异常',
            'alert_level': '一般',
            'alert_time': '2024-06-20 10:15:00',
            'description': '振动值略高于正常范围'
        },
        {
            'turbine_id': 'WT003',
            'alert_type': '风机故障',
            'alert_level': '紧急',
            'alert_time': '2024-06-20 15:45:00',
            'description': '风机突然停机，需要立即检查'
        }
    ]
    
    for alert in alerts:
        response = requests.post(f'{BASE_URL}/alerts', json=alert)
        print(f"创建告警 {alert['turbine_id']}: {response.status_code}")
    
    # 4. 获取统计信息
    print("\n4. 获取统计信息:")
    
    # 风机总数
    response = requests.get(f'{BASE_URL}/turbines')
    turbine_count = response.json().get('count', 0)
    print(f"风机总数: {turbine_count}")
    
    # 未解决告警数
    response = requests.get(f'{BASE_URL}/alerts?is_resolved=false')
    unresolved_alerts = response.json().get('count', 0)
    print(f"未解决告警数: {unresolved_alerts}")
    
    # 待处理任务数
    response = requests.get(f'{BASE_URL}/todos?status=待处理')
    pending_todos = response.json().get('count', 0)
    print(f"待处理任务数: {pending_todos}")

if __name__ == '__main__':
    print("开始测试风电场管理系统API...")
    
    try:
        # 基础测试
        test_health()
        test_turbine_info()
        test_power_generation()
        test_turbine_status()
        test_alerts()
        test_todos()
        
        # 风机控制测试
        test_turbine_control()
        
        # 综合测试
        test_comprehensive_scenario()
        
        print("\n\n=== 所有测试完成 ===")
        
    except requests.exceptions.ConnectionError:
        print("\n错误: 无法连接到服务器，请确保Flask应用正在运行")
    except Exception as e:
        print(f"\n测试过程中出现错误: {str(e)}")