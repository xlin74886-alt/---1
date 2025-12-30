from flask import Blueprint, request, jsonify
from models import db, ToDoList
from datetime import datetime

todo_bp = Blueprint('todo', __name__)

@todo_bp.route('/todos', methods=['POST'])
def create_todo():
    """创建待办事项"""
    try:
        data = request.get_json()
        
        required_fields = ['task_type', 'task_content', 'assignee']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({'error': f'缺少必需字段: {field}'}), 400
        
        todo = ToDoList(
            turbine_id=data.get('turbine_id'),
            task_type=data['task_type'],
            task_content=data['task_content'],
            assignee=data['assignee'],
            due_date=datetime.strptime(data['due_date'], '%Y-%m-%d').date() if data.get('due_date') else None,
            status=data.get('status', '待处理')
        )
        
        db.session.add(todo)
        db.session.commit()
        
        return jsonify({
            'message': '待办事项创建成功',
            'todo': todo.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'创建待办事项失败: {str(e)}'}), 500

@todo_bp.route('/todos', methods=['GET'])
def get_todos():
    """获取待办事项列表"""
    try:
        assignee = request.args.get('assignee')
        status = request.args.get('status')
        task_type = request.args.get('task_type')
        turbine_id = request.args.get('turbine_id')
        
        query = ToDoList.query
        
        if assignee:
            query = query.filter(ToDoList.assignee == assignee)
        if status:
            query = query.filter(ToDoList.status == status)
        if task_type:
            query = query.filter(ToDoList.task_type == task_type)
        if turbine_id:
            query = query.filter(ToDoList.turbine_id == turbine_id)
        
        todos = query.order_by(ToDoList.create_time.desc()).all()
        
        return jsonify({
            'todos': [todo.to_dict() for todo in todos],
            'count': len(todos)
        }), 200
    except Exception as e:
        return jsonify({'error': f'获取待办事项列表失败: {str(e)}'}), 500

@todo_bp.route('/todos/<int:todo_id>', methods=['PUT'])
def update_todo(todo_id):
    """更新待办事项"""
    try:
        todo = ToDoList.query.get(todo_id)
        if not todo:
            return jsonify({'error': '待办事项不存在'}), 404
        
        data = request.get_json()
        
        if 'task_type' in data:
            todo.task_type = data['task_type']
        if 'task_content' in data:
            todo.task_content = data['task_content']
        if 'assignee' in data:
            todo.assignee = data['assignee']
        if 'turbine_id' in data:
            todo.turbine_id = data['turbine_id']
        if 'due_date' in data:
            todo.due_date = datetime.strptime(data['due_date'], '%Y-%m-%d').date() if data['due_date'] else None
        if 'status' in data:
            todo.status = data['status']
        
        db.session.commit()
        
        return jsonify({
            'message': '待办事项更新成功',
            'todo': todo.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'更新待办事项失败: {str(e)}'}), 500

@todo_bp.route('/todos/<int:todo_id>', methods=['DELETE'])
def delete_todo(todo_id):
    """删除待办事项"""
    try:
        todo = ToDoList.query.get(todo_id)
        if not todo:
            return jsonify({'error': '待办事项不存在'}), 404
        
        db.session.delete(todo)
        db.session.commit()
        
        return jsonify({'message': '待办事项删除成功'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'删除待办事项失败: {str(e)}'}), 500