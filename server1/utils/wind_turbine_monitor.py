"""
风力发电机实时监控系统
支持Socket.IO数据接收、秒级故障诊断、智能警告生成
"""

import asyncio
import socketio
import json
import threading
import time
from datetime import datetime, timedelta
from dataclasses import dataclass
from typing import Dict, List, Optional, Callable
from threading import Thread, Lock
import requests
import logging

# 配置日志
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@dataclass
class TurbineData:
    """风机数据结构"""
    turbine_id: str
    status: str
    speed: float
    wind_speed: float
    temperature: float
    vibration: float
    power_output: float
    last_updated: str
    
    # 系统状态
    pitch_system_status: str = "正常"
    yaw_system_status: str = "正常"
    main_bearing_status: str = "正常"
    gearbox_status: str = "正常"
    generator_status: str = "正常"
    converter_status: str = "正常"
    
    # 系统温度
    pitch_system_temp: float = 0.0
    yaw_system_temp: float = 0.0
    main_bearing_temp: float = 0.0
    gearbox_temp: float = 0.0
    generator_temp: float = 0.0
    converter_temp: float = 0.0
    
    # 风扇状态
    fan1_status: str = "正常"
    fan2_status: str = "正常"
    fan3_status: str = "正常"

@dataclass
class AlertData:
    """警告数据结构"""
    turbine_id: str
    alert_type: str
    alert_level: str
    description: str
    timestamp: str
    threshold_value: float = None
    current_value: float = None
    suggestion: str = ""

