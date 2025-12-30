from flask import Blueprint, request, jsonify
from werkzeug.utils import secure_filename
import paramiko
import os
import uuid
from datetime import datetime
import mimetypes

document_upload_bp = Blueprint('document_upload', __name__)

# ECS服务器配置
ECS_CONFIG = {
    'hostname': '117.72.82.85',
    'port': 22,
    'username': 'root',
    'password': '9#x!L8@vQa3m',
    'remote_path': '/var/www/hy/wd'  # 服务器文档存储路径
}

# 允许的文件类型
ALLOWED_EXTENSIONS = {
    'txt', 'pdf', 'png', 'jpg', 'jpeg', 'gif', 'doc', 'docx', 
    'xls', 'xlsx', 'ppt', 'pptx', 'zip', 'rar', '7z', 'md'
}

# 最大文件大小 (50MB)
MAX_FILE_SIZE = 50 * 1024 * 1024

def allowed_file(filename):
    """检查文件类型是否允许"""
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def get_file_size(file_obj):
    """获取文件大小"""
    file_obj.seek(0, 2)  # 移动到文件末尾
    size = file_obj.tell()
    file_obj.seek(0)  # 重置到文件开头
    return size

class ECSFileUploader:
    """ECS文件上传器"""
    
    def __init__(self):
        self.ssh_client = None
        self.sftp_client = None
    
    def connect(self):
        """连接到ECS服务器"""
        try:
            self.ssh_client = paramiko.SSHClient()
            self.ssh_client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
            
            self.ssh_client.connect(
                hostname=ECS_CONFIG['hostname'],
                port=ECS_CONFIG['port'],
                username=ECS_CONFIG['username'],
                password=ECS_CONFIG['password'],
                timeout=30
            )
            
            self.sftp_client = self.ssh_client.open_sftp()
            return True
            
        except Exception as e:
            print(f"连接ECS服务器失败: {e}")
            return False
    
    def disconnect(self):
        """断开连接"""
        try:
            if self.sftp_client:
                self.sftp_client.close()
            if self.ssh_client:
                self.ssh_client.close()
        except Exception as e:
            print(f"断开连接时发生错误: {e}")
    
    def upload_file(self, local_file_path, remote_file_path):
        """上传文件到服务器"""
        try:
            # 确保远程目录存在
            remote_dir = os.path.dirname(remote_file_path)
            self.ensure_remote_directory(remote_dir)
            
            # 上传文件
            self.sftp_client.put(local_file_path, remote_file_path)
            return True
            
        except Exception as e:
            print(f"上传文件失败: {e}")
            return False
    
    def ensure_remote_directory(self, remote_dir):
        """确保远程目录存在"""
        try:
            self.sftp_client.listdir(remote_dir)
        except FileNotFoundError:
            # 目录不存在，创建目录
            try:
                self.sftp_client.mkdir(remote_dir)
            except Exception as e:
                # 如果创建失败，可能是父目录不存在，递归创建
                parent_dir = os.path.dirname(remote_dir)
                if parent_dir != remote_dir:
                    self.ensure_remote_directory(parent_dir)
                    self.sftp_client.mkdir(remote_dir)
    
    def list_remote_files(self, remote_path):
        """列出远程目录文件"""
        try:
            files = self.sftp_client.listdir(remote_path)
            return files
        except Exception as e:
            print(f"列出远程文件失败: {e}")
            return []
    
    def delete_remote_file(self, remote_file_path):
        """删除远程文件"""
        try:
            self.sftp_client.remove(remote_file_path)
            return True
        except Exception as e:
            print(f"删除远程文件失败: {e}")
            return False

