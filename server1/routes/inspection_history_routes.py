from flask import Blueprint, request, jsonify, current_app
from models import db, InspectionHistory, ToDoList
from datetime import datetime
from sqlalchemy import and_, or_

inspection_history_bp = Blueprint('inspection_history', __name__)

@inspection_history_bp.route('/inspection-history', methods=['GET'])
def list_inspection_history():
    """获取巡检历史列表，可分页、可按设备过滤"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        device_id = request.args.get('device_id')

        query = InspectionHistory.query
        if device_id is not None:
            query = query.filter(InspectionHistory.device_id == device_id)

        pagination = query.order_by(InspectionHistory.inspection_time.desc()).paginate(page=page, per_page=per_page, error_out=False)

        data = [item.to_dict() for item in pagination.items]
        return jsonify({
            'success': True,
            'records': data,
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': pagination.total,
                'pages': pagination.pages,
                'has_next': pagination.has_next,
                'has_prev': pagination.has_prev
            }
        })
    except Exception as e:
        current_app.logger.error(f'获取巡检历史错误: {e}')
        return jsonify({'success': False, 'message': f'服务器错误: {e}'}), 500


@inspection_history_bp.route('/inspection-history/<int:record_id>', methods=['GET'])
def get_inspection_record(record_id):
    try:
        record = InspectionHistory.query.get(record_id)
        if not record:
            return jsonify({'success': False, 'message': '记录不存在'}), 404
        return jsonify({'success': True, 'record': record.to_dict()})
    except Exception as e:
        current_app.logger.error(f'获取巡检记录错误: {e}')
        return jsonify({'success': False, 'message': f'服务器错误: {e}'}), 500


@inspection_history_bp.route('/inspection-history', methods=['POST'])
def create_inspection_record():
    """创建巡检记录"""
    try:
        data = request.get_json() or {}
        required = ['device_id', 'inspector', 'inspection_time', 'status']
        for field in required:
            if field not in data:
                return jsonify({'success': False, 'message': f'缺少字段 {field}'}), 400

        inspection_time = datetime.fromisoformat(data['inspection_time']) if isinstance(data['inspection_time'], str) else data['inspection_time']

        record = InspectionHistory(
            device_id=data['device_id'],
            inspector=data['inspector'],
            inspection_time=inspection_time,
            status=data['status'],
            remarks=data.get('remarks')
        )
        db.session.add(record)
        db.session.commit()
        return jsonify({'success': True, 'message': '创建成功', 'record': record.to_dict()})
    except Exception as e:
        current_app.logger.error(f'创建巡检记录错误: {e}')
        return jsonify({'success': False, 'message': f'服务器错误: {e}'}), 500


@inspection_history_bp.route('/inspection-history/<int:record_id>', methods=['PUT'])
def update_inspection_record(record_id):
    try:
        record = InspectionHistory.query.get(record_id)
        if not record:
            return jsonify({'success': False, 'message': '记录不存在'}), 404
        data = request.get_json() or {}
        if 'device_id' in data:
            record.device_id = data['device_id']
        if 'inspector' in data:
            record.inspector = data['inspector']
        if 'inspection_time' in data:
            record.inspection_time = datetime.fromisoformat(data['inspection_time']) if isinstance(data['inspection_time'], str) else data['inspection_time']
        if 'status' in data:
            record.status = data['status']
        if 'remarks' in data:
            record.remarks = data['remarks']
        db.session.commit()
        return jsonify({'success': True, 'message': '更新成功', 'record': record.to_dict()})
    except Exception as e:
        current_app.logger.error(f'更新巡检记录错误: {e}')
        return jsonify({'success': False, 'message': f'服务器错误: {e}'}), 500


@inspection_history_bp.route('/inspection-history/<int:record_id>', methods=['DELETE'])
def delete_inspection_record(record_id):
    try:
        record = InspectionHistory.query.get(record_id)
        if not record:
            return jsonify({'success': False, 'message': '记录不存在'}), 404
        db.session.delete(record)
        db.session.commit()
        return jsonify({'success': True, 'message': '删除成功'})
    except Exception as e:
        current_app.logger.error(f'删除巡检记录错误: {e}')
        return jsonify({'success': False, 'message': f'服务器错误: {e}'}), 500 


@inspection_history_bp.route('/inspection-history/device/<string:device_id>', methods=['GET'])
def list_history_by_device(device_id):
    """根据风机编号(device_id)获取全部巡检历史，不分页"""
    try:
        records = (InspectionHistory.query
                   .filter(InspectionHistory.device_id == device_id)
                   .order_by(InspectionHistory.inspection_time.desc())
                   .all())
        return jsonify({'success': True, 'records': [r.to_dict() for r in records]})
    except Exception as e:
        current_app.logger.error(f'根据device_id获取历史错误: {e}')
        return jsonify({'success': False, 'message': f'服务器错误: {e}'}), 500 


@inspection_history_bp.route('/inspection-history/inspector/<string:inspector_name>', methods=['GET'])
def get_inspection_by_inspector(inspector_name):
    """根据巡检人员查询巡检历史"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        status = request.args.get('status')  # 可选的状态过滤
        start_date = request.args.get('start_date')  # 开始日期过滤
        end_date = request.args.get('end_date')  # 结束日期过滤

        # 构建查询条件
        query = InspectionHistory.query.filter(InspectionHistory.inspector == inspector_name)
        
        # 添加状态过滤
        if status:
            query = query.filter(InspectionHistory.status == status)
        
        # 添加日期范围过滤
        if start_date:
            start_dt = datetime.strptime(start_date, '%Y-%m-%d')
            query = query.filter(InspectionHistory.inspection_time >= start_dt)
        
        if end_date:
            end_dt = datetime.strptime(end_date, '%Y-%m-%d')
            # 包含结束日期的整天
            end_dt = end_dt.replace(hour=23, minute=59, second=59)
            query = query.filter(InspectionHistory.inspection_time <= end_dt)

        # 分页查询
        pagination = query.order_by(InspectionHistory.inspection_time.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )

        # 统计信息
        total_count = query.count()
        completed_count = query.filter(InspectionHistory.status == '已完成').count()
        pending_count = query.filter(InspectionHistory.status == '进行中').count()

        data = [item.to_dict() for item in pagination.items]
        
        return jsonify({
            'success': True,
            'inspector': inspector_name,
            'records': data,
            'statistics': {
                'total_count': total_count,
                'completed_count': completed_count,
                'pending_count': pending_count,
                'completion_rate': round(completed_count / total_count * 100, 2) if total_count > 0 else 0
            },
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': pagination.total,
                'pages': pagination.pages,
                'has_next': pagination.has_next,
                'has_prev': pagination.has_prev
            }
        })
    except Exception as e:
        current_app.logger.error(f'按巡检人员查询历史错误: {e}')
        return jsonify({'success': False, 'message': f'服务器错误: {e}'}), 500


