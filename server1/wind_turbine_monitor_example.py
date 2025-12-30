"""
风力发电机实时监控使用示例
演示如何监听风机数据、进行故障诊断、处理警告
"""

import time
import requests
import asyncio
from utils.wind_turbine_monitor import (
    WindTurbineMonitor, 
    get_monitor_instance, 
    AlertData, 
    TurbineData
)
from datetime import datetime
import json

def demo_alert_handler(alert: AlertData):
    """警告处理回调函数"""
    print(f"🚨 【警告】风机 {alert.turbine_id}")
    print(f"   类型: {alert.alert_type}")
    print(f"   级别: {alert.alert_level}")
    print(f"   描述: {alert.description}")
    print(f"   建议: {alert.suggestion}")
    if alert.threshold_value and alert.current_value:
        print(f"   阈值: {alert.threshold_value}, 当前值: {alert.current_value}")
    print(f"   时间: {alert.timestamp}")
    print("-" * 50)

def demo_data_handler(data_dict):
    """数据更新回调函数"""
    print(f"📊 【数据更新】收到 {len(data_dict)} 台风机数据")
    
    # 统计概览
    total_power = sum(t.power_output for t in data_dict.values())
    avg_wind_speed = sum(t.wind_speed for t in data_dict.values()) / len(data_dict) if data_dict else 0
    
    # 状态统计
    status_stats = {}
    for turbine in data_dict.values():
        status = turbine.status
        status_stats[status] = status_stats.get(status, 0) + 1
    
    print(f"   总功率: {total_power:.1f} kW")
    print(f"   平均风速: {avg_wind_speed:.1f} m/s")
    print(f"   状态分布: {status_stats}")
    print("-" * 50)

def test_api_endpoints():
    """测试监控API接口"""
    base_url = "http://127.0.0.1:5000/api"
    
    print("🧪 【API测试】开始测试监控API接口")
    
    # 1. 测试健康检查
    print("\n1. 测试健康检查接口")
    try:
        response = requests.get(f"{base_url}/wind-monitor/health")
        data = response.json()
        print(f"   状态: {response.status_code}")
        print(f"   监控状态: {data.get('status', 'unknown')}")
        print(f"   风机数量: {data.get('turbines_count', 0)}")
    except Exception as e:
        print(f"   ❌ 健康检查失败: {e}")
    
    # 2. 测试启动监控
    print("\n2. 测试启动监控")
    try:
        response = requests.post(f"{base_url}/wind-monitor/start", json={
            'socket_url': 'http://localhost:5050'
        })
        data = response.json()
        print(f"   状态: {response.status_code}")
        print(f"   消息: {data.get('message', '')}")
    except Exception as e:
        print(f"   ❌ 启动监控失败: {e}")
    
    # 等待一段时间让监控收集数据
    print("\n⏱ 等待5秒钟收集数据...")
    time.sleep(5)
    
    # 3. 测试获取监控数据
    print("\n3. 测试获取监控数据")
    try:
        response = requests.get(f"{base_url}/wind-monitor/data")
        data = response.json()
        print(f"   状态: {response.status_code}")
        print(f"   风机数量: {data.get('turbines_count', 0)}")
        if data.get('turbines'):
            turbine = data['turbines'][0]
            print(f"   示例风机: {turbine['turbine_id']} - {turbine['status']}")
    except Exception as e:
        print(f"   ❌ 获取数据失败: {e}")
    
    # 4. 测试单个风机数据
    print("\n4. 测试单个风机数据 (F01)")
    try:
        response = requests.get(f"{base_url}/wind-monitor/turbine/F01")
        data = response.json()
        print(f"   状态: {response.status_code}")
        if data.get('success'):
            analysis = data.get('analysis', {})
            print(f"   健康评分: {analysis.get('health_score', 'N/A')}")
            print(f"   期望功率: {analysis.get('expected_power', 'N/A')} kW")
            print(f"   功率偏差: {analysis.get('power_deviation_percent', 'N/A')}%")
        else:
            print(f"   ❌ {data.get('error', '未知错误')}")
    except Exception as e:
        print(f"   ❌ 获取风机数据失败: {e}")
    
    # 5. 测试手动诊断
    print("\n5. 测试手动诊断 (F01)")
    try:
        response = requests.post(f"{base_url}/wind-monitor/diagnose/F01")
        data = response.json()
        print(f"   状态: {response.status_code}")
        if data.get('success'):
            diagnosis = data.get('diagnosis_result', {})
            print(f"   总体状态: {diagnosis.get('overall_status', 'N/A')}")
            print(f"   诊断总结: {diagnosis.get('summary', 'N/A')}")
            print(f"   警告数量: {diagnosis.get('alerts_count', 0)}")
        else:
            print(f"   ❌ {data.get('error', '未知错误')}")
    except Exception as e:
        print(f"   ❌ 手动诊断失败: {e}")
    
    # 6. 测试统计信息
    print("\n6. 测试统计信息")
    try:
        response = requests.get(f"{base_url}/wind-monitor/statistics")
        data = response.json()
        print(f"   状态: {response.status_code}")
        if data.get('success'):
            stats = data.get('statistics', {})
            overview = stats.get('overview', {})
            health = stats.get('health_analysis', {})
            print(f"   总风机数: {overview.get('total_turbines', 0)}")
            print(f"   总功率: {overview.get('total_power_output', 0)} kW")
            print(f"   健康率: {health.get('health_rate', 0)}%")
        else:
            print(f"   ❌ {data.get('error', '未知错误')}")
    except Exception as e:
        print(f"   ❌ 获取统计信息失败: {e}")
    
    # 7. 测试停止监控
    print("\n7. 测试停止监控")
    try:
        response = requests.post(f"{base_url}/wind-monitor/stop")
        data = response.json()
        print(f"   状态: {response.status_code}")
        print(f"   消息: {data.get('message', '')}")
    except Exception as e:
        print(f"   ❌ 停止监控失败: {e}")

