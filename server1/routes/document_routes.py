from flask import Blueprint, request, jsonify, current_app
from werkzeug.utils import secure_filename
from models import db, Document, Employee
import os
import uuid
from datetime import datetime
import mimetypes
from sqlalchemy import and_, or_
import time
import threading
from utils.ecs_uploader import upload_file_to_ecs, delete_file_from_ecs, list_ecs_files

document_bp = Blueprint('document', __name__)

# 允许的文件类型
ALLOWED_EXTENSIONS = {
    'txt', 'pdf', 'png', 'jpg', 'jpeg', 'gif', 'doc', 'docx', 
    'xls', 'xlsx', 'ppt', 'pptx', 'zip', 'rar', '7z', 'md',
    'csv', 'xml', 'json'  # 添加常用的数据格式
}

# 最大文件大小 (50MB)
MAX_FILE_SIZE = 50 * 1024 * 1024

# 文档类型映射
DOCUMENT_TYPES = {
    'manual': '操作手册',
    'technical': '技术文档',
    'safety': '安全规程',
    'specification': '技术规范',
    'training': '培训资料',
    'quality': '质量文档'
}

# 文档状态映射
DOCUMENT_STATUS = {
    'published': '已发布',
    'draft': '草稿',
    'reviewing': '审核中',
    'archived': '已归档'
}

def allowed_file(filename):
    """检查文件类型是否允许"""
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def get_file_type_category(filename):
    """根据文件扩展名获取文件类型分类"""
    if '.' not in filename:
        return 'technical'
    
    ext = filename.rsplit('.', 1)[1].lower()
    
    if ext in ['pdf', 'doc', 'docx']:
        return 'manual'
    elif ext in ['txt', 'md']:
        return 'technical'
    elif ext in ['png', 'jpg', 'jpeg', 'gif']:
        return 'specification'
    elif ext in ['xls', 'xlsx', 'csv']:
        return 'quality'
    elif ext in ['ppt', 'pptx']:
        return 'training'
    else:
        return 'technical'

def async_upload_to_ecs(document_id, local_file_path, remote_filename):
    """异步上传文件到ECS服务器"""
    try:
        current_app.logger.info(f"开始异步上传文档 {document_id} 到ECS...")
        
        # 上传到ECS
        success, remote_url, error_msg = upload_file_to_ecs(local_file_path, remote_filename)
        
        # 更新数据库中的文档状态
        with current_app.app_context():
            document = Document.query.get(document_id)
            if document:
                if success:
                    document.file_url = remote_url
                    document.status = 'published'
                    current_app.logger.info(f"文档 {document_id} 上传成功: {remote_url}")
                else:
                    document.status = 'draft'  # 上传失败，标记为草稿
                    current_app.logger.error(f"文档 {document_id} 上传失败: {error_msg}")
                
                db.session.commit()
        
        # 清理临时文件
        try:
            if os.path.exists(local_file_path):
                os.remove(local_file_path)
                current_app.logger.info(f"清理临时文件: {local_file_path}")
        except Exception as e:
            current_app.logger.warning(f"清理临时文件失败: {e}")
            
    except Exception as e:
        current_app.logger.error(f"异步上传过程中发生错误: {e}")

