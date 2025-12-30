"""
风力发电机实时监控API路由
提供监控状态、实时数据、手动诊断等接口
"""

from flask import Blueprint, request, jsonify
from utils.wind_turbine_monitor import get_monitor_instance, TurbineData, AlertData
from datetime import datetime, timedelta
import json
import logging

logger = logging.getLogger(__name__)

wind_turbine_monitor_bp = Blueprint('wind_turbine_monitor', __name__)

@wind_turbine_monitor_bp.route('/wind-monitor/health', methods=['GET'])
def monitor_health():
    """监控系统健康检查"""
    try:
        monitor = get_monitor_instance()
        
        # 获取监控状态
        is_monitoring = monitor.is_monitoring
        data_count = len(monitor.get_current_data())
        
        # 检查最近是否有数据更新
        current_data = monitor.get_current_data()
        last_update_time = None
        if current_data:
            # 找到最新的数据更新时间
            latest_times = []
            for turbine_data in current_data.values():
                if turbine_data.last_updated:
                    try:
                        latest_times.append(datetime.fromisoformat(turbine_data.last_updated.replace('Z', '')))
                    except:
                        pass
            
            if latest_times:
                last_update_time = max(latest_times).isoformat()
        
        # 计算数据新鲜度（分钟）
        data_freshness = None
        if last_update_time:
            try:
                last_time = datetime.fromisoformat(last_update_time)
                data_freshness = (datetime.now() - last_time).total_seconds() / 60
            except:
                pass
        
        return jsonify({
            'success': True,
            'timestamp': datetime.now().isoformat(),
            'service_name': '风力发电机实时监控系统',
            'status': 'healthy' if is_monitoring else 'stopped',
            'monitoring_active': is_monitoring,
            'turbines_count': data_count,
            'last_update_time': last_update_time,
            'data_freshness_minutes': round(data_freshness, 1) if data_freshness is not None else None,
            'features': {
                'real_time_monitoring': True,
                'fault_diagnosis': True,
                'alert_generation': True,
                'websocket_connection': True,
                'api_integration': True
            },
            'thresholds': {
                'temperature_warning': 80.0,
                'temperature_critical': 90.0,
                'vibration_warning': 2.0,
                'vibration_critical': 3.0,
                'power_deviation_warning': 20.0,
                'power_deviation_critical': 35.0
            }
        }), 200
        
    except Exception as e:
        logger.error(f"监控健康检查失败: {e}")
        return jsonify({
            'success': False,
            'error': f'监控系统状态检查失败: {str(e)}',
            'timestamp': datetime.now().isoformat()
        }), 500

@wind_turbine_monitor_bp.route('/wind-monitor/start', methods=['POST'])
def start_monitoring():
    """启动监控"""
    try:
        data = request.get_json() or {}
        socket_url = data.get('socket_url', 'http://localhost:5050')
        
        monitor = get_monitor_instance()
        
        if monitor.is_monitoring:
            return jsonify({
                'success': True,
                'message': '监控已在运行中',
                'status': 'already_running',
                'timestamp': datetime.now().isoformat()
            }), 200
        
        # 设置警告回调
        def alert_callback(alert: AlertData):
            logger.info(f"🚨 风机警告: {alert.turbine_id} - {alert.alert_type} - {alert.description}")
        
        # 设置数据回调
        def data_callback(data_dict):
            logger.info(f"📊 数据更新: {len(data_dict)}台风机")
        
        monitor.add_alert_callback(alert_callback)
        monitor.add_data_callback(data_callback)
        
        # 启动监控
        monitor.start_monitoring()
        
        return jsonify({
            'success': True,
            'message': '监控已启动',
            'status': 'started',
            'socket_url': socket_url,
            'timestamp': datetime.now().isoformat(),
            'monitoring_features': {
                'real_time_data': True,
                'fault_diagnosis': True,
                'alert_generation': True,
                'data_persistence': True,
                'socket_io_connection': True
            }
        }), 200
        
    except Exception as e:
        logger.error(f"启动监控失败: {e}")
        return jsonify({
            'success': False,
            'error': f'启动监控失败: {str(e)}',
            'timestamp': datetime.now().isoformat()
        }), 500

