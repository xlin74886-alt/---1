from flask import Blueprint, request, jsonify, current_app
from models import db, WindTurbine
from datetime import datetime

ai_xunjian_bp = Blueprint('ai_xunjian', __name__)

@ai_xunjian_bp.route('/ai-xunjian', methods=['POST'])
def add_turbine():
    """新增风机信息"""
    try:
        data = request.get_json() or {}
        required = ['turbine_id', 'longitude', 'latitude', 'last_inspection', 'failure_rate']
        for field in required:
            if field not in data:
                return jsonify({'success': False, 'message': f'缺少字段 {field}'}), 400
        
        # 检查风机编号是否已存在
        if WindTurbine.query.get(data['turbine_id']):
            return jsonify({'success': False, 'message': '风机编号已存在'}), 409
        
        turbine = WindTurbine(
            turbine_id=data['turbine_id'],
            longitude=data['longitude'],
            latitude=data['latitude'],
            last_inspection=datetime.strptime(data['last_inspection'], '%Y-%m-%d').date(),
            inspection_difficulty=data.get('inspection_difficulty', '中'),
            failure_rate=data['failure_rate']
        )
        db.session.add(turbine)
        db.session.commit()
        return jsonify({'success': True, 'message': '新增风机成功', 'turbine': turbine.to_dict()})

    except Exception as e:
        current_app.logger.error(f'新增风机错误: {e}')
        return jsonify({'success': False, 'message': f'服务器错误: {e}'}), 500


@ai_xunjian_bp.route('/ai-xunjian/<string:turbine_id>', methods=['PUT'])
def update_turbine(turbine_id):
    """更新风机信息"""
    try:
        turbine = WindTurbine.query.get(turbine_id)
        if not turbine:
            return jsonify({'success': False, 'message': '风机不存在'}), 404
        
        data = request.get_json() or {}
        
        if 'longitude' in data:
            turbine.longitude = data['longitude']
        if 'latitude' in data:
            turbine.latitude = data['latitude']
        if 'last_inspection' in data:
            turbine.last_inspection = datetime.strptime(data['last_inspection'], '%Y-%m-%d').date()
        if 'inspection_difficulty' in data:
            turbine.inspection_difficulty = data['inspection_difficulty']
        if 'failure_rate' in data:
            turbine.failure_rate = data['failure_rate']
            
        db.session.commit()
        return jsonify({'success': True, 'message': '更新风机成功', 'turbine': turbine.to_dict()})

    except Exception as e:
        current_app.logger.error(f'更新风机错误: {e}')
        return jsonify({'success': False, 'message': f'服务器错误: {e}'}), 500 

@ai_xunjian_bp.route('/ai-xunjian/last-inspection/<string:turbine_id>', methods=['PUT'])
def update_last_inspection(turbine_id):
    """只更新指定风机的上次巡检日期"""
    try:
        turbine = WindTurbine.query.get(turbine_id)
        if not turbine:
            return jsonify({'success': False, 'message': '风机不存在'}), 404
        
        data = request.get_json() or {}
        if 'last_inspection' not in data:
            return jsonify({'success': False, 'message': '缺少 last_inspection 字段'}), 400
        
        turbine.last_inspection = datetime.strptime(data['last_inspection'], '%Y-%m-%d').date()
        db.session.commit()
        return jsonify({'success': True, 'message': '更新上次巡检日期成功', 'turbine': turbine.to_dict()})
        
    except ValueError:
        return jsonify({'success': False, 'message': '日期格式错误，应为 YYYY-MM-DD'}), 400
    except Exception as e:
        current_app.logger.error(f'更新上次巡检日期错误: {e}')
        return jsonify({'success': False, 'message': f'服务器错误: {e}'}), 500 