from flask import Blueprint, request, jsonify
from models import db, WindTurbineStatus, TurbineInfo, Alerts, PowerGeneration
from sqlalchemy import func, desc, case, or_
from datetime import datetime, timedelta

turbine_status_bp = Blueprint('turbine_status', __name__)

@turbine_status_bp.route('/turbine-status', methods=['POST'])
def create_turbine_status():
    """创建风机状态记录"""
    try:
        data = request.get_json()
        
        required_fields = ['turbine_id']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({'error': f'缺少必需字段: {field}'}), 400
        
        status = WindTurbineStatus(
            turbine_id=data['turbine_id'],
            status=data.get('status', '并网发电'),
            speed=data.get('speed'),
            wind_speed=data.get('wind_speed'),
            temperature=data.get('temperature'),
            vibration=data.get('vibration'),
            power_output=data.get('power_output'),
            # 设备状态
            pitch_system_status=data.get('pitch_system_status'),
            yaw_system_status=data.get('yaw_system_status'),
            main_bearing_status=data.get('main_bearing_status'),
            gearbox_status=data.get('gearbox_status'),
            generator_status=data.get('generator_status'),
            converter_status=data.get('converter_status'),
            # 设备温度
            pitch_system_temp=data.get('pitch_system_temp'),
            yaw_system_temp=data.get('yaw_system_temp'),
            main_bearing_temp=data.get('main_bearing_temp'),
            gearbox_temp=data.get('gearbox_temp'),
            generator_temp=data.get('generator_temp'),
            converter_temp=data.get('converter_temp'),
            # 风扇状态
            fan1_status=data.get('fan1_status'),
            fan2_status=data.get('fan2_status'),
            fan3_status=data.get('fan3_status')
        )
        
        db.session.add(status)
        db.session.commit()
        
        return jsonify({
            'message': '风机状态记录创建成功',
            'status': status.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'创建风机状态记录失败: {str(e)}'}), 500

@turbine_status_bp.route('/turbine-status', methods=['GET'])
def get_turbine_status():
    """获取风机状态记录"""
    try:
        turbine_id = request.args.get('turbine_id')
        status_filter = request.args.get('status')
        
        query = WindTurbineStatus.query
        
        if turbine_id:
            query = query.filter(WindTurbineStatus.turbine_id == turbine_id)
        if status_filter:
            query = query.filter(WindTurbineStatus.status == status_filter)
        
        status_records = query.order_by(WindTurbineStatus.last_updated.desc()).all()
        
        return jsonify({
            'turbine_status': [record.to_dict() for record in status_records],
            'count': len(status_records)
        }), 200
    except Exception as e:
        return jsonify({'error': f'获取风机状态记录失败: {str(e)}'}), 500

@turbine_status_bp.route('/turbine-status/<int:status_id>', methods=['PUT'])
def update_turbine_status(status_id):
    """更新风机状态"""
    try:
        status = WindTurbineStatus.query.get(status_id)
        if not status:
            return jsonify({'error': '风机状态记录不存在'}), 404
        
        data = request.get_json()
        
        # 基础状态字段
        if 'status' in data:
            status.status = data['status']
        if 'speed' in data:
            status.speed = data['speed']
        if 'wind_speed' in data:
            status.wind_speed = data['wind_speed']
        if 'temperature' in data:
            status.temperature = data['temperature']
        if 'vibration' in data:
            status.vibration = data['vibration']
        if 'power_output' in data:
            status.power_output = data['power_output']
        
        # 设备状态字段
        if 'pitch_system_status' in data:
            status.pitch_system_status = data['pitch_system_status']
        if 'yaw_system_status' in data:
            status.yaw_system_status = data['yaw_system_status']
        if 'main_bearing_status' in data:
            status.main_bearing_status = data['main_bearing_status']
        if 'gearbox_status' in data:
            status.gearbox_status = data['gearbox_status']
        if 'generator_status' in data:
            status.generator_status = data['generator_status']
        if 'converter_status' in data:
            status.converter_status = data['converter_status']
        
        # 设备温度字段
        if 'pitch_system_temp' in data:
            status.pitch_system_temp = data['pitch_system_temp']
        if 'yaw_system_temp' in data:
            status.yaw_system_temp = data['yaw_system_temp']
        if 'main_bearing_temp' in data:
            status.main_bearing_temp = data['main_bearing_temp']
        if 'gearbox_temp' in data:
            status.gearbox_temp = data['gearbox_temp']
        if 'generator_temp' in data:
            status.generator_temp = data['generator_temp']
        if 'converter_temp' in data:
            status.converter_temp = data['converter_temp']
        
        # 风扇状态字段
        if 'fan1_status' in data:
            status.fan1_status = data['fan1_status']
        if 'fan2_status' in data:
            status.fan2_status = data['fan2_status']
        if 'fan3_status' in data:
            status.fan3_status = data['fan3_status']
        
        db.session.commit()
        
        return jsonify({
            'message': '风机状态更新成功',
            'status': status.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'更新风机状态失败: {str(e)}'}), 500

