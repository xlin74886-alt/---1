from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from datetime import datetime, date
import os
from flask import request, jsonify
from MCP.simple_chat import ask_wind_turbine_qa

# 创建Flask应用实例
app = Flask(__name__)
CORS(app)  # 允许跨域请求

# 配置请求超时和文件大小限制
app.config['MAX_CONTENT_LENGTH'] = 100 * 1024 * 1024  # 100MB
app.config['SEND_FILE_MAX_AGE_DEFAULT'] = 0

# 数据库配置
app.config['SQLALCHEMY_DATABASE_URI'] = 'mysql+pymysql://lmh0783:vH6r0vMe7MZwyNvG@mysql3.sqlpub.com:3308/lx0783'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = 'your-secret-key-here'

# 尝试导入和初始化数据库
try:
    from models import db, TurbineInfo, PowerGeneration, WindTurbineStatus, Alerts, ToDoList, Employee, WorkOrder, Document, MaintenanceReport
    # 初始化数据库
    db.init_app(app)
    database_available = True
    print("✅ 数据库模块加载成功")
except Exception as e:
    print(f"⚠️ 数据库模块加载失败: {e}")
    database_available = False

# 导入基础路由（这些不依赖数据库）
from routes.health_routes import health_bp
from routes.power_prediction_routes import power_prediction_bp
from routes.offline_analysis_routes import offline_analysis_bp
from routes.bb_routes import bb_bp

# 导入图像检测路由
try:
    from routes.image_detection_routes import image_detection_bp
    image_detection_available = True
    print("✅ 图像检测模块加载成功")
except ImportError as e:
    print(f"⚠️ 图像检测模块加载失败: {e}")
    image_detection_available = False

# 导入故障诊断路由
try:
    from routes.fault_diagnosis_routes import fault_diagnosis_bp
    fault_diagnosis_available = True
    print("✅ 故障诊断模块加载成功")
except ImportError as e:
    print(f"⚠️ 故障诊断模块加载失败: {e}")
    fault_diagnosis_available = False

# 导入寿命预测路由
try:
    from routes.lifespan_prediction_routes import lifespan_prediction_bp
    lifespan_prediction_available = True
    print("✅ 寿命预测模块加载成功")
except ImportError as e:
    print(f"⚠️ 寿命预测模块加载失败: {e}")
    lifespan_prediction_available = False

# 导入风力发电机监控路由
try:
    from routes.wind_turbine_monitor_routes import wind_turbine_monitor_bp
    wind_turbine_monitor_available = True
    print("✅ 风力发电机监控模块加载成功")
except ImportError as e:
    print(f"⚠️ 风力发电机监控模块加载失败: {e}")
    wind_turbine_monitor_available = False

# 导入文档上传路由
try:
    from routes.document_upload_routes import document_upload_bp
    document_upload_available = True
    print("✅ 文档上传模块加载成功")
except ImportError as e:
    print(f"⚠️ 文档上传模块加载失败: {e}")
    document_upload_available = False

# 注册基础蓝图
app.register_blueprint(health_bp, url_prefix='/api')
app.register_blueprint(power_prediction_bp, url_prefix='/api')
app.register_blueprint(offline_analysis_bp, url_prefix='/api')
app.register_blueprint(bb_bp)

# 注册图像检测蓝图
if image_detection_available:
    app.register_blueprint(image_detection_bp, url_prefix='/api')
    print("✅ 图像检测路由注册成功")

# 注册故障诊断蓝图
if fault_diagnosis_available:
    app.register_blueprint(fault_diagnosis_bp, url_prefix='/api')
    print("✅ 故障诊断路由注册成功")

# 注册寿命预测蓝图
if lifespan_prediction_available:
    app.register_blueprint(lifespan_prediction_bp, url_prefix='/api')
    print("✅ 寿命预测路由注册成功")

# 注册风力发电机监控蓝图
if wind_turbine_monitor_available:
    app.register_blueprint(wind_turbine_monitor_bp, url_prefix='/api')
    print("✅ 风力发电机监控路由注册成功")

# 注册文档上传蓝图 - 暂时禁用，使用新的document_routes
# if document_upload_available:
#     app.register_blueprint(document_upload_bp, url_prefix='/api')
#     print("✅ 文档上传路由注册成功")

