from flask_sqlalchemy import SQLAlchemy
from sqlalchemy.dialects.mysql import LONGTEXT
from datetime import datetime, date
from werkzeug.security import generate_password_hash, check_password_hash

# 创建数据库实例
db = SQLAlchemy()

# 风机基础信息表
class TurbineInfo(db.Model):
    __tablename__ = 'turbine_info'
    
    turbine_id = db.Column(db.String(20), primary_key=True, comment='风机编号')
    model = db.Column(db.String(50), comment='型号')
    capacity = db.Column(db.Numeric(5, 2), comment='额定功率(MW)')
    installation_date = db.Column(db.Date, comment='安装日期')
    location = db.Column(db.String(100), comment='地理位置')
    manufacturer = db.Column(db.String(50), comment='制造商')
    
    def to_dict(self):
        return {
            'turbine_id': self.turbine_id,
            'model': self.model,
            'capacity': float(self.capacity) if self.capacity else None,
            'installation_date': self.installation_date.isoformat() if self.installation_date else None,
            'location': self.location,
            'manufacturer': self.manufacturer
        }

# 发电量表
class PowerGeneration(db.Model):
    __tablename__ = 'power_generation'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    date = db.Column(db.Date, nullable=False, unique=True)
    daily_power = db.Column(db.Numeric(10, 2), comment='日发电量(兆瓦时)')
    monthly_power = db.Column(db.Numeric(10, 2), comment='月发电量(兆瓦时)')
    total_power = db.Column(db.Numeric(10, 2), comment='累计发电量(兆瓦时)')
    create_time = db.Column(db.TIMESTAMP, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'date': self.date.isoformat() if self.date else None,
            'daily_power': float(self.daily_power) if self.daily_power else None,
            'monthly_power': float(self.monthly_power) if self.monthly_power else None,
            'total_power': float(self.total_power) if self.total_power else None,
            'create_time': self.create_time.isoformat() if self.create_time else None
        }