@turbine_status_bp.route('/device-status-overview', methods=['GET'])
def get_device_status_overview():
    """获取所有风机设备状态概览"""
    try:
        turbine_id = request.args.get('turbine_id')
        
        query = WindTurbineStatus.query
        if turbine_id:
            query = query.filter(WindTurbineStatus.turbine_id == turbine_id)
        
        # 获取最新状态记录（按风机分组）
        subquery = db.session.query(
            WindTurbineStatus.turbine_id,
            func.max(WindTurbineStatus.last_updated).label('max_updated')
        ).group_by(WindTurbineStatus.turbine_id).subquery()
        
        latest_status = db.session.query(WindTurbineStatus).join(
            subquery,
            (WindTurbineStatus.turbine_id == subquery.c.turbine_id) &
            (WindTurbineStatus.last_updated == subquery.c.max_updated)
        ).all()
        
        device_overview = []
        for status in latest_status:
            device_info = {
                'turbine_id': status.turbine_id,
                'last_updated': status.last_updated.isoformat() if status.last_updated else None,
                'devices': {
                    'pitch_system': {
                        'status': status.pitch_system_status,
                        'temperature': float(status.pitch_system_temp) if status.pitch_system_temp else None
                    },
                    'yaw_system': {
                        'status': status.yaw_system_status,
                        'temperature': float(status.yaw_system_temp) if status.yaw_system_temp else None
                    },
                    'main_bearing': {
                        'status': status.main_bearing_status,
                        'temperature': float(status.main_bearing_temp) if status.main_bearing_temp else None
                    },
                    'gearbox': {
                        'status': status.gearbox_status,
                        'temperature': float(status.gearbox_temp) if status.gearbox_temp else None
                    },
                    'generator': {
                        'status': status.generator_status,
                        'temperature': float(status.generator_temp) if status.generator_temp else None
                    },
                    'converter': {
                        'status': status.converter_status,
                        'temperature': float(status.converter_temp) if status.converter_temp else None
                    },
                    'fan1': {
                        'status': status.fan1_status,
                        'temperature': None  # 风扇没有温度传感器
                    },
                    'fan2': {
                        'status': status.fan2_status,
                        'temperature': None  # 风扇没有温度传感器
                    },
                    'fan3': {
                        'status': status.fan3_status,
                        'temperature': None  # 风扇没有温度传感器
                    }
                }
            }
            device_overview.append(device_info)
        
        return jsonify({
            'device_overview': device_overview,
            'count': len(device_overview)
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'获取设备状态概览失败: {str(e)}'}), 500

@turbine_status_bp.route('/device-status-statistics', methods=['GET'])
def get_device_status_statistics():
    """获取设备状态统计"""
    try:
        # 获取最新状态记录（按风机分组）
        subquery = db.session.query(
            WindTurbineStatus.turbine_id,
            func.max(WindTurbineStatus.last_updated).label('max_updated')
        ).group_by(WindTurbineStatus.turbine_id).subquery()
        
        latest_status = db.session.query(WindTurbineStatus).join(
            subquery,
            (WindTurbineStatus.turbine_id == subquery.c.turbine_id) &
            (WindTurbineStatus.last_updated == subquery.c.max_updated)
        )
        
        # 统计各设备状态
        device_fields = [
            ('pitch_system', WindTurbineStatus.pitch_system_status),
            ('yaw_system', WindTurbineStatus.yaw_system_status),
            ('main_bearing', WindTurbineStatus.main_bearing_status),
            ('gearbox', WindTurbineStatus.gearbox_status),
            ('generator', WindTurbineStatus.generator_status),
            ('converter', WindTurbineStatus.converter_status),
            ('fan1', WindTurbineStatus.fan1_status),
            ('fan2', WindTurbineStatus.fan2_status),
            ('fan3', WindTurbineStatus.fan3_status)
        ]
        
        statistics = {}
        for device_name, status_field in device_fields:
            device_stats = latest_status.with_entities(
                func.sum(case((status_field == '正常', 1), else_=0)).label('normal'),
                func.sum(case((status_field == '预警', 1), else_=0)).label('warning'),
                func.sum(case((status_field == '故障', 1), else_=0)).label('fault'),
                func.sum(case((status_field == '停机', 1), else_=0)).label('shutdown')
            ).first()
            
            statistics[device_name] = {
                'normal': device_stats.normal or 0,
                'warning': device_stats.warning or 0,
                'fault': device_stats.fault or 0,
                'shutdown': device_stats.shutdown or 0
            }
        
        return jsonify({
            'statistics': statistics
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'获取设备状态统计失败: {str(e)}'}), 500