def demo_direct_monitoring():
    """演示直接使用监控器"""
    print("🔧 【直接监控】演示直接使用监控器")
    
    # 获取监控器实例
    monitor = get_monitor_instance()
    
    # 设置回调函数
    monitor.add_alert_callback(demo_alert_handler)
    monitor.add_data_callback(demo_data_handler)
    
    print("启动监控...")
    monitor.start_monitoring()
    
    print("监控运行中，按 Ctrl+C 停止...")
    try:
        while True:
            time.sleep(1)
            
            # 每10秒显示一次当前数据概览
            if int(time.time()) % 10 == 0:
                current_data = monitor.get_current_data()
                if current_data:
                    print(f"\n⏰ 当前时间: {datetime.now().strftime('%H:%M:%S')}")
                    print(f"📈 监控中的风机数量: {len(current_data)}")
                    
                    # 显示前3台风机的关键数据
                    for i, (turbine_id, data) in enumerate(list(current_data.items())[:3]):
                        print(f"   {turbine_id}: {data.status}, "
                              f"功率={data.power_output:.0f}kW, "
                              f"风速={data.wind_speed:.1f}m/s, "
                              f"温度={data.temperature:.1f}°C")
                    
                    if len(current_data) > 3:
                        print(f"   ... 还有 {len(current_data) - 3} 台风机")
                
    except KeyboardInterrupt:
        print("\n\n🛑 用户中断，停止监控...")
        monitor.stop_monitoring()
        print("监控已停止")

def demo_manual_diagnosis():
    """演示手动诊断功能"""
    print("🩺 【手动诊断】演示手动诊断功能")
    
    monitor = get_monitor_instance()
    
    # 模拟一些测试数据
    test_data = TurbineData(
        turbine_id="TEST01",
        status="并网发电",
        speed=18.5,
        wind_speed=8.2,
        temperature=85.0,  # 高温
        vibration=2.5,     # 高振动
        power_output=1200.0,
        last_updated=datetime.now().isoformat(),
        
        # 设置一些问题状态
        gearbox_status="预警",
        generator_status="故障",
        gearbox_temp=88.0  # 高温
    )
    
    # 手动诊断
    from utils.wind_turbine_monitor import DiagnosticRules
    alerts = DiagnosticRules.diagnose_turbine(test_data)
    
    print(f"诊断风机: {test_data.turbine_id}")
    print(f"发现 {len(alerts)} 个问题:")
    
    for i, alert in enumerate(alerts, 1):
        print(f"\n{i}. {alert.alert_type} ({alert.alert_level})")
        print(f"   描述: {alert.description}")
        print(f"   建议: {alert.suggestion}")
        if alert.threshold_value and alert.current_value:
            print(f"   阈值: {alert.threshold_value}, 当前值: {alert.current_value}")

