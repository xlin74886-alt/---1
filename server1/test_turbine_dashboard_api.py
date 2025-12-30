import requests
import json
from datetime import datetime

# 服务器地址
BASE_URL = "http://127.0.0.1:5000/api"

def test_turbine_list():
    """测试获取风机列表接口（用于前端选择框）"""
    print("\n=== 测试获取风机列表接口 ===")
    
    try:
        response = requests.get(f"{BASE_URL}/turbine-list")
        print(f"状态码: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"风机数量: {data.get('count', 0)}")
            print(f"响应: {json.dumps(data, ensure_ascii=False, indent=2)}")
            
            # 返回风机列表供后续测试使用
            return data.get('turbine_list', [])
        else:
            print(f"请求失败: {response.text}")
            return []
    except Exception as e:
        print(f"请求失败: {e}")
        return []

def test_turbine_complete_info(turbine_id):
    """测试获取指定风机的完整信息"""
    print(f"\n=== 测试获取风机 {turbine_id} 的完整信息 ===")
    
    try:
        response = requests.get(f"{BASE_URL}/turbine-complete-info/{turbine_id}")
        print(f"状态码: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"风机ID: {data.get('turbine_id')}")
            print(f"查询时间: {data.get('query_time')}")
            
            # 显示基本信息
            basic_info = data.get('basic_info')
            if basic_info:
                print(f"基本信息:")
                print(f"  - 型号: {basic_info.get('model')}")
                print(f"  - 容量: {basic_info.get('capacity')} MW")
                print(f"  - 位置: {basic_info.get('location')}")
            
            # 显示当前状态
            current_status = data.get('current_status')
            if current_status:
                print(f"当前状态:")
                print(f"  - 运行状态: {current_status.get('status')}")
                print(f"  - 功率输出: {current_status.get('power_output')} kW")
                print(f"  - 风速: {current_status.get('wind_speed')} m/s")
                print(f"  - 转速: {current_status.get('speed')} rpm")
            
            # 显示设备健康状态摘要
            health_summary = data.get('device_health_summary')
            if health_summary:
                print(f"设备健康状态:")
                print(f"  - 健康度: {health_summary.get('health_percentage')}%")
                print(f"  - 正常设备: {health_summary.get('normal')}/{health_summary.get('total_devices')}")
                print(f"  - 预警设备: {health_summary.get('warning')}")
                print(f"  - 故障设备: {health_summary.get('fault')}")
            
            # 显示设备详细状态
            device_details = data.get('device_details')
            if device_details:
                print(f"设备详细状态:")
                for device_key, device_info in device_details.items():
                    print(f"  - {device_info.get('name')}: {device_info.get('status')} (温度: {device_info.get('temperature')}°C)")
            
            # 显示近期告警数量
            recent_alerts = data.get('recent_alerts', [])
            print(f"近期告警数量: {len(recent_alerts)}")
            
            # 显示历史趋势数据点数量
            status_trend = data.get('status_trend', [])
            print(f"历史趋势数据点: {len(status_trend)}")
            
            print(f"\n完整响应: {json.dumps(data, ensure_ascii=False, indent=2)}")
        else:
            print(f"请求失败: {response.text}")
    except Exception as e:
        print(f"请求失败: {e}")

def test_multiple_turbines(turbine_ids):
    """测试多个风机的查询"""
    print(f"\n=== 测试多个风机信息查询 ===")
    
    for turbine_id in turbine_ids[:3]:  # 只测试前3个风机
        test_turbine_complete_info(turbine_id)

def show_frontend_integration_example():
    """显示前端集成示例"""
    print(f"\n=== 前端集成示例 ===")
    
    frontend_example = """
    // JavaScript 前端集成示例
    
    // 1. 获取风机列表，填充选择框
    async function loadTurbineList() {
        try {
            const response = await fetch('/api/turbine-list');
            const data = await response.json();
            
            const selectElement = document.getElementById('turbineSelect');
            selectElement.innerHTML = '<option value="">请选择风机</option>';
            
            data.turbine_list.forEach(turbine => {
                const option = document.createElement('option');
                option.value = turbine.turbine_id;
                option.textContent = `${turbine.turbine_id} - ${turbine.model || '未知型号'} (健康度: ${turbine.health_percentage}%)`;
                
                // 根据状态设置样式
                if (turbine.status_level === 'fault') {
                    option.style.color = 'red';
                } else if (turbine.status_level === 'warning') {
                    option.style.color = 'orange';
                } else if (turbine.status_level === 'normal') {
                    option.style.color = 'green';
                }
                
                selectElement.appendChild(option);
            });
        } catch (error) {
            console.error('加载风机列表失败:', error);
        }
    }
    
    // 2. 选择风机后获取详细信息
    async function onTurbineSelected(turbineId) {
        if (!turbineId) return;
        
        try {
            const response = await fetch(`/api/turbine-complete-info/${turbineId}`);
            const data = await response.json();
            
            // 更新界面
            updateDashboard(data);
        } catch (error) {
            console.error('获取风机信息失败:', error);
        }
    }
    
    // 3. 更新仪表板界面
    function updateDashboard(turbineData) {
        // 更新基本信息
        document.getElementById('turbineModel').textContent = turbineData.basic_info?.model || '未知';
        document.getElementById('turbineCapacity').textContent = turbineData.basic_info?.capacity || '未知';
        
        // 更新当前状态
        document.getElementById('currentStatus').textContent = turbineData.current_status?.status || '未知';
        document.getElementById('powerOutput').textContent = turbineData.current_status?.power_output || 0;
        document.getElementById('windSpeed').textContent = turbineData.current_status?.wind_speed || 0;
        
        // 更新设备健康度
        const healthPercentage = turbineData.device_health_summary?.health_percentage || 0;
        document.getElementById('healthPercentage').textContent = healthPercentage + '%';
        
        // 更新设备状态
        updateDeviceStatus(turbineData.device_details);
        
        // 更新图表
        updateCharts(turbineData.status_trend);
        
        // 更新告警列表
        updateAlerts(turbineData.recent_alerts);
    }
    
    // HTML 结构示例:
    /*
    <div class="turbine-dashboard">
        <div class="turbine-selector">
            <label for="turbineSelect">选择风机:</label>
            <select id="turbineSelect" onchange="onTurbineSelected(this.value)">
                <option value="">请选择风机</option>
            </select>
        </div>
        
        <div class="dashboard-content">
            <div class="basic-info">
                <h3>基本信息</h3>
                <p>型号: <span id="turbineModel">-</span></p>
                <p>容量: <span id="turbineCapacity">-</span> MW</p>
            </div>
            
            <div class="current-status">
                <h3>当前状态</h3>
                <p>运行状态: <span id="currentStatus">-</span></p>
                <p>功率输出: <span id="powerOutput">-</span> kW</p>
                <p>风速: <span id="windSpeed">-</span> m/s</p>
            </div>
            
            <div class="device-health">
                <h3>设备健康度</h3>
                <p>健康度: <span id="healthPercentage">-</span></p>
            </div>
        </div>
    </div>
    */
    """
    
    print(frontend_example)

if __name__ == "__main__":
    print("开始测试风机仪表板API接口...")
    
    # 1. 测试风机列表接口
    turbine_list = test_turbine_list()
    
    if turbine_list:
        # 2. 测试具体风机信息接口
        turbine_ids = [turbine['turbine_id'] for turbine in turbine_list]
        
        # 测试F01风机
        if 'F01' in turbine_ids:
            test_turbine_complete_info('F01')
        
        # 测试多个风机
        test_multiple_turbines(turbine_ids)
    
    # 3. 显示前端集成示例
    show_frontend_integration_example()
    
    print("\n所有测试完成！")
    print("\n接口总结:")
    print("1. GET /api/turbine-list - 获取所有风机列表（用于选择框）")
    print("2. GET /api/turbine-complete-info/{turbine_id} - 获取指定风机的完整信息")
    print("\n这两个接口可以完美支持前端选择框功能！") 