@turbine_status_bp.route('/fault-warning-devices', methods=['GET'])
def get_fault_warning_devices():
    """获取故障/预警设备列表"""
    try:
        # 获取最新状态记录（按风机分组）
        subquery = db.session.query(
            WindTurbineStatus.turbine_id,
            func.max(WindTurbineStatus.last_updated).label('max_updated')
        ).group_by(WindTurbineStatus.turbine_id).subquery()
        
        latest_status = db.session.query(WindTurbineStatus).join(
            subquery,
            (WindTurbineStatus.turbine_id == subquery.c.turbine_id) &
            (WindTurbineStatus.last_updated == subquery.c.max_updated)
        )
        
        # 筛选有故障或预警的设备
        fault_warning_status = latest_status.filter(
            or_(
                WindTurbineStatus.pitch_system_status.in_(['故障', '预警']),
                WindTurbineStatus.yaw_system_status.in_(['故障', '预警']),
                WindTurbineStatus.main_bearing_status.in_(['故障', '预警']),
                WindTurbineStatus.gearbox_status.in_(['故障', '预警']),
                WindTurbineStatus.generator_status.in_(['故障', '预警']),
                WindTurbineStatus.converter_status.in_(['故障', '预警']),
                WindTurbineStatus.fan1_status.in_(['故障', '预警']),
                WindTurbineStatus.fan2_status.in_(['故障', '预警']),
                WindTurbineStatus.fan3_status.in_(['故障', '预警'])
            )
        ).all()
        
        fault_warning_list = []
        for status in fault_warning_status:
            devices_with_issues = []
            
            device_checks = [
                ('变桨系统', status.pitch_system_status),
                ('偏航系统', status.yaw_system_status),
                ('主轴承', status.main_bearing_status),
                ('齿轮箱', status.gearbox_status),
                ('发电机', status.generator_status),
                ('变流器', status.converter_status),
                ('风扇1', status.fan1_status),
                ('风扇2', status.fan2_status),
                ('风扇3', status.fan3_status)
            ]
            
            for device_name, device_status in device_checks:
                if device_status in ['故障', '预警']:
                    devices_with_issues.append({
                        'device_name': device_name,
                        'status': device_status
                    })
            
            if devices_with_issues:
                fault_warning_list.append({
                    'turbine_id': status.turbine_id,
                    'last_updated': status.last_updated.isoformat() if status.last_updated else None,
                    'devices_with_issues': devices_with_issues
                })
        
        return jsonify({
            'fault_warning_devices': fault_warning_list,
            'count': len(fault_warning_list)
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'获取故障预警设备失败: {str(e)}'}), 500

@turbine_status_bp.route('/device-temperature-monitoring', methods=['GET'])
def get_device_temperature_monitoring():
    """获取设备温度监控数据"""
    try:
        turbine_id = request.args.get('turbine_id')
        device_type = request.args.get('device_type')  # pitch_system, yaw_system, main_bearing, gearbox, generator, converter
        
        # 获取最新状态记录（按风机分组）
        subquery = db.session.query(
            WindTurbineStatus.turbine_id,
            func.max(WindTurbineStatus.last_updated).label('max_updated')
        ).group_by(WindTurbineStatus.turbine_id).subquery()
        
        query = db.session.query(WindTurbineStatus).join(
            subquery,
            (WindTurbineStatus.turbine_id == subquery.c.turbine_id) &
            (WindTurbineStatus.last_updated == subquery.c.max_updated)
        )
        
        if turbine_id:
            query = query.filter(WindTurbineStatus.turbine_id == turbine_id)
        
        latest_status = query.all()
        
        temperature_data = []
        for status in latest_status:
            turbine_temp_data = {
                'turbine_id': status.turbine_id,
                'last_updated': status.last_updated.isoformat() if status.last_updated else None,
                'temperatures': {
                    'pitch_system': float(status.pitch_system_temp) if status.pitch_system_temp else None,
                    'yaw_system': float(status.yaw_system_temp) if status.yaw_system_temp else None,
                    'main_bearing': float(status.main_bearing_temp) if status.main_bearing_temp else None,
                    'gearbox': float(status.gearbox_temp) if status.gearbox_temp else None,
                    'generator': float(status.generator_temp) if status.generator_temp else None,
                    'converter': float(status.converter_temp) if status.converter_temp else None
                }
            }
            
            # 如果指定了设备类型，只返回该设备的温度
            if device_type and device_type in turbine_temp_data['temperatures']:
                turbine_temp_data['temperatures'] = {
                    device_type: turbine_temp_data['temperatures'][device_type]
                }
            
            temperature_data.append(turbine_temp_data)
        
        return jsonify({
            'temperature_monitoring': temperature_data,
            'count': len(temperature_data)
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'获取设备温度监控数据失败: {str(e)}'}), 500

