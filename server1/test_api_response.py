import requests
import json
import time

# 服务器配置
BASE_URL = 'http://localhost:5000/api'
HEADERS = {'Content-Type': 'application/json'}

def test_turbine_status_api():
    """测试风机状态API并显示真实返回内容"""
    print("=" * 60)
    print("测试 /api/turbine-status 接口真实返回内容")
    print("=" * 60)
    
    # 检查服务器连接
    try:
        health_response = requests.get(f'{BASE_URL}/health', timeout=5)
        if health_response.status_code == 200:
            print("✅ 服务器连接正常")
        else:
            print(f"❌ 服务器响应异常: {health_response.status_code}")
            return
    except requests.exceptions.ConnectionError:
        print("❌ 无法连接到服务器，请确保Flask应用正在运行")
        return
    except Exception as e:
        print(f"❌ 连接测试失败: {e}")
        return
    
    # 等待服务器完全启动
    time.sleep(1)
    
    print("\n--- 测试1: GET /api/turbine-status (获取所有风机状态) ---")
    try:
        response = requests.get(f'{BASE_URL}/turbine-status')
        print(f"状态码: {response.status_code}")
        print(f"响应头: {dict(response.headers)}")
        
        if response.status_code == 200:
            result = response.json()
            print("\n✅ 成功获取数据")
            print("完整响应内容:")
            print(json.dumps(result, ensure_ascii=False, indent=2))
            
            # 分析数据结构
            print("\n--- 数据结构分析 ---")
            print(f"记录总数: {result.get('count', 0)}")
            if result.get('turbine_status'):
                print(f"返回记录数: {len(result['turbine_status'])}")
                if len(result['turbine_status']) > 0:
                    first_record = result['turbine_status'][0]
                    print("\n第一条记录的字段:")
                    for key, value in first_record.items():
                        print(f"  {key}: {value} ({type(value).__name__})")
            else:
                print("没有风机状态数据")
        else:
            print(f"❌ 请求失败")
            print(f"错误响应: {response.text}")
            
    except Exception as e:
        print(f"❌ 请求异常: {e}")
    
    # 测试带参数的查询
    print("\n--- 测试2: GET /api/turbine-status?turbine_id=F01 (按风机ID查询) ---")
    try:
        response = requests.get(f'{BASE_URL}/turbine-status?turbine_id=F01')
        print(f"状态码: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            print("\n✅ 成功获取数据")
            print("响应内容:")
            print(json.dumps(result, ensure_ascii=False, indent=2))
        else:
            print(f"❌ 请求失败")
            print(f"错误响应: {response.text}")
            
    except Exception as e:
        print(f"❌ 请求异常: {e}")
    
    # 测试按状态查询
    print("\n--- 测试3: GET /api/turbine-status?status=并网发电 (按状态查询) ---")
    try:
        response = requests.get(f'{BASE_URL}/turbine-status?status=并网发电')
        print(f"状态码: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            print("\n✅ 成功获取数据")
            print("响应内容:")
            print(json.dumps(result, ensure_ascii=False, indent=2))
        else:
            print(f"❌ 请求失败")
            print(f"错误响应: {response.text}")
            
    except Exception as e:
        print(f"❌ 请求异常: {e}")
    
    print("\n" + "=" * 60)
    print("API测试完成")
    print("=" * 60)

if __name__ == '__main__':
    test_turbine_status_api()

# Python调用
response = requests.get('http://127.0.0.1:5000/api/ai-diagnosis/F01')
result = response.json()

print(f"诊断结论: {result['ai_diagnosis']['diagnosis']}")
print(f"维护建议: {result['ai_diagnosis']['suggestions']}")