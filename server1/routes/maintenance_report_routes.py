from flask import Blueprint, request, jsonify
from models import db, MaintenanceReport
from datetime import datetime
from werkzeug.utils import secure_filename
import os
import uuid
from utils.ecs_uploader import upload_file_to_ecs, delete_file_from_ecs

maintenance_report_bp = Blueprint('maintenance_report', __name__)

# 允许的图片文件类型
ALLOWED_IMAGE_EXTENSIONS = {'jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'}
# 最大文件大小 (10MB)
MAX_IMAGE_SIZE = 10 * 1024 * 1024

def allowed_image_file(filename):
    """检查图片文件类型是否允许"""
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_IMAGE_EXTENSIONS

@maintenance_report_bp.route('/maintenance-reports/upload-image', methods=['POST'])
def upload_maintenance_image():
    """上传维修问题图片"""
    try:
        # 检查是否有文件
        if 'image' not in request.files:
            return jsonify({'error': '没有选择图片文件'}), 400
        
        file = request.files['image']
        if file.filename == '':
            return jsonify({'error': '没有选择图片文件'}), 400
        
        # 验证文件类型
        if not allowed_image_file(file.filename):
            return jsonify({
                'error': f'不支持的图片格式，支持的格式: {", ".join(ALLOWED_IMAGE_EXTENSIONS)}'
            }), 400
        
        # 验证文件大小
        file.seek(0, os.SEEK_END)
        file_size = file.tell()
        file.seek(0)  # 重置指针
        
        if file_size > MAX_IMAGE_SIZE:
            return jsonify({'error': f'图片文件大小不能超过 {MAX_IMAGE_SIZE // (1024*1024)}MB'}), 400
        
        # 生成唯一文件名
        file_extension = file.filename.rsplit('.', 1)[1].lower()
        unique_filename = f"{uuid.uuid4().hex}.{file_extension}"
        
        # 上传到云服务器的维修图片文件夹
        upload_result = upload_file_to_ecs(
            file=file,
            filename=unique_filename,
            upload_type='maintenance_images'  # 使用专门的维修图片文件夹
        )
        
        if upload_result['success']:
            return jsonify({
                'success': True,
                'message': '图片上传成功',
                'image_url': upload_result['file_url'],
                'file_info': {
                    'original_name': file.filename,
                    'stored_name': unique_filename,
                    'size': file_size,
                    'extension': file_extension
                }
            }), 200
        else:
            return jsonify({
                'success': False,
                'error': f'图片上传失败: {upload_result["error"]}'
            }), 500
            
    except Exception as e:
        return jsonify({
            'success': False,
            'error': f'图片上传失败: {str(e)}'
        }), 500

@maintenance_report_bp.route('/maintenance-reports', methods=['POST'])
def create_maintenance_report():
    """创建维修上报记录"""
    try:
        data = request.get_json()
        
        # 验证必需字段
        required_fields = ['turbine_id', 'main_problem', 'reporter']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({'error': f'缺少必需字段: {field}'}), 400
        
        # 创建维修上报记录
        report = MaintenanceReport(
            turbine_id=data['turbine_id'],
            image_url=data.get('image_url'),
            main_problem=data['main_problem'],
            problem_description=data.get('problem_description'),
            reporter=data['reporter'],
            report_time=datetime.strptime(data['report_time'], '%Y-%m-%d %H:%M:%S') if data.get('report_time') else datetime.now(),
            status=data.get('status', '待处理'),
            priority=data.get('priority', '中')
        )
        
        db.session.add(report)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': '维修上报记录创建成功',
            'report': report.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'error': f'创建维修上报记录失败: {str(e)}'
        }), 500