class DiagnosticRules:
    """故障诊断规则引擎"""
    
    # 故障阈值配置
    THRESHOLDS = {
        'temperature': {
            'normal': 70.0,
            'warning': 75.0,    # 从80°C降低到75°C
            'critical': 85.0    # 从90°C降低到85°C
        },
        'vibration': {
            'normal': 1.5,      # 正常范围放宽
            'warning': 3.0,     # 从2.0提高到3.0
            'critical': 5.0     # 从3.0提高到5.0
        },
        'speed': {
            'min_normal': 3.0,  # 降低最小转速要求
            'max_normal': 25.0,
            'max_critical': 30.0
        },
        'wind_speed': {
            'min_operation': 3.0,
            'max_operation': 25.0,
            'max_shutdown': 30.0
        },
        'system_temp': {
            'normal': 65.0,
            'warning': 80.0,    # 从75°C提高到80°C
            'critical': 90.0    # 从85°C提高到90°C
        }
    }
    
    @staticmethod
    def calculate_expected_power(wind_speed: float, rated_power: float = 2000.0) -> float:
        """
        根据风速计算期望功率（更合理的模型）
        
        Args:
            wind_speed: 当前风速 (m/s)
            rated_power: 风机额定功率 (kW)，默认2000kW
        
        Returns:
            期望功率 (kW)
        """
        # 风机功率曲线参数
        cut_in_speed = 3.0      # 切入风速
        rated_speed = 12.0      # 额定风速
        cut_out_speed = 25.0    # 切出风速
        
        if wind_speed < cut_in_speed:
            # 低于切入风速，无功率输出
            return 0.0
        elif wind_speed < rated_speed:
            # 切入到额定风速之间：三次方关系
            power_ratio = ((wind_speed - cut_in_speed) / (rated_speed - cut_in_speed)) ** 3
            return rated_power * power_ratio * 0.8  # 考虑实际效率
        elif wind_speed < cut_out_speed:
            # 额定风速到切出风速：额定功率输出
            return rated_power * 0.9  # 考虑实际运行效率
        else:
            # 超过切出风速：停机保护
            return 0.0
    
    @classmethod
    def diagnose_turbine(cls, data: TurbineData) -> List[AlertData]:
        """诊断单个风机，返回警告列表"""
        alerts = []
        timestamp = datetime.now().isoformat()
        
        # 1. 温度诊断
        alerts.extend(cls._diagnose_temperature(data, timestamp))
        
        # 2. 振动诊断
        alerts.extend(cls._diagnose_vibration(data, timestamp))
        
        # 3. 转速诊断
        alerts.extend(cls._diagnose_speed(data, timestamp))
        
        # 4. 功率诊断
        alerts.extend(cls._diagnose_power(data, timestamp))
        
        # 5. 系统状态诊断
        alerts.extend(cls._diagnose_system_status(data, timestamp))
        
        # 6. 系统温度诊断
        alerts.extend(cls._diagnose_system_temperature(data, timestamp))
        
        return alerts
    
    @classmethod
    def _diagnose_temperature(cls, data: TurbineData, timestamp: str) -> List[AlertData]:
        """温度诊断"""
        alerts = []
        temp = data.temperature
        thresholds = cls.THRESHOLDS['temperature']
        
        if temp > thresholds['critical']:
            alerts.append(AlertData(
                turbine_id=data.turbine_id,
                alert_type="温度过高",
                alert_level="紧急",
                description=f"机舱温度{temp:.1f}°C，超过临界阈值{thresholds['critical']}°C",
                timestamp=timestamp,
                threshold_value=thresholds['critical'],
                current_value=temp,
                suggestion="立即停机检查冷却系统，检查风扇运行状况"
            ))
        elif temp > thresholds['warning']:
            alerts.append(AlertData(
                turbine_id=data.turbine_id,
                alert_type="温度过高",
                alert_level="重要",
                description=f"机舱温度{temp:.1f}°C，超过警告阈值{thresholds['warning']}°C",
                timestamp=timestamp,
                threshold_value=thresholds['warning'],
                current_value=temp,
                suggestion="增加监测频率，检查散热系统"
            ))
        
        return alerts
    
    @classmethod
    def _diagnose_vibration(cls, data: TurbineData, timestamp: str) -> List[AlertData]:
        """振动诊断"""
        alerts = []
        vibration = data.vibration
        thresholds = cls.THRESHOLDS['vibration']
        
        if vibration > thresholds['critical']:
            alerts.append(AlertData(
                turbine_id=data.turbine_id,
                alert_type="振动异常",
                alert_level="紧急",
                description=f"振动值{vibration:.2f}mm/s，超过临界阈值{thresholds['critical']}mm/s",
                timestamp=timestamp,
                threshold_value=thresholds['critical'],
                current_value=vibration,
                suggestion="立即停机检查，可能存在机械故障或不平衡"
            ))
        elif vibration > thresholds['warning']:
            alerts.append(AlertData(
                turbine_id=data.turbine_id,
                alert_type="振动异常",
                alert_level="重要",
                description=f"振动值{vibration:.2f}mm/s，超过警告阈值{thresholds['warning']}mm/s",
                timestamp=timestamp,
                threshold_value=thresholds['warning'],
                current_value=vibration,
                suggestion="加强监测，检查轴承和齿轮箱状况"
            ))
        
        return alerts
    
    @classmethod
    def _diagnose_speed(cls, data: TurbineData, timestamp: str) -> List[AlertData]:
        """转速诊断"""
        alerts = []
        speed = data.speed
        thresholds = cls.THRESHOLDS['speed']
        
        if data.status == "并网发电":
            if speed > thresholds['max_critical']:
                alerts.append(AlertData(
                    turbine_id=data.turbine_id,
                    alert_type="超速运行",
                    alert_level="紧急",
                    description=f"转速{speed:.1f}rpm，超过安全上限{thresholds['max_critical']}rpm",
                    timestamp=timestamp,
                    threshold_value=thresholds['max_critical'],
                    current_value=speed,
                    suggestion="紧急制动，检查变桨控制系统"
                ))
            elif speed < thresholds['min_normal'] and data.wind_speed > 5.0:
                alerts.append(AlertData(
                    turbine_id=data.turbine_id,
                    alert_type="转速异常",
                    alert_level="重要",
                    description=f"风速{data.wind_speed:.1f}m/s下转速仅{speed:.1f}rpm，可能存在故障",
                    timestamp=timestamp,
                    threshold_value=thresholds['min_normal'],
                    current_value=speed,
                    suggestion="检查变桨系统和传动系统"
                ))
        
        return alerts
    
    @classmethod
    def _diagnose_power(cls, data: TurbineData, timestamp: str) -> List[AlertData]:
        """功率诊断（改进版）"""
        alerts = []
        current_power = data.power_output
        wind_speed = data.wind_speed
        
        # 只在风机应该发电的条件下进行功率诊断
        if data.status != "并网发电":
            return alerts  # 非发电状态不进行功率诊断
        
        # 计算期望功率（使用实际风机的合理参数）
        expected_power = cls.calculate_expected_power(wind_speed)
        
        # 只在期望功率大于200kW且风速在合理范围内时进行诊断
        if expected_power > 200 and 4.0 < wind_speed < 20.0:
            power_deviation = abs(current_power - expected_power) / expected_power * 100
            
            # 使用更宽松的阈值（原来是20%和35%，现在改为50%和70%）
            warning_threshold = 50.0
            critical_threshold = 70.0
            
            if power_deviation > critical_threshold:
                alerts.append(AlertData(
                    turbine_id=data.turbine_id,
                    alert_type="功率异常",
                    alert_level="紧急",
                    description=f"功率严重偏差{power_deviation:.1f}%，实际{current_power:.0f}kW，期望{expected_power:.0f}kW",
                    timestamp=timestamp,
                    threshold_value=critical_threshold,
                    current_value=power_deviation,
                    suggestion="检查发电机和电气系统，可能存在严重故障"
                ))
            elif power_deviation > warning_threshold:
                alerts.append(AlertData(
                    turbine_id=data.turbine_id,
                    alert_type="功率异常",
                    alert_level="重要",
                    description=f"功率偏差{power_deviation:.1f}%，实际{current_power:.0f}kW，期望{expected_power:.0f}kW",
                    timestamp=timestamp,
                    threshold_value=warning_threshold,
                    current_value=power_deviation,
                    suggestion="检查风机运行状态，建议安排检查"
                ))
        
        return alerts
    
    @classmethod
    def _diagnose_system_status(cls, data: TurbineData, timestamp: str) -> List[AlertData]:
        """系统状态诊断"""
        alerts = []
        
        # 检查各子系统状态
        systems = {
            '变桨系统': data.pitch_system_status,
            '偏航系统': data.yaw_system_status,
            '主轴承': data.main_bearing_status,
            '齿轮箱': data.gearbox_status,
            '发电机': data.generator_status,
            '变流器': data.converter_status,
            '风扇1': data.fan1_status,
            '风扇2': data.fan2_status,
            '风扇3': data.fan3_status
        }
        
        for system_name, status in systems.items():
            if status == "故障":
                alerts.append(AlertData(
                    turbine_id=data.turbine_id,
                    alert_type="设备故障",
                    alert_level="紧急",
                    description=f"{system_name}故障，需要立即维修",
                    timestamp=timestamp,
                    suggestion=f"立即停机，联系维修团队检查{system_name}"
                ))
            elif status == "预警":
                alerts.append(AlertData(
                    turbine_id=data.turbine_id,
                    alert_type="设备预警",
                    alert_level="重要",
                    description=f"{system_name}出现预警信号",
                    timestamp=timestamp,
                    suggestion=f"密切监控{system_name}，安排预防性维护"
                ))
        
        return alerts
    
    @classmethod
    def _diagnose_system_temperature(cls, data: TurbineData, timestamp: str) -> List[AlertData]:
        """系统温度诊断"""
        alerts = []
        thresholds = cls.THRESHOLDS['system_temp']
        
        # 检查各子系统温度
        temp_systems = {
            '变桨系统': data.pitch_system_temp,
            '偏航系统': data.yaw_system_temp,
            '主轴承': data.main_bearing_temp,
            '齿轮箱': data.gearbox_temp,
            '发电机': data.generator_temp,
            '变流器': data.converter_temp
        }
        
        for system_name, temp in temp_systems.items():
            if temp and temp > 0:  # 只检查有效温度值
                if temp > thresholds['critical']:
                    alerts.append(AlertData(
                        turbine_id=data.turbine_id,
                        alert_type="系统温度过高",
                        alert_level="紧急",
                        description=f"{system_name}温度{temp:.1f}°C，超过临界值{thresholds['critical']}°C",
                        timestamp=timestamp,
                        threshold_value=thresholds['critical'],
                        current_value=temp,
                        suggestion=f"立即检查{system_name}冷却系统"
                    ))
                elif temp > thresholds['warning']:
                    alerts.append(AlertData(
                        turbine_id=data.turbine_id,
                        alert_type="系统温度过高",
                        alert_level="重要",
                        description=f"{system_name}温度{temp:.1f}°C，超过警告值{thresholds['warning']}°C",
                        timestamp=timestamp,
                        threshold_value=thresholds['warning'],
                        current_value=temp,
                        suggestion=f"监控{system_name}温度变化趋势"
                    ))
        
        return alerts

