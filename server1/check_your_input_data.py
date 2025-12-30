#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
检查用户输入数据的脚本 - 找出预测直线的原因
"""

import pandas as pd
import numpy as np
from independent_predictor import PowerPredictor
import os

def check_uploaded_files():
    """检查上传的文件"""
    print("📁 检查上传文件目录...")
    
    # 查找可能的上传文件
    upload_dirs = ['uploads/', 'temp/', './']
    csv_files = []
    
    for dir_path in upload_dirs:
        if os.path.exists(dir_path):
            for file in os.listdir(dir_path):
                if file.endswith('.csv'):
                    csv_files.append(os.path.join(dir_path, file))
    
    if not csv_files:
        print("❌ 没有找到上传的CSV文件")
        return None
    
    print(f"📋 找到的CSV文件: {csv_files}")
    return csv_files

def analyze_input_file(file_path):
    """分析输入文件的数据特点"""
    print(f"\n📊 分析文件: {file_path}")
    
    try:
        df = pd.read_csv(file_path)
        print(f"数据形状: {df.shape}")
        print(f"列名: {list(df.columns)}")
        
        # 检查关键输入列
        input_columns = ['WINDSPEED', 'TEMPERATURE', 'HUMIDITY', 'PRESSURE', 'WINDDIRECTION']
        for col in input_columns:
            if col in df.columns:
                values = df[col]
                unique_count = values.nunique()
                print(f"{col}: 唯一值数量 {unique_count}, 范围 {values.min():.2f} - {values.max():.2f}")
                
                # 检查是否所有值都相同
                if unique_count == 1:
                    print(f"⚠️  警告: {col} 所有值都相同 ({values.iloc[0]})！这会导致预测结果相同！")
                elif unique_count < 3:
                    print(f"⚠️  注意: {col} 只有 {unique_count} 个不同值，变化很小")
                else:
                    print(f"✅ {col} 有足够的数据变化")
        
        return df
        
    except Exception as e:
        print(f"❌ 读取文件失败: {e}")
        return None

def test_predictions_on_file(df, file_path):
    """测试文件中数据的预测结果"""
    print(f"\n🤖 测试文件 {file_path} 的预测结果")
    
    predictor = PowerPredictor()
    predictions = []
    
    # 取前10行数据进行测试
    sample_size = min(10, len(df))
    print(f"测试前 {sample_size} 行数据:")
    
    for i in range(sample_size):
        row = df.iloc[i]
        
        input_features = {
            'windspeed': float(row.get('WINDSPEED', 0)),
            'temperature': float(row.get('TEMPERATURE', 0)),
            'humidity': float(row.get('HUMIDITY', 0)),
            'pressure': float(row.get('PRESSURE', 0)),
            'winddirection': float(row.get('WINDDIRECTION', 270))
        }
        
        result = predictor.predict_power(input_features)
        if result['success']:
            pred = result['prediction']
            predictions.append(pred)
            print(f"行 {i+1}: 风速{input_features['windspeed']:.1f} -> 预测 {pred:.0f} kW")
        else:
            print(f"行 {i+1}: 预测失败 - {result['error']}")
    
    # 分析预测结果
    if len(predictions) > 1:
        unique_predictions = len(set(predictions))
        pred_std = np.std(predictions)
        pred_range = max(predictions) - min(predictions)
        
        print(f"\n📊 预测结果分析:")
        print(f"  预测值数量: {len(predictions)}")
        print(f"  唯一预测值数量: {unique_predictions}")
        print(f"  预测值标准差: {pred_std:.2f}")
        print(f"  预测值范围: {pred_range:.2f}")
        
        if unique_predictions == 1:
            print("🔴 问题确认: 所有预测值都相同！")
            print("🔍 可能原因:")
            print("   1. 输入的风速、温度等特征值完全相同")
            print("   2. 数据预处理有问题")
            print("   3. 特征值都在同一个范围内，模型输出相似")
        elif unique_predictions < len(predictions) * 0.5:
            print("⚠️  警告: 预测值重复较多，输入数据可能变化不足")
        else:
            print("✅ 预测值有合理变化")

def create_test_data():
    """创建测试数据来验证模型"""
    print("\n🧪 创建测试数据验证模型")
    
    # 创建一组有明显变化的测试数据
    test_data = [
        {'windspeed': 3.0, 'temperature': 5.0, 'humidity': 40.0, 'pressure': 840.0, 'winddirection': 270},
        {'windspeed': 6.0, 'temperature': 10.0, 'humidity': 50.0, 'pressure': 845.0, 'winddirection': 270},
        {'windspeed': 9.0, 'temperature': 15.0, 'humidity': 60.0, 'pressure': 850.0, 'winddirection': 270},
        {'windspeed': 12.0, 'temperature': 20.0, 'humidity': 70.0, 'pressure': 855.0, 'winddirection': 270},
    ]
    
    # 保存为CSV文件
    test_df = pd.DataFrame(test_data)
    test_file = 'test_varied_data.csv'
    test_df.to_csv(test_file, index=False)
    print(f"✅ 创建测试文件: {test_file}")
    
    # 测试这个文件的预测结果
    print("测试变化数据的预测结果:")
    predictor = PowerPredictor()
    for i, row in test_df.iterrows():
        input_features = {
            'windspeed': row['windspeed'],
            'temperature': row['temperature'],
            'humidity': row['humidity'],
            'pressure': row['pressure'],
            'winddirection': row['winddirection']
        }
        
        result = predictor.predict_power(input_features)
        if result['success']:
            print(f"风速 {row['windspeed']:.1f}m/s -> 预测 {result['prediction']:.0f} kW")
    
    return test_file

def suggest_solutions():
    """提供解决方案建议"""
    print("\n💡 解决方案建议:")
    print("1. 检查输入数据:")
    print("   - 确保风速有明显变化（如 3m/s, 6m/s, 9m/s, 12m/s）")
    print("   - 检查其他特征值是否有变化")
    print("   - 避免所有行的数据完全相同")
    
    print("\n2. 数据示例（正确的变化数据）:")
    print("   风速    温度    湿度    压力")
    print("   3.0     5.0     40      840")
    print("   6.0    10.0     50      845")
    print("   9.0    15.0     60      850")
    print("  12.0    20.0     70      855")
    
    print("\n3. 如果数据确实有变化但预测仍相同:")
    print("   - 检查数据的风速范围是否在合理区间（0-25 m/s）")
    print("   - 确认CSV文件格式正确，列名匹配")
    print("   - 检查数值是否有异常值")

if __name__ == "__main__":
    print("🔍 检查预测直线问题...")
    
    # 1. 检查上传的文件
    csv_files = check_uploaded_files()
    
    # 2. 分析找到的文件
    if csv_files:
        for file_path in csv_files[:3]:  # 只检查前3个文件
            df = analyze_input_file(file_path)
            if df is not None:
                test_predictions_on_file(df, file_path)
    else:
        print("📁 没有找到上传文件，将分析默认文件...")
        # 检查当前目录的其他CSV文件
        for file in os.listdir('.'):
            if file.endswith('.csv') and file != '11.csv':
                df = analyze_input_file(file)
                if df is not None:
                    test_predictions_on_file(df, file)
                break
    
    # 3. 创建测试数据
    test_file = create_test_data()
    
    # 4. 提供解决方案
    suggest_solutions()
    
    print("\n✅ 检查完成！") 