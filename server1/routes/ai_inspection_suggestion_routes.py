from flask import Blueprint, request, jsonify, current_app
from models import db, WindTurbineStatus, TurbineInfo, Alerts, InspectionHistory, WindTurbine, ToDoList
from sqlalchemy import desc, func
from datetime import datetime, timedelta, date
import requests
import json
import os

ai_inspection_suggestion_bp = Blueprint('ai_inspection_suggestion', __name__)

# DeepSeek API配置
DEEPSEEK_CONFIG = {
    "api_key": os.getenv('DEEPSEEK_API_KEY', 'sk-59e4e65b4fa54a8e9289ee194314c2cf'),
    "base_url": "https://api.deepseek.com/v1",
    "model": "deepseek-chat",
    "timeout": 60
}

class DeepSeekClient:
    """DeepSeek AI客户端"""
    
    def __init__(self):
        self.api_key = DEEPSEEK_CONFIG["api_key"]
        self.base_url = DEEPSEEK_CONFIG["base_url"]
        self.headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {self.api_key}"
        }
    
    def chat_completion(self, messages, **kwargs):
        """调用DeepSeek聊天API"""
        url = f"{self.base_url}/chat/completions"
        
        payload = {
            "model": DEEPSEEK_CONFIG["model"],
            "messages": messages,
            **kwargs
        }
        
        try:
            response = requests.post(
                url, 
                headers=self.headers, 
                json=payload, 
                timeout=DEEPSEEK_CONFIG["timeout"]
            )
            
            if response.status_code == 200:
                return response.json()
            else:
                print(f"DeepSeek API错误: {response.status_code} - {response.text}")
                return None
                
        except Exception as e:
            print(f"DeepSeek API调用异常: {e}")
            return None

def generate_inspection_system_prompt():
    """生成AI巡检建议的系统提示词"""
    return """你是一位专业的风机运维专家和AI智能助手，专门负责风机巡检计划的智能规划。

你的任务是：
1. 根据风机的实时状态、历史巡检记录、告警情况和设备健康度
2. 综合分析风机的运行风险和维护需求
3. 提供科学、专业的下次巡检时间建议

分析维度：
- 设备健康状态（正常/预警/故障设备数量）
- 历史故障率和巡检频率
- 当前告警数量和严重程度
- 设备温度、振动等关键参数
- 季节性和环境因素

输出要求：
1. 建议的下次巡检日期（距离今天的天数）
2. 巡检紧急程度等级（低/中/高/紧急）
3. 巡检重点关注的设备或部位（最多3个）
4. 具体的巡检建议理由（50-80字）

请以JSON格式返回结果：
{
  "suggested_days": 7,
  "urgency_level": "高",
  "focus_devices": ["主轴承", "齿轮箱"],
  "reason": "主轴承温度超标且近期告警频发，建议7天内进行重点巡检"
}

保持专业、准确、实用的建议风格。"""