@document_bp.route('/upload', methods=['POST'])
def upload_document():
    """上传文档 - 直接上传到ECS"""
    try:
        # 检查是否有文件
        if 'file' not in request.files:
            return jsonify({'success': False, 'message': '没有选择文件'}), 400
        
        file = request.files['file']
        if file.filename == '':
            return jsonify({'success': False, 'message': '没有选择文件'}), 400
        
        # ===== 修改开始：兼容中文文件名 =====
        # 原始文件名（去掉浏览器可能携带的完整路径，保留中文等非 ASCII 字符）
        raw_filename = os.path.basename(file.filename)
        
        # 获取其他参数（此前被误删，现补回）
        title = request.form.get('title', '')
        description = request.form.get('description', '')
        doc_type = request.form.get('type', 'technical')
        uploaded_by = request.form.get('uploaded_by', 'system')
        
        # 验证文件类型（改用原始文件名）
        if not allowed_file(raw_filename):
            return jsonify({
                'success': False, 
                'message': f'不支持的文件类型。支持的类型: {", ".join(ALLOWED_EXTENSIONS)}'
            }), 400
        
        # 文件扩展名
        file_extension = raw_filename.rsplit('.', 1)[1].lower() if '.' in raw_filename else ''
        
        # 为避免存储时出现中文或特殊符号，仍使用 secure_filename 生成 ASCII 文件名片段
        safe_part = secure_filename(raw_filename)
        # secure_filename 在中文情况下可能返回空、仅扩展名或仅后缀点，做兜底处理
        if (not safe_part) or safe_part.startswith('.') or ('.' not in safe_part):
            # 只剩扩展名或没点号，重新生成 uuid.xxx
            safe_part = f"{uuid.uuid4().hex}.{file_extension}" if file_extension else uuid.uuid4().hex
        
        # 加时间戳避免冲突，组成真正用于存储的文件名
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S_')
        safe_filename = f"{timestamp}{safe_part}"

        # 在数据库和返回数据中仍然使用包含中文的原始文件名
        original_filename = raw_filename
        # ===== 修改结束 =====
        
        # 检查文件大小
        file.seek(0, os.SEEK_END)
        file_size = file.tell()
        file.seek(0)
        
        if file_size > MAX_FILE_SIZE:
            return jsonify({
                'success': False, 
                'message': f'文件大小超过限制 ({MAX_FILE_SIZE // (1024*1024)}MB)'
            }), 400
        
        # 保存到临时目录
        temp_dir = os.path.join(current_app.root_path, 'temp')
        os.makedirs(temp_dir, exist_ok=True)
        temp_path = os.path.join(temp_dir, safe_filename)
        file.save(temp_path)
        
        current_app.logger.info(f"文件已保存到临时目录: {temp_path}")
        
        try:
            # 直接上传到ECS服务器，使用带时间戳的原始文件名
            current_app.logger.info(f"开始上传文件到ECS: {safe_filename}")
            success, remote_url, error_msg = upload_file_to_ecs(temp_path, safe_filename)
            
            if not success:
                return jsonify({
                    'success': False, 
                    'message': f'文件上传失败: {error_msg}'
                }), 500
            
            current_app.logger.info(f"文件上传成功，URL: {remote_url}")
            
            # 保存文档信息到数据库
            document = Document(
                name=title or original_filename,
                file_name=original_filename,
                file_url=remote_url,
                file_size=file_size,
                file_extension=file_extension,
                type=doc_type or get_file_type_category(original_filename),
                description=description,
                uploader_id=1,  # 暂时使用固定值
                uploader_name=uploaded_by,
                status='published'  # 直接设置为已发布
            )
            
            db.session.add(document)
            db.session.commit()
            
            current_app.logger.info(f"文档信息已保存到数据库，ID: {document.id}")
            
            return jsonify({
                'success': True,
                'message': '文档上传成功',
                'document': {
                    'id': document.id,
                    'title': document.name,
                    'filename': document.file_name,
                    'file_size': document.file_size,
                    'file_type': document.file_extension,
                    'doc_type': document.type,
                    'status': document.status,
                    'upload_time': document.created_at.isoformat(),
                    'uploaded_by': document.uploader_name,
                    'file_url': document.file_url
                }
            })
            
        finally:
            # 清理临时文件
            try:
                if os.path.exists(temp_path):
                    os.remove(temp_path)
                    current_app.logger.info(f"清理临时文件: {temp_path}")
            except Exception as e:
                current_app.logger.warning(f"清理临时文件失败: {e}")
    
    except Exception as e:
        current_app.logger.error(f"文档上传错误: {str(e)}")
        return jsonify({'success': False, 'message': f'服务器错误: {str(e)}'}), 500

