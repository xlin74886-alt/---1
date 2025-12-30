from flask import Blueprint, request, jsonify
from models import db, TurbineInfo
from datetime import datetime

turbine_bp = Blueprint('turbine', __name__)

@turbine_bp.route('/turbines', methods=['POST'])
def create_turbine():
    """创建风机基础信息"""
    try:
        data = request.get_json()
        
        # 验证必需字段
        required_fields = ['turbine_id']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({'error': f'缺少必需字段: {field}'}), 400
        
        # 检查风机编号是否已存在
        existing_turbine = TurbineInfo.query.get(data['turbine_id'])
        if existing_turbine:
            return jsonify({'error': '风机编号已存在'}), 400
        
        turbine = TurbineInfo(
            turbine_id=data['turbine_id'],
            model=data.get('model'),
            capacity=data.get('capacity'),
            installation_date=datetime.strptime(data['installation_date'], '%Y-%m-%d').date() if data.get('installation_date') else None,
            location=data.get('location'),
            manufacturer=data.get('manufacturer')
        )
        
        db.session.add(turbine)
        db.session.commit()
        
        return jsonify({
            'message': '风机信息创建成功',
            'turbine': turbine.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'创建风机信息失败: {str(e)}'}), 500

@turbine_bp.route('/turbines', methods=['GET'])
def get_turbines():
    """获取所有风机基础信息"""
    try:
        turbines = TurbineInfo.query.all()
        return jsonify({
            'turbines': [turbine.to_dict() for turbine in turbines],
            'count': len(turbines)
        }), 200
    except Exception as e:
        return jsonify({'error': f'获取风机列表失败: {str(e)}'}), 500

@turbine_bp.route('/turbines/<turbine_id>', methods=['GET'])
def get_turbine(turbine_id):
    """根据ID获取风机信息"""
    try:
        turbine = TurbineInfo.query.get(turbine_id)
        if not turbine:
            return jsonify({'error': '风机不存在'}), 404
        
        return jsonify({'turbine': turbine.to_dict()}), 200
    except Exception as e:
        return jsonify({'error': f'获取风机信息失败: {str(e)}'}), 500

@turbine_bp.route('/turbines/<turbine_id>', methods=['PUT'])
def update_turbine(turbine_id):
    """更新风机信息"""
    try:
        turbine = TurbineInfo.query.get(turbine_id)
        if not turbine:
            return jsonify({'error': '风机不存在'}), 404
        
        data = request.get_json()
        
        if 'model' in data:
            turbine.model = data['model']
        if 'capacity' in data:
            turbine.capacity = data['capacity']
        if 'installation_date' in data:
            turbine.installation_date = datetime.strptime(data['installation_date'], '%Y-%m-%d').date() if data['installation_date'] else None
        if 'location' in data:
            turbine.location = data['location']
        if 'manufacturer' in data:
            turbine.manufacturer = data['manufacturer']
        
        db.session.commit()
        
        return jsonify({
            'message': '风机信息更新成功',
            'turbine': turbine.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'更新风机信息失败: {str(e)}'}), 500

@turbine_bp.route('/turbines/<turbine_id>', methods=['DELETE'])
def delete_turbine(turbine_id):
    """删除风机信息"""
    try:
        turbine = TurbineInfo.query.get(turbine_id)
        if not turbine:
            return jsonify({'error': '风机不存在'}), 404
        
        db.session.delete(turbine)
        db.session.commit()
        
        return jsonify({'message': '风机信息删除成功'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'删除风机信息失败: {str(e)}'}), 500