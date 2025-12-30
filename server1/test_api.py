import requests
import json

# 服务器地址
BASE_URL = 'http://localhost:5000/api'

def test_health_check():
    """测试健康检查"""
    print("\n=== 测试健康检查 ===")
    try:
        response = requests.get(f'{BASE_URL}/health')
        print(f"状态码: {response.status_code}")
        print(f"响应: {response.json()}")
        return response.status_code == 200
    except Exception as e:
        print(f"错误: {e}")
        return False

def test_create_employee():
    """测试创建员工"""
    print("\n=== 测试创建员工 ===")
    employee_data = {
        "name": "张三",
        "phone": "13800138000",
        "email": "zhangsan@example.com",
        "position": "软件工程师",
        "salary": 8000.00,
        "password": "123456",
        "status": True,
        "address": "北京市朝阳区"
    }
    
    try:
        response = requests.post(f'{BASE_URL}/employees', json=employee_data)
        print(f"状态码: {response.status_code}")
        print(f"响应: {response.json()}")
        if response.status_code == 201:
            return response.json()['employee']['id']
        return None
    except Exception as e:
        print(f"错误: {e}")
        return None

def test_get_employees():
    """测试获取所有员工"""
    print("\n=== 测试获取所有员工 ===")
    try:
        response = requests.get(f'{BASE_URL}/employees')
        print(f"状态码: {response.status_code}")
        print(f"响应: {response.json()}")
        return response.status_code == 200
    except Exception as e:
        print(f"错误: {e}")
        return False

def test_get_employee_by_id(employee_id):
    """测试根据ID获取员工"""
    print(f"\n=== 测试获取员工ID: {employee_id} ===")
    try:
        response = requests.get(f'{BASE_URL}/employees/{employee_id}')
        print(f"状态码: {response.status_code}")
        print(f"响应: {response.json()}")
        return response.status_code == 200
    except Exception as e:
        print(f"错误: {e}")
        return False

def test_update_employee(employee_id):
    """测试更新员工信息"""
    print(f"\n=== 测试更新员工ID: {employee_id} ===")
    update_data = {
        "position": "高级软件工程师",
        "salary": 12000.00,
        "address": "北京市海淀区"
    }
    
    try:
        response = requests.put(f'{BASE_URL}/employees/{employee_id}', json=update_data)
        print(f"状态码: {response.status_code}")
        print(f"响应: {response.json()}")
        return response.status_code == 200
    except Exception as e:
        print(f"错误: {e}")
        return False

def test_delete_employee(employee_id):
    """测试删除员工"""
    print(f"\n=== 测试删除员工ID: {employee_id} ===")
    try:
        response = requests.delete(f'{BASE_URL}/employees/{employee_id}')
        print(f"状态码: {response.status_code}")
        print(f"响应: {response.json()}")
        return response.status_code == 200
    except Exception as e:
        print(f"错误: {e}")
        return False

def test_create_multiple_employees():
    """测试创建多个员工"""
    print("\n=== 测试创建多个员工 ===")
    employees = [
        {
            "name": "李四",
            "phone": "13800138001",
            "email": "lisi@example.com",
            "position": "产品经理",
            "salary": 15000.00,
            "password": "123456",
            "status": True,
            "address": "上海市浦东新区"
        },
        {
            "name": "王五",
            "phone": "13800138002",
            "email": "wangwu@example.com",
            "position": "UI设计师",
            "salary": 9000.00,
            "password": "123456",
            "status": True,
            "address": "深圳市南山区"
        },
        {
            "name": "赵六",
            "phone": "13800138003",
            "email": "zhaoliu@example.com",
            "position": "测试工程师",
            "salary": 7000.00,
            "password": "123456",
            "status": True,
            "address": "广州市天河区"
        }
    ]
    
    created_ids = []
    for emp in employees:
        try:
            response = requests.post(f'{BASE_URL}/employees', json=emp)
            if response.status_code == 201:
                emp_id = response.json()['employee']['id']
                created_ids.append(emp_id)
                print(f"创建员工成功: {emp['name']} (ID: {emp_id})")
            else:
                print(f"创建员工失败: {emp['name']}")
        except Exception as e:
            print(f"创建员工错误: {e}")
    
    return created_ids

def main():
    """主测试函数"""
    print("开始API测试...")
    print("请确保Flask服务已启动在 http://localhost:5000")
    
    # 1. 健康检查
    if not test_health_check():
        print("健康检查失败，请检查服务是否启动")
        return
    
    # 2. 创建员工
    employee_id = test_create_employee()
    if not employee_id:
        print("创建员工失败")
        return
    
    # 3. 获取所有员工
    test_get_employees()
    
    # 4. 根据ID获取员工
    test_get_employee_by_id(employee_id)
    
    # 5. 更新员工信息
    test_update_employee(employee_id)
    
    # 6. 再次获取员工确认更新
    test_get_employee_by_id(employee_id)
    
    # 7. 创建多个员工
    more_ids = test_create_multiple_employees()
    
    # 8. 获取所有员工
    test_get_employees()
    
    # 9. 删除测试员工
    test_delete_employee(employee_id)
    
    # 10. 最终获取所有员工
    test_get_employees()
    
    print("\n=== 测试完成 ===")
    print("如果所有测试都通过，说明API工作正常！")

if __name__ == '__main__':
    main()