# 风机状态表
class WindTurbineStatus(db.Model):
    __tablename__ = 'wind_turbine_status'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    turbine_id = db.Column(db.String(20), nullable=False, comment='风机编号')
    status = db.Column(db.Enum('并网发电', '待机状态', '停机维护', '故障'), default='并网发电')
    speed = db.Column(db.Numeric(5, 2), comment='转速(rpm)')
    wind_speed = db.Column(db.Numeric(5, 2), comment='风速(m/s)')
    temperature = db.Column(db.Numeric(5, 2), comment='温度(°C)')
    vibration = db.Column(db.Numeric(5, 2), comment='振动值(mm/s)')
    power_output = db.Column(db.Numeric(10, 2), comment='当前功率(kW)')
    last_updated = db.Column(db.TIMESTAMP, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # 设备状态字段
    pitch_system_status = db.Column(db.Enum('正常', '预警', '故障', '停机'), comment='变桨系统状态')
    yaw_system_status = db.Column(db.Enum('正常', '预警', '故障', '停机'), comment='偏航系统状态')
    main_bearing_status = db.Column(db.Enum('正常', '预警', '故障', '停机'), comment='主轴承状态')
    gearbox_status = db.Column(db.Enum('正常', '预警', '故障', '停机'), comment='齿轮箱状态')
    generator_status = db.Column(db.Enum('正常', '预警', '故障', '停机'), comment='发电机状态')
    converter_status = db.Column(db.Enum('正常', '预警', '故障', '停机'), comment='变流器状态')
    
    # 设备温度字段
    pitch_system_temp = db.Column(db.Numeric(5, 2), comment='变桨系统温度(°C)')
    yaw_system_temp = db.Column(db.Numeric(5, 2), comment='偏航系统温度(°C)')
    main_bearing_temp = db.Column(db.Numeric(5, 2), comment='主轴承温度(°C)')
    gearbox_temp = db.Column(db.Numeric(5, 2), comment='齿轮箱温度(°C)')
    generator_temp = db.Column(db.Numeric(5, 2), comment='发电机温度(°C)')
    converter_temp = db.Column(db.Numeric(5, 2), comment='变流器温度(°C)')
    
    # 风扇状态字段
    fan1_status = db.Column(db.Enum('正常', '预警', '故障', '停机'), comment='风扇1状态')
    fan2_status = db.Column(db.Enum('正常', '预警', '故障', '停机'), comment='风扇2状态')
    fan3_status = db.Column(db.Enum('正常', '预警', '故障', '停机'), comment='风扇3状态')
    
    def to_dict(self):
        return {
            'id': self.id,
            'turbine_id': self.turbine_id,
            'status': self.status,
            'speed': float(self.speed) if self.speed else None,
            'wind_speed': float(self.wind_speed) if self.wind_speed else None,
            'temperature': float(self.temperature) if self.temperature else None,
            'vibration': float(self.vibration) if self.vibration else None,
            'power_output': float(self.power_output) if self.power_output else None,
            'last_updated': self.last_updated.isoformat() if self.last_updated else None,
            # 设备状态
            'pitch_system_status': self.pitch_system_status,
            'yaw_system_status': self.yaw_system_status,
            'main_bearing_status': self.main_bearing_status,
            'gearbox_status': self.gearbox_status,
            'generator_status': self.generator_status,
            'converter_status': self.converter_status,
            # 设备温度
            'pitch_system_temp': float(self.pitch_system_temp) if self.pitch_system_temp else None,
            'yaw_system_temp': float(self.yaw_system_temp) if self.yaw_system_temp else None,
            'main_bearing_temp': float(self.main_bearing_temp) if self.main_bearing_temp else None,
            'gearbox_temp': float(self.gearbox_temp) if self.gearbox_temp else None,
            'generator_temp': float(self.generator_temp) if self.generator_temp else None,
            'converter_temp': float(self.converter_temp) if self.converter_temp else None,
            # 风扇状态
            'fan1_status': self.fan1_status,
            'fan2_status': self.fan2_status,
            'fan3_status': self.fan3_status
        }

# 告警表
class Alerts(db.Model):
    __tablename__ = 'alerts'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    turbine_id = db.Column(db.String(20), nullable=False, comment='关联风机编号')
    alert_type = db.Column(db.Enum(
        '风机故障', 
        '传感器异常', 
        '通信中断', 
        '性能下降', 
        '温度过高',
        '振动异常',        # 新增 - 监控系统使用
        '功率异常',        # 新增 - 监控系统使用  
        '设备故障',        # 新增 - 监控系统使用
        '设备预警',        # 新增 - 监控系统使用
        '系统温度过高',    # 新增 - 监控系统使用
        '超速运行',        # 新增 - 监控系统使用
        '转速异常'         # 新增 - 监控系统使用
    ), nullable=False)
    alert_level = db.Column(db.Enum('紧急', '重要', '一般', '提示'), default='重要')
    alert_time = db.Column(db.DateTime, nullable=False)
    description = db.Column(db.Text, comment='告警描述')
    is_resolved = db.Column(db.Boolean, default=False, comment='是否已解决')
    resolution_time = db.Column(db.DateTime, comment='解决时间')
    
    def to_dict(self):
        return {
            'id': self.id,
            'turbine_id': self.turbine_id,
            'alert_type': self.alert_type,
            'alert_level': self.alert_level,
            'alert_time': self.alert_time.isoformat() if self.alert_time else None,
            'description': self.description,
            'is_resolved': self.is_resolved,
            'resolution_time': self.resolution_time.isoformat() if self.resolution_time else None
        }

# 待办事项表
class ToDoList(db.Model):
    __tablename__ = 'to_do_list'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    turbine_id = db.Column(db.String(20), comment='关联风机编号')
    task_type = db.Column(db.Enum('设备巡检', '定期维护', '故障修复', '数据报表', '备件更换'), nullable=False)
    task_content = db.Column(db.Text, nullable=False, comment='任务内容')
    assignee = db.Column(db.String(50), comment='负责人')
    due_date = db.Column(db.Date, comment='截止日期')
    status = db.Column(db.Enum('待处理', '处理中', '已完成', '已逾期'), default='待处理')
    create_time = db.Column(db.TIMESTAMP, default=datetime.utcnow)
    update_time = db.Column(db.TIMESTAMP, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'turbine_id': self.turbine_id,
            'task_type': self.task_type,
            'task_content': self.task_content,
            'assignee': self.assignee,
            'due_date': self.due_date.isoformat() if self.due_date else None,
            'status': self.status,
            'create_time': self.create_time.isoformat() if self.create_time else None,
            'update_time': self.update_time.isoformat() if self.update_time else None
        }

# 员工模型
class Employee(db.Model):
    __tablename__ = 'employees'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(100), nullable=False)
    phone = db.Column(db.String(20), nullable=False)
    email = db.Column(db.String(100), nullable=False)
    position = db.Column(db.String(100), nullable=False)
    salary = db.Column(db.Numeric(10, 2), nullable=False)
    status = db.Column(db.Boolean, nullable=False, default=True)
    address = db.Column(db.Text, nullable=True)
    # 用于保存密码（明文）
    password_hash = db.Column('password', db.String(255), nullable=False)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'phone': self.phone,
            'email': self.email,
            'position': self.position,
            'salary': float(self.salary) if self.salary else None,
            'status': self.status,
            'address': self.address
        }

