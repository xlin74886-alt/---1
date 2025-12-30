#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
预测模型诊断脚本 - 检查为什么预测结果是一条直线
"""

import pandas as pd
import numpy as np
from independent_predictor import PowerPredictor
import matplotlib.pyplot as plt
import warnings
warnings.filterwarnings('ignore')

def analyze_data():
    """分析训练数据"""
    print("📊 分析训练数据 11.csv")
    df = pd.read_csv('11.csv')
    
    print(f"数据形状: {df.shape}")
    print(f"列名: {list(df.columns)}")
    
    # 检查关键列的统计信息
    print("\n🔍 关键列统计信息:")
    for col in ['WINDSPEED', 'TEMPERATURE', 'HUMIDITY', 'PRESSURE', 'WINDDIRECTION', 'PREPOWER', 'YD15']:
        if col in df.columns:
            print(f"{col}: 范围 {df[col].min():.2f} - {df[col].max():.2f}, 平均 {df[col].mean():.2f}, 唯一值 {df[col].nunique()}")
    
    # 检查数据变化情况
    print("\n📈 数据变化分析:")
    print(f"风速变化范围: {df['WINDSPEED'].max() - df['WINDSPEED'].min():.2f}")
    print(f"温度变化范围: {df['TEMPERATURE'].max() - df['TEMPERATURE'].min():.2f}")
    print(f"湿度变化范围: {df['HUMIDITY'].max() - df['HUMIDITY'].min():.2f}")
    print(f"压力变化范围: {df['PRESSURE'].max() - df['PRESSURE'].min():.2f}")
    
    # 检查功率列的相关性
    print("\n🔗 特征与功率的相关性:")
    features = ['WINDSPEED', 'TEMPERATURE', 'HUMIDITY', 'PRESSURE']
    for power_col in ['PREPOWER', 'YD15']:
        if power_col in df.columns:
            print(f"\n{power_col} 与特征的相关性:")
            for feature in features:
                if feature in df.columns:
                    corr = df[feature].corr(df[power_col])
                    print(f"  {feature}: {corr:.3f}")

def test_model_predictions():
    """测试模型预测的多样性"""
    print("\n🤖 测试模型预测多样性")
    
    predictor = PowerPredictor()
    
    # 创建不同的测试输入
    test_cases = [
        {'windspeed': 3.0, 'temperature': 5.0, 'humidity': 40.0, 'pressure': 840.0, 'winddirection': 270},
        {'windspeed': 6.0, 'temperature': 10.0, 'humidity': 50.0, 'pressure': 850.0, 'winddirection': 270},
        {'windspeed': 9.0, 'temperature': 15.0, 'humidity': 60.0, 'pressure': 860.0, 'winddirection': 270},
        {'windspeed': 12.0, 'temperature': 20.0, 'humidity': 70.0, 'pressure': 870.0, 'winddirection': 270},
        {'windspeed': 15.0, 'temperature': 25.0, 'humidity': 80.0, 'pressure': 880.0, 'winddirection': 270},
    ]
    
    print("测试不同输入的预测结果:")
    predictions = []
    for i, case in enumerate(test_cases):
        result = predictor.predict_power(case)
        if result['success']:
            pred = result['prediction']
            predictions.append(pred)
            print(f"案例 {i+1}: 风速{case['windspeed']:.1f} -> 预测功率: {pred:.2f} kW")
        else:
            print(f"案例 {i+1}: 预测失败 - {result['error']}")
    
    # 分析预测结果的变化
    if len(predictions) > 1:
        pred_std = np.std(predictions)
        pred_range = max(predictions) - min(predictions)
        print(f"\n📊 预测结果分析:")
        print(f"  预测值标准差: {pred_std:.2f}")
        print(f"  预测值范围: {pred_range:.2f}")
        print(f"  预测值唯一数量: {len(set(predictions))}")
        
        if pred_std < 100:  # 如果标准差很小
            print("⚠️  警告: 预测结果变化太小，可能模型有问题！")
        else:
            print("✅ 预测结果有合理变化")

def test_with_real_data():
    """使用真实数据测试"""
    print("\n📋 使用真实数据测试")
    
    df = pd.read_csv('11.csv')
    predictor = PowerPredictor()
    
    # 选择几个不同的真实数据点
    sample_indices = [0, 100, 500, 1000, 2000]
    predictions = []
    actuals = []
    
    print("使用真实数据点测试:")
    for idx in sample_indices:
        if idx < len(df):
            row = df.iloc[idx]
            
            input_features = {
                'windspeed': float(row['WINDSPEED']),
                'temperature': float(row['TEMPERATURE']),
                'humidity': float(row['HUMIDITY']),
                'pressure': float(row['PRESSURE']),
                'winddirection': float(row['WINDDIRECTION'])
            }
            
            result = predictor.predict_power(input_features)
            if result['success']:
                pred = result['prediction']
                actual = float(row['PREPOWER'])  # 使用PREPOWER作为实际值
                
                predictions.append(pred)
                actuals.append(actual)
                
                error = abs(pred - actual) / max(actual, 1) * 100
                print(f"行 {idx}: 实际 {actual:.0f} kW, 预测 {pred:.0f} kW, 误差 {error:.1f}%")
    
    # 分析预测与实际的关系
    if len(predictions) > 1:
        pred_std = np.std(predictions)
        actual_std = np.std(actuals)
        print(f"\n📊 真实数据测试分析:")
        print(f"  预测值标准差: {pred_std:.2f}")
        print(f"  实际值标准差: {actual_std:.2f}")
        print(f"  预测/实际标准差比: {pred_std/actual_std:.3f}")
        
        if pred_std/actual_std < 0.1:
            print("⚠️  严重警告: 预测值几乎不变化，模型无法反映输入变化！")
        elif pred_std/actual_std < 0.5:
            print("⚠️  警告: 预测值变化偏小，模型可能欠拟合")
        else:
            print("✅ 预测值变化合理")

def diagnose_model_internals():
    """诊断模型内部状态"""
    print("\n🔧 诊断模型内部状态")
    
    predictor = PowerPredictor()
    
    # 强制创建备用模型
    if predictor.backup_model is None:
        print("创建备用模型...")
        predictor._create_backup_model()
    
    if predictor.backup_model:
        model = predictor.backup_model['model']
        scaler_x = predictor.backup_model['scaler_x']
        scaler_y = predictor.backup_model['scaler_y']
        
        print(f"✅ 模型信息:")
        print(f"  模型类型: {type(model).__name__}")
        print(f"  特征重要性存在: {hasattr(model, 'feature_importances_')}")
        
        if hasattr(model, 'feature_importances_'):
            feature_names = ['windspeed', 'temperature', 'humidity', 'pressure', 'winddirection']
            print(f"  特征重要性:")
            for name, importance in zip(feature_names, model.feature_importances_):
                print(f"    {name}: {importance:.3f}")
        
        # 检查标准化器
        print(f"  输入标准化器均值: {scaler_x.mean_}")
        print(f"  输入标准化器标准差: {scaler_x.scale_}")
        print(f"  输出标准化器均值: {scaler_y.mean_[0]:.2f}")
        print(f"  输出标准化器标准差: {scaler_y.scale_[0]:.2f}")
        
        # 测试标准化效果
        test_input = np.array([[6.0, 3.9, 45.0, 842.0, 270.0]])
        scaled_input = scaler_x.transform(test_input)
        print(f"  测试输入标准化前: {test_input[0]}")
        print(f"  测试输入标准化后: {scaled_input[0]}")
        
        # 预测并检查中间步骤
        prediction_scaled = model.predict(scaled_input)
        prediction = scaler_y.inverse_transform(prediction_scaled.reshape(-1, 1))[0][0]
        print(f"  标准化预测值: {prediction_scaled[0]:.6f}")
        print(f"  最终预测值: {prediction:.2f}")

if __name__ == "__main__":
    print("🔍 开始诊断风机预测功率模型...")
    
    try:
        analyze_data()
        test_model_predictions()
        test_with_real_data()
        diagnose_model_internals()
        
        print("\n✅ 诊断完成！")
        
    except Exception as e:
        print(f"❌ 诊断过程出错: {e}")
        import traceback
        traceback.print_exc() 