@wind_turbine_monitor_bp.route('/wind-monitor/stop', methods=['POST'])
def stop_monitoring():
    """停止监控"""
    try:
        monitor = get_monitor_instance()
        
        if not monitor.is_monitoring:
            return jsonify({
                'success': True,
                'message': '监控已停止',
                'status': 'already_stopped',
                'timestamp': datetime.now().isoformat()
            }), 200
        
        monitor.stop_monitoring()
        
        return jsonify({
            'success': True,
            'message': '监控已停止',
            'status': 'stopped',
            'timestamp': datetime.now().isoformat()
        }), 200
        
    except Exception as e:
        logger.error(f"停止监控失败: {e}")
        return jsonify({
            'success': False,
            'error': f'停止监控失败: {str(e)}',
            'timestamp': datetime.now().isoformat()
        }), 500

@wind_turbine_monitor_bp.route('/wind-monitor/data', methods=['GET'])
def get_monitoring_data():
    """获取实时监控数据"""
    try:
        monitor = get_monitor_instance()
        current_data = monitor.get_current_data()
        
        # 转换数据格式
        turbines_data = []
        for turbine_data in current_data.values():
            turbines_data.append({
                'turbine_id': turbine_data.turbine_id,
                'status': turbine_data.status,
                'speed': turbine_data.speed,
                'wind_speed': turbine_data.wind_speed,
                'temperature': turbine_data.temperature,
                'vibration': turbine_data.vibration,
                'power_output': turbine_data.power_output,
                'last_updated': turbine_data.last_updated,
                
                # 系统状态
                'system_status': {
                    'pitch_system': turbine_data.pitch_system_status,
                    'yaw_system': turbine_data.yaw_system_status,
                    'main_bearing': turbine_data.main_bearing_status,
                    'gearbox': turbine_data.gearbox_status,
                    'generator': turbine_data.generator_status,
                    'converter': turbine_data.converter_status,
                    'fan1': turbine_data.fan1_status,
                    'fan2': turbine_data.fan2_status,
                    'fan3': turbine_data.fan3_status
                },
                
                # 系统温度
                'system_temperatures': {
                    'pitch_system': turbine_data.pitch_system_temp,
                    'yaw_system': turbine_data.yaw_system_temp,
                    'main_bearing': turbine_data.main_bearing_temp,
                    'gearbox': turbine_data.gearbox_temp,
                    'generator': turbine_data.generator_temp,
                    'converter': turbine_data.converter_temp
                }
            })
        
        # 计算统计信息
        total_power = sum(t['power_output'] for t in turbines_data)
        avg_wind_speed = sum(t['wind_speed'] for t in turbines_data) / len(turbines_data) if turbines_data else 0
        
        # 状态统计
        status_stats = {}
        for t in turbines_data:
            status = t['status']
            status_stats[status] = status_stats.get(status, 0) + 1
        
        return jsonify({
            'success': True,
            'timestamp': datetime.now().isoformat(),
            'monitoring_active': monitor.is_monitoring,
            'turbines_count': len(turbines_data),
            'turbines': turbines_data,
            'statistics': {
                'total_power_output': round(total_power, 2),
                'average_wind_speed': round(avg_wind_speed, 2),
                'status_distribution': status_stats
            }
        }), 200
        
    except Exception as e:
        logger.error(f"获取监控数据失败: {e}")
        return jsonify({
            'success': False,
            'error': f'获取监控数据失败: {str(e)}',
            'timestamp': datetime.now().isoformat()
        }), 500