# 工单模型
class WorkOrder(db.Model):
    __tablename__ = 'work_orders'
    
    id = db.Column(db.String(20), primary_key=True, comment='工单ID')
    title = db.Column(db.String(200), nullable=False, comment='工单标题')
    description = db.Column(db.Text, comment='工单描述')
    type = db.Column(db.String(50), nullable=False, comment='工单类型')
    priority = db.Column(db.Enum('low', 'medium', 'high', 'urgent'), default='medium', comment='优先级')
    status = db.Column(db.Enum('pending', 'in-progress', 'completed', 'cancelled'), default='pending', comment='状态')
    wind_turbine_id = db.Column(db.String(50), nullable=False, comment='风机编号')
    location = db.Column(db.String(100), comment='位置')
    reported_by = db.Column(db.String(100), nullable=False, comment='报告人')
    created_at = db.Column(db.String(50), comment='创建时间')
    estimated_hours = db.Column(db.Numeric(5, 1), comment='预计工时')
    assigned_to = db.Column(db.String(100), comment='派遣人员')
    assigned_team = db.Column(db.String(50), comment='派遣小组')
    progress = db.Column(db.Integer, default=0, comment='进度百分比')
    updated_at = db.Column(db.TIMESTAMP, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'type': self.type,
            'priority': self.priority,
            'status': self.status,
            'wind_turbine_id': self.wind_turbine_id,
            'location': self.location,
            'reported_by': self.reported_by,
            'created_at': self.created_at,
            'estimated_hours': float(self.estimated_hours) if self.estimated_hours else None,
            'assigned_to': self.assigned_to,
            'assigned_team': self.assigned_team,
            'progress': self.progress,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

# 文档模型
class Document(db.Model):
    __tablename__ = 'documents'
    
    id = db.Column(db.BigInteger, primary_key=True, autoincrement=True, comment='文档ID')
    name = db.Column(db.String(255), nullable=False, comment='文档名称')
    file_name = db.Column(db.String(255), nullable=False, comment='原始文件名（含扩展名）')
    file_url = db.Column(db.String(500), nullable=False, comment='文件存储URL')
    file_size = db.Column(db.BigInteger, nullable=False, default=0, comment='文件大小（字节）')
    file_extension = db.Column(db.String(10), nullable=False, comment='文件扩展名')
    mime_type = db.Column(db.String(100), comment='文件MIME类型')
    
    type = db.Column(db.Enum('manual', 'technical', 'safety', 'specification', 'training', 'quality'), 
                     nullable=False, comment='文档类型')
    status = db.Column(db.Enum('published', 'draft', 'reviewing', 'archived'), 
                       nullable=False, default='draft', comment='文档状态')
    description = db.Column(db.Text, comment='文档描述')
    
    uploader_id = db.Column(db.BigInteger, nullable=False, comment='上传人ID')
    uploader_name = db.Column(db.String(100), nullable=False, comment='上传人姓名')
    
    downloads = db.Column(db.Integer, nullable=False, default=0, comment='下载次数')
    views = db.Column(db.Integer, nullable=False, default=0, comment='查看次数')
    
    created_at = db.Column(db.TIMESTAMP, nullable=False, default=datetime.utcnow, comment='创建时间')
    updated_at = db.Column(db.TIMESTAMP, nullable=False, default=datetime.utcnow, 
                          onupdate=datetime.utcnow, comment='更新时间')
    deleted_at = db.Column(db.TIMESTAMP, comment='删除时间（软删除）')
    
    # 创建索引
    __table_args__ = (
        db.Index('idx_type', 'type'),
        db.Index('idx_status', 'status'),
        db.Index('idx_uploader_id', 'uploader_id'),
        db.Index('idx_created_at', 'created_at'),
        db.Index('idx_file_extension', 'file_extension'),
    )
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'file_name': self.file_name,
            'file_url': self.file_url,
            'file_size': self.file_size,
            'file_extension': self.file_extension,
            'mime_type': self.mime_type,
            'type': self.type,
            'status': self.status,
            'description': self.description,
            'uploader_id': self.uploader_id,
            'uploader_name': self.uploader_name,
            'downloads': self.downloads,
            'views': self.views,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'deleted_at': self.deleted_at.isoformat() if self.deleted_at else None
        }
    
    def is_deleted(self):
        """检查文档是否已被软删除"""
        return self.deleted_at is not None
    
    def soft_delete(self):
        """软删除文档"""
        self.deleted_at = datetime.utcnow()
    
    def restore(self):
        """恢复已删除的文档"""
        self.deleted_at = None
    
    def increment_downloads(self):
        """增加下载次数"""
        self.downloads += 1
    
    def increment_views(self):
        """增加查看次数"""
        self.views += 1