@turbine_status_bp.route('/turbine-complete-info/<turbine_id>', methods=['GET'])
def get_turbine_complete_info(turbine_id):
    """获取指定风机的完整信息（用于前端选择框查询）"""
    try:
        # 1. 获取风机基本信息
        turbine_info = TurbineInfo.query.filter_by(turbine_id=turbine_id).first()
        
        # 2. 获取最新状态数据
        latest_status = WindTurbineStatus.query.filter_by(turbine_id=turbine_id)\
            .order_by(desc(WindTurbineStatus.last_updated)).first()
        
        # 3. 获取近期告警信息（最近10条）
        recent_alerts = Alerts.query.filter_by(turbine_id=turbine_id)\
            .order_by(desc(Alerts.alert_time)).limit(10).all()
        
        # 4. 获取最新发电量数据
        latest_power = PowerGeneration.query.order_by(desc(PowerGeneration.date)).first()
        
        # 5. 计算设备健康状态统计
        device_health_summary = {}
        if latest_status:
            devices = {
                'pitch_system': latest_status.pitch_system_status,
                'yaw_system': latest_status.yaw_system_status,
                'main_bearing': latest_status.main_bearing_status,
                'gearbox': latest_status.gearbox_status,
                'generator': latest_status.generator_status,
                'converter': latest_status.converter_status,
                'fan1': latest_status.fan1_status,
                'fan2': latest_status.fan2_status,
                'fan3': latest_status.fan3_status
            }
            
            normal_count = sum(1 for status in devices.values() if status == '正常')
            warning_count = sum(1 for status in devices.values() if status == '预警')
            fault_count = sum(1 for status in devices.values() if status == '故障')
            shutdown_count = sum(1 for status in devices.values() if status == '停机')
            
            device_health_summary = {
                'total_devices': 9,
                'normal': normal_count,
                'warning': warning_count,
                'fault': fault_count,
                'shutdown': shutdown_count,
                'health_percentage': round((normal_count / 9) * 100, 1) if normal_count > 0 else 0
            }
        
        # 6. 获取历史状态数据（最近24小时）
        twenty_four_hours_ago = datetime.utcnow() - timedelta(hours=24)
        
        historical_status = WindTurbineStatus.query.filter(
            WindTurbineStatus.turbine_id == turbine_id,
            WindTurbineStatus.last_updated >= twenty_four_hours_ago
        ).order_by(desc(WindTurbineStatus.last_updated)).limit(24).all()
        
        # 构建响应数据
        result = {
            'turbine_id': turbine_id,
            'query_time': datetime.utcnow().isoformat(),
            
            # 基本信息
            'basic_info': turbine_info.to_dict() if turbine_info else None,
            
            # 当前状态
            'current_status': latest_status.to_dict() if latest_status else None,
            
            # 设备健康状态摘要
            'device_health_summary': device_health_summary,
            
            # 设备详细状态和温度
            'device_details': {
                'pitch_system': {
                    'name': '变桨系统',
                    'status': latest_status.pitch_system_status if latest_status else None,
                    'temperature': float(latest_status.pitch_system_temp) if latest_status and latest_status.pitch_system_temp else None
                },
                'yaw_system': {
                    'name': '偏航系统',
                    'status': latest_status.yaw_system_status if latest_status else None,
                    'temperature': float(latest_status.yaw_system_temp) if latest_status and latest_status.yaw_system_temp else None
                },
                'main_bearing': {
                    'name': '主轴承',
                    'status': latest_status.main_bearing_status if latest_status else None,
                    'temperature': float(latest_status.main_bearing_temp) if latest_status and latest_status.main_bearing_temp else None
                },
                'gearbox': {
                    'name': '齿轮箱',
                    'status': latest_status.gearbox_status if latest_status else None,
                    'temperature': float(latest_status.gearbox_temp) if latest_status and latest_status.gearbox_temp else None
                },
                'generator': {
                    'name': '发电机',
                    'status': latest_status.generator_status if latest_status else None,
                    'temperature': float(latest_status.generator_temp) if latest_status and latest_status.generator_temp else None
                },
                'converter': {
                    'name': '变流器',
                    'status': latest_status.converter_status if latest_status else None,
                    'temperature': float(latest_status.converter_temp) if latest_status and latest_status.converter_temp else None
                },
                'fan1': {
                    'name': '风扇1',
                    'status': latest_status.fan1_status if latest_status else None,
                    'temperature': None  # 风扇没有温度传感器
                },
                'fan2': {
                    'name': '风扇2',
                    'status': latest_status.fan2_status if latest_status else None,
                    'temperature': None  # 风扇没有温度传感器
                },
                'fan3': {
                    'name': '风扇3',
                    'status': latest_status.fan3_status if latest_status else None,
                    'temperature': None  # 风扇没有温度传感器
                }
            } if latest_status else {},
            
            # 近期告警
            'recent_alerts': [alert.to_dict() for alert in recent_alerts],
            
            # 发电量信息
            'power_generation': latest_power.to_dict() if latest_power else None,
            
            # 历史状态趋势（简化数据用于图表）
            'status_trend': [
                {
                    'timestamp': status.last_updated.isoformat() if status.last_updated else None,
                    'power_output': float(status.power_output) if status.power_output else 0,
                    'wind_speed': float(status.wind_speed) if status.wind_speed else 0,
                    'temperature': float(status.temperature) if status.temperature else 0,
                    'vibration': float(status.vibration) if status.vibration else 0
                } for status in historical_status
            ]
        }
        
        return jsonify(result), 200
        
    except Exception as e:
        return jsonify({'error': f'获取风机完整信息失败: {str(e)}'}), 500

