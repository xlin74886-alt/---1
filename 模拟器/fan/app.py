# eventlet monkey patch 必须在所有其他import之前
import eventlet
eventlet.monkey_patch()

from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_socketio import SocketIO, emit
import threading
import time
import random
from datetime import datetime
from dataclasses import dataclass, asdict
from typing import Dict, List
import json
from sqlalchemy import create_engine, Table, MetaData
import pymysql
import copy
from sqlalchemy.dialects.mysql import insert as mysql_insert

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key'
CORS(app, resources={r"/*": {"origins": "*"}})
socketio = SocketIO(app, cors_allowed_origins="*", async_mode='eventlet')

@dataclass
class WindTurbineStatus:
    """风力发电机状态数据类"""
    id: int
    turbine_id: str
    status: str
    speed: float
    wind_speed: float
    temperature: float
    vibration: float
    power_output: float
    last_updated: str
    pitch_system_status: str
    yaw_system_status: str
    main_bearing_status: str
    gearbox_status: str
    generator_status: str
    converter_status: str
    pitch_system_temp: float
    yaw_system_temp: float
    main_bearing_temp: float
    gearbox_temp: float
    generator_temp: float
    converter_temp: float
    fan1_status: str
    fan2_status: str
    fan3_status: str

class WindTurbineSimulator:
    """风力发电机模拟器"""
    
    def __init__(self):
        self.turbines: Dict[str, WindTurbineStatus] = {}
        self.is_running = False
        self.update_thread = None
        self.control_settings = {}
        self.interval = 2  # 默认2秒
        self.initialize_turbines()
        
    def initialize_turbines(self):
        """初始化20台风力发电机"""
        statuses = ['并网发电', '待机状态', '停机维护', '故障']
        system_statuses = ['正常', '预警', '故障', '停机']
        
        for i in range(1, 21):
            turbine_id = f"F{i:02d}"
            
            # 根据不同状态设置不同的参数范围
            status = random.choice(statuses)
            
            if status == '故障':
                speed = 0.0
                power_output = 0.0
                wind_speed = random.uniform(3.0, 12.0)
            elif status == '停机维护':
                speed = 0.0
                power_output = 0.0
                wind_speed = random.uniform(2.0, 6.0)
            elif status == '待机状态':
                speed = random.uniform(15.0, 20.0)
                power_output = random.uniform(1000.0, 1500.0)
                wind_speed = random.uniform(6.0, 9.0)
            else:  # 并网发电
                speed = random.uniform(15.0, 20.0)
                power_output = random.uniform(1200.0, 1600.0)
                wind_speed = random.uniform(7.0, 12.0)
            
            turbine = WindTurbineStatus(
                id=i,
                turbine_id=turbine_id,
                status=status,
                speed=round(speed, 2),
                wind_speed=round(wind_speed, 2),
                temperature=round(random.uniform(25.0, 50.0), 2),
                vibration=round(random.uniform(0.1, 1.0), 2),
                power_output=round(power_output, 2),
                last_updated=datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
                pitch_system_status=random.choice(system_statuses),
                yaw_system_status=random.choice(system_statuses),
                main_bearing_status=random.choice(system_statuses),
                gearbox_status=random.choice(system_statuses),
                generator_status=random.choice(system_statuses),
                converter_status=random.choice(system_statuses),
                pitch_system_temp=round(random.uniform(35.0, 50.0), 2),
                yaw_system_temp=round(random.uniform(30.0, 45.0), 2),
                main_bearing_temp=round(random.uniform(40.0, 55.0), 2),
                gearbox_temp=round(random.uniform(45.0, 65.0), 2),
                generator_temp=round(random.uniform(40.0, 60.0), 2),
                converter_temp=round(random.uniform(40.0, 50.0), 2),
                fan1_status=random.choice(['正常', '故障']),
                fan2_status=random.choice(['正常', '故障']),
                fan3_status=random.choice(['正常', '故障'])
            )
            
            self.turbines[turbine_id] = turbine
    
    def update_turbine_data(self, turbine: WindTurbineStatus):
        """更新单台风机数据（逻辑化）"""
        global current_mode
        
        # 首先检查是否有控制设置需要应用
        if turbine.turbine_id in self.control_settings:
            control_data = self.control_settings[turbine.turbine_id]
            
            # 应用状态控制
            if 'status' in control_data:
                turbine.status = control_data['status']
            
            # 应用故障控制
            if 'force_fault' in control_data:
                if control_data['force_fault']:
                    turbine.status = '故障'
                elif control_data['force_fault'] == False and turbine.status == '故障':
                    turbine.status = control_data.get('status', '并网发电')
            
            # 应用特殊天气控制
            if 'special_weather_type' in control_data:
                weather_type = control_data['special_weather_type']
                if weather_type == 'extreme':
                    # 极端天气：高风速、高温度、可能故障
                    turbine.wind_speed = control_data.get('wind_speed', random.uniform(14, 15.5))
                    turbine.temperature = control_data.get('temperature', random.uniform(60, 70))
                    if random.random() < 0.3:  # 30%概率故障
                        turbine.status = '故障'
                elif weather_type == 'high_wind':
                    # 大风天气：高风速和转速
                    turbine.wind_speed = control_data.get('wind_speed', random.uniform(13, 15))
                    turbine.speed = control_data.get('speed', random.uniform(22, 25))
                elif weather_type == 'optimal':
                    # 最佳条件：理想参数
                    turbine.wind_speed = control_data.get('wind_speed', random.uniform(10, 12))
                    turbine.speed = control_data.get('speed', random.uniform(18, 20))
                    turbine.status = '并网发电'
            
            # 清除已应用的控制设置（避免重复应用）
            if 'special_weather_type' in control_data:
                del self.control_settings[turbine.turbine_id]
        
        # 风速变化（如果没有被控制设置覆盖）
        if turbine.turbine_id not in self.control_settings or 'wind_speed' not in self.control_settings[turbine.turbine_id]:
            turbine.wind_speed += random.uniform(-0.5, 0.5)
            turbine.wind_speed = max(0.0, min(15.0, turbine.wind_speed))

        # 转速与风速相关
        if turbine.status == '故障':
            turbine.speed = 0.0
            turbine.power_output = 0.0
        elif turbine.wind_speed < 3.0:
            turbine.speed = 0.0
            turbine.power_output = 0.0
            turbine.status = '待机状态'
        else:
            if turbine.turbine_id not in self.control_settings or 'speed' not in self.control_settings[turbine.turbine_id]:
                turbine.speed = turbine.wind_speed * random.uniform(1.8, 2.2)
                turbine.speed = min(turbine.speed, 25.0)
            # 功率与风速立方、转速相关
            turbine.power_output = 0.5 * turbine.wind_speed ** 3 + 10 * turbine.speed + random.uniform(-50, 50)
            turbine.power_output = max(0.0, min(turbine.power_output, 2000.0))
            if turbine.status not in ['故障', '停机维护']:
                turbine.status = '并网发电'

        # === 温度计算 ===
        def apply_normal_temperatures():
            # 环境温度(0~35℃) 轻微波动
            ambient = 20 + random.uniform(-2, 2)
            # 基准温度 = 环境 + 0.02 * 功率(kW)
            base_temp = ambient + 0.02 * turbine.power_output
            base_temp = max(25, min(base_temp, 70))  # 限制在25~70

            turbine.temperature = base_temp  # 机舱/主温度
            turbine.pitch_system_temp = base_temp + random.uniform(0, 5)
            turbine.yaw_system_temp = base_temp + random.uniform(-2, 3)
            turbine.main_bearing_temp = base_temp + random.uniform(8, 12)
            turbine.gearbox_temp = base_temp + random.uniform(15, 20)
            turbine.generator_temp = base_temp + random.uniform(18, 25)
            turbine.converter_temp = base_temp + random.uniform(10, 18)

            # clip 到安全上限
            turbine.pitch_system_temp = min(turbine.pitch_system_temp, 60)
            turbine.yaw_system_temp = min(turbine.yaw_system_temp, 55)
            turbine.main_bearing_temp = min(turbine.main_bearing_temp, 65)
            turbine.gearbox_temp = min(turbine.gearbox_temp, 85)
            turbine.generator_temp = min(turbine.generator_temp, 90)
            turbine.converter_temp = min(turbine.converter_temp, 70)

        if current_mode == "hot":
            # 在正常温度基础上整体抬升15℃
            apply_normal_temperatures()
            for field in [
                'temperature', 'pitch_system_temp', 'yaw_system_temp',
                'main_bearing_temp', 'gearbox_temp', 'generator_temp', 'converter_temp'
            ]:
                setattr(turbine, field, min(getattr(turbine, field) + random.uniform(10, 20), 90))

            # 10%概率触发极端高温(90~100℃)
            if random.random() < 0.10:
                hot_fields = random.sample([
                    'main_bearing_temp', 'generator_temp', 'gearbox_temp',
                    'converter_temp'
                ], k=random.randint(1, 2))
                for field in hot_fields:
                    setattr(turbine, field, random.uniform(90, 100))
                turbine.generator_status = '预警'
        else:
            apply_normal_temperatures()

        # 故障时温度、振动异常
        if turbine.status == '故障':
            turbine.generator_temp += random.uniform(10, 20)
            turbine.gearbox_temp += random.uniform(10, 20)
            turbine.vibration = random.uniform(1.5, 2.0)
        else:
            turbine.vibration = 0.2 + 0.001 * turbine.power_output + random.uniform(-0.05, 0.05)
            turbine.vibration = max(0.1, min(turbine.vibration, 2.0))

        # 系统状态逻辑
        if turbine.generator_temp > 80 or turbine.vibration > 1.5:
            if random.random() < 0.2:
                turbine.generator_status = '预警'
        else:
            turbine.generator_status = '正常'
        if turbine.gearbox_temp > 85:
            if random.random() < 0.1:
                turbine.gearbox_status = '故障'
        else:
            turbine.gearbox_status = '正常'

        # 更新时间戳
        turbine.last_updated = datetime.now().strftime('%Y-%m-%d %H:%M:%S')

        # 四舍五入
        turbine.speed = round(turbine.speed, 2)
        turbine.wind_speed = round(turbine.wind_speed, 2)
        turbine.temperature = round(turbine.temperature, 2)
        turbine.vibration = round(turbine.vibration, 2)
        turbine.power_output = round(turbine.power_output, 2)
        turbine.pitch_system_temp = round(turbine.pitch_system_temp, 2)
        turbine.yaw_system_temp = round(turbine.yaw_system_temp, 2)
        turbine.main_bearing_temp = round(turbine.main_bearing_temp, 2)
        turbine.gearbox_temp = round(turbine.gearbox_temp, 2)
        turbine.generator_temp = round(turbine.generator_temp, 2)
        turbine.converter_temp = round(turbine.converter_temp, 2)

        # 如果存在温度覆盖值，最后强制覆盖
        ctrl = self.control_settings.get(turbine.turbine_id, {})
        temp_targets = ctrl.get('temp_targets', {})
        for field, target in temp_targets.items():
            if hasattr(turbine, field):
                jitter = random.uniform(-1.5, 1.5)
                setattr(turbine, field, round(float(target) + jitter, 2))

        # 如果覆盖 dict 为空，则移除
        if 'temp_targets' in ctrl and not temp_targets:
            del ctrl['temp_targets']

        # ==== 趋势预警（10 次窗口升高 > 8℃） ====
        hist = self.control_settings.setdefault(turbine.turbine_id, {}).setdefault('temp_hist', [])
        hist.append(turbine.temperature)
        if len(hist) > 10:
            hist.pop(0)
        if len(hist) == 10 and (hist[-1] - hist[0]) > 8:
            turbine.generator_status = '预警'
    
    def start_simulation(self):
        """启动模拟"""
        if not self.is_running:
            self.is_running = True
            # 使用eventlet.spawn而不是threading.Thread
            eventlet.spawn(self._update_loop)
    
    def stop_simulation(self):
        """停止模拟"""
        self.is_running = False
    
    def _update_loop(self):
        """数据更新循环"""
        while self.is_running:
            for turbine in self.turbines.values():
                self.update_turbine_data(turbine)
            
            # 通过WebSocket发送更新数据
            turbine_data = [asdict(turbine) for turbine in self.turbines.values()]
            socketio.emit('turbine_update', {'turbines': turbine_data})
            print(f"已推送数据，风机数量: {len(turbine_data)}")
            
            eventlet.sleep(self.interval)  # 使用eventlet.sleep而不是time.sleep
    
    def set_turbine_control(self, turbine_id: str, control_data: dict):
        """设置风机控制参数"""
        if turbine_id not in self.control_settings:
            self.control_settings[turbine_id] = {}
        # 合并更新
        self.control_settings[turbine_id].update(control_data)

    def set_turbine_temp_targets(self, turbine_id: str, temp_dict: dict):
        """设置温度目标值，使实际温度在目标±1.5℃范围内波动
        temp_dict: { "generator_temp": 80, ... } 为空 dict 时清除目标"""
        if turbine_id not in self.control_settings:
            self.control_settings[turbine_id] = {}
        if temp_dict:
            self.control_settings[turbine_id]['temp_targets'] = temp_dict
        else:
            # 为空则移除
            self.control_settings[turbine_id].pop('temp_targets', None)
    
    def get_all_turbines(self):
        """获取所有风机数据"""
        return [asdict(turbine) for turbine in self.turbines.values()]