class InspectionHistory(db.Model):
    """风机巡检历史表"""
    __tablename__ = 'inspection_history'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True, comment='记录ID')
    device_id = db.Column(db.String(10), nullable=False, comment='设备/风机编号')
    inspector = db.Column(db.String(50), nullable=False, comment='巡检人员')
    inspection_time = db.Column(db.DateTime, nullable=False, comment='巡检时间')
    status = db.Column(db.String(20), nullable=False, comment='巡检状态')
    remarks = db.Column(db.Text, comment='备注')

    created_at = db.Column(db.TIMESTAMP, nullable=False, default=datetime.utcnow, comment='创建时间')
    updated_at = db.Column(db.TIMESTAMP, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow, comment='更新时间')

    def to_dict(self):
        return {
            'id': self.id,
            'device_id': self.device_id,
            'inspector': self.inspector,
            'inspection_time': self.inspection_time.isoformat() if self.inspection_time else None,
            'status': self.status,
            'remarks': self.remarks,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

class WindTurbine(db.Model):
    """风机基础信息表 - AI巡检用"""
    __tablename__ = 'wind_turbines'
    
    turbine_id = db.Column(db.String(20), primary_key=True, comment='风机编号（主键）')
    longitude = db.Column(db.Numeric(9, 6), nullable=False, comment='经度（十进制）')
    latitude = db.Column(db.Numeric(8, 6), nullable=False, comment='纬度（十进制）')
    last_inspection = db.Column(db.Date, nullable=False, comment='上次巡检日期')
    inspection_difficulty = db.Column(db.Enum('低', '中', '高'), default='中', comment='巡检难度')
    failure_rate = db.Column(db.Numeric(5, 2), nullable=False, comment='历史故障率（如12.50表示12.5%）')

    def to_dict(self):
        return {
            'turbine_id': self.turbine_id,
            'longitude': float(self.longitude),
            'latitude': float(self.latitude),
            'last_inspection': self.last_inspection.isoformat() if self.last_inspection else None,
            'inspection_difficulty': self.inspection_difficulty,
            'failure_rate': float(self.failure_rate)
        }

class Notification(db.Model):
    __tablename__ = 'notification'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True, comment='主键ID')
    title = db.Column(db.String(100), nullable=False, comment='公告标题')
    content = db.Column(db.Text, nullable=False, comment='公告内容')
    date = db.Column(db.DateTime, nullable=False, comment='发布时间')
    author = db.Column(db.String(50), default=None, comment='发布人')
    type = db.Column(db.String(20), default='普通', comment='类型（如重要、普通等）')

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'content': self.content,
            'date': self.date.strftime('%Y-%m-%d %H:%M:%S') if self.date else None,
            'author': self.author,
            'type': self.type
        }