@wind_turbine_monitor_bp.route('/wind-monitor/turbine/<turbine_id>', methods=['GET'])
def get_turbine_data(turbine_id):
    """获取指定风机的监控数据"""
    try:
        monitor = get_monitor_instance()
        turbine_data = monitor.get_turbine_data(turbine_id)
        
        if not turbine_data:
            return jsonify({
                'success': False,
                'error': f'未找到风机 {turbine_id} 的数据',
                'turbine_id': turbine_id,
                'timestamp': datetime.now().isoformat()
            }), 404
        
        # 计算期望功率和偏差
        from utils.wind_turbine_monitor import DiagnosticRules
        expected_power = DiagnosticRules.calculate_expected_power(turbine_data.wind_speed)
        power_deviation = 0
        if expected_power > 0:
            power_deviation = abs(turbine_data.power_output - expected_power) / expected_power * 100
        
        # 评估健康状态
        health_score = 100
        warnings = []
        
        # 温度评估
        if turbine_data.temperature > 90:
            health_score -= 30
            warnings.append("机舱温度过高")
        elif turbine_data.temperature > 80:
            health_score -= 15
            warnings.append("机舱温度偏高")
        
        # 振动评估
        if turbine_data.vibration > 3:
            health_score -= 25
            warnings.append("振动异常")
        elif turbine_data.vibration > 2:
            health_score -= 10
            warnings.append("振动偏高")
        
        # 功率偏差评估
        if power_deviation > 35:
            health_score -= 20
            warnings.append("功率严重偏差")
        elif power_deviation > 20:
            health_score -= 10
            warnings.append("功率轻微偏差")
        
        # 系统状态评估
        system_issues = 0
        systems = [
            turbine_data.pitch_system_status,
            turbine_data.yaw_system_status,
            turbine_data.main_bearing_status,
            turbine_data.gearbox_status,
            turbine_data.generator_status,
            turbine_data.converter_status
        ]
        
        for status in systems:
            if status == "故障":
                health_score -= 20
                system_issues += 1
            elif status == "预警":
                health_score -= 5
                system_issues += 1
        
        if system_issues > 0:
            warnings.append(f"{system_issues}个子系统存在问题")
        
        health_score = max(0, health_score)
        
        return jsonify({
            'success': True,
            'timestamp': datetime.now().isoformat(),
            'turbine_id': turbine_id,
            'basic_data': {
                'status': turbine_data.status,
                'speed': turbine_data.speed,
                'wind_speed': turbine_data.wind_speed,
                'temperature': turbine_data.temperature,
                'vibration': turbine_data.vibration,
                'power_output': turbine_data.power_output,
                'last_updated': turbine_data.last_updated
            },
            'system_status': {
                'pitch_system': turbine_data.pitch_system_status,
                'yaw_system': turbine_data.yaw_system_status,
                'main_bearing': turbine_data.main_bearing_status,
                'gearbox': turbine_data.gearbox_status,
                'generator': turbine_data.generator_status,
                'converter': turbine_data.converter_status,
                'fan1': turbine_data.fan1_status,
                'fan2': turbine_data.fan2_status,
                'fan3': turbine_data.fan3_status
            },
            'system_temperatures': {
                'pitch_system': turbine_data.pitch_system_temp,
                'yaw_system': turbine_data.yaw_system_temp,
                'main_bearing': turbine_data.main_bearing_temp,
                'gearbox': turbine_data.gearbox_temp,
                'generator': turbine_data.generator_temp,
                'converter': turbine_data.converter_temp
            },
            'analysis': {
                'health_score': health_score,
                'expected_power': round(expected_power, 2),
                'power_deviation_percent': round(power_deviation, 2),
                'warnings': warnings,
                'system_issues_count': system_issues
            }
        }), 200
        
    except Exception as e:
        logger.error(f"获取风机数据失败: {e}")
        return jsonify({
            'success': False,
            'error': f'获取风机数据失败: {str(e)}',
            'turbine_id': turbine_id,
            'timestamp': datetime.now().isoformat()
        }), 500