# 创建模拟器实例
simulator = WindTurbineSimulator()

DB_URL = 'mysql+pymysql://lmh0783:vH6r0vMe7MZwyNvG@mysql3.sqlpub.com:3308/lx0783?charset=utf8mb4'
engine = create_engine(DB_URL)
metadata = MetaData()
metadata.reflect(bind=engine)
test_table = metadata.tables['test']

current_mode = "normal"  # 可选值: "normal", "hot"

@app.route('/')
def index():
    return "风力发电机模拟器 API 正在运行"

@app.route('/api/turbines', methods=['GET'])
def get_turbines():
    """获取所有风机数据"""
    return jsonify({
        'success': True,
        'data': simulator.get_all_turbines()
    })

@app.route('/api/turbines/<turbine_id>', methods=['GET'])
def get_turbine(turbine_id):
    """获取单个风机数据"""
    if turbine_id in simulator.turbines:
        return jsonify({
            'success': True,
            'data': asdict(simulator.turbines[turbine_id])
        })
    return jsonify({
        'success': False,
        'message': '风机不存在'
    }), 404

@app.route('/api/turbines/<turbine_id>/control', methods=['POST'])
def control_turbine(turbine_id):
    """控制风机状态"""
    if turbine_id not in simulator.turbines:
        return jsonify({
            'success': False,
            'message': '风机不存在'
        }), 404
    
    control_data = request.json
    simulator.set_turbine_control(turbine_id, control_data)
    
    return jsonify({
        'success': True,
        'message': f'风机 {turbine_id} 控制设置已更新'
    })