def collect_turbine_inspection_data(turbine_id):
    """收集风机巡检相关的综合数据"""
    try:
        # 1. 获取风机基本信息
        turbine_info = TurbineInfo.query.filter_by(turbine_id=turbine_id).first()
        
        # 2. 获取最新状态数据
        latest_status = WindTurbineStatus.query.filter_by(turbine_id=turbine_id)\
            .order_by(desc(WindTurbineStatus.last_updated)).first()
        
        # 3. 获取最近7天的告警
        seven_days_ago = datetime.utcnow() - timedelta(days=7)
        recent_alerts = Alerts.query.filter(
            Alerts.turbine_id == turbine_id,
            Alerts.alert_time >= seven_days_ago
        ).order_by(desc(Alerts.alert_time)).all()
        
        # 4. 获取巡检历史（最近3次）
        recent_inspections = InspectionHistory.query.filter_by(device_id=turbine_id)\
            .order_by(desc(InspectionHistory.inspection_time)).limit(3).all()
        
        # 5. 获取AI巡检基础数据
        ai_turbine_data = WindTurbine.query.get(turbine_id)
        
        # 6. 获取最近的巡检任务
        recent_todo = ToDoList.query.filter_by(turbine_id=turbine_id, task_type='设备巡检')\
            .order_by(desc(ToDoList.due_date)).first()
        
        # 7. 计算设备健康统计
        device_health_stats = {}
        problem_devices = []
        
        if latest_status:
            devices = {
                '变桨系统': latest_status.pitch_system_status,
                '偏航系统': latest_status.yaw_system_status,
                '主轴承': latest_status.main_bearing_status,
                '齿轮箱': latest_status.gearbox_status,
                '发电机': latest_status.generator_status,
                '变流器': latest_status.converter_status,
                '风扇1': latest_status.fan1_status,
                '风扇2': latest_status.fan2_status,
                '风扇3': latest_status.fan3_status
            }
            
            # 统计各状态设备数量
            normal_count = sum(1 for status in devices.values() if status == '正常')
            warning_count = sum(1 for status in devices.values() if status == '预警')
            fault_count = sum(1 for status in devices.values() if status == '故障')
            
            device_health_stats = {
                'total_devices': 9,
                'normal_count': normal_count,
                'warning_count': warning_count,
                'fault_count': fault_count,
                'health_percentage': round((normal_count / 9) * 100, 1)
            }
            
            # 找出问题设备
            for device_name, status in devices.items():
                if status in ['预警', '故障']:
                    problem_devices.append({
                        'device': device_name,
                        'status': status
                    })
        
        # 8. 计算距离上次巡检的天数
        days_since_last_inspection = None
        if recent_inspections:
            last_inspection_time = recent_inspections[0].inspection_time
            days_since_last_inspection = (datetime.utcnow() - last_inspection_time).days
        elif ai_turbine_data and ai_turbine_data.last_inspection:
            days_since_last_inspection = (date.today() - ai_turbine_data.last_inspection).days
        
        return {
            'turbine_id': turbine_id,
            'basic_info': {
                'model': turbine_info.model if turbine_info else '未知',
                'location': turbine_info.location if turbine_info else '未知',
                'capacity': float(turbine_info.capacity) if turbine_info and turbine_info.capacity else 0
            },
            'current_status': {
                'status': latest_status.status if latest_status else '未知',
                'power_output': float(latest_status.power_output) if latest_status and latest_status.power_output else 0,
                'temperature': float(latest_status.temperature) if latest_status and latest_status.temperature else 0,
                'vibration': float(latest_status.vibration) if latest_status and latest_status.vibration else 0,
                'wind_speed': float(latest_status.wind_speed) if latest_status and latest_status.wind_speed else 0
            },
            'device_health': device_health_stats,
            'problem_devices': problem_devices,
            'recent_alerts': {
                'count': len(recent_alerts),
                'alerts': [
                    {
                        'type': alert.alert_type,
                        'level': alert.alert_level,
                        'time': alert.alert_time.isoformat(),
                        'description': alert.description
                    } for alert in recent_alerts[:5]  # 最近5条告警
                ]
            },
            'inspection_history': {
                'days_since_last': days_since_last_inspection,
                'recent_inspections': [
                    {
                        'time': insp.inspection_time.isoformat(),
                        'inspector': insp.inspector,
                        'status': insp.status,
                        'remarks': insp.remarks
                    } for insp in recent_inspections
                ]
            },
            'ai_data': {
                'failure_rate': float(ai_turbine_data.failure_rate) if ai_turbine_data else 0,
                'inspection_difficulty': ai_turbine_data.inspection_difficulty if ai_turbine_data else '中'
            }
        }
        
    except Exception as e:
        current_app.logger.error(f'收集风机巡检数据失败: {e}')
        return None