def generate_test_alerts():
    """生成测试警告到数据库"""
    print("📝 【生成测试警告】向数据库添加测试警告记录")
    
    base_url = "http://127.0.0.1:5000/api"
    
    # 测试警告数据
    test_alerts = [
        {
            'turbine_id': 'F01',
            'alert_type': '温度过高',
            'alert_level': '重要',
            'alert_time': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
            'description': '机舱温度85.5°C，超过警告阈值80.0°C（来自实时监控系统）',
            'is_resolved': False
        },
        {
            'turbine_id': 'F02',
            'alert_type': '振动异常',
            'alert_level': '紧急',
            'alert_time': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
            'description': '振动值3.2mm/s，超过临界阈值3.0mm/s（来自实时监控系统）',
            'is_resolved': False
        },
        {
            'turbine_id': 'F03',
            'alert_type': '性能下降',
            'alert_level': '重要',
            'alert_time': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
            'description': '功率偏差25.3%，实际1850kW，期望2470kW（来自实时监控系统）',
            'is_resolved': False
        }
    ]
    
    for alert_data in test_alerts:
        try:
            response = requests.post(f"{base_url}/alerts", json=alert_data)
            if response.status_code == 201:
                print(f"✅ 成功创建警告: {alert_data['turbine_id']} - {alert_data['alert_type']}")
            else:
                print(f"❌ 创建警告失败: {response.status_code} - {response.text}")
        except Exception as e:
            print(f"❌ 创建警告异常: {e}")

def main():
    """主函数"""
    print("🌪 风力发电机实时监控系统演示")
    print("=" * 60)
    
    while True:
        print("\n请选择演示项目:")
        print("1. 测试监控API接口")
        print("2. 直接使用监控器 (需要Socket.IO连接)")
        print("3. 手动诊断功能演示")
        print("4. 生成测试警告到数据库")
        print("5. 查看系统配置信息")
        print("0. 退出")
        
        choice = input("\n请输入选项 (0-5): ").strip()
        
        if choice == "1":
            test_api_endpoints()
        elif choice == "2":
            print("\n⚠️  注意：此功能需要风机模拟器运行在 http://localhost:5050 (Socket.IO)")
            print("如果Flask API服务器未运行，警告将保存到本地日志文件")
            print("请确保风机模拟器已启动，然后按回车继续...")
            input()
            demo_direct_monitoring()
        elif choice == "3":
            demo_manual_diagnosis()
        elif choice == "4":
            generate_test_alerts()
        elif choice == "5":
            show_system_info()
        elif choice == "0":
            print("再见！")
            break
        else:
            print("❌ 无效选项，请重新选择")

def show_system_info():
    """显示系统配置信息"""
    print("⚙️ 【系统配置】监控系统配置信息")
    
    from utils.wind_turbine_monitor import DiagnosticRules
    
    print("\n故障诊断阈值配置 (已优化):")
    thresholds = DiagnosticRules.THRESHOLDS
    
    for category, values in thresholds.items():
        print(f"\n📊 {category}:")
        for key, value in values.items():
            print(f"   {key}: {value}")
    
    print("\n🔋 功率诊断模型:")
    print("   - 只在'并网发电'状态下进行功率诊断")
    print("   - 切入风速: 3.0 m/s")
    print("   - 额定风速: 12.0 m/s") 
    print("   - 切出风速: 25.0 m/s")
    print("   - 默认额定功率: 2000 kW")
    print("   - 功率偏差警告阈值: 50%")
    print("   - 功率偏差严重阈值: 70%")
    
    print("\n🔗 API接口列表:")
    api_endpoints = [
        "GET  /api/wind-monitor/health - 系统健康检查",
        "POST /api/wind-monitor/start - 启动监控",
        "POST /api/wind-monitor/stop - 停止监控",
        "GET  /api/wind-monitor/data - 获取实时数据",
        "GET  /api/wind-monitor/turbine/<id> - 获取单个风机数据",
        "POST /api/wind-monitor/diagnose/<id> - 手动诊断",
        "GET  /api/wind-monitor/alerts/recent - 获取最近警告",
        "GET  /api/wind-monitor/statistics - 获取统计信息"
    ]
    
    for endpoint in api_endpoints:
        print(f"   {endpoint}")
    
    print("\n📋 支持的警告类型:")
    alert_types = [
        "温度过高", "振动异常", "超速运行", "转速异常", 
        "功率异常 (新)", "设备故障", "设备预警", "系统温度过高"
    ]
    
    for alert_type in alert_types:
        print(f"   • {alert_type}")
    
    print("\n📈 支持的警告级别:")
    alert_levels = ["紧急", "重要", "一般", "提示"]
    for level in alert_levels:
        print(f"   • {level}")
    
    print("\n✨ 最新改进:")
    print("   • 修复了不合理的期望功率计算")
    print("   • 调整了诊断阈值，减少误报")
    print("   • 只在发电状态下进行功率诊断")
    print("   • 使用更真实的风机功率曲线模型")

if __name__ == "__main__":
    main() 