@document_upload_bp.route('/documents/upload', methods=['POST'])
def upload_document():
    """上传文档到ECS服务器"""
    try:
        # 检查是否有文件
        if 'file' not in request.files:
            return jsonify({
                'success': False,
                'message': '没有选择文件'
            }), 400
        
        file = request.files['file']
        
        # 检查文件名
        if file.filename == '':
            return jsonify({
                'success': False,
                'message': '没有选择文件'
            }), 400
        
        # 检查文件类型
        if not allowed_file(file.filename):
            return jsonify({
                'success': False,
                'message': f'不支持的文件类型。支持的类型: {", ".join(ALLOWED_EXTENSIONS)}'
            }), 400
        
        # 检查文件大小
        file_size = get_file_size(file)
        if file_size > MAX_FILE_SIZE:
            return jsonify({
                'success': False,
                'message': f'文件太大。最大允许 {MAX_FILE_SIZE // (1024*1024)} MB'
            }), 400
        
        # 生成安全的文件名
        original_filename = secure_filename(file.filename)
        file_extension = original_filename.rsplit('.', 1)[1].lower()
        unique_filename = f"{uuid.uuid4().hex}.{file_extension}"
        
        # 获取其他参数
        category = request.form.get('category', 'general')  # 文档分类
        description = request.form.get('description', '')   # 文档描述
        
        # 创建本地临时文件
        temp_dir = 'temp_uploads'
        os.makedirs(temp_dir, exist_ok=True)
        local_file_path = os.path.join(temp_dir, unique_filename)
        
        # 保存文件到本地临时目录
        file.save(local_file_path)
        
        # 上传到ECS服务器
        uploader = ECSFileUploader()
        
        if not uploader.connect():
            # 清理本地临时文件
            if os.path.exists(local_file_path):
                os.remove(local_file_path)
            return jsonify({
                'success': False,
                'message': '无法连接到服务器'
            }), 500
        
        try:
            # 构建远程文件路径
            remote_filename = f"{datetime.now().strftime('%Y%m%d')}_{unique_filename}"
            remote_file_path = f"{ECS_CONFIG['remote_path']}/{category}/{remote_filename}"
            
            # 上传文件
            if uploader.upload_file(local_file_path, remote_file_path):
                # 构建文件访问URL (假设服务器配置了web访问)
                file_url = f"http://{ECS_CONFIG['hostname']}/hy/wd/{category}/{remote_filename}"
                
                # 获取文件信息
                file_info = {
                    'original_name': original_filename,
                    'stored_name': remote_filename,
                    'category': category,
                    'description': description,
                    'file_size': file_size,
                    'file_type': file_extension,
                    'mime_type': mimetypes.guess_type(original_filename)[0],
                    'upload_time': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
                    'file_url': file_url,
                    'remote_path': remote_file_path
                }
                
                # 知识库抽取与向量入库
                from MCP.convert_and_embed import convert_docx_to_txt, embed_txt_files
                from pathlib import Path
                import mimetypes
                from models import db, Document
                # 1. 文本抽取与向量入库
                txt_path = local_file_path.rsplit('.', 1)[0] + ".txt"
                if file_extension in ["docx", "doc"]:
                    convert_docx_to_txt(Path(local_file_path), Path(txt_path))
                    embed_txt_files([Path(txt_path)], collection="documents")
                elif file_extension == "txt":
                    embed_txt_files([Path(local_file_path)], collection="documents")
                # 2. 写入Document表
                doc = Document(
                    name=original_filename,
                    file_name=remote_filename,
                    file_url=file_url,
                    file_size=file_size,
                    file_extension=file_extension,
                    mime_type=mimetypes.guess_type(original_filename)[0],
                    type="manual",  # 可根据category或前端传参调整
                    status="published",
                    description=description,
                    uploader_id=1,  # 如有登录用户请替换
                    uploader_name="admin"  # 如有登录用户请替换
                )
                db.session.add(doc)
                db.session.commit()

                return jsonify({
                    'success': True,
                    'message': '文档上传成功',
                    'file_info': file_info
                }), 201
            else:
                return jsonify({
                    'success': False,
                    'message': '上传到服务器失败'
                }), 500
                
        finally:
            uploader.disconnect()
            # 清理本地临时文件
            if os.path.exists(local_file_path):
                os.remove(local_file_path)
    
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'上传过程中发生错误: {str(e)}'
        }), 500

@document_upload_bp.route('/documents/list', methods=['GET'])
def list_documents():
    """列出服务器上的文档"""
    try:
        category = request.args.get('category', 'general')
        
        uploader = ECSFileUploader()
        
        if not uploader.connect():
            return jsonify({
                'success': False,
                'message': '无法连接到服务器'
            }), 500
        
        try:
            remote_path = f"{ECS_CONFIG['remote_path']}/{category}"
            files = uploader.list_remote_files(remote_path)
            
            file_list = []
            for filename in files:
                if filename not in ['.', '..']:
                    file_url = f"http://{ECS_CONFIG['hostname']}/hy/wd/{category}/{filename}"
                    file_list.append({
                        'filename': filename,
                        'category': category,
                        'file_url': file_url,
                        'remote_path': f"{remote_path}/{filename}"
                    })
            
            return jsonify({
                'success': True,
                'files': file_list,
                'total': len(file_list),
                'category': category
            })
            
        finally:
            uploader.disconnect()
    
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'获取文件列表失败: {str(e)}'
        }), 500

@document_upload_bp.route('/documents/delete', methods=['DELETE'])
def delete_document():
    """删除服务器上的文档"""
    try:
        data = request.get_json()
        
        if not data or 'remote_path' not in data:
            return jsonify({
                'success': False,
                'message': '缺少文件路径参数'
            }), 400
        
        remote_path = data['remote_path']
        
        uploader = ECSFileUploader()
        
        if not uploader.connect():
            return jsonify({
                'success': False,
                'message': '无法连接到服务器'
            }), 500
        
        try:
            if uploader.delete_remote_file(remote_path):
                return jsonify({
                    'success': True,
                    'message': '文档删除成功'
                })
            else:
                return jsonify({
                    'success': False,
                    'message': '删除文档失败'
                }), 500
                
        finally:
            uploader.disconnect()
    
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'删除过程中发生错误: {str(e)}'
        }), 500

@document_upload_bp.route('/documents/categories', methods=['GET'])
def get_categories():
    """获取文档分类列表"""
    try:
        uploader = ECSFileUploader()
        
        if not uploader.connect():
            return jsonify({
                'success': False,
                'message': '无法连接到服务器'
            }), 500
        
        try:
            # 列出主目录下的所有子目录作为分类
            directories = uploader.list_remote_files(ECS_CONFIG['remote_path'])
            categories = []
            
            for item in directories:
                if item not in ['.', '..']:
                    # 这里简化处理，实际应该检查是否为目录
                    categories.append(item)
            
            return jsonify({
                'success': True,
                'categories': categories
            })
            
        finally:
            uploader.disconnect()
    
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'获取分类列表失败: {str(e)}'
        }), 500

@document_upload_bp.route('/documents/info', methods=['GET'])
def get_upload_info():
    """获取上传配置信息"""
    return jsonify({
        'success': True,
        'upload_config': {
            'max_file_size': MAX_FILE_SIZE,
            'max_file_size_mb': MAX_FILE_SIZE // (1024 * 1024),
            'allowed_extensions': list(ALLOWED_EXTENSIONS),
            'server_info': {
                'hostname': ECS_CONFIG['hostname'],
                'remote_path': ECS_CONFIG['remote_path']
            }
        }
    }) 