@ai_inspection_suggestion_bp.route('/ai-inspection-suggestion/<turbine_id>', methods=['POST'])
def get_ai_inspection_suggestion(turbine_id):
    """获取AI智能巡检建议"""
    try:
        # 1. 可选接收前端实时状态数据
        request_data = request.get_json() or {}
        
        # 2. 收集风机综合数据
        turbine_data = collect_turbine_inspection_data(turbine_id)
        if not turbine_data:
            return jsonify({'error': f'无法获取风机 {turbine_id} 的数据'}), 404
        
        # 3. 如果前端提供了实时状态数据，则更新
        if 'status_data' in request_data:
            frontend_status = request_data['status_data']
            # 更新当前状态数据
            turbine_data['current_status'].update({
                'status': frontend_status.get('status', turbine_data['current_status']['status']),
                'power_output': frontend_status.get('power_output', turbine_data['current_status']['power_output']),
                'temperature': frontend_status.get('temperature', turbine_data['current_status']['temperature']),
                'vibration': frontend_status.get('vibration', turbine_data['current_status']['vibration']),
                'wind_speed': frontend_status.get('wind_speed', turbine_data['current_status']['wind_speed'])
            })
            
            # 重新计算设备健康状态
            if all(field in frontend_status for field in ['pitch_system_status', 'yaw_system_status', 'main_bearing_status', 'gearbox_status', 'generator_status', 'converter_status']):
                devices = {
                    '变桨系统': frontend_status.get('pitch_system_status'),
                    '偏航系统': frontend_status.get('yaw_system_status'),
                    '主轴承': frontend_status.get('main_bearing_status'),
                    '齿轮箱': frontend_status.get('gearbox_status'),
                    '发电机': frontend_status.get('generator_status'),
                    '变流器': frontend_status.get('converter_status'),
                    '风扇1': frontend_status.get('fan1_status', '正常'),
                    '风扇2': frontend_status.get('fan2_status', '正常'),
                    '风扇3': frontend_status.get('fan3_status', '正常')
                }
                
                normal_count = sum(1 for status in devices.values() if status == '正常')
                warning_count = sum(1 for status in devices.values() if status == '预警')
                fault_count = sum(1 for status in devices.values() if status == '故障')
                
                turbine_data['device_health'] = {
                    'total_devices': 9,
                    'normal_count': normal_count,
                    'warning_count': warning_count,
                    'fault_count': fault_count,
                    'health_percentage': round((normal_count / 9) * 100, 1)
                }
                
                turbine_data['problem_devices'] = [
                    {'device': device_name, 'status': status}
                    for device_name, status in devices.items()
                    if status in ['预警', '故障']
                ]
        
        # 4. 准备AI分析数据
        analysis_data = {
            'turbine_id': turbine_id,
            'model': turbine_data['basic_info']['model'],
            'current_status': turbine_data['current_status']['status'],
            'health_percentage': turbine_data['device_health'].get('health_percentage', 0),
            'problem_devices_count': len(turbine_data['problem_devices']),
            'problem_devices': [item['device'] + '(' + item['status'] + ')' for item in turbine_data['problem_devices']],
            'recent_alerts_count': turbine_data['recent_alerts']['count'],
            'days_since_last_inspection': turbine_data['inspection_history']['days_since_last'],
            'failure_rate': turbine_data['ai_data']['failure_rate'],
            'inspection_difficulty': turbine_data['ai_data']['inspection_difficulty'],
            'power_output': turbine_data['current_status']['power_output'],
            'temperature': turbine_data['current_status']['temperature'],
            'vibration': turbine_data['current_status']['vibration']
        }
        
        # 5. 调用AI获取巡检建议
        client = DeepSeekClient()
        
        messages = [
            {"role": "system", "content": generate_inspection_system_prompt()},
            {"role": "user", "content": f"请分析以下风机数据并提供巡检建议：\n{json.dumps(analysis_data, ensure_ascii=False, indent=2)}"}
        ]
        
        result = client.chat_completion(
            messages,
            temperature=0.3,
            max_tokens=500
        )
        
        if not result:
            # AI不可用时，使用规则引擎提供备用建议
            fallback_suggestion = generate_fallback_suggestion(analysis_data)
            return jsonify({
                'success': True,
                'turbine_id': turbine_id,
                'suggestion_type': 'rule_based',
                'ai_suggestion': fallback_suggestion,
                'data_summary': {
                    'health_percentage': turbine_data['device_health'].get('health_percentage', 0),
                    'problem_devices_count': len(turbine_data['problem_devices']),
                    'recent_alerts_count': turbine_data['recent_alerts']['count'],
                    'days_since_last_inspection': turbine_data['inspection_history']['days_since_last']
                },
                'turbine_data': turbine_data,
                'analysis_time': datetime.utcnow().isoformat(),
                'message': '使用规则引擎生成建议（AI服务暂时不可用）'
            })
        
        # 6. 解析AI响应
        ai_response = result['choices'][0]['message']['content']
        
        try:
            # 尝试解析JSON格式的AI响应
            if '{' in ai_response and '}' in ai_response:
                json_start = ai_response.find('{')
                json_end = ai_response.rfind('}') + 1
                json_content = ai_response[json_start:json_end]
                ai_suggestion = json.loads(json_content)
            else:
                # 如果不是JSON格式，使用备用方案
                ai_suggestion = parse_text_suggestion(ai_response)
        except:
            # JSON解析失败，使用规则引擎
            ai_suggestion = generate_fallback_suggestion(analysis_data)
        
        # 7. 验证和标准化AI建议
        ai_suggestion = validate_suggestion(ai_suggestion)
        
        # 8. 计算具体的建议巡检日期
        suggested_date = datetime.utcnow() + timedelta(days=ai_suggestion['suggested_days'])
        
        return jsonify({
            'success': True,
            'turbine_id': turbine_id,
            'suggestion_type': 'ai_generated',
            'ai_suggestion': {
                **ai_suggestion,
                'suggested_date': suggested_date.strftime('%Y-%m-%d'),
                'suggested_datetime': suggested_date.isoformat()
            },
            'data_summary': {
                'health_percentage': turbine_data['device_health'].get('health_percentage', 0),
                'problem_devices_count': len(turbine_data['problem_devices']),
                'recent_alerts_count': turbine_data['recent_alerts']['count'],
                'days_since_last_inspection': turbine_data['inspection_history']['days_since_last']
            },
            'turbine_data': turbine_data,
            'analysis_time': datetime.utcnow().isoformat(),
            'token_usage': result.get('usage', {}),
            'message': 'AI巡检建议生成成功'
        })
        
    except Exception as e:
        current_app.logger.error(f'AI巡检建议生成失败: {e}')
        return jsonify({'error': f'生成AI巡检建议失败: {str(e)}'}), 500