@inspection_history_bp.route('/inspection-tasks/inspector/<string:inspector_name>', methods=['GET'])
def get_inspection_tasks_by_inspector(inspector_name):
    """根据巡检人员查询待办巡检任务"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        status = request.args.get('status', '待处理')  # 默认查询待处理任务
        urgency = request.args.get('urgency')  # 紧急程度过滤
        device_id = request.args.get('device_id')  # 设备过滤

        # 构建查询条件
        query = ToDoList.query.filter(
            and_(
                ToDoList.assignee == inspector_name,
                ToDoList.task_type == '设备巡检'
            )
        )
        
        # 添加状态过滤
        if status != 'all':
            query = query.filter(ToDoList.status == status)
        
        # 添加设备过滤
        if device_id:
            query = query.filter(ToDoList.turbine_id == device_id)

        # 分页查询
        pagination = query.order_by(ToDoList.due_date.asc(), ToDoList.create_time.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )

        # 统计信息
        total_tasks = ToDoList.query.filter(
            and_(
                ToDoList.assignee == inspector_name,
                ToDoList.task_type == '设备巡检'
            )
        ).count()
        
        pending_tasks = ToDoList.query.filter(
            and_(
                ToDoList.assignee == inspector_name,
                ToDoList.task_type == '设备巡检',
                ToDoList.status == '待处理'
            )
        ).count()
        
        completed_tasks = ToDoList.query.filter(
            and_(
                ToDoList.assignee == inspector_name,
                ToDoList.task_type == '设备巡检',
                ToDoList.status == '已完成'
            )
        ).count()

        # 过期任务统计
        from datetime import date
        overdue_tasks = ToDoList.query.filter(
            and_(
                ToDoList.assignee == inspector_name,
                ToDoList.task_type == '设备巡检',
                ToDoList.status == '待处理',
                ToDoList.due_date < date.today()
            )
        ).count()

        data = [item.to_dict() for item in pagination.items]
        
        return jsonify({
            'success': True,
            'inspector': inspector_name,
            'tasks': data,
            'statistics': {
                'total_tasks': total_tasks,
                'pending_tasks': pending_tasks,
                'completed_tasks': completed_tasks,
                'overdue_tasks': overdue_tasks,
                'completion_rate': round(completed_tasks / total_tasks * 100, 2) if total_tasks > 0 else 0
            },
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': pagination.total,
                'pages': pagination.pages,
                'has_next': pagination.has_next,
                'has_prev': pagination.has_prev
            }
        })
    except Exception as e:
        current_app.logger.error(f'按巡检人员查询任务错误: {e}')
        return jsonify({'success': False, 'message': f'服务器错误: {e}'}), 500


@inspection_history_bp.route('/inspection-dashboard/inspector/<string:inspector_name>', methods=['GET'])
def get_inspector_dashboard(inspector_name):
    """获取巡检人员的工作台仪表板数据"""
    try:
        from datetime import date, timedelta
        
        # 今日任务
        today = date.today()
        today_tasks = ToDoList.query.filter(
            and_(
                ToDoList.assignee == inspector_name,
                ToDoList.task_type == '设备巡检',
                ToDoList.due_date == today
            )
        ).all()

        # 本周任务
        week_start = today - timedelta(days=today.weekday())
        week_end = week_start + timedelta(days=6)
        week_tasks = ToDoList.query.filter(
            and_(
                ToDoList.assignee == inspector_name,
                ToDoList.task_type == '设备巡检',
                ToDoList.due_date >= week_start,
                ToDoList.due_date <= week_end
            )
        ).all()

        # 过期任务
        overdue_tasks = ToDoList.query.filter(
            and_(
                ToDoList.assignee == inspector_name,
                ToDoList.task_type == '设备巡检',
                ToDoList.status == '待处理',
                ToDoList.due_date < today
            )
        ).all()

        # 最近完成的巡检
        recent_inspections = InspectionHistory.query.filter(
            InspectionHistory.inspector == inspector_name
        ).order_by(InspectionHistory.inspection_time.desc()).limit(5).all()

        # 统计数据
        total_completed = InspectionHistory.query.filter(
            and_(
                InspectionHistory.inspector == inspector_name,
                InspectionHistory.status == '已完成'
            )
        ).count()

        total_pending = ToDoList.query.filter(
            and_(
                ToDoList.assignee == inspector_name,
                ToDoList.task_type == '设备巡检',
                ToDoList.status == '待处理'
            )
        ).count()

        return jsonify({
            'success': True,
            'inspector': inspector_name,
            'dashboard': {
                'today_tasks': [task.to_dict() for task in today_tasks],
                'week_tasks': [task.to_dict() for task in week_tasks],
                'overdue_tasks': [task.to_dict() for task in overdue_tasks],
                'recent_inspections': [inspection.to_dict() for inspection in recent_inspections],
                'statistics': {
                    'today_task_count': len(today_tasks),
                    'week_task_count': len(week_tasks),
                    'overdue_count': len(overdue_tasks),
                    'total_completed': total_completed,
                    'total_pending': total_pending
                }
            }
        })
    except Exception as e:
        current_app.logger.error(f'获取巡检人员仪表板错误: {e}')
        return jsonify({'success': False, 'message': f'服务器错误: {e}'}), 500


@inspection_history_bp.route('/inspectors', methods=['GET'])
def list_inspectors():
    """获取所有巡检人员列表"""
    try:
        # 从巡检历史中获取巡检人员
        history_inspectors = db.session.query(InspectionHistory.inspector).distinct().all()
        
        # 从待办任务中获取巡检人员
        task_inspectors = db.session.query(ToDoList.assignee).filter(
            ToDoList.task_type == '设备巡检'
        ).distinct().all()
        
        # 合并并去重
        all_inspectors = set()
        for inspector in history_inspectors:
            all_inspectors.add(inspector[0])
        
        for inspector in task_inspectors:
            all_inspectors.add(inspector[0])
        
        inspectors_list = []
        for inspector_name in sorted(all_inspectors):
            # 统计每个巡检人员的工作量
            completed_count = InspectionHistory.query.filter(
                and_(
                    InspectionHistory.inspector == inspector_name,
                    InspectionHistory.status == '已完成'
                )
            ).count()
            
            pending_count = ToDoList.query.filter(
                and_(
                    ToDoList.assignee == inspector_name,
                    ToDoList.task_type == '设备巡检',
                    ToDoList.status == '待处理'
                )
            ).count()
            
            inspectors_list.append({
                'name': inspector_name,
                'completed_inspections': completed_count,
                'pending_tasks': pending_count,
                'total_workload': completed_count + pending_count
            })
        
        return jsonify({
            'success': True,
            'inspectors': inspectors_list,
            'total_count': len(inspectors_list)
        })
    except Exception as e:
        current_app.logger.error(f'获取巡检人员列表错误: {e}')
        return jsonify({'success': False, 'message': f'服务器错误: {e}'}), 500 