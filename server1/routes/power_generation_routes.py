from flask import Blueprint, request, jsonify
from models import db, PowerGeneration
from datetime import datetime

power_generation_bp = Blueprint('power_generation', __name__)

@power_generation_bp.route('/power-generation', methods=['POST'])
def create_power_generation():
    """创建发电量记录"""
    try:
        data = request.get_json()
        
        required_fields = ['date']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({'error': f'缺少必需字段: {field}'}), 400
        
        power_gen = PowerGeneration(
            date=datetime.strptime(data['date'], '%Y-%m-%d').date(),
            daily_power=data.get('daily_power'),
            monthly_power=data.get('monthly_power'),
            total_power=data.get('total_power')
        )
        
        db.session.add(power_gen)
        db.session.commit()
        
        return jsonify({
            'message': '发电量记录创建成功',
            'power_generation': power_gen.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'创建发电量记录失败: {str(e)}'}), 500

@power_generation_bp.route('/power-generation', methods=['GET'])
def get_power_generation():
    """获取发电量记录"""
    try:
        # 支持日期范围查询
        start_date = request.args.get('start_date')
        end_date = request.args.get('end_date')
        
        query = PowerGeneration.query
        
        if start_date:
            query = query.filter(PowerGeneration.date >= datetime.strptime(start_date, '%Y-%m-%d').date())
        if end_date:
            query = query.filter(PowerGeneration.date <= datetime.strptime(end_date, '%Y-%m-%d').date())
        
        power_records = query.order_by(PowerGeneration.date.desc()).all()
        
        return jsonify({
            'power_generation': [record.to_dict() for record in power_records],
            'count': len(power_records)
        }), 200
    except Exception as e:
        return jsonify({'error': f'获取发电量记录失败: {str(e)}'}), 500

@power_generation_bp.route('/power-generation/<int:record_id>', methods=['PUT'])
def update_power_generation(record_id):
    """更新发电量记录"""
    try:
        record = PowerGeneration.query.get(record_id)
        if not record:
            return jsonify({'error': '发电量记录不存在'}), 404
        
        data = request.get_json()
        
        if 'daily_power' in data:
            record.daily_power = data['daily_power']
        if 'monthly_power' in data:
            record.monthly_power = data['monthly_power']
        if 'total_power' in data:
            record.total_power = data['total_power']
        
        db.session.commit()
        
        return jsonify({
            'message': '发电量记录更新成功',
            'power_generation': record.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'更新发电量记录失败: {str(e)}'}), 500