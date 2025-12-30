import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import warnings
warnings.filterwarnings('ignore')

class DataPreprocessor:
    """数据预处理器 - 负责处理和转换输入数据"""
    
    def __init__(self):
        # 定义特征字段映射
        self.feature_mapping = {
            'windspeed': ['WINDSPEED', 'windspeed', 'wind_speed', 'ROUND(A.WS,1)'],
            'temperature': ['TEMPERATURE', 'temperature', 'temp'],
            'humidity': ['HUMIDITY', 'humidity'],
            'pressure': ['PRESSURE', 'pressure'],
            'winddirection': ['WINDDIRECTION', 'winddirection', 'wind_direction'],
            'power': ['ROUND(A.POWER,0)', 'YD15', 'power', 'power_output', 'PREPOWER']
        }
        
        # 定义数据范围检查
        self.data_ranges = {
            'windspeed': (0, 30),      # 风速范围 0-30 m/s
            'temperature': (-30, 60),   # 温度范围 -30-60 °C
            'humidity': (0, 100),       # 湿度范围 0-100 %
            'pressure': (800, 1100),    # 压力范围 800-1100 hPa
            'winddirection': (0, 360),  # 风向范围 0-360 度
            'power': (0, 200000)        # 功率范围 0-200000 kW
        }
    
    def load_csv_data(self, file_path, sample_size=None):
        """从CSV文件加载数据"""
        try:
            # 读取CSV文件
            df = pd.read_csv(file_path)
            
            print(f"成功加载数据文件: {file_path}")
            print(f"数据形状: {df.shape}")
            print(f"列名: {list(df.columns)}")
            
            # 如果指定了采样大小，随机采样
            if sample_size and sample_size < len(df):
                df = df.sample(n=sample_size, random_state=42)
                print(f"采样后数据大小: {df.shape}")
            
            return df
            
        except Exception as e:
            print(f"加载CSV文件失败: {e}")
            return None
    
    def standardize_column_names(self, df):
        """标准化列名"""
        try:
            standardized_df = df.copy()
            
            # 为每个标准字段查找对应的列
            for standard_name, possible_names in self.feature_mapping.items():
                found_column = None
                
                for col in df.columns:
                    if col in possible_names:
                        found_column = col
                        break
                
                # 如果找到对应列，重命名为标准名称
                if found_column and found_column != standard_name:
                    standardized_df = standardized_df.rename(columns={found_column: standard_name})
                    print(f"列名映射: {found_column} -> {standard_name}")
            
            return standardized_df
            
        except Exception as e:
            print(f"标准化列名失败: {e}")
            return df
    
    def clean_data(self, df):
        """数据清洗"""
        try:
            cleaned_df = df.copy()
            
            # 1. 移除完全重复的行
            before_rows = len(cleaned_df)
            cleaned_df = cleaned_df.drop_duplicates()
            if len(cleaned_df) < before_rows:
                print(f"移除重复行: {before_rows - len(cleaned_df)} 行")
            
            # 2. 处理缺失值
            for column in cleaned_df.columns:
                if cleaned_df[column].isnull().sum() > 0:
                    if column in ['windspeed', 'temperature', 'humidity', 'pressure', 'power']:
                        # 数值型字段使用中位数填充
                        median_value = cleaned_df[column].median()
                        cleaned_df[column] = cleaned_df[column].fillna(median_value)
                        print(f"列 {column} 缺失值用中位数 {median_value} 填充")
                    else:
                        # 其他字段使用前值填充
                        cleaned_df[column] = cleaned_df[column].fillna(method='ffill')
                        print(f"列 {column} 缺失值用前值填充")
            
            # 3. 数据范围检查和修正
            for field, (min_val, max_val) in self.data_ranges.items():
                if field in cleaned_df.columns:
                    # 统计超出范围的值
                    outliers = cleaned_df[
                        (cleaned_df[field] < min_val) | (cleaned_df[field] > max_val)
                    ]
                    
                    if len(outliers) > 0:
                        print(f"字段 {field} 发现 {len(outliers)} 个异常值")
                        
                        # 将超出范围的值限制在合理范围内
                        cleaned_df[field] = cleaned_df[field].clip(min_val, max_val)
            
            # 4. 移除功率为负数的记录（如果有power列）
            if 'power' in cleaned_df.columns:
                negative_power = cleaned_df[cleaned_df['power'] < 0]
                if len(negative_power) > 0:
                    print(f"移除负功率记录: {len(negative_power)} 行")
                    cleaned_df = cleaned_df[cleaned_df['power'] >= 0]
            
            print(f"数据清洗完成，最终数据形状: {cleaned_df.shape}")
            return cleaned_df
            
        except Exception as e:
            print(f"数据清洗失败: {e}")
            return df
    
    def extract_features_and_target(self, df, target_column='power'):
        """提取特征和目标变量"""
        try:
            # 定义需要的特征列
            feature_columns = ['windspeed', 'temperature', 'humidity', 'pressure', 'winddirection']
            
            # 检查所需列是否存在
            missing_features = [col for col in feature_columns if col not in df.columns]
            if missing_features:
                print(f"警告: 缺少特征列: {missing_features}")
                # 对缺少的列使用默认值
                for col in missing_features:
                    if col == 'winddirection':
                        df[col] = 270  # 默认风向
                    else:
                        df[col] = 0    # 其他特征默认为0
            
            # 提取特征
            X = df[feature_columns].copy()
            
            # 提取目标变量（如果存在）
            y = None
            if target_column in df.columns:
                y = df[target_column].copy()
            else:
                print(f"警告: 未找到目标列 {target_column}")
            
            return X, y
            
        except Exception as e:
            print(f"提取特征和目标变量失败: {e}")
            return None, None
    
    def prepare_prediction_data(self, input_data):
        """准备单点预测数据"""
        try:
            if isinstance(input_data, dict):
                # 单个数据点
                data_points = [input_data]
            elif isinstance(input_data, list):
                # 多个数据点
                data_points = input_data
            else:
                raise ValueError("输入数据格式不支持")
            
            # 转换为DataFrame
            df = pd.DataFrame(data_points)
            
            # 标准化列名
            df = self.standardize_column_names(df)
            
            # 数据清洗
            df = self.clean_data(df)
            
            # 提取特征
            X, _ = self.extract_features_and_target(df)
            
            return X
            
        except Exception as e:
            print(f"准备预测数据失败: {e}")
            return None
    
    def prepare_training_data(self, file_path, sample_size=None):
        """准备训练/测试数据"""
        try:
            # 加载数据
            df = self.load_csv_data(file_path, sample_size)
            if df is None:
                return None, None
            
            # 标准化列名
            df = self.standardize_column_names(df)
            
            # 数据清洗
            df = self.clean_data(df)
            
            # 提取特征和目标变量
            X, y = self.extract_features_and_target(df)
            
            if X is None or y is None:
                return None, None
            
            print(f"训练数据准备完成:")
            print(f"  特征矩阵形状: {X.shape}")
            print(f"  目标变量形状: {y.shape}")
            print(f"  特征列: {list(X.columns)}")
            
            return X, y
            
        except Exception as e:
            print(f"准备训练数据失败: {e}")
            return None, None
    
    def create_test_data_from_csv(self, file_path, sample_size=100):
        """从CSV创建测试数据（包含目标变量）"""
        try:
            # 加载并处理数据
            df = self.load_csv_data(file_path, sample_size)
            if df is None:
                return []
            
            # 标准化列名
            df = self.standardize_column_names(df)
            
            # 数据清洗
            df = self.clean_data(df)
            
            # 确保有目标变量
            if 'power' not in df.columns:
                print("警告: CSV文件中没有功率列，无法创建测试数据")
                return []
            
            # 转换为测试数据格式
            test_data = []
            feature_columns = ['windspeed', 'temperature', 'humidity', 'pressure', 'winddirection']
            
            for _, row in df.iterrows():
                test_point = {
                    'windspeed': float(row.get('windspeed', 0)),
                    'temperature': float(row.get('temperature', 0)),
                    'humidity': float(row.get('humidity', 0)),
                    'pressure': float(row.get('pressure', 0)),
                    'winddirection': float(row.get('winddirection', 270)),
                    'power': float(row.get('power', 0))
                }
                test_data.append(test_point)
            
            print(f"成功创建测试数据: {len(test_data)} 个数据点")
            return test_data
            
        except Exception as e:
            print(f"创建测试数据失败: {e}")
            return []
    
    def get_data_statistics(self, df):
        """获取数据统计信息"""
        try:
            stats = {}
            
            for column in df.columns:
                if df[column].dtype in ['int64', 'float64']:
                    stats[column] = {
                        'count': int(df[column].count()),
                        'mean': float(df[column].mean()),
                        'std': float(df[column].std()),
                        'min': float(df[column].min()),
                        'max': float(df[column].max()),
                        'median': float(df[column].median())
                    }
            
            return stats
            
        except Exception as e:
            print(f"获取数据统计失败: {e}")
            return {}
    
    def validate_input_data(self, input_data):
        """验证输入数据的有效性"""
        try:
            errors = []
            
            # 检查必需字段
            required_fields = ['windspeed', 'temperature', 'humidity', 'pressure']
            for field in required_fields:
                if field not in input_data:
                    errors.append(f"缺少必需字段: {field}")
                elif not isinstance(input_data[field], (int, float)):
                    errors.append(f"字段 {field} 必须是数值类型")
            
            # 检查数据范围
            for field, value in input_data.items():
                if field in self.data_ranges:
                    min_val, max_val = self.data_ranges[field]
                    if not (min_val <= value <= max_val):
                        errors.append(f"字段 {field} 值 {value} 超出有效范围 [{min_val}, {max_val}]")
            
            return len(errors) == 0, errors
            
        except Exception as e:
            return False, [f"数据验证失败: {str(e)}"] 