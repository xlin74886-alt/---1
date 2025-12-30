from flask import Blueprint, request, jsonify
from models import db, WorkOrder
from datetime import datetime
import re

work_order_bp = Blueprint('work_order', __name__)

def generate_work_order_id():
    """生成工单ID"""
    # 获取当前最大的工单ID
    last_order = WorkOrder.query.order_by(WorkOrder.id.desc()).first()
    if last_order:
        # 从最后一个工单ID中提取数字部分
        match = re.search(r'WO(\d+)', last_order.id)
        if match:
            next_num = int(match.group(1)) + 1
            return f"WO{next_num:03d}"
    return "WO001"

@work_order_bp.route('/work-orders', methods=['GET'])
def get_work_orders():
    """获取所有工单"""
    try:
        # 获取查询参数
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 10, type=int)
        status = request.args.get('status')
        priority = request.args.get('priority')
        wind_turbine_id = request.args.get('wind_turbine_id')
        assigned_to = request.args.get('assigned_to')
        
        # 构建查询
        query = WorkOrder.query
        
        # 添加过滤条件
        if status:
            query = query.filter(WorkOrder.status == status)
        if priority:
            query = query.filter(WorkOrder.priority == priority)
        if wind_turbine_id:
            query = query.filter(WorkOrder.wind_turbine_id == wind_turbine_id)
        if assigned_to:
            query = query.filter(WorkOrder.assigned_to == assigned_to)
        
        # 按创建时间倒序排列
        query = query.order_by(WorkOrder.updated_at.desc())
        
        # 分页
        pagination = query.paginate(
            page=page, 
            per_page=per_page, 
            error_out=False
        )
        
        work_orders = [order.to_dict() for order in pagination.items]
        
        return jsonify({
            'success': True,
            'work_orders': work_orders,
            'total': pagination.total,
            'pages': pagination.pages,
            'current_page': page,
            'per_page': per_page
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'获取工单列表失败: {str(e)}'
        }), 500

@work_order_bp.route('/work-orders/<string:work_order_id>', methods=['GET'])
def get_work_order(work_order_id):
    """根据ID获取工单"""
    try:
        work_order = WorkOrder.query.get(work_order_id)
        if not work_order:
            return jsonify({
                'success': False,
                'message': '工单不存在'
            }), 404
        
        return jsonify({
            'success': True,
            'work_order': work_order.to_dict()
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'获取工单失败: {str(e)}'
        }), 500

@work_order_bp.route('/work-orders', methods=['POST'])
def create_work_order():
    """创建新工单"""
    try:
        data = request.get_json()
        
        # 验证必需字段
        required_fields = ['title', 'type', 'wind_turbine_id', 'reported_by']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({
                    'success': False,
                    'message': f'缺少必需字段: {field}'
                }), 400
        
        # 生成工单ID
        work_order_id = generate_work_order_id()
        
        # 创建工单
        work_order = WorkOrder(
            id=work_order_id,
            title=data['title'],
            description=data.get('description'),
            type=data['type'],
            priority=data.get('priority', 'medium'),
            status=data.get('status', 'pending'),
            wind_turbine_id=data['wind_turbine_id'],
            location=data.get('location'),
            reported_by=data['reported_by'],
            created_at=data.get('created_at', datetime.now().strftime('%Y-%m-%d %H:%M:%S')),
            estimated_hours=data.get('estimated_hours'),
            assigned_to=data.get('assigned_to'),
            assigned_team=data.get('assigned_team'),
            progress=data.get('progress', 0)
        )
        
        db.session.add(work_order)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': '工单创建成功',
            'work_order': work_order.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'创建工单失败: {str(e)}'
        }), 500