@app.route('/api/turbines/<turbine_id>/temperature', methods=['POST'])
def set_turbine_temperature(turbine_id):
    """设置风机温度目标值
    请求体: { "generator_temp": 80, "gearbox_temp": 70 } 为空对象时清除目标"""
    if turbine_id not in simulator.turbines:
        return jsonify({'success': False, 'message': '风机不存在'}), 404
    temp_dict = request.get_json() or {}
    simulator.set_turbine_temp_targets(turbine_id, temp_dict)
    return jsonify({'success': True, 'message': '温度目标已更新', 'data': temp_dict})

@app.route('/api/simulation/start', methods=['POST'])
def start_simulation():
    """启动模拟"""
    simulator.start_simulation()
    return jsonify({
        'success': True,
        'message': '模拟已启动'
    })

@app.route('/api/simulation/stop', methods=['POST'])
def stop_simulation():
    """停止模拟"""
    simulator.stop_simulation()
    return jsonify({
        'success': True,
        'message': '模拟已停止'
    })

@app.route('/api/simulation/status', methods=['GET'])
def simulation_status():
    """获取模拟状态"""
    return jsonify({
        'success': True,
        'data': {
            'is_running': simulator.is_running,
            'turbine_count': len(simulator.turbines)
        }
    })

@app.route('/api/simulation/interval', methods=['POST'])
def set_simulation_interval():
    """设置数据推送间隔（秒）"""
    data = request.json
    interval = data.get('interval')
    try:
        interval = float(interval)
        if interval < 0.1:
            interval = 0.1
        simulator.interval = interval
        return jsonify({'success': True, 'interval': simulator.interval})
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 400

