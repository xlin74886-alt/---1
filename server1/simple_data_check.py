#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
简单的数据检查脚本 - 找出预测直线的原因
"""

import pandas as pd
import numpy as np
import os

def find_csv_files():
    """查找CSV文件"""
    csv_files = []
    for file in os.listdir('.'):
        if file.endswith('.csv'):
            csv_files.append(file)
    return csv_files

def analyze_csv_file(file_path):
    """分析CSV文件"""
    print(f"\n📊 分析文件: {file_path}")
    
    try:
        df = pd.read_csv(file_path, nrows=50)  # 只读前50行避免内存问题
        print(f"数据形状: {df.shape}")
        print(f"列名: {list(df.columns)}")
        
        # 检查关键列
        input_columns = ['WINDSPEED', 'TEMPERATURE', 'HUMIDITY', 'PRESSURE', 'WINDDIRECTION']
        alt_columns = ['windspeed', 'temperature', 'humidity', 'pressure', 'winddirection']
        
        found_columns = []
        for cols in [input_columns, alt_columns]:
            for col in cols:
                if col in df.columns:
                    found_columns.append(col)
                    break
        
        if not found_columns:
            print("❌ 没有找到预期的输入列！")
            print("📋 文件中的列名:", list(df.columns))
            return False
        
        print(f"\n🔍 输入特征分析:")
        problem_found = False
        
        for col in found_columns:
            if col in df.columns:
                values = df[col].dropna()
                if len(values) == 0:
                    continue
                    
                unique_count = values.nunique()
                min_val = values.min()
                max_val = values.max()
                mean_val = values.mean()
                
                print(f"{col}:")
                print(f"  唯一值数量: {unique_count}")
                print(f"  范围: {min_val:.2f} - {max_val:.2f}")
                print(f"  平均值: {mean_val:.2f}")
                
                # 检查是否所有值都相同
                if unique_count == 1:
                    print(f"  🔴 警告: 所有值都相同 ({min_val})！")
                    problem_found = True
                elif unique_count < 3:
                    print(f"  ⚠️  注意: 只有 {unique_count} 个不同值")
                    problem_found = True
                else:
                    print(f"  ✅ 有足够变化")
                
                # 显示前几个值
                print(f"  前5个值: {list(values.head())}")
        
        if problem_found:
            print(f"\n🔴 发现问题: 文件 {file_path} 的输入特征变化不足！")
            print("这很可能是预测结果为直线的原因。")
        else:
            print(f"\n✅ 文件 {file_path} 的输入特征看起来正常")
        
        return not problem_found
        
    except Exception as e:
        print(f"❌ 读取文件失败: {e}")
        return False

def create_correct_example():
    """创建正确的示例数据"""
    print(f"\n🧪 创建正确的示例数据...")
    
    # 创建有变化的数据
    data = {
        'WINDSPEED': [3.0, 6.0, 9.0, 12.0, 15.0, 8.0, 5.0, 11.0],
        'TEMPERATURE': [5.0, 10.0, 15.0, 20.0, 25.0, 12.0, 8.0, 18.0],
        'HUMIDITY': [40, 50, 60, 70, 80, 55, 45, 65],
        'PRESSURE': [840, 845, 850, 855, 860, 847, 842, 852],
        'WINDDIRECTION': [270, 280, 290, 300, 310, 285, 275, 295]
    }
    
    df = pd.DataFrame(data)
    df.to_csv('example_varied_data.csv', index=False)
    
    print(f"✅ 创建示例文件: example_varied_data.csv")
    print(f"📊 示例数据预览:")
    print(df.to_string(index=False))
    
    return df

def create_problematic_example():
    """创建有问题的示例数据（会导致直线预测）"""
    print(f"\n⚠️  创建有问题的示例数据（会导致直线预测）...")
    
    # 创建变化很小的数据
    data = {
        'WINDSPEED': [6.0, 6.0, 6.0, 6.0, 6.0, 6.0, 6.0, 6.0],  # 所有值相同
        'TEMPERATURE': [10.0, 10.1, 10.0, 10.1, 10.0, 10.1, 10.0, 10.1],  # 变化很小
        'HUMIDITY': [50, 50, 50, 50, 50, 50, 50, 50],  # 所有值相同
        'PRESSURE': [850, 850, 850, 850, 850, 850, 850, 850],  # 所有值相同
        'WINDDIRECTION': [270, 270, 270, 270, 270, 270, 270, 270]  # 所有值相同
    }
    
    df = pd.DataFrame(data)
    df.to_csv('example_problematic_data.csv', index=False)
    
    print(f"❌ 创建问题文件: example_problematic_data.csv")
    print(f"📊 问题数据预览:")
    print(df.to_string(index=False))
    
    return df

def provide_solutions():
    """提供解决方案"""
    print(f"\n💡 解决预测直线问题的方案:")
    
    print(f"\n1. 检查您的输入数据:")
    print(f"   - 风速必须有明显变化（建议范围：3-15 m/s）")
    print(f"   - 温度应该有一定变化（建议范围：5-25°C）")
    print(f"   - 湿度、压力也应该有变化")
    
    print(f"\n2. 正确的数据格式:")
    print(f"   - CSV文件必须包含列: WINDSPEED, TEMPERATURE, HUMIDITY, PRESSURE")
    print(f"   - 或者小写版本: windspeed, temperature, humidity, pressure")
    print(f"   - 每列的值应该有足够的变化")
    
    print(f"\n3. 常见错误:")
    print(f"   ❌ 所有行的风速都是同一个值（如都是6.0）")
    print(f"   ❌ 数据变化范围太小（如风速只在5.9-6.1之间）")
    print(f"   ❌ 列名不匹配（如使用了中文列名）")
    
    print(f"\n4. 测试方法:")
    print(f"   - 使用 example_varied_data.csv 测试（应该有变化）")
    print(f"   - 使用 example_problematic_data.csv 测试（会是直线）")
    print(f"   - 对比两个文件的预测结果")

if __name__ == "__main__":
    print("🔍 检查预测直线问题...")
    
    # 1. 查找CSV文件
    csv_files = find_csv_files()
    print(f"📁 找到的CSV文件: {csv_files}")
    
    # 2. 分析每个文件
    for file in csv_files:
        if file not in ['11.csv']:  # 跳过训练数据文件
            analyze_csv_file(file)
    
    # 3. 创建示例文件
    create_correct_example()
    create_problematic_example()
    
    # 4. 提供解决方案
    provide_solutions()
    
    print(f"\n✅ 检查完成！")
    print(f"\n📝 建议:")
    print(f"1. 先用 example_varied_data.csv 测试预测接口")
    print(f"2. 确认预测结果有明显变化后，检查您的实际数据")
    print(f"3. 对比您的数据与示例数据的差异") 