from flask import Blueprint, request, jsonify
from models import db, TurbineInfo, WindTurbineStatus, Alerts
from datetime import datetime

turbine_control_bp = Blueprint('turbine_control', __name__)

@turbine_control_bp.route('/turbine-status/control', methods=['POST'])
def control_turbine():
    """控制风机状态"""
    try:
        data = request.get_json()
        
        # 验证请求数据
        if not data or 'turbine_id' not in data or 'action' not in data:
            return jsonify({'error': '缺少必需的参数: turbine_id 和 action'}), 400
        
        turbine_id = data['turbine_id']
        action = data['action']
        
        # 验证风机是否存在
        turbine = TurbineInfo.query.get(turbine_id)
        if not turbine:
            return jsonify({'error': f'风机 {turbine_id} 不存在'}), 404
        
        # 定义动作到状态的映射
        action_status_map = {
            'start': '并网发电',
            'stop': '停机维护',
            'standby': '待机状态',
            'fault': '故障'
        }
        
        if action not in action_status_map:
            return jsonify({'error': f'无效的动作: {action}. 支持的动作: start, stop, standby, fault'}), 400
        
        new_status = action_status_map[action]
        
        # 查找现有状态记录，如果不存在则创建新记录
        status_record = WindTurbineStatus.query.filter_by(turbine_id=turbine_id).first()
        
        if status_record:
            # 更新现有记录
            status_record.status = new_status
            status_record.last_updated = datetime.now()
        else:
            # 创建新的状态记录
            status_record = WindTurbineStatus(
                turbine_id=turbine_id,
                status=new_status,
                last_updated=datetime.now()
            )
            db.session.add(status_record)
        
        # 如果是启动操作，清除相关告警
        if action == 'start':
            unresolved_alerts = Alerts.query.filter_by(
                turbine_id=turbine_id,
                is_resolved=False
            ).all()
            
            for alert in unresolved_alerts:
                alert.is_resolved = True
                alert.resolution_time = datetime.utcnow()
        
        db.session.commit()
        
        return jsonify({
            'message': f'风机 {turbine_id} {action} 操作成功',
            'turbine_id': turbine_id,
            'action': action,
            'new_status': new_status,
            'timestamp': status_record.last_updated.isoformat()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'控制风机失败: {str(e)}'}), 500

@turbine_control_bp.route('/turbine-status/latest/<int:turbine_id>', methods=['GET'])
def get_latest_turbine_status(turbine_id):
    """获取风机最新状态"""
    try:
        # 验证风机是否存在
        turbine = TurbineInfo.query.get(turbine_id)
        if not turbine:
            return jsonify({'error': f'风机 {turbine_id} 不存在'}), 404
        
        # 获取最新状态记录
        latest_status = WindTurbineStatus.query.filter_by(
            turbine_id=turbine_id
        ).order_by(WindTurbineStatus.last_updated.desc()).first()
        
        if not latest_status:
            return jsonify({
                'turbine_id': turbine_id,
                'status': '未知',
                'message': '暂无状态记录'
            }), 200
        
        return jsonify({
            'turbine_id': turbine_id,
            'status': latest_status.to_dict()
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'获取风机状态失败: {str(e)}'}), 500