def generate_fallback_suggestion(analysis_data):
    """规则引擎：当AI不可用时生成备用建议"""
    suggested_days = 30  # 默认30天
    urgency_level = "中"
    focus_devices = []
    reason = "基于规则引擎的标准巡检建议"
    
    # 根据健康度调整巡检频率
    health_percentage = analysis_data.get('health_percentage', 100)
    if health_percentage < 70:
        suggested_days = 7
        urgency_level = "紧急"
        reason = "设备健康度较低，建议紧急巡检"
    elif health_percentage < 85:
        suggested_days = 14
        urgency_level = "高"
        reason = "设备存在预警，建议加强巡检"
    elif health_percentage < 95:
        suggested_days = 21
        urgency_level = "中"
        reason = "设备状态良好，按标准周期巡检"
    
    # 根据告警数量调整
    alerts_count = analysis_data.get('recent_alerts_count', 0)
    if alerts_count >= 3:
        suggested_days = min(suggested_days, 7)
        urgency_level = "紧急"
    elif alerts_count >= 1:
        suggested_days = min(suggested_days, 14)
        urgency_level = "高"
    
    # 根据距离上次巡检时间调整
    days_since_last = analysis_data.get('days_since_last_inspection')
    if days_since_last and days_since_last > 45:
        suggested_days = min(suggested_days, 7)
        urgency_level = "高"
        reason = "距离上次巡检时间过长，建议尽快巡检"
    
    # 设置重点关注设备
    problem_devices = analysis_data.get('problem_devices', [])
    if problem_devices:
        focus_devices = [device.split('(')[0] for device in problem_devices[:3]]
    
    return {
        'suggested_days': suggested_days,
        'urgency_level': urgency_level,
        'focus_devices': focus_devices,
        'reason': reason
    }

def parse_text_suggestion(text_response):
    """解析文本格式的AI响应"""
    # 简单的文本解析逻辑
    suggested_days = 30
    urgency_level = "中"
    focus_devices = []
    reason = text_response[:100] + "..." if len(text_response) > 100 else text_response
    
    # 尝试提取天数
    import re
    days_pattern = r'(\d+)\s*天'
    days_match = re.search(days_pattern, text_response)
    if days_match:
        suggested_days = int(days_match.group(1))
    
    # 提取紧急程度
    if '紧急' in text_response:
        urgency_level = "紧急"
    elif '高' in text_response:
        urgency_level = "高"
    elif '低' in text_response:
        urgency_level = "低"
    
    return {
        'suggested_days': suggested_days,
        'urgency_level': urgency_level,
        'focus_devices': focus_devices,
        'reason': reason
    }

