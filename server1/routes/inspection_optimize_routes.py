from flask import Blueprint, request, jsonify, current_app
from datetime import datetime, timedelta
from models import db, ToDoList

inspection_bp = Blueprint('inspection_optimize', __name__)

@inspection_bp.route('/inspection/optimize', methods=['POST'])
def optimize_inspection():
    """一键巡优：根据历史巡检记录为指定风机规划下一次巡检日期"""
    try:
        data = request.get_json() or {}
        turbine_id = data.get('turbine_id')
        if not turbine_id:
            return jsonify({'success': False, 'message': '缺少 turbine_id'}), 400

        # 查询该风机最近一次巡检任务
        last_task = (
            ToDoList.query
            .filter_by(turbine_id=turbine_id, task_type='设备巡检')
            .order_by(ToDoList.due_date.desc())
            .first()
        )

        # 默认周期 30 天
        default_cycle = 30
        next_date = datetime.utcnow().date() + timedelta(days=default_cycle)

        if last_task and last_task.due_date:
            # 在最近巡检 due_date 基础上顺延
            next_date = last_task.due_date + timedelta(days=default_cycle)

        # 创建新的巡检任务
        new_task = ToDoList(
            turbine_id=turbine_id,
            task_type='设备巡检',
            task_content='自动生成的定期巡检任务',
            assignee='待分配',
            due_date=next_date,
            status='待处理'
        )
        db.session.add(new_task)
        db.session.commit()

        return jsonify({
            'success': True,
            'message': '巡检计划已生成',
            'next_inspection_date': next_date.isoformat(),
            'task_id': new_task.id
        })

    except Exception as e:
        current_app.logger.error(f'巡优接口错误: {e}')
        return jsonify({'success': False, 'message': f'服务器错误: {e}'}), 500 