@work_order_bp.route('/work-orders/<string:work_order_id>', methods=['PUT'])
def update_work_order(work_order_id):
    """更新工单"""
    try:
        work_order = WorkOrder.query.get(work_order_id)
        if not work_order:
            return jsonify({
                'success': False,
                'message': '工单不存在'
            }), 404
        
        data = request.get_json()
        
        # 更新字段
        if 'title' in data:
            work_order.title = data['title']
        if 'description' in data:
            work_order.description = data['description']
        if 'type' in data:
            work_order.type = data['type']
        if 'priority' in data:
            work_order.priority = data['priority']
        if 'status' in data:
            work_order.status = data['status']
        if 'wind_turbine_id' in data:
            work_order.wind_turbine_id = data['wind_turbine_id']
        if 'location' in data:
            work_order.location = data['location']
        if 'reported_by' in data:
            work_order.reported_by = data['reported_by']
        if 'estimated_hours' in data:
            work_order.estimated_hours = data['estimated_hours']
        if 'assigned_to' in data:
            work_order.assigned_to = data['assigned_to']
        if 'assigned_team' in data:
            work_order.assigned_team = data['assigned_team']
        if 'progress' in data:
            work_order.progress = data['progress']
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': '工单更新成功',
            'work_order': work_order.to_dict()
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'更新工单失败: {str(e)}'
        }), 500

@work_order_bp.route('/work-orders/<string:work_order_id>', methods=['DELETE'])
def delete_work_order(work_order_id):
    """删除工单"""
    try:
        work_order = WorkOrder.query.get(work_order_id)
        if not work_order:
            return jsonify({
                'success': False,
                'message': '工单不存在'
            }), 404
        
        db.session.delete(work_order)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': '工单删除成功'
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'删除工单失败: {str(e)}'
        }), 500

@work_order_bp.route('/work-orders/<string:work_order_id>/assign', methods=['PUT'])
def assign_work_order(work_order_id):
    """分配工单"""
    try:
        work_order = WorkOrder.query.get(work_order_id)
        if not work_order:
            return jsonify({
                'success': False,
                'message': '工单不存在'
            }), 404
        
        data = request.get_json()
        
        # 更新分配信息
        if 'assigned_to' in data:
            work_order.assigned_to = data['assigned_to']
        if 'assigned_team' in data:
            work_order.assigned_team = data['assigned_team']
        
        # 如果工单状态是待处理，自动更新为进行中
        if work_order.status == 'pending':
            work_order.status = 'in-progress'
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': '工单分配成功',
            'work_order': work_order.to_dict()
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'分配工单失败: {str(e)}'
        }), 500

@work_order_bp.route('/work-orders/<string:work_order_id>/progress', methods=['PUT'])
def update_work_order_progress(work_order_id):
    """更新工单进度"""
    try:
        work_order = WorkOrder.query.get(work_order_id)
        if not work_order:
            return jsonify({
                'success': False,
                'message': '工单不存在'
            }), 404
        
        data = request.get_json()
        
        if 'progress' not in data:
            return jsonify({
                'success': False,
                'message': '缺少进度参数'
            }), 400
        
        progress = data['progress']
        if not isinstance(progress, int) or progress < 0 or progress > 100:
            return jsonify({
                'success': False,
                'message': '进度值必须是0-100之间的整数'
            }), 400
        
        work_order.progress = progress
        
        # 根据进度自动更新状态
        if progress == 0:
            work_order.status = 'pending'
        elif progress == 100:
            work_order.status = 'completed'
        else:
            work_order.status = 'in-progress'
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': '工单进度更新成功',
            'work_order': work_order.to_dict()
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'更新工单进度失败: {str(e)}'
        }), 500

@work_order_bp.route('/work-orders/statistics', methods=['GET'])
def get_work_order_statistics():
    """获取工单统计信息"""
    try:
        # 按状态统计
        status_stats = db.session.query(
            WorkOrder.status,
            db.func.count(WorkOrder.id).label('count')
        ).group_by(WorkOrder.status).all()
        
        # 按优先级统计
        priority_stats = db.session.query(
            WorkOrder.priority,
            db.func.count(WorkOrder.id).label('count')
        ).group_by(WorkOrder.priority).all()
        
        # 按类型统计
        type_stats = db.session.query(
            WorkOrder.type,
            db.func.count(WorkOrder.id).label('count')
        ).group_by(WorkOrder.type).all()
        
        return jsonify({
            'success': True,
            'statistics': {
                'status': {stat.status: stat.count for stat in status_stats},
                'priority': {stat.priority: stat.count for stat in priority_stats},
                'type': {stat.type: stat.count for stat in type_stats}
            }
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'获取统计信息失败: {str(e)}'
        }), 500 