@document_bp.route('/', methods=['GET'])
def get_documents():
    """获取文档列表"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        doc_type = request.args.get('type')
        status = request.args.get('status')
        search = request.args.get('search')
        
        # 构建查询（使用模型的实际字段名）
        query = Document.query.filter(Document.deleted_at.is_(None))  # 使用deleted_at检查软删除
        
        if doc_type:
            query = query.filter(Document.type == doc_type)  # 使用type字段
        
        if status:
            query = query.filter(Document.status == status)
        
        if search:
            search_pattern = f'%{search}%'
            query = query.filter(
                db.or_(
                    Document.name.like(search_pattern),      # 使用name字段
                    Document.file_name.like(search_pattern), # 使用file_name字段
                    Document.description.like(search_pattern)
                )
            )
        
        # 分页查询（使用created_at字段）
        pagination = query.order_by(Document.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        documents = []
        for doc in pagination.items:
            documents.append({
                'id': doc.id,
                'title': doc.name,                    # 映射name到title
                'filename': doc.file_name,            # 映射file_name到filename
                'file_size': doc.file_size,
                'file_type': doc.file_extension,      # 映射file_extension到file_type
                'doc_type': doc.type,                 # 映射type到doc_type
                'description': doc.description,
                'status': doc.status,
                'file_url': doc.file_url,
                'upload_time': doc.created_at.isoformat(), # 映射created_at到upload_time
                'uploaded_by': doc.uploader_name,     # 映射uploader_name到uploaded_by
                'download_count': doc.downloads,      # 映射downloads到download_count
                'view_count': doc.views               # 映射views到view_count
            })
        
        return jsonify({
            'success': True,
            'documents': documents,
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
        current_app.logger.error(f"获取文档列表错误: {str(e)}")
        return jsonify({'success': False, 'message': f'服务器错误: {str(e)}'}), 500

@document_bp.route('/<int:doc_id>', methods=['GET'])
def get_document(doc_id):
    """获取单个文档信息"""
    try:
        document = Document.query.filter_by(id=doc_id).filter(Document.deleted_at.is_(None)).first()
        if not document:
            return jsonify({'success': False, 'message': '文档不存在'}), 404
        
        # 增加查看次数（使用模型的方法）
        document.increment_views()
        db.session.commit()
        
        return jsonify({
            'success': True,
            'document': {
                'id': document.id,
                'title': document.name,
                'filename': document.file_name,
                'file_size': document.file_size,
                'file_type': document.file_extension,
                'doc_type': document.type,
                'description': document.description,
                'status': document.status,
                'file_url': document.file_url,
                'upload_time': document.created_at.isoformat(),
                'uploaded_by': document.uploader_name,
                'download_count': document.downloads,
                'view_count': document.views
            }
        })
    
    except Exception as e:
        current_app.logger.error(f"获取文档错误: {str(e)}")
        return jsonify({'success': False, 'message': f'服务器错误: {str(e)}'}), 500

@document_bp.route('/<int:doc_id>/download', methods=['POST'])
def download_document(doc_id):
    """记录文档下载（实际下载由前端处理）"""
    try:
        document = Document.query.filter_by(id=doc_id).filter(Document.deleted_at.is_(None)).first()
        if not document:
            return jsonify({'success': False, 'message': '文档不存在'}), 404
        
        # 增加下载次数（使用模型的方法）
        document.increment_downloads()
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': '下载链接已生成',
            'download_url': document.file_url,
            'filename': document.file_name
        })
    
    except Exception as e:
        current_app.logger.error(f"生成下载链接错误: {str(e)}")
        return jsonify({'success': False, 'message': f'服务器错误: {str(e)}'}), 500

@document_bp.route('/<int:doc_id>', methods=['PUT'])
def update_document(doc_id):
    """更新文档信息"""
    try:
        document = Document.query.filter_by(id=doc_id).filter(Document.deleted_at.is_(None)).first()
        if not document:
            return jsonify({'success': False, 'message': '文档不存在'}), 404
        
        data = request.get_json()
        
        # 更新字段（使用模型的实际字段名）
        if 'title' in data:
            document.name = data['title']
        if 'description' in data:
            document.description = data['description']
        if 'doc_type' in data:
            document.type = data['doc_type']
        if 'status' in data:
            document.status = data['status']
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': '文档信息更新成功',
            'document': {
                'id': document.id,
                'title': document.name,
                'description': document.description,
                'doc_type': document.type,
                'status': document.status
            }
        })
    
    except Exception as e:
        current_app.logger.error(f"更新文档错误: {str(e)}")
        return jsonify({'success': False, 'message': f'服务器错误: {str(e)}'}), 500

@document_bp.route('/<int:doc_id>', methods=['DELETE'])
def delete_document(doc_id):
    """删除文档（支持软删除和硬删除）"""
    try:
        document = Document.query.filter_by(id=doc_id).filter(Document.deleted_at.is_(None)).first()
        if not document:
            return jsonify({'success': False, 'message': '文档不存在'}), 404
        
        # 获取删除模式参数
        soft_delete = request.args.get('soft', 'false').lower() == 'true'
        force_delete = request.args.get('force', 'false').lower() == 'true'
        
        if soft_delete:
            # 软删除：只标记删除时间，不真正删除
            document.soft_delete()
            db.session.commit()
            
            return jsonify({
                'success': True,
                'message': '文档已标记为删除（软删除）'
            })
        else:
            # 硬删除：真正从数据库中删除记录
            # 先获取文件信息用于删除ECS文件
            filename = document.file_url.split('/')[-1] if document.file_url else None
            
            # 从数据库中删除记录
            db.session.delete(document)
            db.session.commit()
            
            # 同时删除ECS服务器上的文件
            if force_delete and filename:
                try:
                    delete_file_from_ecs(filename)
                    current_app.logger.info(f"已删除ECS文件: {filename}")
                except Exception as e:
                    current_app.logger.warning(f"删除ECS文件失败: {e}")
            
            return jsonify({
                'success': True,
                'message': '文档已永久删除'
            })
    
    except Exception as e:
        current_app.logger.error(f"删除文档错误: {str(e)}")
        return jsonify({'success': False, 'message': f'服务器错误: {str(e)}'}), 500

@document_bp.route('/<int:doc_id>/restore', methods=['POST'])
def restore_document(doc_id):
    """恢复软删除的文档"""
    try:
        # 查找已软删除的文档
        document = Document.query.filter_by(id=doc_id).filter(Document.deleted_at.isnot(None)).first()
        if not document:
            return jsonify({'success': False, 'message': '文档不存在或未被删除'}), 404
        
        # 恢复文档
        document.restore()
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': '文档已恢复',
            'document': {
                'id': document.id,
                'title': document.name,
                'filename': document.file_name,
                'status': document.status
            }
        })
    
    except Exception as e:
        current_app.logger.error(f"恢复文档错误: {str(e)}")
        return jsonify({'success': False, 'message': f'服务器错误: {str(e)}'}), 500

@document_bp.route('/deleted', methods=['GET'])
def get_deleted_documents():
    """获取已软删除的文档列表"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        
        # 查询已软删除的文档
        query = Document.query.filter(Document.deleted_at.isnot(None))
        
        # 分页查询
        pagination = query.order_by(Document.deleted_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        documents = []
        for doc in pagination.items:
            documents.append({
                'id': doc.id,
                'title': doc.name,
                'filename': doc.file_name,
                'file_size': doc.file_size,
                'file_type': doc.file_extension,
                'doc_type': doc.type,
                'status': doc.status,
                'file_url': doc.file_url,
                'deleted_at': doc.deleted_at.isoformat(),
                'uploaded_by': doc.uploader_name
            })
        
        return jsonify({
            'success': True,
            'documents': documents,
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
        current_app.logger.error(f"获取已删除文档列表错误: {str(e)}")
        return jsonify({'success': False, 'message': f'服务器错误: {str(e)}'}), 500

@document_bp.route('/stats', methods=['GET'])
def get_document_stats():
    """获取文档统计信息"""
    try:
        total_count = Document.query.filter(Document.deleted_at.is_(None)).count()
        
        # 按类型统计（使用模型的实际字段名）
        type_stats = db.session.query(
            Document.type,
            db.func.count(Document.id).label('count')
        ).filter(Document.deleted_at.is_(None)).group_by(Document.type).all()
        
        # 按状态统计
        status_stats = db.session.query(
            Document.status,
            db.func.count(Document.id).label('count')
        ).filter(Document.deleted_at.is_(None)).group_by(Document.status).all()
        
        # 总文件大小
        total_size = db.session.query(
            db.func.sum(Document.file_size)
        ).filter(Document.deleted_at.is_(None)).scalar() or 0
        
        return jsonify({
            'success': True,
            'stats': {
                'total_count': total_count,
                'total_size': total_size,
                'type_stats': [{'type': t[0], 'count': t[1]} for t in type_stats],
                'status_stats': [{'status': s[0], 'count': s[1]} for s in status_stats]
            }
        })
    
    except Exception as e:
        current_app.logger.error(f"获取统计信息错误: {str(e)}")
        return jsonify({'success': False, 'message': f'服务器错误: {str(e)}'}), 500

@document_bp.route('/ecs/files', methods=['GET'])
def list_ecs_files_route():
    """列出ECS服务器上的文件 - 使用新的上传工具"""
    try:
        success, files, error_msg = list_ecs_files()
        
        if success:
            return jsonify({
                'success': True,
                'files': files
            })
        else:
            return jsonify({'success': False, 'message': f'获取文件列表失败: {error_msg}'}), 500
    
    except Exception as e:
        current_app.logger.error(f"列出ECS文件错误: {str(e)}")
        return jsonify({'success': False, 'message': f'服务器错误: {str(e)}'}), 500 