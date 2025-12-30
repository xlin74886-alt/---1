from flask import Blueprint, request, jsonify, send_file
import pandas as pd
import numpy as np
import os
import json
from datetime import datetime
from werkzeug.utils import secure_filename
from independent_predictor import PowerPredictor
import tempfile
import io

offline_analysis_bp = Blueprint('offline_analysis', __name__)

# 配置文件上传
ALLOWED_EXTENSIONS = {'csv'}
MAX_FILE_SIZE = 16 * 1024 * 1024  # 16MB

# 全局预测器实例 - 避免重复创建和训练
_global_predictor = None

def get_predictor():
    """获取全局预测器实例"""
    global _global_predictor
    if _global_predictor is None:
        print("🔧 初始化全局预测器...")
        _global_predictor = PowerPredictor()
    return _global_predictor

def allowed_file(filename):
    """检查文件扩展名是否允许"""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def validate_csv_structure(df):
    """验证CSV文件结构"""
    required_columns = ['WINDSPEED', 'TEMPERATURE', 'HUMIDITY', 'PRESSURE']
    optional_columns = ['WINDDIRECTION', 'PREPOWER', 'YD15', 'POWER']
    
    # 检查必需列
    missing_required = []
    for col in required_columns:
        if col not in df.columns:
            missing_required.append(col)
    
    if missing_required:
        return False, f"缺少必需列: {', '.join(missing_required)}"
    
    # 检查数据类型
    try:
        for col in required_columns:
            if col in df.columns:
                pd.to_numeric(df[col], errors='raise')
    except Exception as e:
        return False, f"数据类型错误: {str(e)}"
    
    return True, "CSV文件结构有效"

@offline_analysis_bp.route('/offline-analysis/upload', methods=['POST'])
def upload_and_analyze():
    """上传CSV文件并进行离线分析 - 集成时间序列预测功能"""
    try:
        # 检查文件是否存在
        if 'file' not in request.files:
            return jsonify({'error': '没有上传文件', 'success': False}), 400
        
        file = request.files['file']
        if file.filename == '':
            return jsonify({'error': '没有选择文件', 'success': False}), 400
        
        # 检查文件类型
        if not allowed_file(file.filename):
            return jsonify({'error': '不支持的文件类型，请上传CSV文件', 'success': False}), 400
        
        # 获取分析参数
        model_id = request.form.get('model_id', 6, type=int)
        analysis_type = request.form.get('analysis_type', 'prediction')  # prediction, evaluation, comparison
        
        # 时间序列预测参数 (替换原来的批处理参数)
        time_period = request.form.get('time_period', '')  # 24h, 8h, custom, 空字符串表示全部数据
        start_time = request.form.get('start_time', '')  # 自定义开始时间
        end_time = request.form.get('end_time', '')  # 自定义结束时间
        
        print(f"📁 开始处理文件: {file.filename}")
        print(f"🔧 分析类型: {analysis_type}, 模型ID: {model_id}")
        print(f"⏰ 时间设置: 时间段={time_period if time_period else '全部数据'}")
        
        # 读取CSV文件
        try:
            df = pd.read_csv(file)
            print(f"📊 文件读取成功，共 {len(df)} 行，{len(df.columns)} 列")
        except Exception as e:
            return jsonify({'error': f'CSV文件读取失败: {str(e)}', 'success': False}), 400
        
        # 检查是否有时间列，决定使用哪种分析模式
        has_time_column = 'DATATIME' in df.columns
        print(f"⏰ 时间列检测: {'发现DATATIME列' if has_time_column else '未发现时间列'}")
        
        # 应用时间过滤（如果有时间列且指定了时间段）
        if has_time_column and time_period:
            original_length = len(df)
            df = apply_time_filter(df, time_period, start_time, end_time)
            print(f"⏰ 时间过滤: {time_period}, 过滤后: {len(df)} 行 (原始: {original_length} 行)")
        
        # 检查文件大小，如果太大则限制处理行数或优化处理方式
        if len(df) > 50000:
            print(f"⚠️ 文件较大({len(df)}行)，将只处理前50000行以避免超时")
            df = df.head(50000)
        elif len(df) > 10000 and not time_period:
            # 如果没有指定时间段且数据量很大，建议使用时间过滤
            print(f"💡 文件较大({len(df)}行)，建议使用时间过滤(24h/8h)以提高处理速度")
            if has_time_column:
                # 自动使用最后24小时的数据
                print("🚀 自动使用最后24小时数据进行分析")
                original_length = len(df)
                df = apply_time_filter(df, '24h', '', '')
                print(f"⏰ 自动时间过滤后: {len(df)} 行 (原始: {original_length} 行)")
                time_period = '24h'  # 设置时间段标记
        
        # 验证CSV结构
        is_valid, message = validate_csv_structure(df)
        if not is_valid:
            return jsonify({'error': message, 'success': False}), 400
        
        # 数据预处理和分析
        predictor = get_predictor()
        
        # 根据分析类型和是否有时间列执行不同的分析
        if analysis_type == 'prediction':
            if has_time_column:
                # 使用时间序列预测
                result = perform_time_series_prediction_integrated(df, predictor, model_id, time_period)
            else:
                # 使用传统批量预测（保持兼容性）
                result = perform_prediction_analysis_optimized(df, predictor, model_id, 1000, False)
        elif analysis_type == 'evaluation':
            result = perform_evaluation_analysis(df, predictor, model_id)
        elif analysis_type == 'comparison':
            result = perform_comparison_analysis(df, predictor)
        else:
            return jsonify({'error': '不支持的分析类型', 'success': False}), 400
        
        if not result['success']:
            return jsonify(result), 400
        
        # 生成分析报告
        if has_time_column and analysis_type == 'prediction':
            # 生成时间序列报告
            analysis_report = generate_time_series_report(df, result, time_period or 'full')
        else:
            # 生成传统分析报告
            analysis_report = generate_analysis_report(df, result, analysis_type)
        
        print(f"✅ 分析完成！")
        if 'time_series' in result and result['time_series']:
            print(f"数据点: {result['time_series']['summary']['total_points']}")
        elif 'statistics' in result:
            print(f"成功率: {result['statistics']['success_rate']:.1f}%")
        
        # 构建响应
        response_data = {
            'success': True,
            'analysis_type': 'time_series_prediction' if (has_time_column and analysis_type == 'prediction') else analysis_type,
            'file_info': {
                'filename': file.filename,
                'rows': len(df),
                'columns': list(df.columns),
                'has_time_data': has_time_column,
                'time_range': get_time_range_info(df) if has_time_column else None
            },
            'prediction_result': result,
            'analysis_report': analysis_report,
            'analysis_time': datetime.utcnow().isoformat()
        }
        
        # 如果是时间序列预测，添加额外信息
        if has_time_column and analysis_type == 'prediction':
            response_data['time_period'] = time_period or 'full'
            response_data['prediction_type'] = 'time_series'
        
        return jsonify(response_data), 200
        
    except Exception as e:
        print(f"❌ 分析过程发生错误: {str(e)}")
        return jsonify({'error': f'分析失败: {str(e)}', 'success': False}), 500