@turbine_status_bp.route('/turbine-list', methods=['GET'])
def get_turbine_list():
    """获取所有风机列表（用于前端选择框）"""
    try:
        # 获取所有有状态数据的风机ID
        turbine_ids_with_status = db.session.query(
            WindTurbineStatus.turbine_id.distinct()
        ).all()
        
        turbine_list = []
        for (turbine_id,) in turbine_ids_with_status:
            # 获取基本信息
            turbine_info = TurbineInfo.query.filter_by(turbine_id=turbine_id).first()
            
            # 获取最新状态
            latest_status = WindTurbineStatus.query.filter_by(turbine_id=turbine_id)\
                .order_by(WindTurbineStatus.last_updated.desc()).first()
            
            # 计算设备健康状态
            if latest_status:
                devices = [
                    latest_status.pitch_system_status,
                    latest_status.yaw_system_status,
                    latest_status.main_bearing_status,
                    latest_status.gearbox_status,
                    latest_status.generator_status,
                    latest_status.converter_status,
                    latest_status.fan1_status,
                    latest_status.fan2_status,
                    latest_status.fan3_status
                ]
                normal_count = sum(1 for status in devices if status == '正常')
                health_percentage = round((normal_count / 9) * 100, 1) if normal_count > 0 else 0
                
                has_fault = any(status == '故障' for status in devices)
                has_warning = any(status == '预警' for status in devices)
                
                if has_fault:
                    status_level = 'fault'
                elif has_warning:
                    status_level = 'warning'
                else:
                    status_level = 'normal'
            else:
                health_percentage = 0
                status_level = 'unknown'
            
            turbine_data = {
                'turbine_id': turbine_id,
                'model': turbine_info.model if turbine_info else None,
                'capacity': float(turbine_info.capacity) if turbine_info and turbine_info.capacity else None,
                'location': turbine_info.location if turbine_info else None,
                'current_status': latest_status.status if latest_status else None,
                'power_output': float(latest_status.power_output) if latest_status and latest_status.power_output else 0,
                'health_percentage': health_percentage,
                'status_level': status_level,
                'last_updated': latest_status.last_updated.isoformat() if latest_status and latest_status.last_updated else None
            }
            turbine_list.append(turbine_data)
        
        # 按风机ID排序
        turbine_list.sort(key=lambda x: x['turbine_id'])
        
        return jsonify({
            'turbine_list': turbine_list,
            'count': len(turbine_list)
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'获取风机列表失败: {str(e)}'}), 500