@wind_turbine_monitor_bp.route('/wind-monitor/diagnose/<turbine_id>', methods=['POST'])
def manual_diagnose_turbine(turbine_id):
    """手动诊断指定风机"""
    try:
        monitor = get_monitor_instance()
        alerts = monitor.manual_diagnose(turbine_id)
        
        turbine_data = monitor.get_turbine_data(turbine_id)
        if not turbine_data:
            return jsonify({
                'success': False,
                'error': f'未找到风机 {turbine_id} 的数据',
                'turbine_id': turbine_id,
                'timestamp': datetime.now().isoformat()
            }), 404
        
        # 转换警告数据格式
        alerts_data = []
        for alert in alerts:
            alerts_data.append({
                'alert_type': alert.alert_type,
                'alert_level': alert.alert_level,
                'description': alert.description,
                'suggestion': alert.suggestion,
                'threshold_value': alert.threshold_value,
                'current_value': alert.current_value,
                'timestamp': alert.timestamp
            })
        
        # 统计诊断结果
        alert_levels = {}
        for alert in alerts:
            level = alert.alert_level
            alert_levels[level] = alert_levels.get(level, 0) + 1
        
        # 生成诊断总结
        if not alerts:
            diagnosis_summary = "风机运行正常，未发现异常"
            overall_status = "正常"
        elif any(alert.alert_level == "紧急" for alert in alerts):
            diagnosis_summary = f"发现{len(alerts)}个问题，包含紧急级别警告，需要立即处理"
            overall_status = "紧急"
        elif any(alert.alert_level == "重要" for alert in alerts):
            diagnosis_summary = f"发现{len(alerts)}个问题，建议尽快处理"
            overall_status = "警告"
        else:
            diagnosis_summary = f"发现{len(alerts)}个轻微问题，建议关注"
            overall_status = "关注"
        
        return jsonify({
            'success': True,
            'timestamp': datetime.now().isoformat(),
            'turbine_id': turbine_id,
            'diagnosis_result': {
                'overall_status': overall_status,
                'summary': diagnosis_summary,
                'alerts_count': len(alerts),
                'alert_levels': alert_levels,
                'alerts': alerts_data
            },
            'turbine_status': {
                'status': turbine_data.status,
                'temperature': turbine_data.temperature,
                'vibration': turbine_data.vibration,
                'power_output': turbine_data.power_output,
                'wind_speed': turbine_data.wind_speed
            }
        }), 200
        
    except Exception as e:
        logger.error(f"手动诊断失败: {e}")
        return jsonify({
            'success': False,
            'error': f'手动诊断失败: {str(e)}',
            'turbine_id': turbine_id,
            'timestamp': datetime.now().isoformat()
        }), 500

@wind_turbine_monitor_bp.route('/wind-monitor/alerts/recent', methods=['GET'])
def get_recent_alerts():
    """获取最近的警告记录（从监控系统内存中）"""
    try:
        # 获取查询参数
        turbine_id = request.args.get('turbine_id')
        hours = int(request.args.get('hours', 24))  # 默认24小时
        alert_level = request.args.get('alert_level')
        
        # 这里可以扩展为从监控系统的内存中获取最近的警告
        # 目前返回模拟数据作为示例
        
        monitor = get_monitor_instance()
        current_data = monitor.get_current_data()
        
        # 为所有风机生成当前诊断报告
        all_alerts = []
        for tid, turbine_data in current_data.items():
            if turbine_id and tid != turbine_id:
                continue
                
            alerts = monitor.manual_diagnose(tid)
            for alert in alerts:
                if alert_level and alert.alert_level != alert_level:
                    continue
                    
                all_alerts.append({
                    'turbine_id': alert.turbine_id,
                    'alert_type': alert.alert_type,
                    'alert_level': alert.alert_level,
                    'description': alert.description,
                    'suggestion': alert.suggestion,
                    'threshold_value': alert.threshold_value,
                    'current_value': alert.current_value,
                    'timestamp': alert.timestamp,
                    'source': 'real_time_monitoring'
                })
        
        # 按时间排序
        all_alerts.sort(key=lambda x: x['timestamp'], reverse=True)
        
        # 统计信息
        alert_stats = {}
        for alert in all_alerts:
            level = alert['alert_level']
            alert_stats[level] = alert_stats.get(level, 0) + 1
        
        return jsonify({
            'success': True,
            'timestamp': datetime.now().isoformat(),
            'query_params': {
                'turbine_id': turbine_id,
                'hours': hours,
                'alert_level': alert_level
            },
            'alerts_count': len(all_alerts),
            'alert_statistics': alert_stats,
            'alerts': all_alerts[:50]  # 限制返回50条
        }), 200
        
    except Exception as e:
        logger.error(f"获取最近警告失败: {e}")
        return jsonify({
            'success': False,
            'error': f'获取最近警告失败: {str(e)}',
            'timestamp': datetime.now().isoformat()
        }), 500