@app.route('/api/simulation/generate_day', methods=['POST'])
def generate_day_data():
    """
    快速模拟一天数据并写入数据库
    请求体: { "date": "2025-07-12", "interval": 10 }  # interval单位: 分钟
    """
    req = request.json
    date_str = req.get('date')
    interval = int(req.get('interval', 10))  # 默认10分钟
    if not date_str:
        return jsonify({'success': False, 'message': '缺少日期参数'}), 400

    from datetime import datetime, timedelta

    # 生成时间点，包含24:00:00
    start_time = datetime.strptime(date_str, '%Y-%m-%d')
    times = [start_time + timedelta(minutes=i) for i in range(0, 1441, interval)]

    # 批量生成数据
    all_rows = []
    for t in times:
        for turbine in simulator.turbines.values():
            temp_turbine = copy.deepcopy(turbine)
            simulator.update_turbine_data(temp_turbine)
            row = {
                'turbine_id': temp_turbine.turbine_id,
                'status': temp_turbine.status,
                'speed': temp_turbine.speed,
                'wind_speed': temp_turbine.wind_speed,
                'temperature': temp_turbine.temperature,
                'vibration': temp_turbine.vibration,
                'power_output': temp_turbine.power_output,
                'last_updated': t.strftime('%Y-%m-%d %H:%M:%S'),
                'pitch_system_status': temp_turbine.pitch_system_status,
                'yaw_system_status': temp_turbine.yaw_system_status,
                'main_bearing_status': temp_turbine.main_bearing_status,
                'gearbox_status': temp_turbine.gearbox_status,
                'generator_status': temp_turbine.generator_status,
                'converter_status': temp_turbine.converter_status,
                'pitch_system_temp': temp_turbine.pitch_system_temp,
                'yaw_system_temp': temp_turbine.yaw_system_temp,
                'main_bearing_temp': temp_turbine.main_bearing_temp,
                'gearbox_temp': temp_turbine.gearbox_temp,
                'generator_temp': temp_turbine.generator_temp,
                'converter_temp': temp_turbine.converter_temp,
                'fan1_status': temp_turbine.fan1_status,
                'fan2_status': temp_turbine.fan2_status,
                'fan3_status': temp_turbine.fan3_status,
            }
            all_rows.append(row)

    # 批量插入（不插入id字段）
    with engine.begin() as conn:
        conn.execute(test_table.insert(), all_rows)

    return jsonify({'success': True, 'message': f'已生成并写入{len(all_rows)}条数据'})

