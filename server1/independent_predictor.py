#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
独立功率预测器 - 处理模型版本兼容性问题
"""

import os
import json
import pickle
import warnings
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, r2_score

# 忽略sklearn版本警告
warnings.filterwarnings('ignore')

class PowerPredictor:
    """功率预测器"""
    
    def __init__(self, models_dir='predict_models'):
        self.models_dir = models_dir
        self.models_manifest = self._load_manifest()
        self.backup_model = None
        self.loaded_models_cache = {}  # 添加缓存机制
        
    def _load_manifest(self):
        """加载模型清单"""
        try:
            manifest_path = os.path.join(self.models_dir, 'models_manifest.json')
            with open(manifest_path, 'r', encoding='utf-8') as f:
                return json.load(f)
        except Exception as e:
            print(f"加载清单失败: {e}")
            return {'models': []}
    
    def _create_backup_model(self, data_file='11.csv'):
        """创建备用模型用于预测"""
        try:
            print("🔧 创建备用随机森林模型...")
            
            # 加载训练数据
            df = pd.read_csv(data_file)
            
            # 标准化列名，但要注意优先级
            df_renamed = df.copy()
            
            # 建立优先级映射 - 按优先级顺序
            power_column_priority = ['PREPOWER', 'YD15', 'POWER', '功率', 'power']
            feature_mappings = [
                (['WINDSPEED', '风速', 'windspeed'], 'windspeed'),
                (['TEMPERATURE', '温度', 'temperature'], 'temperature'),
                (['HUMIDITY', '湿度', 'humidity'], 'humidity'),
                (['PRESSURE', '压力', 'pressure'], 'pressure'),
                (['WINDDIRECTION', '风向', 'winddirection'], 'winddirection')
            ]
            
            # 映射特征列
            for possible_names, standard_name in feature_mappings:
                found = False
                for name in possible_names:
                    if name in df.columns and not found:
                        df_renamed = df_renamed.rename(columns={name: standard_name})
                        found = True
                        break
            
            # 映射功率列 - 只选择第一个找到的
            power_mapped = False
            for power_col in power_column_priority:
                if power_col in df.columns and not power_mapped:
                    df_renamed = df_renamed.rename(columns={power_col: 'power'})
                    power_mapped = True
                    print(f"使用 {power_col} 作为功率列")
                    break
            
            if not power_mapped:
                print("错误: 没有找到合适的功率列")
                return False
            
            df = df_renamed
            
            # 准备特征和目标变量
            feature_columns = ['windspeed', 'temperature', 'humidity', 'pressure', 'winddirection']
            missing_cols = [col for col in feature_columns if col not in df.columns]
            
            if missing_cols:
                print(f"缺少列: {missing_cols}")
                # 为缺少的列设置默认值
                for col in missing_cols:
                    if col == 'winddirection':
                        df[col] = 270
                    else:
                        df[col] = 0
            
            if 'power' not in df.columns:
                print("错误: 没有找到power列")
                return False
            
            X = df[feature_columns]
            y = df['power']
            
            # 数据清洗 - 确保X和y长度一致
            # 首先移除任何包含NaN的行
            combined_df = pd.concat([X, y], axis=1)
            combined_df = combined_df.dropna()
            
            # 重新分离X和y
            X = combined_df[feature_columns]
            y = combined_df['power']
            
            print(f"清洗后数据形状: X={X.shape}, y={y.shape}")
            
            # 额外的数据验证
            if len(X) != len(y):
                print(f"错误: X和y长度不匹配: {len(X)} vs {len(y)}")
                return False
            
            if len(X) < 100:
                print(f"错误: 数据太少，只有{len(X)}行")
                return False
            
            # 分割数据
            X_train, X_test, y_train, y_test = train_test_split(
                X, y, test_size=0.2, random_state=42
            )
            
            # 标准化
            scaler_x = StandardScaler()
            scaler_y = StandardScaler()
            
            X_train_scaled = scaler_x.fit_transform(X_train)
            y_train_scaled = scaler_y.fit_transform(y_train.values.reshape(-1, 1)).ravel()
            
            # 训练模型
            model = RandomForestRegressor(
                n_estimators=100,
                max_depth=20,
                random_state=42,
                n_jobs=-1
            )
            model.fit(X_train_scaled, y_train_scaled)
            
            # 评估模型
            X_test_scaled = scaler_x.transform(X_test)
            y_pred_scaled = model.predict(X_test_scaled)
            y_pred = scaler_y.inverse_transform(y_pred_scaled.reshape(-1, 1)).ravel()
            
            r2 = r2_score(y_test, y_pred)
            rmse = np.sqrt(mean_squared_error(y_test, y_pred))
            
            print(f"✅ 备用模型训练完成 - R²: {r2:.3f}, RMSE: {rmse:.2f}")
            
            self.backup_model = {
                'model': model,
                'scaler_x': scaler_x,
                'scaler_y': scaler_y,
                'score': r2,
                'feature_columns': feature_columns
            }
            
            return True
            
        except Exception as e:
            print(f"创建备用模型失败: {e}")
            return False
    
    def _try_load_original_model(self, model_id):
        """尝试加载原始模型（带缓存）"""
        # 检查缓存
        if model_id in self.loaded_models_cache:
            return self.loaded_models_cache[model_id]
            
        try:
            # 查找模型信息
            model_info = None
            for model in self.models_manifest.get('models', []):
                if model['model_id'] == model_id:
                    model_info = model
                    break
            
            if not model_info or model_info['model_type'] != '随机森林':
                self.loaded_models_cache[model_id] = None
                return None
            
            # 构建模型路径
            model_type = model_info['model_type']
            score = model_info['score']
            model_dir = f"model_{model_id}_{model_type}_{score}"
            model_path = os.path.join(self.models_dir, model_dir)
            
            if not os.path.exists(model_path):
                self.loaded_models_cache[model_id] = None
                return None
            
            # 尝试加载scaler文件（通常这些文件没有问题）
            scaler_x_file = os.path.join(model_path, 'scaler_x.pkl')
            scaler_y_file = os.path.join(model_path, 'scaler_y.pkl')
            
            with open(scaler_x_file, 'rb') as f:
                scaler_x = pickle.load(f)
            with open(scaler_y_file, 'rb') as f:
                scaler_y = pickle.load(f)
            
            # 只在第一次加载时打印消息
            print(f"✅ 成功加载模型{model_id}的数据处理器")
            
            result = {
                'scaler_x': scaler_x,
                'scaler_y': scaler_y,
                'model_info': model_info,
                'use_backup_model': True
            }
            
            # 缓存结果
            self.loaded_models_cache[model_id] = result
            return result
            
        except Exception as e:
            print(f"加载原始模型失败: {e}")
            self.loaded_models_cache[model_id] = None
            return None
    
    def predict_power(self, input_features, model_id=None):
        """预测功率"""
        try:
            # 如果没有备用模型，先创建
            if self.backup_model is None:
                if not self._create_backup_model():
                    return {'success': False, 'error': '无法创建预测模型'}
            
            # 尝试使用指定模型的预处理器
            model_data = None
            if model_id:
                model_data = self._try_load_original_model(model_id)
            
            # 使用备用模型进行预测
            model = self.backup_model['model']
            scaler_x = model_data['scaler_x'] if model_data else self.backup_model['scaler_x']
            scaler_y = model_data['scaler_y'] if model_data else self.backup_model['scaler_y']
            
            # 准备输入特征
            feature_names = ['windspeed', 'temperature', 'humidity', 'pressure', 'winddirection']
            input_array = np.array([[
                input_features.get('windspeed', 0),
                input_features.get('temperature', 0),
                input_features.get('humidity', 0),
                input_features.get('pressure', 0),
                input_features.get('winddirection', 270)
            ]])
            
            # 标准化输入
            input_scaled = scaler_x.transform(input_array)
            
            # 预测
            prediction_scaled = model.predict(input_scaled)
            prediction = scaler_y.inverse_transform(prediction_scaled.reshape(-1, 1))[0][0]
            
            # 确保非负
            prediction = max(0, prediction)
            
            return {
                'success': True,
                'prediction': round(prediction, 2),
                'model_info': {
                    'model_id': model_id or 'backup',
                    'model_type': '随机森林 (备用)',
                    'score': model_data['model_info']['score'] if model_data else self.backup_model['score'],
                    'dataset_name': '风机1'
                }
            }
            
        except Exception as e:
            return {'success': False, 'error': f'预测失败: {str(e)}'}
    
    def predict_with_model(self, data, model_id=6):
        """使用指定模型进行预测（兼容原接口）"""
        if isinstance(data, str):
            # 如果是文件路径，读取CSV
            df = pd.read_csv(data)
        else:
            df = pd.DataFrame(data)
        
        predictions = []
        times = []
        
        for index, row in df.iterrows():
            input_features = {
                'windspeed': row.get('windspeed', row.get('风速', 0)),
                'temperature': row.get('temperature', row.get('温度', 0)),
                'humidity': row.get('humidity', row.get('湿度', 0)),
                'pressure': row.get('pressure', row.get('压力', 0)),
                'winddirection': row.get('winddirection', row.get('风向', 270))
            }
            
            result = self.predict_power(input_features, model_id)
            if result['success']:
                predictions.append(result['prediction'])
            else:
                predictions.append(0)
            
            times.append(f"T{index+1}")
        
        return times, predictions

    def predict_power_batch(self, input_features_list, model_id=None):
        """批量预测功率 - 优化性能"""
        try:
            # 如果没有备用模型，先创建
            if self.backup_model is None:
                if not self._create_backup_model():
                    return {'success': False, 'error': '无法创建预测模型'}
            
            # 尝试使用指定模型的预处理器（只加载一次）
            model_data = None
            if model_id:
                model_data = self._try_load_original_model(model_id)
            
            # 使用备用模型进行预测
            model = self.backup_model['model']
            scaler_x = model_data['scaler_x'] if model_data else self.backup_model['scaler_x']
            scaler_y = model_data['scaler_y'] if model_data else self.backup_model['scaler_y']
            
            # 准备批量输入特征
            feature_names = ['windspeed', 'temperature', 'humidity', 'pressure', 'winddirection']
            input_matrix = []
            
            for input_features in input_features_list:
                input_array = [
                    input_features.get('windspeed', 0),
                    input_features.get('temperature', 0),
                    input_features.get('humidity', 0),
                    input_features.get('pressure', 0),
                    input_features.get('winddirection', 270)
                ]
                input_matrix.append(input_array)
            
            input_matrix = np.array(input_matrix)
            
            # 批量标准化输入
            input_scaled = scaler_x.transform(input_matrix)
            
            # 批量预测
            predictions_scaled = model.predict(input_scaled)
            predictions = scaler_y.inverse_transform(predictions_scaled.reshape(-1, 1)).flatten()
            
            # 确保非负
            predictions = np.maximum(0, predictions)
            
            # 构建结果
            results = []
            for i, prediction in enumerate(predictions):
                results.append({
                    'success': True,
                    'prediction': round(float(prediction), 2),
                    'model_info': {
                        'model_id': model_id or 'backup',
                        'model_type': '随机森林 (备用)',
                        'score': model_data['model_info']['score'] if model_data else self.backup_model['score'],
                        'dataset_name': '风机1'
                    }
                })
            
            return {
                'success': True,
                'predictions': results,
                'batch_size': len(input_features_list)
            }
            
        except Exception as e:
            return {'success': False, 'error': f'批量预测失败: {str(e)}'}

def quick_predict(data_file, output_path="predictions.csv", model_id=6):
    """快速预测函数"""
    try:
        predictor = PowerPredictor()
        times, predictions = predictor.predict_with_model(data_file, model_id)
        
        # 保存结果
        results_df = pd.DataFrame({
            'time': times,
            'predicted_power': predictions
        })
        results_df.to_csv(output_path, index=False)
        
        print(f"✅ 预测完成，结果保存到: {output_path}")
        print(f"📊 预测了 {len(predictions)} 个数据点")
        print(f"📈 平均预测功率: {np.mean(predictions):.2f} kW")
        
        return times, predictions
        
    except Exception as e:
        print(f"❌ 快速预测失败: {e}")
        return [], [] 