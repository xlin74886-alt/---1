from flask import Blueprint, request, jsonify
from models import db, Notification
from datetime import datetime

notification_bp = Blueprint('notification', __name__)

@notification_bp.route('/notifications', methods=['GET'])
def get_notifications():
    """获取公告列表，支持分页和条件筛选"""
    try:
        type_ = request.args.get('type')
        author = request.args.get('author')
        page = int(request.args.get('page', 1))
        per_page = int(request.args.get('per_page', 10))
        query = Notification.query
        if type_:
            query = query.filter(Notification.type == type_)
        if author:
            query = query.filter(Notification.author == author)
        pagination = query.order_by(Notification.date.desc()).paginate(page=page, per_page=per_page, error_out=False)
        notifications = pagination.items
        return jsonify({
            'notifications': [n.to_dict() for n in notifications],
            'count': pagination.total,
            'page': page,
            'per_page': per_page,
            'pages': pagination.pages
        }), 200
    except Exception as e:
        return jsonify({'error': f'获取公告列表失败: {str(e)}'}), 500

@notification_bp.route('/notifications', methods=['POST'])
def add_notification():
    """新增公告"""
    try:
        data = request.get_json()
        required_fields = ['title', 'content']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({'error': f'缺少必需字段: {field}'}), 400
        title = data['title']
        content = data['content']
        author = data.get('author', None)
        type_ = data.get('type', '普通')
        date_str = data.get('date')
        if date_str:
            try:
                date = datetime.strptime(date_str, '%Y-%m-%d %H:%M:%S')
            except Exception:
                return jsonify({'error': '日期格式应为YYYY-MM-DD HH:MM:SS'}), 400
        else:
            date = datetime.now()
        notification = Notification(
            title=title,
            content=content,
            date=date,
            author=author,
            type=type_
        )
        db.session.add(notification)
        db.session.commit()
        return jsonify({
            'message': '公告发布成功',
            'notification': notification.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'发布公告失败: {str(e)}'}), 500

@notification_bp.route('/notifications/<int:notification_id>', methods=['PUT'])
def update_notification(notification_id):
    """修改公告"""
    try:
        notification = Notification.query.get(notification_id)
        if not notification:
            return jsonify({'error': '公告不存在'}), 404
        data = request.get_json()
        if 'title' in data:
            notification.title = data['title']
        if 'content' in data:
            notification.content = data['content']
        if 'author' in data:
            notification.author = data['author']
        if 'type' in data:
            notification.type = data['type']
        if 'date' in data:
            try:
                notification.date = datetime.strptime(data['date'], '%Y-%m-%d %H:%M:%S')
            except Exception:
                return jsonify({'error': '日期格式应为YYYY-MM-DD HH:MM:SS'}), 400
        db.session.commit()
        return jsonify({'message': '公告更新成功', 'notification': notification.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'更新公告失败: {str(e)}'}), 500

@notification_bp.route('/notifications/<int:notification_id>', methods=['DELETE'])
def delete_notification(notification_id):
    """删除公告"""
    try:
        notification = Notification.query.get(notification_id)
        if not notification:
            return jsonify({'error': '公告不存在'}), 404
        db.session.delete(notification)
        db.session.commit()
        return jsonify({'message': '公告删除成功'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'删除公告失败: {str(e)}'}), 500 