@app.route('/api/simulation/generate_day_stream', methods=['POST'])
def generate_day_data_stream():
    """
    分批插入一天数据到数据库，每隔N秒插入20条
    请求体: { "date": "2025-07-12", "interval": 10, "insert_gap": 2 }
    """
    req = request.json
    date_str = req.get('date')
    interval = int(req.get('interval', 10))  # 分钟步长
    insert_gap = float(req.get('insert_gap', 2))  # 秒
    if not date_str:
        return jsonify({'success': False, 'message': '缺少日期参数'}), 400

    from datetime import datetime, timedelta

    # 生成所有时间点，包含24:00:00
    start_time = datetime.strptime(date_str, '%Y-%m-%d')
    times = [start_time + timedelta(minutes=i) for i in range(0, 1441, interval)]
    times = sorted(times)  # 保证顺序

    # 生成所有批次数据
    all_batches = []
    for t in times:
        batch = []
        for turbine_id in sorted(simulator.turbines.keys()):
            turbine = simulator.turbines[turbine_id]
            temp_turbine = copy.deepcopy(turbine)
            simulator.update_turbine_data(temp_turbine)
            row = {
                'turbine_id': temp_turbine.turbine_id,
                'status': temp_turbine.status,
                'speed': temp_turbine.speed,
                'wind_speed': temp_turbine.wind_speed,
                'temperature': temp_turbine.temperature,
                'vibration': temp_turbine.vibration,
                'power_output': temp_turbine.power_output,
                'last_updated': t.strftime('%Y-%m-%d %H:%M:%S'),
                'pitch_system_status': temp_turbine.pitch_system_status,
                'yaw_system_status': temp_turbine.yaw_system_status,
                'main_bearing_status': temp_turbine.main_bearing_status,
                'gearbox_status': temp_turbine.gearbox_status,
                'generator_status': temp_turbine.generator_status,
                'converter_status': temp_turbine.converter_status,
                'pitch_system_temp': temp_turbine.pitch_system_temp,
                'yaw_system_temp': temp_turbine.yaw_system_temp,
                'main_bearing_temp': temp_turbine.main_bearing_temp,
                'gearbox_temp': temp_turbine.gearbox_temp,
                'generator_temp': temp_turbine.generator_temp,
                'converter_temp': temp_turbine.converter_temp,
                'fan1_status': temp_turbine.fan1_status,
                'fan2_status': temp_turbine.fan2_status,
                'fan3_status': temp_turbine.fan3_status,
            }
            batch.append(row)
        all_batches.append(batch)

    def insert_batches_and_pause_sim():
        from sqlalchemy import create_engine, MetaData, text
        # 用和全局一样的DB_URL
        local_engine = create_engine(DB_URL)
        local_metadata = MetaData()
        local_metadata.reflect(bind=local_engine)
        local_test_table = local_metadata.tables['test']

        with local_engine.connect() as conn:
            db_name = conn.execute(text('SELECT DATABASE();')).scalar()
            host = conn.execute(text('SELECT @@hostname;')).scalar()
            print('后端实际连接的数据库:', db_name, '主机:', host)

        simulator.stop_simulation()
        print('实时模拟已暂停，开始分批插入...')
        try:
            for batch in all_batches:
                with local_engine.begin() as conn:
                    print(f'准备插入: {batch[0]["last_updated"]} 共{len(batch)}条')
                    conn.execute(local_test_table.insert(), batch)
                    print('插入完成')
                eventlet.sleep(insert_gap)  # 使用eventlet.sleep
        finally:
            simulator.start_simulation()
            print('分批插入完成，实时模拟已恢复')

    eventlet.spawn(insert_batches_and_pause_sim)  # 使用eventlet.spawn
    return jsonify({'success': True, 'message': f'已开始分批插入，每{insert_gap}秒插入20条，插入期间实时模拟已暂停'})

@app.route('/api/set_mode', methods=['POST'])
def set_mode():
    global current_mode
    data = request.get_json()
    mode = data.get('mode')
    if mode in ["normal", "hot"]:
        current_mode = mode
        return jsonify({"success": True, "mode": current_mode})
    else:
        return jsonify({"success": False, "msg": "无效模式"}), 400

@socketio.on('connect')
def handle_connect():
    print(f'客户端已连接: {request.sid}')
    emit('connected', {'message': '已连接到风力发电机模拟器'})

@socketio.on('disconnect')
def handle_disconnect():
    print(f'客户端已断开连接: {request.sid}')

@socketio.on('error')
def handle_error(error):
    print(f'WebSocket错误: {error}')

if __name__ == '__main__':
    # 启动模拟
    simulator.start_simulation()
    print("风力发电机模拟器启动中...")
    print("访问 http://localhost:5050 查看 API")
    print("前端界面将在 http://localhost:8080")
    
    socketio.run(app, host='0.0.0.0', port=5050, debug=False, allow_unsafe_werkzeug=True) 