def apply_time_filter(df, time_filter, start_time='', end_time=''):
    """应用时间过滤"""
    try:
        if 'DATATIME' not in df.columns:
            return df
        
        # 转换时间列
        df['DATATIME'] = pd.to_datetime(df['DATATIME'])
        
        if time_filter == '24h':
            # 获取最后24小时的数据
            latest_time = df['DATATIME'].max()
            start_filter = latest_time - pd.Timedelta(hours=24)
            filtered_df = df[df['DATATIME'] >= start_filter]
            print(f"🕐 过滤最后24小时数据: {start_filter} 到 {latest_time}")
            
        elif time_filter == '8h':
            # 获取最后8小时的数据
            latest_time = df['DATATIME'].max()
            start_filter = latest_time - pd.Timedelta(hours=8)
            filtered_df = df[df['DATATIME'] >= start_filter]
            print(f"🕐 过滤最后8小时数据: {start_filter} 到 {latest_time}")
            
        elif time_filter == 'custom' and start_time and end_time:
            # 自定义时间范围
            start_filter = pd.to_datetime(start_time)
            end_filter = pd.to_datetime(end_time)
            filtered_df = df[(df['DATATIME'] >= start_filter) & (df['DATATIME'] <= end_filter)]
            print(f"🕐 自定义时间过滤: {start_filter} 到 {end_filter}")
            
        else:
            filtered_df = df
        
        return filtered_df.reset_index(drop=True)
        
    except Exception as e:
        print(f"⚠️ 时间过滤失败: {e}")
        return df

def get_time_range_info(df):
    """获取时间范围信息"""
    try:
        if 'DATATIME' not in df.columns:
            return None
        
        df_time = df.copy()
        df_time['DATATIME'] = pd.to_datetime(df_time['DATATIME'])
        
        time_info = {
            'start_time': df_time['DATATIME'].min().isoformat(),
            'end_time': df_time['DATATIME'].max().isoformat(),
            'duration_hours': (df_time['DATATIME'].max() - df_time['DATATIME'].min()).total_seconds() / 3600,
            'total_records': len(df_time),
            'time_interval': 'Unknown'
        }
        
        # 计算时间间隔
        if len(df_time) > 1:
            time_diff = df_time['DATATIME'].iloc[1] - df_time['DATATIME'].iloc[0]
            interval_minutes = time_diff.total_seconds() / 60
            time_info['time_interval'] = f"{interval_minutes:.0f}分钟"
        
        return time_info
        
    except Exception as e:
        print(f"⚠️ 获取时间信息失败: {e}")
        return None

