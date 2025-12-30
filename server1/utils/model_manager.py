import os
import json
import pickle
import pandas as pd
import numpy as np
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score
from sklearn.ensemble import RandomForestRegressor
import warnings
warnings.filterwarnings('ignore')

# 导入独立预测器
from independent_predictor import PowerPredictor

class ModelManager:
    """模型管理器 - 负责加载、管理和调用预测模型"""
    
    def __init__(self, models_dir='predict_models'):
        self.models_dir = models_dir
        self.loaded_models = {}
        self.models_manifest = None
        self.power_predictor = None  # 独立预测器实例
        self._load_models_manifest()
    
    def _load_models_manifest(self):
        """加载模型清单文件"""
        try:
            manifest_path = os.path.join(self.models_dir, 'models_manifest.json')
            if os.path.exists(manifest_path):
                with open(manifest_path, 'r', encoding='utf-8') as f:
                    self.models_manifest = json.load(f)
            else:
                print(f"警告: 未找到模型清单文件 {manifest_path}")
                self.models_manifest = {'models': []}
        except Exception as e:
            print(f"加载模型清单失败: {e}")
            self.models_manifest = {'models': []}
    
    def _get_power_predictor(self):
        """获取独立预测器实例"""
        if self.power_predictor is None:
            self.power_predictor = PowerPredictor(self.models_dir)
        return self.power_predictor
    
    def get_models_info(self):
        """获取所有模型信息"""
        if not self.models_manifest:
            return []
        
        models_info = []
        for model in self.models_manifest.get('models', []):
            model_info = {
                'model_id': model['model_id'],
                'model_type': model['model_type'],
                'score': model['score'],
                'comment': model.get('comment', ''),
                'dataset_name': model.get('dataset_name', ''),
                'table_name': model.get('table_name', ''),
                'is_loaded': model['model_id'] in self.loaded_models
            }
            models_info.append(model_info)
        
        # 按准确率排序
        models_info.sort(key=lambda x: x['score'], reverse=True)
        return models_info
    
    def _get_model_path(self, model_id):
        """获取模型文件路径"""
        # 从manifest中获取模型信息
        for model in self.models_manifest.get('models', []):
            if model['model_id'] == model_id:
                model_type = model['model_type']
                score = model['score']
                # 构建实际的目录名称：model_{id}_{type}_{score}
                dir_name = f"model_{model_id}_{model_type}_{score}"
                model_path = os.path.join(self.models_dir, dir_name)
                if os.path.exists(model_path):
                    return model_path
        
        # 如果找不到，尝试旧的命名方式作为备选
        fallback_path = os.path.join(self.models_dir, f'model_{model_id}')
        if os.path.exists(fallback_path):
            return fallback_path
            
        return None
    
    def load_model(self, model_id):
        """加载指定模型（现在使用独立预测器）"""
        try:
            # 标记为已加载（虽然实际使用独立预测器）
            if model_id not in self.loaded_models:
                predictor = self._get_power_predictor()
                
                # 获取模型信息
                model_info = None
                for model in self.models_manifest.get('models', []):
                    if model['model_id'] == model_id:
                        model_info = model
                        break
                
                if model_info:
                    self.loaded_models[model_id] = {
                        'model_info': model_info,
                        'predictor': predictor,
                        'loaded_via_independent': True
                    }
                    print(f"模型 {model_id} 已通过独立预测器加载")
                    return True
                else:
                    print(f"未找到模型信息: {model_id}")
                    return False
            
            return True
            
        except Exception as e:
            print(f"加载模型 {model_id} 失败: {e}")
            return False
    
    def get_best_model_for_turbine(self, turbine_id='F01'):
        """为指定风机获取最佳模型"""
        # 根据风机ID映射到数据集名称
        turbine_mapping = {
            'F01': '风机1',
            'F02': '风机2', 
            'F03': '风机3'
        }
        
        dataset_name = turbine_mapping.get(turbine_id, '风机1')
        
        # 查找该风机的最佳模型（按准确率排序）
        best_model = None
        best_score = 0
        
        for model in self.models_manifest.get('models', []):
            if model.get('dataset_name') == dataset_name and model['score'] > best_score:
                best_model = model
                best_score = model['score']
        
        return best_model['model_id'] if best_model else None
    
    def predict_power(self, input_features, model_id=None, turbine_id='F01'):
        """执行功率预测（使用独立预测器）"""
        try:
            # 如果没有指定模型，自动选择最佳模型
            if model_id is None:
                model_id = self.get_best_model_for_turbine(turbine_id)
                if model_id is None:
                    return {'success': False, 'error': f'未找到适合风机 {turbine_id} 的模型'}
            
            # 获取独立预测器
            predictor = self._get_power_predictor()
            
            # 使用独立预测器进行预测
            result = predictor.predict_power(input_features, model_id)
            
            return result
            
        except Exception as e:
            return {'success': False, 'error': f'预测失败: {str(e)}'}
    
    def evaluate_model(self, test_data, model_id=None, turbine_id='F01'):
        """评估模型性能（使用独立预测器）"""
        try:
            # 如果没有指定模型，自动选择最佳模型
            if model_id is None:
                model_id = self.get_best_model_for_turbine(turbine_id)
                if model_id is None:
                    return {'success': False, 'error': f'未找到适合风机 {turbine_id} 的模型'}
            
            # 获取独立预测器
            predictor = self._get_power_predictor()
            
            # 处理测试数据
            if isinstance(test_data, list):
                df = pd.DataFrame(test_data)
            else:
                df = pd.DataFrame([test_data])
            
            # 准备预测和实际值
            y_test = []
            y_pred = []
            
            for _, row in df.iterrows():
                if 'power' in row:
                    actual_power = row['power']
                    
                    input_features = {
                        'windspeed': row.get('windspeed', 0),
                        'temperature': row.get('temperature', 0),
                        'humidity': row.get('humidity', 0),
                        'pressure': row.get('pressure', 0),
                        'winddirection': row.get('winddirection', 270)
                    }
                    
                    result = predictor.predict_power(input_features, model_id)
                    if result['success']:
                        y_test.append(actual_power)
                        y_pred.append(result['prediction'])
            
            if len(y_test) == 0:
                return {'success': False, 'error': '没有有效的测试数据'}
            
            # 计算评估指标
            y_test = np.array(y_test)
            y_pred = np.array(y_pred)
            
            mse = mean_squared_error(y_test, y_pred)
            mae = mean_absolute_error(y_test, y_pred)
            r2 = r2_score(y_test, y_pred)
            rmse = np.sqrt(mse)
            
            # 计算平均绝对百分比误差 (MAPE)
            mape = np.mean(np.abs((y_test - y_pred) / np.maximum(y_test, 1))) * 100
            
            # 获取模型信息
            model_info = None
            for model in self.models_manifest.get('models', []):
                if model['model_id'] == model_id:
                    model_info = model
                    break
            
            return {
                'success': True,
                'metrics': {
                    'mse': round(mse, 2),
                    'mae': round(mae, 2),
                    'rmse': round(rmse, 2),
                    'r2_score': round(r2, 4),
                    'mape': round(mape, 2)
                },
                'model_info': {
                    'model_id': model_id,
                    'model_type': model_info['model_type'] if model_info else 'Unknown',
                    'score': model_info['score'] if model_info else 0
                },
                'test_size': len(y_test)
            }
            
        except Exception as e:
            return {'success': False, 'error': f'模型评估失败: {str(e)}'}
    
    def compare_models(self, test_data, turbine_id='F01', model_ids=None):
        """比较多个模型的性能"""
        try:
            if model_ids is None:
                # 获取该风机的所有可用模型
                turbine_mapping = {
                    'F01': '风机1',
                    'F02': '风机2',
                    'F03': '风机3'
                }
                dataset_name = turbine_mapping.get(turbine_id, '风机1')
                model_ids = [
                    model['model_id'] for model in self.models_manifest.get('models', [])
                    if model.get('dataset_name') == dataset_name and model['model_type'] == '随机森林'
                ]
            
            if not model_ids:
                return {'success': False, 'error': '没有找到可用于对比的模型'}
            
            comparisons = []
            best_model = None
            best_r2 = -999
            
            for model_id in model_ids:
                evaluation_result = self.evaluate_model(test_data, model_id, turbine_id)
                
                if evaluation_result['success']:
                    comparison = {
                        'model_id': model_id,
                        'model_info': evaluation_result['model_info'],
                        'metrics': evaluation_result['metrics']
                    }
                    comparisons.append(comparison)
                    
                    # 找到最佳模型（基于R²分数）
                    r2_score = evaluation_result['metrics']['r2_score']
                    if r2_score > best_r2:
                        best_r2 = r2_score
                        best_model = comparison
            
            if not comparisons:
                return {'success': False, 'error': '没有模型评估成功'}
            
            # 按R²分数排序
            comparisons.sort(key=lambda x: x['metrics']['r2_score'], reverse=True)
            
            return {
                'success': True,
                'comparisons': comparisons,
                'best_model': best_model,
                'test_size': len(test_data) if isinstance(test_data, list) else 1
            }
            
        except Exception as e:
            return {'success': False, 'error': f'模型比较失败: {str(e)}'}
    
    def get_model_info(self, model_id, turbine_id='F01'):
        """获取模型信息"""
        if model_id is None:
            model_id = self.get_best_model_for_turbine(turbine_id)
        
        for model in self.models_manifest.get('models', []):
            if model['model_id'] == model_id:
                return {
                    'model_id': model_id,
                    'model_type': model['model_type'],
                    'score': model['score'],
                    'dataset_name': model.get('dataset_name', ''),
                    'is_loaded': model_id in self.loaded_models
                }
        return None
    
    def check_models_status(self):
        """检查模型状态"""
        total_models = len(self.models_manifest.get('models', []))
        loaded_models = len(self.loaded_models)
        
        available_models = []
        for model in self.models_manifest.get('models', []):
            model_path = self._get_model_path(model['model_id'])
            is_available = model_path and os.path.exists(model_path)
            available_models.append({
                'model_id': model['model_id'],
                'model_type': model['model_type'],
                'score': model['score'],
                'is_available': is_available,
                'is_loaded': model['model_id'] in self.loaded_models
            })
        
        return {
            'total_count': total_models,
            'loaded_count': loaded_models,
            'available_models': available_models
        } 