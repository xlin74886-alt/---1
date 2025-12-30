from flask import Blueprint, request, jsonify
from models import db, Alerts
from datetime import datetime

alert_bp = Blueprint('alert', __name__)

@alert_bp.route('/alerts', methods=['POST'])
def create_alert():
    """创建告警"""
    try:
        data = request.get_json()
        
        required_fields = ['turbine_id', 'alert_type', 'alert_time']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({'error': f'缺少必需字段: {field}'}), 400
        
        # 改进时间解析，支持多种格式
        alert_time_str = data['alert_time']
        alert_time = None
        
        # 尝试多种时间格式
        time_formats = [
            '%Y-%m-%d %H:%M:%S',      # 2024-01-01 12:00:00
            '%Y-%m-%dT%H:%M:%S',      # 2024-01-01T12:00:00
            '%Y-%m-%dT%H:%M:%S.%f',   # 2024-01-01T12:00:00.123456
            '%Y-%m-%dT%H:%M:%S.%fZ',  # 2024-01-01T12:00:00.123456Z
            '%Y-%m-%dT%H:%M:%SZ',     # 2024-01-01T12:00:00Z
        ]
        
        for fmt in time_formats:
            try:
                alert_time = datetime.strptime(alert_time_str, fmt)
                break
            except ValueError:
                continue
        
        if alert_time is None:
            # 如果所有格式都失败，使用当前时间
            alert_time = datetime.now()
        
        alert = Alerts(
            turbine_id=data['turbine_id'],
            alert_type=data['alert_type'],
            alert_level=data.get('alert_level', '重要'),
            alert_time=alert_time,
            description=data.get('description'),
            is_resolved=data.get('is_resolved', False)
        )
        
        db.session.add(alert)
        db.session.commit()
        
        return jsonify({
            'message': '告警创建成功',
            'alert': alert.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'创建告警失败: {str(e)}'}), 500

@alert_bp.route('/alerts', methods=['GET'])
def get_alerts():
    """获取告警列表"""
    try:
        turbine_id = request.args.get('turbine_id')
        alert_level = request.args.get('alert_level')
        is_resolved = request.args.get('is_resolved')
        
        query = Alerts.query
        
        if turbine_id:
            query = query.filter(Alerts.turbine_id == turbine_id)
        if alert_level:
            query = query.filter(Alerts.alert_level == alert_level)
        if is_resolved is not None:
            query = query.filter(Alerts.is_resolved == (is_resolved.lower() == 'true'))
        
        alerts = query.order_by(Alerts.alert_time.desc()).all()
        
        return jsonify({
            'alerts': [alert.to_dict() for alert in alerts],
            'count': len(alerts)
        }), 200
    except Exception as e:
        return jsonify({'error': f'获取告警列表失败: {str(e)}'}), 500

@alert_bp.route('/alerts/<int:alert_id>', methods=['PUT'])
def update_alert(alert_id):
    """更新告警状态"""
    try:
        alert = Alerts.query.get(alert_id)
        if not alert:
            return jsonify({'error': '告警不存在'}), 404
        
        data = request.get_json()
        
        if 'is_resolved' in data:
            alert.is_resolved = data['is_resolved']
            if data['is_resolved'] and not alert.resolution_time:
                alert.resolution_time = datetime.utcnow()
        if 'description' in data:
            alert.description = data['description']
        
        db.session.commit()
        
        return jsonify({
            'message': '告警更新成功',
            'alert': alert.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'更新告警失败: {str(e)}'}), 500

@alert_bp.route('/alerts/<int:alert_id>', methods=['DELETE'])
def delete_alert(alert_id):
    """删除告警"""
    try:
        alert = Alerts.query.get(alert_id)
        if not alert:
            return jsonify({'error': '告警不存在'}), 404
        
        db.session.delete(alert)
        db.session.commit()
        
        return jsonify({
            'message': '告警删除成功'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'删除告警失败: {str(e)}'}), 500