@wind_turbine_monitor_bp.route('/wind-monitor/statistics', methods=['GET'])
def get_monitoring_statistics():
    """获取监控统计信息"""
    try:
        monitor = get_monitor_instance()
        current_data = monitor.get_current_data()
        
        if not current_data:
            return jsonify({
                'success': True,
                'timestamp': datetime.now().isoformat(),
                'message': '暂无监控数据',
                'statistics': {
                    'turbines_count': 0,
                    'monitoring_active': monitor.is_monitoring
                }
            }), 200
        
        # 基础统计
        total_turbines = len(current_data)
        total_power = sum(t.power_output for t in current_data.values())
        avg_wind_speed = sum(t.wind_speed for t in current_data.values()) / total_turbines
        avg_temperature = sum(t.temperature for t in current_data.values()) / total_turbines
        avg_vibration = sum(t.vibration for t in current_data.values()) / total_turbines
        
        # 状态分布
        status_distribution = {}
        for turbine_data in current_data.values():
            status = turbine_data.status
            status_distribution[status] = status_distribution.get(status, 0) + 1
        
        # 健康分析
        healthy_count = 0
        warning_count = 0
        critical_count = 0
        
        for turbine_data in current_data.values():
            alerts = monitor.manual_diagnose(turbine_data.turbine_id)
            if not alerts:
                healthy_count += 1
            elif any(alert.alert_level == "紧急" for alert in alerts):
                critical_count += 1
            else:
                warning_count += 1
        
        # 系统状态统计
        system_status_stats = {}
        systems = ['pitch_system_status', 'yaw_system_status', 'main_bearing_status', 
                  'gearbox_status', 'generator_status', 'converter_status']
        
        for system in systems:
            system_stats = {}
            for turbine_data in current_data.values():
                status = getattr(turbine_data, system)
                system_stats[status] = system_stats.get(status, 0) + 1
            system_status_stats[system.replace('_status', '')] = system_stats
        
        return jsonify({
            'success': True,
            'timestamp': datetime.now().isoformat(),
            'monitoring_active': monitor.is_monitoring,
            'statistics': {
                'overview': {
                    'total_turbines': total_turbines,
                    'total_power_output': round(total_power, 2),
                    'average_wind_speed': round(avg_wind_speed, 2),
                    'average_temperature': round(avg_temperature, 2),
                    'average_vibration': round(avg_vibration, 3)
                },
                'status_distribution': status_distribution,
                'health_analysis': {
                    'healthy': healthy_count,
                    'warning': warning_count,
                    'critical': critical_count,
                    'health_rate': round(healthy_count / total_turbines * 100, 1)
                },
                'system_status': system_status_stats
            }
        }), 200
        
    except Exception as e:
        logger.error(f"获取监控统计失败: {e}")
        return jsonify({
            'success': False,
            'error': f'获取监控统计失败: {str(e)}',
            'timestamp': datetime.now().isoformat()
        }), 500 