def validate_suggestion(suggestion):
    """验证和标准化AI建议"""
    # 验证天数范围
    suggested_days = suggestion.get('suggested_days', 30)
    if not isinstance(suggested_days, int) or suggested_days < 1:
        suggested_days = 30
    elif suggested_days > 90:
        suggested_days = 90
    
    # 验证紧急程度
    urgency_level = suggestion.get('urgency_level', '中')
    if urgency_level not in ['低', '中', '高', '紧急']:
        urgency_level = '中'
    
    # 验证重点设备
    focus_devices = suggestion.get('focus_devices', [])
    if not isinstance(focus_devices, list):
        focus_devices = []
    focus_devices = focus_devices[:3]  # 最多3个
    
    # 验证原因
    reason = suggestion.get('reason', '基于AI分析的巡检建议')
    if not isinstance(reason, str) or len(reason) < 10:
        reason = '基于AI分析的巡检建议'
    
    return {
        'suggested_days': suggested_days,
        'urgency_level': urgency_level,
        'focus_devices': focus_devices,
        'reason': reason
    }

@ai_inspection_suggestion_bp.route('/ai-inspection-suggestion/batch', methods=['POST'])
def get_batch_ai_inspection_suggestions():
    """批量获取多个风机的AI巡检建议"""
    try:
        data = request.get_json() or {}
        turbine_ids = data.get('turbine_ids', [])
        
        if not turbine_ids:
            return jsonify({'error': '请提供风机ID列表'}), 400
        
        if len(turbine_ids) > 10:
            return jsonify({'error': '批量查询风机数量不能超过10个'}), 400
        
        results = []
        
        for turbine_id in turbine_ids:
            try:
                # 收集数据
                turbine_data = collect_turbine_inspection_data(turbine_id)
                if not turbine_data:
                    results.append({
                        'turbine_id': turbine_id,
                        'success': False,
                        'error': '无法获取风机数据'
                    })
                    continue
                
                # 准备分析数据
                analysis_data = {
                    'health_percentage': turbine_data['device_health'].get('health_percentage', 0),
                    'recent_alerts_count': turbine_data['recent_alerts']['count'],
                    'days_since_last_inspection': turbine_data['inspection_history']['days_since_last'],
                    'problem_devices': [item['device'] + '(' + item['status'] + ')' for item in turbine_data['problem_devices']]
                }
                
                # 使用规则引擎快速生成建议（批量查询不调用AI以提高性能）
                suggestion = generate_fallback_suggestion(analysis_data)
                suggested_date = datetime.utcnow() + timedelta(days=suggestion['suggested_days'])
                
                results.append({
                    'turbine_id': turbine_id,
                    'success': True,
                    'suggestion': {
                        **suggestion,
                        'suggested_date': suggested_date.strftime('%Y-%m-%d')
                    },
                    'summary': {
                        'health_percentage': turbine_data['device_health'].get('health_percentage', 0),
                        'problem_devices_count': len(turbine_data['problem_devices']),
                        'recent_alerts_count': turbine_data['recent_alerts']['count']
                    }
                })
                
            except Exception as e:
                results.append({
                    'turbine_id': turbine_id,
                    'success': False,
                    'error': str(e)
                })
        
        return jsonify({
            'success': True,
            'results': results,
            'total_count': len(turbine_ids),
            'success_count': sum(1 for r in results if r['success']),
            'analysis_time': datetime.utcnow().isoformat()
        })
        
    except Exception as e:
        current_app.logger.error(f'批量AI巡检建议生成失败: {e}')
        return jsonify({'error': f'批量生成AI巡检建议失败: {str(e)}'}), 500

@ai_inspection_suggestion_bp.route('/ai-inspection-suggestion/health', methods=['GET'])
def ai_inspection_service_health():
    """检查AI巡检建议服务状态"""
    try:
        client = DeepSeekClient()
        
        # 测试AI服务
        test_messages = [
            {"role": "user", "content": "你好"}
        ]
        
        result = client.chat_completion(test_messages, max_tokens=10)
        
        ai_available = result is not None
        
        return jsonify({
            'service_status': 'healthy',
            'ai_available': ai_available,
            'fallback_available': True,
            'supported_features': [
                'single_turbine_suggestion',
                'batch_suggestion',
                'real_time_data_integration',
                'rule_based_fallback'
            ],
            'timestamp': datetime.utcnow().isoformat()
        }), 200
        
    except Exception as e:
        return jsonify({
            'service_status': 'error',
            'ai_available': False,
            'fallback_available': True,
            'error': str(e),
            'timestamp': datetime.utcnow().isoformat()
        }), 500 