class BB(db.Model):
    __tablename__ = 'bb'
    id = db.Column(db.Integer, primary_key=True, comment='唯一标识ID')
    title = db.Column(db.String(255), nullable=False, comment='标题')
    url = db.Column(db.String(2048), nullable=False, comment='文件的URL地址')
    file_type = db.Column(db.String(100), nullable=True, comment='报告类别 (例如: 功率分析, 故障预测)')
    description = db.Column(db.Text, nullable=True, comment='报表描述')
    uploader_name = db.Column(db.String(100), nullable=True, comment='上传人姓名')
    downloads = db.Column(db.Integer, default=0, comment='下载次数')
    created_at = db.Column(db.TIMESTAMP, default=datetime.utcnow, comment='记录的创建时间')

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'url': self.url,
            'file_type': self.file_type,
            'description': self.description,
            'uploader_name': self.uploader_name,
            'downloads': self.downloads,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
    
    def increment_downloads(self):
        """增加下载次数"""
        self.downloads += 1

# 维修上报表模型
class MaintenanceReport(db.Model):
    __tablename__ = 'maintenance_reports'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True, comment='上报记录ID')
    turbine_id = db.Column(db.String(20), nullable=False, comment='风机编号')
    image_url = db.Column(db.String(500), comment='问题图片URL')
    main_problem = db.Column(db.String(100), nullable=False, comment='主要问题')
    problem_description = db.Column(db.Text, comment='问题详细描述')
    reporter = db.Column(db.String(50), nullable=False, comment='上传人/报告人')
    report_time = db.Column(db.DateTime, nullable=False, default=datetime.utcnow, comment='上报时间')
    status = db.Column(db.Enum('待处理', '处理中', '已完成', '已关闭'), default='待处理', comment='处理状态')
    priority = db.Column(db.Enum('低', '中', '高', '紧急'), default='中', comment='优先级')
    created_at = db.Column(db.TIMESTAMP, default=datetime.utcnow, comment='创建时间')
    updated_at = db.Column(db.TIMESTAMP, default=datetime.utcnow, onupdate=datetime.utcnow, comment='更新时间')
    
    def to_dict(self):
        return {
            'id': self.id,
            'turbine_id': self.turbine_id,
            'image_url': self.image_url,
            'main_problem': self.main_problem,
            'problem_description': self.problem_description,
            'reporter': self.reporter,
            'report_time': self.report_time.isoformat() if self.report_time else None,
            'status': self.status,
            'priority': self.priority,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }