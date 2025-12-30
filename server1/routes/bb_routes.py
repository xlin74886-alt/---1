from flask import Blueprint, request, jsonify, current_app
from models import db, BB
from datetime import datetime
from werkzeug.utils import secure_filename
import os
from utils.ecs_uploader import upload_file_to_ecs, delete_file_from_ecs

bb_bp = Blueprint('bb_bp', __name__)

ALLOWED_EXTENSIONS = {'txt', 'pdf', 'png', 'jpg', 'jpeg', 'gif', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'zip', 'rar', '7z', 'md', 'csv'}
MAX_FILE_SIZE = 50 * 1024 * 1024

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

# 上传并创建
@bb_bp.route('/api/bb/upload', methods=['POST'])
def upload_bb():
    if 'file' not in request.files:
        return jsonify({'success': False, 'message': '没有选择文件'}), 400
    file = request.files['file']
    if file.filename == '':
        return jsonify({'success': False, 'message': '文件名不能为空'}), 400
    if not allowed_file(file.filename):
        return jsonify({'success': False, 'message': '不支持的文件类型'}), 400

    title = request.form.get('title')
    if not title:
        return jsonify({'success': False, 'message': '标题不能为空'}), 400
    file_type = request.form.get('file_type')
    description = request.form.get('description')
    uploader_name = request.form.get('uploader_name', '未知用户')  # 添加上传人信息

    # 生成唯一文件名
    original_filename = file.filename
    safe_part = secure_filename(original_filename)
    timestamp = datetime.now().strftime('%Y%m%d_%H%M%S_')
    unique_filename = f"{timestamp}{safe_part}"

    # 检查文件大小
    file.seek(0, os.SEEK_END)
    file_size = file.tell()
    file.seek(0)
    if file_size > MAX_FILE_SIZE:
        return jsonify({'success': False, 'message': f'文件大小超过限制 ({MAX_FILE_SIZE // (1024*1024)}MB)'}), 400

    # 临时保存
    temp_dir = os.path.join(current_app.root_path, 'temp_uploads')
    os.makedirs(temp_dir, exist_ok=True)
    temp_path = os.path.join(temp_dir, unique_filename)
    file.save(temp_path)

    try:
        # 上传到ECS的 'bb' 文件夹
        success, remote_url, error_msg = upload_file_to_ecs(temp_path, unique_filename, subfolder='bb')
        if not success:
            return jsonify({'success': False, 'message': f'文件上传至云服务器失败: {error_msg}'}), 500

        # 创建数据库记录
        new_record = BB(
            title=title,
            url=remote_url,
            file_type=file_type,
            description=description,
            uploader_name=uploader_name  # 添加上传人信息
        )
        db.session.add(new_record)
        db.session.commit()
        return jsonify({'success': True, 'message': '报表上传并创建成功', 'data': new_record.to_dict()}), 201
    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)

# 查询所有
@bb_bp.route('/api/bb', methods=['GET'])
def get_bb_list():
    records = BB.query.order_by(BB.created_at.desc()).all()
    return jsonify({'success': True, 'data': [r.to_dict() for r in records]})

# 查询单个
@bb_bp.route('/api/bb/<int:record_id>', methods=['GET'])
def get_bb(record_id):
    record = BB.query.get(record_id)
    if not record:
        return jsonify({'success': False, 'message': '报表不存在'}), 404
    return jsonify({'success': True, 'data': record.to_dict()})

# 更新
@bb_bp.route('/api/bb/<int:record_id>', methods=['PUT'])
def update_bb(record_id):
    record = BB.query.get(record_id)
    if not record:
        return jsonify({'success': False, 'message': '报表不存在'}), 404
    data = request.get_json()
    if not data:
        return jsonify({'success': False, 'message': '请求体不能为空'}), 400
    for field in ['title', 'url', 'file_type', 'description', 'uploader_name']:  # 添加上传人字段
        if field in data:
            setattr(record, field, data[field])
    db.session.commit()
    return jsonify({'success': True, 'message': '报表更新成功', 'data': record.to_dict()})

# 删除（物理删除+云端文件删除）
@bb_bp.route('/api/bb/<int:record_id>', methods=['DELETE'])
def delete_bb(record_id):
    record = BB.query.get(record_id)
    if not record:
        return jsonify({'success': False, 'message': '报表不存在'}), 404
    # 删除云端文件
    if record.url:
        remote_filename = record.url.split('/')[-1]
        delete_file_from_ecs(remote_filename, subfolder='bb')
    db.session.delete(record)
    db.session.commit()
    return jsonify({'success': True, 'message': '报表已删除'})

# 下载统计
@bb_bp.route('/api/bb/<int:record_id>/download', methods=['POST'])
def download_bb(record_id):
    record = BB.query.get(record_id)
    if not record:
        return jsonify({'success': False, 'message': '报表不存在'}), 404
    
    # 增加下载次数
    record.increment_downloads()
    db.session.commit()
    
    return jsonify({
        'success': True, 
        'message': '下载统计已更新', 
        'data': {
            'download_url': record.url,
            'downloads': record.downloads
        }
    }) 