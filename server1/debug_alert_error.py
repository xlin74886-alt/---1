#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
调试警告创建500错误的详细信息
"""

from flask import Flask
from models import db, Alerts
from datetime import datetime
import traceback

# 创建Flask应用实例进行测试
app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'mysql+pymysql://lmh0783:vH6r0vMe7MZwyNvG@mysql3.sqlpub.com:3308/lx0783'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)

def test_direct_db_insert():
    """直接测试数据库插入"""
    print("🔍 直接测试数据库插入...")
    
    with app.app_context():
        try:
            # 测试数据
            alert = Alerts(
                turbine_id='F01',
                alert_type='设备故障',
                alert_level='紧急',
                alert_time=datetime.strptime('2025-01-19 09:45:00', '%Y-%m-%d %H:%M:%S'),
                description='直接数据库插入测试',
                is_resolved=False
            )
            
            print(f"✅ 警告对象创建成功: {alert}")
            
            db.session.add(alert)
            print("✅ 添加到session成功")
            
            db.session.commit()
            print("✅ 数据库提交成功")
            
            print(f"🎉 警告记录创建成功，ID: {alert.id}")
            
            # 查询验证
            created_alert = Alerts.query.get(alert.id)
            if created_alert:
                print(f"✅ 验证成功: {created_alert.to_dict()}")
            else:
                print("❌ 验证失败: 无法查询到刚创建的记录")
                
        except Exception as e:
            print(f"❌ 数据库插入失败: {e}")
            print(f"详细错误: {traceback.format_exc()}")
            db.session.rollback()

def test_enum_values():
    """测试枚举值是否正确"""
    print("\n🔍 测试枚举值...")
    
    # 测试所有新的警告类型
    test_types = [
        '振动异常', '功率异常', '设备故障', '设备预警', 
        '系统温度过高', '超速运行', '转速异常'
    ]
    
    test_levels = ['紧急', '重要', '一般', '提示']
    
    with app.app_context():
        for alert_type in test_types:
            for alert_level in test_levels:
                try:
                    alert = Alerts(
                        turbine_id=f'TEST_{alert_type[:2]}',
                        alert_type=alert_type,
                        alert_level=alert_level,
                        alert_time=datetime.now(),
                        description=f'测试{alert_type}-{alert_level}',
                        is_resolved=False
                    )
                    
                    db.session.add(alert)
                    db.session.commit()
                    
                    print(f"✅ {alert_type} - {alert_level}: 成功")
                    
                    # 清理测试数据
                    db.session.delete(alert)
                    db.session.commit()
                    
                except Exception as e:
                    print(f"❌ {alert_type} - {alert_level}: {e}")
                    db.session.rollback()

def test_table_structure():
    """检查表结构"""
    print("\n🔍 检查alerts表结构...")
    
    with app.app_context():
        try:
            # 执行SQL查询检查表结构
            result = db.session.execute("DESCRIBE alerts")
            columns = result.fetchall()
            
            print("📋 alerts表结构:")
            for column in columns:
                print(f"   {column}")
                
            # 检查外键约束
            print("\n🔗 检查外键约束:")
            result = db.session.execute("""
                SELECT 
                    CONSTRAINT_NAME,
                    COLUMN_NAME,
                    REFERENCED_TABLE_NAME,
                    REFERENCED_COLUMN_NAME
                FROM information_schema.KEY_COLUMN_USAGE 
                WHERE TABLE_SCHEMA = 'lx0783' 
                    AND TABLE_NAME = 'alerts' 
                    AND REFERENCED_TABLE_NAME IS NOT NULL
            """)
            
            constraints = result.fetchall()
            if constraints:
                print("❌ 仍然存在外键约束:")
                for constraint in constraints:
                    print(f"   {constraint}")
            else:
                print("✅ 没有外键约束")
                
        except Exception as e:
            print(f"❌ 检查表结构失败: {e}")

if __name__ == "__main__":
    print("🌪 警告创建错误详细调试")
    print("=" * 50)
    
    test_table_structure()
    test_direct_db_insert()
    test_enum_values() 