@maintenance_report_bp.route('/maintenance-reports', methods=['GET'])
def get_maintenance_reports():
    """获取维修上报记录列表"""
    try:
        # 获取查询参数
        turbine_id = request.args.get('turbine_id')
        status = request.args.get('status')
        priority = request.args.get('priority')
        reporter = request.args.get('reporter')
        page = int(request.args.get('page', 1))
        per_page = int(request.args.get('per_page', 20))
        
        # 构建查询
        query = MaintenanceReport.query
        
        if turbine_id:
            query = query.filter(MaintenanceReport.turbine_id == turbine_id)
        if status:
            query = query.filter(MaintenanceReport.status == status)
        if priority:
            query = query.filter(MaintenanceReport.priority == priority)
        if reporter:
            query = query.filter(MaintenanceReport.reporter.like(f'%{reporter}%'))
        
        # 分页查询
        reports = query.order_by(MaintenanceReport.report_time.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        return jsonify({
            'success': True,
            'reports': [report.to_dict() for report in reports.items],
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': reports.total,
                'pages': reports.pages,
                'has_next': reports.has_next,
                'has_prev': reports.has_prev
            },
            'summary': {
                'total_count': reports.total,
                'pending_count': MaintenanceReport.query.filter_by(status='待处理').count(),
                'processing_count': MaintenanceReport.query.filter_by(status='处理中').count(),
                'completed_count': MaintenanceReport.query.filter_by(status='已完成').count()
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': f'获取维修上报记录失败: {str(e)}'
        }), 500

@maintenance_report_bp.route('/maintenance-reports/<int:report_id>', methods=['GET'])
def get_maintenance_report(report_id):
    """获取单个维修上报记录详情"""
    try:
        report = MaintenanceReport.query.get(report_id)
        if not report:
            return jsonify({
                'success': False,
                'error': '维修上报记录不存在'
            }), 404
        
        return jsonify({
            'success': True,
            'report': report.to_dict()
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': f'获取维修上报记录失败: {str(e)}'
        }), 500

@maintenance_report_bp.route('/maintenance-reports/<int:report_id>', methods=['PUT'])
def update_maintenance_report(report_id):
    """更新维修上报记录状态"""
    try:
        report = MaintenanceReport.query.get(report_id)
        if not report:
            return jsonify({
                'success': False,
                'error': '维修上报记录不存在'
            }), 404
        
        data = request.get_json()
        
        # 更新允许的字段
        if 'status' in data:
            report.status = data['status']
        if 'priority' in data:
            report.priority = data['priority']
        if 'problem_description' in data:
            report.problem_description = data['problem_description']
        if 'image_url' in data:
            report.image_url = data['image_url']
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': '维修上报记录更新成功',
            'report': report.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'error': f'更新维修上报记录失败: {str(e)}'
        }), 500

@maintenance_report_bp.route('/maintenance-reports/<int:report_id>', methods=['DELETE'])
def delete_maintenance_report(report_id):
    """删除维修上报记录"""
    try:
        report = MaintenanceReport.query.get(report_id)
        if not report:
            return jsonify({
                'success': False,
                'error': '维修上报记录不存在'
            }), 404
        
        db.session.delete(report)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': '维修上报记录删除成功'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'error': f'删除维修上报记录失败: {str(e)}'
        }), 500

@maintenance_report_bp.route('/maintenance-reports/statistics', methods=['GET'])
def get_maintenance_statistics():
    """获取维修上报统计信息"""
    try:
        # 统计各状态数量
        status_stats = {}
        for status in ['待处理', '处理中', '已完成', '已关闭']:
            status_stats[status] = MaintenanceReport.query.filter_by(status=status).count()
        
        # 统计各优先级数量
        priority_stats = {}
        for priority in ['低', '中', '高', '紧急']:
            priority_stats[priority] = MaintenanceReport.query.filter_by(priority=priority).count()
        
        # 按风机统计
        turbine_stats = {}
        reports = MaintenanceReport.query.all()
        for report in reports:
            turbine_id = report.turbine_id
            if turbine_id not in turbine_stats:
                turbine_stats[turbine_id] = 0
            turbine_stats[turbine_id] += 1
        
        # 按上报人统计
        reporter_stats = {}
        for report in reports:
            reporter = report.reporter
            if reporter not in reporter_stats:
                reporter_stats[reporter] = 0
            reporter_stats[reporter] += 1
        
        return jsonify({
            'success': True,
            'statistics': {
                'total_reports': len(reports),
                'status_distribution': status_stats,
                'priority_distribution': priority_stats,
                'turbine_distribution': dict(sorted(turbine_stats.items())),
                'reporter_distribution': dict(sorted(reporter_stats.items(), key=lambda x: x[1], reverse=True))
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': f'获取统计信息失败: {str(e)}'
        }), 500 