def perform_prediction_analysis_optimized(df, predictor, model_id=None, batch_size=1000, include_time=True):
    """执行优化的预测分析 - 支持大文件处理和时间序列"""
    try:
        print(f"🚀 开始优化预测分析，数据量: {len(df)} 行，批大小: {batch_size}")
        
        # 准备批量输入特征
        input_features_list = []
        valid_indices = []
        time_points = []
        invalid_count = 0
        
        for index, row in df.iterrows():
            try:
                input_features = {
                    'windspeed': float(row.get('WINDSPEED', 0)),
                    'temperature': float(row.get('TEMPERATURE', 0)),
                    'humidity': float(row.get('HUMIDITY', 0)),
                    'pressure': float(row.get('PRESSURE', 0)),
                    'winddirection': float(row.get('WINDDIRECTION', 270))
                }
                input_features_list.append(input_features)
                valid_indices.append(index)
                
                # 添加时间信息
                if include_time and 'DATATIME' in row:
                    try:
                        time_point = pd.to_datetime(row['DATATIME']).isoformat()
                        time_points.append(time_point)
                    except:
                        time_points.append(f"T{index+1}")  # 如果时间解析失败，使用索引
                else:
                    time_points.append(f"T{index+1}")
                    
            except Exception as e:
                invalid_count += 1
                if invalid_count <= 5:  # 只打印前5个错误
                    print(f"行 {index} 数据格式错误: {e}")
                continue
        
        if invalid_count > 5:
            print(f"... 还有 {invalid_count - 5} 行数据格式错误")
        
        if not input_features_list:
            return {'success': False, 'error': '没有有效的输入数据'}
        
        print(f"📝 有效数据: {len(input_features_list)} 行，无效数据: {invalid_count} 行")
        
        # 分批处理预测
        all_predictions = []
        all_failed_rows = []
        
        # 计算批次数量
        total_batches = (len(input_features_list) + batch_size - 1) // batch_size
        
        for batch_idx in range(total_batches):
            start_idx = batch_idx * batch_size
            end_idx = min(start_idx + batch_size, len(input_features_list))
            
            batch_features = input_features_list[start_idx:end_idx]
            batch_indices = valid_indices[start_idx:end_idx]
            batch_times = time_points[start_idx:end_idx]
            
            print(f"🔄 处理批次 {batch_idx + 1}/{total_batches} (行 {start_idx+1}-{end_idx})")
            
            try:
                # 执行批量预测
                batch_result = predictor.predict_power_batch(batch_features, model_id)
                
                if batch_result['success']:
                    # 处理批次预测结果
                    for i, (index, input_features, time_point) in enumerate(zip(batch_indices, batch_features, batch_times)):
                        row = df.iloc[index]
                        prediction_result = batch_result['predictions'][i]
                        
                        if prediction_result['success']:
                            prediction_data = {
                                'row_index': index,
                                'time_point': time_point,  # 添加时间点
                                'input_features': input_features,
                                'predicted_power': prediction_result['prediction'],
                                'model_info': prediction_result['model_info']
                            }
                            
                            # 如果有实际功率值，计算误差
                            if 'PREPOWER' in row and pd.notna(row['PREPOWER']):
                                actual_power = float(row['PREPOWER'])
                                prediction_data['actual_power'] = actual_power
                                prediction_data['error'] = abs(prediction_result['prediction'] - actual_power)
                                prediction_data['relative_error'] = abs(prediction_result['prediction'] - actual_power) / max(actual_power, 1) * 100
                            
                            all_predictions.append(prediction_data)
                        else:
                            all_failed_rows.append({'row_index': index, 'time_point': time_point, 'error': 'prediction_failed'})
                else:
                    # 整个批次失败
                    for i, (index, time_point) in enumerate(zip(batch_indices, batch_times)):
                        all_failed_rows.append({'row_index': index, 'time_point': time_point, 'error': f'batch_failed: {batch_result.get("error", "unknown")}'})
                    
            except Exception as e:
                print(f"❌ 批次 {batch_idx + 1} 处理失败: {e}")
                # 批次处理失败，记录所有行为失败
                for i, (index, time_point) in enumerate(zip(batch_indices, batch_times)):
                    all_failed_rows.append({'row_index': index, 'time_point': time_point, 'error': f'batch_exception: {str(e)}'})
        
        print(f"✅ 预测完成！成功: {len(all_predictions)} 个，失败: {len(all_failed_rows)} 个")
        
        # 计算统计信息
        if all_predictions:
            predicted_powers = [p['predicted_power'] for p in all_predictions]
            stats = {
                'total_rows': len(df),
                'successful_predictions': len(all_predictions),
                'failed_predictions': len(all_failed_rows),
                'success_rate': len(all_predictions) / len(df) * 100,
                'predicted_power_stats': {
                    'mean': np.mean(predicted_powers),
                    'std': np.std(predicted_powers),
                    'min': np.min(predicted_powers),
                    'max': np.max(predicted_powers),
                    'total': np.sum(predicted_powers)
                }
            }
            
            # 如果有实际功率值，计算准确率指标
            actual_powers = [p['actual_power'] for p in all_predictions if 'actual_power' in p]
            if actual_powers:
                predicted_with_actual = [p['predicted_power'] for p in all_predictions if 'actual_power' in p]
                errors = [p['error'] for p in all_predictions if 'error' in p]
                relative_errors = [p['relative_error'] for p in all_predictions if 'relative_error' in p]
                
                if errors:  # 确保有误差数据
                    stats['accuracy_metrics'] = {
                        'mae': np.mean(errors),
                        'rmse': np.sqrt(np.mean([e**2 for e in errors])),
                        'mape': np.mean(relative_errors),
                        'r2_score': calculate_r2_score(actual_powers, predicted_with_actual)
                    }
        else:
            stats = {
                'total_rows': len(df),
                'successful_predictions': 0,
                'failed_predictions': len(all_failed_rows),
                'success_rate': 0
            }
        
        # 生成时间序列数据（用于图表展示）
        time_series_data = generate_time_series_data(all_predictions, include_time)
        
        return {
            'success': True,
            'predictions': all_predictions[:5000],  # 限制返回的预测结果数量，避免响应过大
            'failed_rows': all_failed_rows[:100],   # 限制失败行数量
            'statistics': stats,
            'time_series': time_series_data,  # 新增时间序列数据
            'processing_info': {
                'total_batches': total_batches,
                'batch_size': batch_size,
                'predictions_count': len(all_predictions),
                'failed_count': len(all_failed_rows),
                'include_time': include_time
            }
        }
        
    except Exception as e:
        print(f"❌ 预测分析失败: {e}")
        return {'success': False, 'error': f'预测分析失败: {str(e)}'}