class WindTurbineMonitor:
    """风力发电机监控主类"""
    
    def __init__(self, socket_url: str = "http://localhost:5050", 
                 api_base_url: str = "http://127.0.0.1:5000/api"):
        """
        初始化监控器
        
        Args:
            socket_url: Socket.IO连接地址
            api_base_url: REST API基础地址
        """
        self.socket_url = socket_url
        self.api_base_url = api_base_url
        
        # 数据存储
        self.current_data: Dict[str, TurbineData] = {}
        self.data_lock = Lock()
        
        # 监控状态
        self.is_monitoring = False
        self.monitoring_thread: Optional[Thread] = None
        
        # 事件回调
        self.alert_callbacks: List[Callable[[AlertData], None]] = []
        self.data_callbacks: List[Callable[[Dict[str, TurbineData]], None]] = []
        
        # Socket.IO连接
        self.sio: Optional[socketio.Client] = None
        
        # 诊断引擎
        self.diagnostic_rules = DiagnosticRules()
        
        # 历史警告记录（避免重复警告）
        self.alert_history: Dict[str, List[str]] = {}
        self.alert_history_timeout = 300  # 5分钟内不重复同类警告
        
    def add_alert_callback(self, callback: Callable[[AlertData], None]):
        """添加警告回调函数"""
        self.alert_callbacks.append(callback)
    
    def add_data_callback(self, callback: Callable[[Dict[str, TurbineData]], None]):
        """添加数据更新回调函数"""
        self.data_callbacks.append(callback)
    
    def start_monitoring(self):
        """启动监控"""
        if self.is_monitoring:
            logger.warning("监控已在运行中")
            return
        
        self.is_monitoring = True
        self.monitoring_thread = Thread(target=self._monitoring_loop, daemon=True)
        self.monitoring_thread.start()
        logger.info("风力发电机监控已启动")
    
    def stop_monitoring(self):
        """停止监控"""
        self.is_monitoring = False
        if self.sio:
            self.sio.disconnect()
        if self.monitoring_thread:
            self.monitoring_thread.join(timeout=5)
        logger.info("风力发电机监控已停止")
    
    def _monitoring_loop(self):
        """监控主循环"""
        while self.is_monitoring:
            try:
                self._connect_websocket()
                time.sleep(5)  # 连接失败后等待5秒重试
            except Exception as e:
                logger.error(f"监控循环异常: {e}")
                time.sleep(5)
    
    def _connect_websocket(self):
        """连接Socket.IO"""
        def on_turbine_update(data):
            """处理风机数据更新事件"""
            self._handle_websocket_message(data)
        
        def on_connect():
            """连接成功事件处理器"""
            logger.info("Socket.IO连接已建立")
        
        def on_disconnect():
            """断开连接事件处理器"""
            logger.info("Socket.IO连接已断开")
        
        def on_connect_error(data):
            """连接错误事件处理器"""
            logger.error(f"Socket.IO连接错误: {data}")
        
        try:
            self.sio = socketio.Client(
                reconnection=True,
                reconnection_attempts=5,
                reconnection_delay=1
            )
            
            # 注册事件处理器
            self.sio.on('turbine_update', on_turbine_update)
            self.sio.on('connect', on_connect)
            self.sio.on('disconnect', on_disconnect)
            self.sio.on('connect_error', on_connect_error)
            
            # 连接到服务器
            self.sio.connect(self.socket_url, transports=['websocket', 'polling'])
            
            # 保持连接活跃
            self.sio.wait()
            
        except Exception as e:
            logger.error(f"Socket.IO连接异常: {e}")
            if self.sio:
                self.sio.disconnect()
            raise
    
    def _handle_websocket_message(self, data):
        """处理Socket.IO消息"""
        try:
            # Socket.IO数据已经是Python对象，不需要JSON解析
            if isinstance(data, dict) and 'turbines' in data:
                self._process_turbine_data(data['turbines'])
            elif isinstance(data, str):
                # 兼容字符串格式的数据
                parsed_data = json.loads(data)
                if 'turbines' in parsed_data:
                    self._process_turbine_data(parsed_data['turbines'])
            
        except json.JSONDecodeError as e:
            logger.error(f"JSON解析错误: {e}")
        except Exception as e:
            logger.error(f"处理Socket.IO消息异常: {e}")
    
    def _process_turbine_data(self, turbines_data: List[Dict]):
        """处理风机数据"""
        with self.data_lock:
            # 更新当前数据
            for turbine_dict in turbines_data:
                turbine_data = self._dict_to_turbine_data(turbine_dict)
                self.current_data[turbine_data.turbine_id] = turbine_data
                
                # 执行故障诊断
                alerts = self.diagnostic_rules.diagnose_turbine(turbine_data)
                
                # 过滤重复警告并发送新警告
                for alert in alerts:
                    if self._should_send_alert(alert):
                        self._send_alert(alert)
                        self._record_alert_history(alert)
            
            # 触发数据更新回调
            for callback in self.data_callbacks:
                try:
                    callback(self.current_data.copy())
                except Exception as e:
                    logger.error(f"数据回调异常: {e}")
    
    def _dict_to_turbine_data(self, data: Dict) -> TurbineData:
        """字典转换为TurbineData对象"""
        return TurbineData(
            turbine_id=data.get('turbine_id', ''),
            status=data.get('status', ''),
            speed=float(data.get('speed', 0)),
            wind_speed=float(data.get('wind_speed', 0)),
            temperature=float(data.get('temperature', 0)),
            vibration=float(data.get('vibration', 0)),
            power_output=float(data.get('power_output', 0)),
            last_updated=data.get('last_updated', ''),
            
            pitch_system_status=data.get('pitch_system_status', '正常'),
            yaw_system_status=data.get('yaw_system_status', '正常'),
            main_bearing_status=data.get('main_bearing_status', '正常'),
            gearbox_status=data.get('gearbox_status', '正常'),
            generator_status=data.get('generator_status', '正常'),
            converter_status=data.get('converter_status', '正常'),
            
            pitch_system_temp=float(data.get('pitch_system_temp', 0)),
            yaw_system_temp=float(data.get('yaw_system_temp', 0)),
            main_bearing_temp=float(data.get('main_bearing_temp', 0)),
            gearbox_temp=float(data.get('gearbox_temp', 0)),
            generator_temp=float(data.get('generator_temp', 0)),
            converter_temp=float(data.get('converter_temp', 0)),
            
            fan1_status=data.get('fan1_status', '正常'),
            fan2_status=data.get('fan2_status', '正常'),
            fan3_status=data.get('fan3_status', '正常')
        )
    
    def _should_send_alert(self, alert: AlertData) -> bool:
        """判断是否应该发送警告（避免重复）"""
        turbine_id = alert.turbine_id
        alert_key = f"{alert.alert_type}_{alert.alert_level}"
        current_time = time.time()
        
        # 清理过期的历史记录
        if turbine_id in self.alert_history:
            self.alert_history[turbine_id] = [
                record for record in self.alert_history[turbine_id]
                if current_time - float(record.split('_')[-1]) < self.alert_history_timeout
            ]
        
        # 检查是否最近发送过相同警告
        if turbine_id in self.alert_history:
            for record in self.alert_history[turbine_id]:
                if record.startswith(alert_key):
                    return False
        
        return True
    
    def _record_alert_history(self, alert: AlertData):
        """记录警告历史"""
        turbine_id = alert.turbine_id
        alert_key = f"{alert.alert_type}_{alert.alert_level}"
        timestamp = str(time.time())
        record = f"{alert_key}_{timestamp}"
        
        if turbine_id not in self.alert_history:
            self.alert_history[turbine_id] = []
        
        self.alert_history[turbine_id].append(record)
        
        # 限制历史记录数量
        if len(self.alert_history[turbine_id]) > 20:
            self.alert_history[turbine_id] = self.alert_history[turbine_id][-20:]
    
    def _send_alert(self, alert: AlertData):
        """发送警告"""
        # 调用API创建警告记录
        try:
            self._create_alert_record(alert)
        except Exception as e:
            logger.error(f"创建警告记录失败: {e}")
        
        # 触发警告回调
        for callback in self.alert_callbacks:
            try:
                callback(alert)
            except Exception as e:
                logger.error(f"警告回调异常: {e}")
        
        logger.info(f"发送警告: {alert.turbine_id} - {alert.alert_type} - {alert.description}")
    
    def _create_alert_record(self, alert: AlertData):
        """在数据库中创建警告记录"""
        # 将ISO格式时间转换为API期望的格式
        try:
            alert_time = datetime.fromisoformat(alert.timestamp).strftime('%Y-%m-%d %H:%M:%S')
        except:
            # 如果转换失败，使用当前时间
            alert_time = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        
        alert_data = {
            'turbine_id': alert.turbine_id,
            'alert_type': alert.alert_type,
            'alert_level': alert.alert_level,
            'alert_time': alert_time,  # 使用正确格式的时间
            'description': alert.description,
            'is_resolved': False
        }
        
        try:
            response = requests.post(
                f"{self.api_base_url}/alerts",
                json=alert_data,
                timeout=10  # 增加超时时间从5秒到10秒
            )
            
            if response.status_code == 201:
                logger.debug(f"警告记录已创建: {alert.turbine_id} - {alert.alert_type}")
            else:
                logger.warning(f"创建警告记录失败，API响应: {response.status_code}")
                # 打印详细错误信息用于调试
                try:
                    error_data = response.json()
                    logger.warning(f"API错误详情: {error_data}")
                except:
                    logger.warning(f"API错误文本: {response.text}")
                # 降级为本地日志记录
                self._log_alert_locally(alert)
                
        except requests.exceptions.ConnectionError:
            logger.warning("Flask API服务器不可用，警告记录已保存到本地日志")
            self._log_alert_locally(alert)
        except requests.exceptions.Timeout:
            logger.warning("API调用超时，警告记录已保存到本地日志")
            self._log_alert_locally(alert)
        except Exception as e:
            logger.warning(f"创建警告记录异常: {e}，已保存到本地日志")
            self._log_alert_locally(alert)
    
    def _log_alert_locally(self, alert: AlertData):
        """本地日志记录警告（当API不可用时的降级方案）"""
        logger.warning(f"[LOCAL_ALERT] {alert.turbine_id} | {alert.alert_level} | {alert.alert_type} | {alert.description}")
        
        # 可以扩展为写入本地文件
        try:
            import os
            log_dir = "logs"
            if not os.path.exists(log_dir):
                os.makedirs(log_dir)
            
            log_file = os.path.join(log_dir, f"wind_turbine_alerts_{datetime.now().strftime('%Y%m%d')}.log")
            with open(log_file, 'a', encoding='utf-8') as f:
                f.write(f"{alert.timestamp} | {alert.turbine_id} | {alert.alert_level} | {alert.alert_type} | {alert.description}\n")
        except Exception as e:
            logger.debug(f"本地文件记录失败: {e}")
    
    def get_current_data(self) -> Dict[str, TurbineData]:
        """获取当前风机数据"""
        with self.data_lock:
            return self.current_data.copy()
    
    def get_turbine_data(self, turbine_id: str) -> Optional[TurbineData]:
        """获取指定风机数据"""
        with self.data_lock:
            return self.current_data.get(turbine_id)
    
    def manual_diagnose(self, turbine_id: str) -> List[AlertData]:
        """手动诊断指定风机"""
        turbine_data = self.get_turbine_data(turbine_id)
        if not turbine_data:
            return []
        
        return self.diagnostic_rules.diagnose_turbine(turbine_data)

# 全局监控器实例（单例模式）
_monitor_instance: Optional[WindTurbineMonitor] = None

def get_monitor_instance() -> WindTurbineMonitor:
    """获取监控器单例实例"""
    global _monitor_instance
    if _monitor_instance is None:
        _monitor_instance = WindTurbineMonitor()
    return _monitor_instance

def initialize_monitor(socket_url: str = "http://localhost:5050", 
                      api_base_url: str = "http://127.0.0.1:5000/api"):
    """初始化监控器"""
    global _monitor_instance
    _monitor_instance = WindTurbineMonitor(socket_url, api_base_url)
    return _monitor_instance 