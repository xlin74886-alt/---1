#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
BB 表字段迁移脚本
添加 uploader_name 和 downloads 字段
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app import app, db
from models import BB

def migrate_bb_table():
    """为 BB 表添加新字段"""
    with app.app_context():
        try:
            # 检查字段是否已存在
            inspector = db.inspect(db.engine)
            columns = [col['name'] for col in inspector.get_columns('bb')]
            
            print("当前 BB 表字段:", columns)
            
            # 添加 uploader_name 字段
            if 'uploader_name' not in columns:
                print("添加 uploader_name 字段...")
                db.engine.execute("ALTER TABLE bb ADD COLUMN uploader_name VARCHAR(100) COMMENT '上传人姓名'")
                print("✓ uploader_name 字段添加成功")
            else:
                print("✓ uploader_name 字段已存在")
            
            # 添加 downloads 字段
            if 'downloads' not in columns:
                print("添加 downloads 字段...")
                db.engine.execute("ALTER TABLE bb ADD COLUMN downloads INT DEFAULT 0 COMMENT '下载次数'")
                print("✓ downloads 字段添加成功")
            else:
                print("✓ downloads 字段已存在")
            
            # 验证字段添加
            inspector = db.inspect(db.engine)
            new_columns = [col['name'] for col in inspector.get_columns('bb')]
            print("\n迁移后的 BB 表字段:", new_columns)
            
            print("\n✅ BB 表字段迁移完成！")
            
        except Exception as e:
            print(f"❌ 迁移失败: {str(e)}")
            return False
    
    return True

if __name__ == '__main__':
    print("开始 BB 表字段迁移...")
    success = migrate_bb_table()
    if success:
        print("迁移成功完成！")
    else:
        print("迁移失败！")
        sys.exit(1) 