# 只有在数据库可用时才导入和注册需要数据库的路由
if database_available:
    try:
        from routes.employee_routes import employee_bp
        from routes.turbine_routes import turbine_bp
        from routes.power_generation_routes import power_generation_bp
        from routes.turbine_status_routes import turbine_status_bp
        from routes.alert_routes import alert_bp
        from routes.todo_routes import todo_bp
        from routes.turbine_control_routes import turbine_control_bp
        from routes.ai_diagnosis_routes import ai_diagnosis_bp
        from routes.work_order_routes import work_order_bp
        from routes.document_routes import document_bp
        from routes.inspection_optimize_routes import inspection_bp
        from routes.inspection_history_routes import inspection_history_bp
        from routes.ai_xunjian_routes import ai_xunjian_bp
        from routes.ai_inspection_suggestion_routes import ai_inspection_suggestion_bp
        from routes.maintenance_report_routes import maintenance_report_bp

        # 注册数据库相关蓝图
        app.register_blueprint(employee_bp, url_prefix='/api')
        app.register_blueprint(turbine_bp, url_prefix='/api')
        app.register_blueprint(power_generation_bp, url_prefix='/api')
        app.register_blueprint(turbine_status_bp, url_prefix='/api')
        app.register_blueprint(alert_bp, url_prefix='/api')
        app.register_blueprint(todo_bp, url_prefix='/api')
        app.register_blueprint(turbine_control_bp, url_prefix='/api')
        app.register_blueprint(ai_diagnosis_bp, url_prefix='/api')
        app.register_blueprint(work_order_bp, url_prefix='/api')
        app.register_blueprint(document_bp, url_prefix='/api/documents')
        app.register_blueprint(inspection_bp, url_prefix='/api')
        app.register_blueprint(inspection_history_bp, url_prefix='/api')
        app.register_blueprint(ai_xunjian_bp, url_prefix='/api')
        app.register_blueprint(ai_inspection_suggestion_bp, url_prefix='/api')
        app.register_blueprint(maintenance_report_bp, url_prefix='/api')
        print("✅ 数据库相关路由注册成功")
    except Exception as e:
        print(f"⚠️ 数据库相关路由注册失败: {e}")

from routes.notification_routes import notification_bp
app.register_blueprint(notification_bp, url_prefix='/api')

# Sentinel: workflow-based monitoring/alerting
try:
    from routes.sentinel_routes import sentinel_bp
    from sentinel.engine import engine_singleton, ensure_sentinel_schema
    app.register_blueprint(sentinel_bp, url_prefix='/api')
    # start background engine after app context is ready
    # 仅在重载后的子进程中启动，避免 watchdog 触发父进程执行
    if os.environ.get('WERKZEUG_RUN_MAIN') == 'true':
        with app.app_context():
            try:
                ensure_sentinel_schema()
                engine_singleton.start(app)
                print("✅ Sentinel 引擎已启动")
            except Exception as e:
                print(f"⚠️ Sentinel 引擎启动失败: {e}")
except Exception as e:
    print(f"⚠️ Sentinel 模块加载失败: {e}")

@app.route('/api/qa', methods=['POST'])
def wind_turbine_qa():
    data = request.get_json()
    question = data.get('question', '')
    mode = data.get('mode', 'all')
    conversation_id = data.get('conversation_id')
    if not question:
        return jsonify({'success': False, 'message': '问题不能为空'})
    try:
        result = ask_wind_turbine_qa(question, mode=mode, conversation_id=conversation_id)
        return jsonify({'success': True, 'answer': result['answer'], 'conversation_id': result['conversation_id']})
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)})

if __name__ == '__main__':
    # 只有在数据库可用时才创建数据库表
 
    
    print("🚀 启动Flask服务器...")
    print("📡 功率预测API地址: http://127.0.0.1:5000/api/power-prediction/")
    if image_detection_available:
        print("🔍 图像检测API地址: http://127.0.0.1:5000/api/image-detection/")
    if fault_diagnosis_available:
        print("⚙️ 故障诊断API地址: http://127.0.0.1:5000/api/fault-diagnosis/")
    if lifespan_prediction_available:
        print("📊 寿命预测API地址: http://127.0.0.1:5000/api/lifespan-prediction/")
    if wind_turbine_monitor_available:
        print("🌪 风力发电机监控API地址: http://127.0.0.1:5000/api/wind-monitor/")
    
    # 启动服务
    app.run(debug=True, host='0.0.0.0', port=5000)