def generate_time_series_data(predictions, include_time=True):
    """生成时间序列数据用于图表展示"""
    try:
        if not predictions:
            return None
        
        time_series = []
        for pred in predictions:
            data_point = {
                'time_point': pred['time_point'],
                'predicted_power': pred['predicted_power']
            }
            
            if 'actual_power' in pred:
                data_point['actual_power'] = pred['actual_power']
                data_point['error'] = pred['error']
            
            time_series.append(data_point)
        
        # 按时间排序（如果包含实际时间）
        if include_time and time_series and 'T' not in time_series[0]['time_point']:
            try:
                time_series.sort(key=lambda x: pd.to_datetime(x['time_point']))
            except:
                pass  # 如果排序失败，保持原顺序
        
        return {
            'data': time_series,
            'summary': {
                'total_points': len(time_series),
                'time_span': f"{time_series[0]['time_point']} ~ {time_series[-1]['time_point']}" if time_series else "N/A",
                'avg_predicted_power': np.mean([p['predicted_power'] for p in time_series]),
                'has_actual_data': any('actual_power' in p for p in time_series)
            }
        }
        
    except Exception as e:
        print(f"⚠️ 生成时间序列数据失败: {e}")
        return None

def perform_evaluation_analysis(df, predictor, model_id=None):
    """执行评估分析"""
    try:
        # 检查是否有实际功率值
        power_columns = ['PREPOWER', 'YD15', 'POWER']
        power_column = None
        
        for col in power_columns:
            if col in df.columns:
                power_column = col
                break
        
        if power_column is None:
            return {'success': False, 'error': '缺少实际功率数据，无法进行评估分析'}
        
        # 准备评估数据
        evaluation_data = []
        for index, row in df.iterrows():
            if pd.notna(row[power_column]):
                data_point = {
                    'windspeed': float(row.get('WINDSPEED', 0)),
                    'temperature': float(row.get('TEMPERATURE', 0)),
                    'humidity': float(row.get('HUMIDITY', 0)),
                    'pressure': float(row.get('PRESSURE', 0)),
                    'winddirection': float(row.get('WINDDIRECTION', 270)),
                    'power': float(row[power_column])
                }
                evaluation_data.append(data_point)
        
        if not evaluation_data:
            return {'success': False, 'error': '没有有效的评估数据'}
        
        # 执行评估
        from utils.model_manager import ModelManager
        model_manager = ModelManager()
        
        evaluation_result = model_manager.evaluate_model(evaluation_data, model_id)
        
        if evaluation_result['success']:
            return {
                'success': True,
                'evaluation_metrics': evaluation_result['metrics'],
                'model_info': evaluation_result['model_info'],
                'evaluation_size': evaluation_result['test_size'],
                'power_column_used': power_column
            }
        else:
            return evaluation_result
            
    except Exception as e:
        return {'success': False, 'error': f'评估分析失败: {str(e)}'}

def perform_comparison_analysis(df, predictor):
    """执行模型对比分析"""
    try:
        # 检查是否有实际功率值
        power_columns = ['PREPOWER', 'YD15', 'POWER']
        power_column = None
        
        for col in power_columns:
            if col in df.columns:
                power_column = col
                break
        
        if power_column is None:
            return {'success': False, 'error': '缺少实际功率数据，无法进行对比分析'}
        
        # 准备对比数据
        comparison_data = []
        for index, row in df.iterrows():
            if pd.notna(row[power_column]):
                data_point = {
                    'windspeed': float(row.get('WINDSPEED', 0)),
                    'temperature': float(row.get('TEMPERATURE', 0)),
                    'humidity': float(row.get('HUMIDITY', 0)),
                    'pressure': float(row.get('PRESSURE', 0)),
                    'winddirection': float(row.get('WINDDIRECTION', 270)),
                    'power': float(row[power_column])
                }
                comparison_data.append(data_point)
        
        if not comparison_data:
            return {'success': False, 'error': '没有有效的对比数据'}
        
        # 执行对比
        from utils.model_manager import ModelManager
        model_manager = ModelManager()
        
        comparison_result = model_manager.compare_models(comparison_data)
        
        if comparison_result['success']:
            return {
                'success': True,
                'model_comparisons': comparison_result['comparisons'],
                'best_model': comparison_result['best_model'],
                'comparison_size': comparison_result['test_size'],
                'power_column_used': power_column
            }
        else:
            return comparison_result
            
    except Exception as e:
        return {'success': False, 'error': f'对比分析失败: {str(e)}'}

def calculate_r2_score(y_true, y_pred):
    """计算R²分数"""
    try:
        y_true = np.array(y_true)
        y_pred = np.array(y_pred)
        
        ss_res = np.sum((y_true - y_pred) ** 2)
        ss_tot = np.sum((y_true - np.mean(y_true)) ** 2)
        
        if ss_tot == 0:
            return 0.0
        
        r2 = 1 - (ss_res / ss_tot)
        return float(r2)
    except:
        return 0.0

def generate_analysis_report(df, result, analysis_type):
    """生成分析报告"""
    report = {
        'data_summary': {
            'total_rows': len(df),
            'columns': list(df.columns),
            'data_range': {}
        },
        'analysis_summary': {},
        'recommendations': []
    }
    
    # 数据范围统计
    numeric_columns = ['WINDSPEED', 'TEMPERATURE', 'HUMIDITY', 'PRESSURE']
    for col in numeric_columns:
        if col in df.columns:
            report['data_summary']['data_range'][col] = {
                'min': float(df[col].min()),
                'max': float(df[col].max()),
                'mean': float(df[col].mean()),
                'std': float(df[col].std())
            }
    
    # 根据分析类型生成特定报告
    if analysis_type == 'prediction' and result['success']:
        stats = result['statistics']
        report['analysis_summary'] = {
            'prediction_success_rate': f"{stats['success_rate']:.1f}%",
            'average_predicted_power': f"{stats['predicted_power_stats']['mean']:.2f} kW",
            'total_predicted_power': f"{stats['predicted_power_stats']['total']:.2f} kW",
            'power_range': f"{stats['predicted_power_stats']['min']:.2f} - {stats['predicted_power_stats']['max']:.2f} kW"
        }
        
        if 'accuracy_metrics' in stats:
            report['analysis_summary']['accuracy_metrics'] = {
                'mae': f"{stats['accuracy_metrics']['mae']:.2f} kW",
                'rmse': f"{stats['accuracy_metrics']['rmse']:.2f} kW",
                'mape': f"{stats['accuracy_metrics']['mape']:.2f}%",
                'r2_score': f"{stats['accuracy_metrics']['r2_score']:.4f}"
            }
    
    elif analysis_type == 'evaluation' and result['success']:
        metrics = result['evaluation_metrics']
        report['analysis_summary'] = {
            'model_performance': {
                'r2_score': f"{metrics['r2_score']:.4f}",
                'mae': f"{metrics['mae']:.2f} kW",
                'rmse': f"{metrics['rmse']:.2f} kW",
                'mape': f"{metrics['mape']:.2f}%"
            },
            'evaluation_size': result['evaluation_size']
        }
    
    elif analysis_type == 'comparison' and result['success']:
        best_model = result['best_model']
        report['analysis_summary'] = {
            'best_model': {
                'model_id': best_model['model_id'],
                'model_type': best_model['model_info']['model_type'],
                'r2_score': f"{best_model['metrics']['r2_score']:.4f}",
                'mae': f"{best_model['metrics']['mae']:.2f} kW"
            },
            'models_compared': len(result['model_comparisons'])
        }
    
    # 生成建议
    if analysis_type == 'prediction':
        if result['success'] and result['statistics']['success_rate'] < 90:
            report['recommendations'].append("部分数据预测失败，建议检查数据质量")
        
        if result['success'] and 'accuracy_metrics' in result['statistics']:
            r2 = result['statistics']['accuracy_metrics']['r2_score']
            if r2 > 0.9:
                report['recommendations'].append("模型预测精度很高，可用于生产环境")
            elif r2 > 0.7:
                report['recommendations'].append("模型预测精度良好，建议进一步优化")
            else:
                report['recommendations'].append("模型预测精度较低，建议重新训练或调整模型")
    
    return report

@offline_analysis_bp.route('/offline-analysis/export-results', methods=['POST'])
def export_results():
    """导出分析结果"""
    try:
        data = request.get_json()
        
        if 'analysis_result' not in data:
            return jsonify({'error': '缺少分析结果数据', 'success': False}), 400
        
        analysis_result = data['analysis_result']
        export_format = data.get('format', 'csv')  # csv, json, excel
        
        if export_format == 'csv':
            # 导出为CSV
            if 'predictions' in analysis_result:
                predictions = analysis_result['predictions']
                export_data = []
                
                for pred in predictions:
                    row = {
                        'row_index': pred['row_index'],
                        'predicted_power': pred['predicted_power'],
                        'windspeed': pred['input_features']['windspeed'],
                        'temperature': pred['input_features']['temperature'],
                        'humidity': pred['input_features']['humidity'],
                        'pressure': pred['input_features']['pressure'],
                        'winddirection': pred['input_features']['winddirection']
                    }
                    
                    if 'actual_power' in pred:
                        row['actual_power'] = pred['actual_power']
                        row['error'] = pred['error']
                        row['relative_error'] = pred['relative_error']
                    
                    export_data.append(row)
                
                df_export = pd.DataFrame(export_data)
                
                # 创建临时文件
                output = io.StringIO()
                df_export.to_csv(output, index=False)
                output.seek(0)
                
                return jsonify({
                    'success': True,
                    'download_url': '/api/offline-analysis/download-csv',
                    'filename': f'analysis_results_{datetime.now().strftime("%Y%m%d_%H%M%S")}.csv',
                    'csv_data': output.getvalue()
                }), 200
        
        elif export_format == 'json':
            return jsonify({
                'success': True,
                'json_data': analysis_result,
                'filename': f'analysis_results_{datetime.now().strftime("%Y%m%d_%H%M%S")}.json'
            }), 200
        
        else:
            return jsonify({'error': '不支持的导出格式', 'success': False}), 400
            
    except Exception as e:
        return jsonify({'error': f'导出失败: {str(e)}', 'success': False}), 500

@offline_analysis_bp.route('/offline-analysis/health', methods=['GET'])
def health_check():
    """离线分析服务健康检查"""
    try:
        return jsonify({
            'service_status': 'healthy',
            'supported_formats': ['csv'],
            'supported_analysis_types': ['prediction', 'evaluation', 'comparison'],
            'prediction_modes': {
                'time_series': '时间序列预测 (需要DATATIME列)',
                'batch': '批量预测 (传统模式)'
            },
            'time_filters': ['24h', '8h', 'custom', 'full'],
            'max_file_size': f'{MAX_FILE_SIZE // 1024 // 1024}MB',
            'features': [
                '自动检测时间列',
                '智能时间过滤',
                '时间序列分析',
                '功率预测',
                '准确性评估',
                '时间模式分析'
            ],
            'check_time': datetime.utcnow().isoformat(),
            'success': True
        }), 200
        
    except Exception as e:
        return jsonify({
            'service_status': 'unhealthy',
            'error': str(e),
            'check_time': datetime.utcnow().isoformat(),
            'success': False
        }), 500

def perform_time_series_prediction_integrated(df, predictor, model_id, time_period):
    """集成的时间序列预测功能"""
    try:
        print(f"🔮 开始时间序列预测，数据量: {len(df)} 行")
        
        # 准备时间序列数据
        time_series_data = []
        failed_predictions = []
        
        for index, row in df.iterrows():
            try:
                # 解析时间
                if 'DATATIME' in row and pd.notna(row['DATATIME']):
                    time_point = pd.to_datetime(row['DATATIME']).isoformat()
                else:
                    time_point = f"T{index+1}"
                
                # 准备输入特征
                input_features = {
                    'windspeed': float(row.get('WINDSPEED', 0)),
                    'temperature': float(row.get('TEMPERATURE', 0)),
                    'humidity': float(row.get('HUMIDITY', 0)),
                    'pressure': float(row.get('PRESSURE', 0)),
                    'winddirection': float(row.get('WINDDIRECTION', 270))
                }
                
                # 执行预测
                result = predictor.predict_power(input_features, model_id)
                
                if result['success']:
                    data_point = {
                        'time_point': time_point,
                        'predicted_power': result['prediction'],
                        'input_features': input_features,
                        'model_info': result['model_info']
                    }
                    
                    # 如果有实际功率值
                    if 'PREPOWER' in row and pd.notna(row['PREPOWER']):
                        actual_power = float(row['PREPOWER'])
                        data_point['actual_power'] = actual_power
                        data_point['error'] = abs(result['prediction'] - actual_power)
                        data_point['relative_error'] = abs(result['prediction'] - actual_power) / max(actual_power, 1) * 100
                    
                    time_series_data.append(data_point)
                    
                else:
                    failed_predictions.append({
                        'time_point': time_point,
                        'error': result['error']
                    })
                    
            except Exception as e:
                failed_predictions.append({
                    'time_point': f"Row_{index}",
                    'error': str(e)
                })
        
        # 如果有时间数据，按时间排序
        if time_series_data and 'T' not in time_series_data[0]['time_point']:
            try:
                time_series_data.sort(key=lambda x: pd.to_datetime(x['time_point']))
            except:
                pass  # 如果排序失败，保持原顺序
        
        # 计算统计信息
        if time_series_data:
            predicted_powers = [p['predicted_power'] for p in time_series_data]
            actual_powers = [p['actual_power'] for p in time_series_data if 'actual_power' in p]
            
            stats = {
                'total_points': len(time_series_data),
                'failed_points': len(failed_predictions),
                'success_rate': len(time_series_data) / (len(time_series_data) + len(failed_predictions)) * 100,
                'power_stats': {
                    'mean': np.mean(predicted_powers),
                    'std': np.std(predicted_powers),
                    'min': np.min(predicted_powers),
                    'max': np.max(predicted_powers),
                    'total': np.sum(predicted_powers)
                }
            }
            
            # 计算时间跨度
            if len(time_series_data) > 1 and 'T' not in time_series_data[0]['time_point']:
                try:
                    start_time = pd.to_datetime(time_series_data[0]['time_point'])
                    end_time = pd.to_datetime(time_series_data[-1]['time_point'])
                    duration_hours = (end_time - start_time).total_seconds() / 3600
                    
                    stats['time_span'] = {
                        'start': time_series_data[0]['time_point'],
                        'end': time_series_data[-1]['time_point'],
                        'duration_hours': duration_hours
                    }
                except:
                    stats['time_span'] = {
                        'start': time_series_data[0]['time_point'],
                        'end': time_series_data[-1]['time_point'],
                        'duration_hours': 0
                    }
            
            # 如果有实际数据，计算准确性指标
            if actual_powers:
                predicted_with_actual = [p['predicted_power'] for p in time_series_data if 'actual_power' in p]
                errors = [p['error'] for p in time_series_data if 'error' in p]
                
                if errors:
                    stats['accuracy_metrics'] = {
                        'mae': np.mean(errors),
                        'rmse': np.sqrt(np.mean([e**2 for e in errors])),
                        'mape': np.mean([p['relative_error'] for p in time_series_data if 'relative_error' in p]),
                        'r2_score': calculate_r2_score(actual_powers, predicted_with_actual)
                    }
        else:
            stats = {
                'total_points': 0,
                'failed_points': len(failed_predictions),
                'success_rate': 0
            }
        
        return {
            'success': True,
            'time_series': {
                'data': time_series_data[:5000],  # 限制返回数据量
                'summary': stats
            },
            'failed_predictions': failed_predictions[:50],  # 限制失败记录数量
            'model_info': time_series_data[0]['model_info'] if time_series_data else None,
            'processing_info': {
                'total_processed': len(time_series_data) + len(failed_predictions),
                'successful_predictions': len(time_series_data),
                'failed_predictions': len(failed_predictions)
            }
        }
        
    except Exception as e:
        return {'success': False, 'error': f'时间序列预测失败: {str(e)}'}

def generate_time_series_report(df, result, time_period):
    """生成时间序列报告"""
    try:
        if not result['success'] or not result['time_series']['data']:
            return {'error': '没有可用的预测数据'}
        
        time_series = result['time_series']['data']
        summary = result['time_series']['summary']
        
        report = {
            'prediction_overview': {
                'time_period': time_period,
                'total_data_points': summary['total_points'],
                'prediction_success_rate': f"{summary['success_rate']:.1f}%",
                'time_range': f"{summary['time_span']['start']} ~ {summary['time_span']['end']}",
                'duration': f"{summary['time_span']['duration_hours']:.1f} 小时"
            },
            'power_analysis': {
                'average_power': f"{summary['power_stats']['mean']:.2f} kW",
                'peak_power': f"{summary['power_stats']['max']:.2f} kW",
                'minimum_power': f"{summary['power_stats']['min']:.2f} kW",
                'total_energy': f"{summary['power_stats']['total']:.2f} kWh",
                'power_variation': f"{summary['power_stats']['std']:.2f} kW"
            },
            'time_patterns': analyze_time_patterns(time_series),
            'recommendations': generate_time_series_recommendations(summary, time_period)
        }
        
        # 如果有准确性指标
        if 'accuracy_metrics' in summary:
            accuracy = summary['accuracy_metrics']
            report['accuracy_analysis'] = {
                'prediction_accuracy': f"R² = {accuracy['r2_score']:.4f}",
                'average_error': f"{accuracy['mae']:.2f} kW",
                'error_percentage': f"{accuracy['mape']:.2f}%",
                'prediction_quality': get_prediction_quality_rating(accuracy['r2_score'])
            }
        
        return report
        
    except Exception as e:
        return {'error': f'生成报告失败: {str(e)}'}

def analyze_time_patterns(time_series):
    """分析时间模式"""
    try:
        if len(time_series) < 4:
            return {'message': '数据点太少，无法分析时间模式'}
        
        # 提取功率值
        powers = [p['predicted_power'] for p in time_series]
        times = [pd.to_datetime(p['time_point']) for p in time_series]
        
        # 找到峰值和谷值
        max_idx = powers.index(max(powers))
        min_idx = powers.index(min(powers))
        
        patterns = {
            'peak_time': times[max_idx].strftime('%H:%M'),
            'peak_power': f"{powers[max_idx]:.2f} kW",
            'valley_time': times[min_idx].strftime('%H:%M'),
            'valley_power': f"{powers[min_idx]:.2f} kW",
            'power_range': f"{max(powers) - min(powers):.2f} kW"
        }
        
        # 简单趋势分析
        if len(powers) >= 6:
            first_third = np.mean(powers[:len(powers)//3])
            last_third = np.mean(powers[-len(powers)//3:])
            
            if last_third > first_third * 1.1:
                patterns['trend'] = '功率呈上升趋势'
            elif last_third < first_third * 0.9:
                patterns['trend'] = '功率呈下降趋势'
            else:
                patterns['trend'] = '功率相对稳定'
        
        return patterns
        
    except Exception as e:
        return {'error': f'时间模式分析失败: {str(e)}'}

def generate_time_series_recommendations(summary, time_period):
    """生成时间序列建议"""
    recommendations = []
    
    try:
        power_stats = summary['power_stats']
        avg_power = power_stats['mean']
        power_variation = power_stats['std']
        
        # 功率水平建议
        if avg_power > 15000:
            recommendations.append("风机运行在高功率状态，建议监控设备状态")
        elif avg_power < 5000:
            recommendations.append("风机功率较低，建议检查风况和设备效率")
        else:
            recommendations.append("风机功率处于正常运行范围")
        
        # 功率变化建议
        if power_variation > avg_power * 0.5:
            recommendations.append("功率波动较大，建议分析风况变化原因")
        else:
            recommendations.append("功率变化相对稳定，运行状态良好")
        
        # 时间段特定建议
        if time_period == '24h':
            recommendations.append("24小时预测数据可用于日功率规划和调度")
        elif time_period == '8h':
            recommendations.append("8小时预测数据适合短期功率调节和维护计划")
        
        # 准确性建议
        if 'accuracy_metrics' in summary:
            r2 = summary['accuracy_metrics']['r2_score']
            if r2 > 0.9:
                recommendations.append("预测精度很高，可用于精确的功率预测")
            elif r2 > 0.7:
                recommendations.append("预测精度良好，建议结合实时数据调整")
            else:
                recommendations.append("预测精度有待提高，建议优化模型或检查数据质量")
        
        return recommendations
        
    except Exception as e:
        return [f"生成建议时出错: {str(e)}"]

def get_prediction_quality_rating(r2_score):
    """获取预测质量评级"""
    if r2_score >= 0.95:
        return "优秀"
    elif r2_score >= 0.85:
        return "良好"
    elif r2_score >= 0.70:
        return "一般"
    else:
        return "需要改进" 