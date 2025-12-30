#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
测试监控系统修复后的警告创建功能
"""

from utils.wind_turbine_monitor import WindTurbineMonitor, AlertData
from datetime import datetime
import time

def test_monitor_alert_creation():
    """测试监控系统的警告创建功能"""
    print("🧪 测试监控系统警告创建修复")
    print("=" * 50)
    
    # 创建监控器实例
    monitor = WindTurbineMonitor()
    
    # 创建测试警告数据
    test_alert = AlertData(
        turbine_id='F01',
        alert_type='设备故障',
        alert_level='紧急',
        description='测试监控系统警告创建修复',
        timestamp=datetime.now().isoformat()  # ISO格式时间
    )
    
    print(f"📊 测试警告数据:")
    print(f"   风机ID: {test_alert.turbine_id}")
    print(f"   警告类型: {test_alert.alert_type}")
    print(f"   警告级别: {test_alert.alert_level}")
    print(f"   时间戳: {test_alert.timestamp}")
    print(f"   描述: {test_alert.description}")
    
    print(f"\n🔄 调用监控系统的_create_alert_record方法...")
    
    try:
        # 直接调用监控系统的方法
        monitor._create_alert_record(test_alert)
        print("✅ 警告创建成功！")
        
    except Exception as e:
        print(f"❌ 警告创建失败: {e}")
        import traceback
        print(f"详细错误: {traceback.format_exc()}")

def test_time_format_conversion():
    """测试时间格式转换"""
    print("\n🕒 测试时间格式转换:")
    
    # ISO格式时间
    iso_time = datetime.now().isoformat()
    print(f"原始ISO时间: {iso_time}")
    
    # 转换为API期望格式
    try:
        api_time = datetime.fromisoformat(iso_time).strftime('%Y-%m-%d %H:%M:%S')
        print(f"转换后时间: {api_time}")
        print("✅ 时间格式转换成功")
    except Exception as e:
        print(f"❌ 时间格式转换失败: {e}")

if __name__ == "__main__":
    test_time_format_conversion()
    test_monitor_alert_creation() 