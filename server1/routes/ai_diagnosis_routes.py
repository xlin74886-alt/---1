from flask import Blueprint, request, jsonify
from models import db, WindTurbineStatus, TurbineInfo, Alerts
from sqlalchemy import desc
import requests
import json
import os
from datetime import datetime, timedelta

ai_diagnosis_bp = Blueprint('ai_diagnosis', __name__)

# DeepSeek API配置
DEEPSEEK_CONFIG = {
    "api_key": os.getenv('DEEPSEEK_API_KEY', 'sk-59e4e65b4fa54a8e9289ee194314c2cf'),
    "base_url": "https://api.deepseek.com/v1",
    "model": "deepseek-chat",
    "timeout": 120  # 增加到120秒，让分析有更多时间
}

class DeepSeekClient:
    """DeepSeek API客户端"""
    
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

def get_turbine_data(turbine_id):
    """获取风机完整数据"""
    try:
        # 1. 获取风机基本信息
        turbine_info = TurbineInfo.query.filter_by(turbine_id=turbine_id).first()
        
        # 2. 获取最新状态数据
        latest_status = WindTurbineStatus.query.filter_by(turbine_id=turbine_id)\
            .order_by(desc(WindTurbineStatus.last_updated)).first()
        
        # 3. 获取近期告警（最近7天）
        seven_days_ago = datetime.utcnow() - timedelta(days=7)
        recent_alerts = Alerts.query.filter(
            Alerts.turbine_id == turbine_id,
            Alerts.alert_time >= seven_days_ago
        ).order_by(desc(Alerts.alert_time)).limit(5).all()
        
        # 4. 计算设备健康状态
        device_health = {}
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
            
            temperatures = {
                '变桨系统': latest_status.pitch_system_temp,
                '偏航系统': latest_status.yaw_system_temp,
                '主轴承': latest_status.main_bearing_temp,
                '齿轮箱': latest_status.gearbox_temp,
                '发电机': latest_status.generator_temp,
                '变流器': latest_status.converter_temp
            }
            
            # 统计设备状态
            normal_count = sum(1 for status in devices.values() if status == '正常')
            warning_count = sum(1 for status in devices.values() if status == '预警')
            fault_count = sum(1 for status in devices.values() if status == '故障')
            
            device_health = {
                'total': 9,
                'normal': normal_count,
                'warning': warning_count,
                'fault': fault_count,
                'health_percentage': round((normal_count / 9) * 100, 1)
            }
            
            # 找出有问题的设备
            for device_name, status in devices.items():
                if status in ['预警', '故障', '停机']:
                    temp = temperatures.get(device_name)
                    problem_devices.append({
                        'name': device_name,
                        'status': status,
                        'temperature': float(temp) if temp else None
                    })
        
        # 构建数据结构
        turbine_data = {
            'turbine_id': turbine_id,
            'basic_info': turbine_info.to_dict() if turbine_info else None,
            'current_status': latest_status.to_dict() if latest_status else None,
            'device_health': device_health,
            'problem_devices': problem_devices,
            'recent_alerts': [alert.to_dict() for alert in recent_alerts],
            'analysis_time': datetime.utcnow().isoformat()
        }
        
        return turbine_data
        
    except Exception as e:
        print(f"获取风机数据失败: {e}")
        return None

def get_turbine_data_with_frontend_status(turbine_id, frontend_status_data):
    """获取风机完整数据 - 使用前端传递的实时状态数据"""
    try:
        # 1. 获取风机基本信息（仍从数据库获取）
        turbine_info = TurbineInfo.query.filter_by(turbine_id=turbine_id).first()
        
        # 2. 使用前端传递的状态数据（不再从数据库查询）
        current_status = frontend_status_data
        
        # 3. 获取近期告警（最近7天，仍从数据库获取）
        seven_days_ago = datetime.utcnow() - timedelta(days=7)
        recent_alerts = Alerts.query.filter(
            Alerts.turbine_id == turbine_id,
            Alerts.alert_time >= seven_days_ago
        ).order_by(desc(Alerts.alert_time)).limit(5).all()
        
        # 4. 计算设备健康状态（使用前端数据）
        device_health = {}
        problem_devices = []
        
        if current_status:
            devices = {
                '变桨系统': current_status.get('pitch_system_status'),
                '偏航系统': current_status.get('yaw_system_status'),
                '主轴承': current_status.get('main_bearing_status'),
                '齿轮箱': current_status.get('gearbox_status'),
                '发电机': current_status.get('generator_status'),
                '变流器': current_status.get('converter_status'),
                '风扇1': current_status.get('fan1_status'),
                '风扇2': current_status.get('fan2_status'),
                '风扇3': current_status.get('fan3_status')
            }
            
            temperatures = {
                '变桨系统': current_status.get('pitch_system_temp'),
                '偏航系统': current_status.get('yaw_system_temp'),
                '主轴承': current_status.get('main_bearing_temp'),
                '齿轮箱': current_status.get('gearbox_temp'),
                '发电机': current_status.get('generator_temp'),
                '变流器': current_status.get('converter_temp')
            }
            
            # 统计设备状态
            normal_count = sum(1 for status in devices.values() if status == '正常')
            warning_count = sum(1 for status in devices.values() if status == '预警')
            fault_count = sum(1 for status in devices.values() if status == '故障')
            
            device_health = {
                'total': 9,
                'normal': normal_count,
                'warning': warning_count,
                'fault': fault_count,
                'health_percentage': round((normal_count / 9) * 100, 1)
            }
            
            # 找出有问题的设备
            for device_name, status in devices.items():
                if status in ['预警', '故障', '停机']:
                    temp = temperatures.get(device_name)
                    problem_devices.append({
                        'name': device_name,
                        'status': status,
                        'temperature': float(temp) if temp else None
                    })
        
        # 构建数据结构
        turbine_data = {
            'turbine_id': turbine_id,
            'basic_info': turbine_info.to_dict() if turbine_info else None,
            'current_status': current_status,  # 使用前端数据
            'device_health': device_health,
            'problem_devices': problem_devices,
            'recent_alerts': [alert.to_dict() for alert in recent_alerts],
            'analysis_time': datetime.utcnow().isoformat()
        }
        
        return turbine_data
        
    except Exception as e:
        print(f"获取风机数据失败: {e}")
        return None

def generate_system_prompt():
    """生成系统提示词"""
    return """你是一个专业的风力发电机智能诊断专家，具有丰富的风机设备维护经验。
请根据提供的风机数据进行分析，并按以下格式返回结果：

请严格按照以下JSON格式返回：
{
    "diagnosis": [
        "设备状态诊断（30-40字，描述主要设备状态）",
        "运行性能诊断（30-40字，描述功率、振动等运行参数）",
        "温度状况诊断（30-40字，描述温度异常情况）",
        "告警情况诊断（30-40字，描述近期告警和趋势）"
    ],
    "suggestions": [
        "维护建议1（20-30字，具体可操作）",
        "维护建议2（20-30字，具体可操作）",
        "维护建议3（20-30字，具体可操作）"
    ]
}

诊断要求：
1. 诊断分为多条，每条针对不同方面，长度控制在30-40字
2. 第一条：重点关注设备状态（正常/预警/故障设备统计）
3. 第二条：分析运行性能（功率输出、振动水平、运行效率）
4. 第三条：评估温度状况（各设备温度是否正常）
5. 第四条：总结告警情况（近期告警数量和严重程度）
6. 维护建议要具体可操作，每条建议简明扼要
7. 如果某方面无异常可简要说明正常，但仍需提供4条诊断
8. 建议数量控制在3-4条，避免过多冗余信息"""

@ai_diagnosis_bp.route('/ai-diagnosis/<turbine_id>', methods=['POST'])
def get_ai_diagnosis(turbine_id):
    """获取风机AI诊断和建议 - 使用前端传递的实时数据"""
    try:
        # 获取前端传递的实时状态数据
        request_data = request.get_json()
        if not request_data:
            return jsonify({'error': '请提供风机状态数据'}), 400
        
        # 验证必需的状态数据字段
        required_fields = [
            'status', 'power_output', 'wind_speed', 'vibration',
            'pitch_system_status', 'yaw_system_status', 'main_bearing_status',
            'gearbox_status', 'generator_status', 'converter_status',
            'fan1_status', 'fan2_status', 'fan3_status'
        ]
        
        frontend_status_data = request_data.get('status_data', {})
        
        # 检查必需字段
        missing_fields = []
        for field in required_fields:
            if field not in frontend_status_data:
                missing_fields.append(field)
        
        if missing_fields:
            return jsonify({
                'error': f'缺少必需的状态数据字段: {", ".join(missing_fields)}',
                'required_fields': required_fields
            }), 400
        
        # 1. 获取风机数据（使用前端传递的状态数据）
        turbine_data = get_turbine_data_with_frontend_status(turbine_id, frontend_status_data)
        if not turbine_data:
            return jsonify({'error': f'未找到风机 {turbine_id} 的基础信息'}), 404
        
        # 2. 检查是否有状态数据
        if not turbine_data['current_status']:
            return jsonify({'error': f'风机 {turbine_id} 状态数据不完整'}), 400
        
        # 3. 准备AI分析的数据摘要
        analysis_data = {
            'turbine_id': turbine_id,
            'model': turbine_data['basic_info']['model'] if turbine_data['basic_info'] else '未知',
            'current_status': turbine_data['current_status']['status'],
            'health_percentage': turbine_data['device_health']['health_percentage'],
            'problem_devices': turbine_data['problem_devices'],
            'power_output': turbine_data['current_status']['power_output'],
            'wind_speed': turbine_data['current_status']['wind_speed'],
            'vibration': turbine_data['current_status']['vibration'],
            'recent_alerts_count': len(turbine_data['recent_alerts'])
        }
        
        # 4. 调用DeepSeek API
        client = DeepSeekClient()
        
        messages = [
            {"role": "system", "content": generate_system_prompt()},
            {"role": "user", "content": f"请分析以下风机数据：\n{json.dumps(analysis_data, ensure_ascii=False, indent=2)}"}
        ]
        
        result = client.chat_completion(
            messages,
            temperature=0.2,  # 降低随机性，确保专业性
            max_tokens=1000  # 适当增加Token限制以支持更详细的诊断
        )
        
        if not result:
            return jsonify({'error': 'AI诊断服务暂时不可用'}), 503
        
        # 5. 解析AI响应
        ai_response = result['choices'][0]['message']['content']
        
        # 尝试解析JSON格式的响应
        try:
            # 提取JSON部分
            if '{' in ai_response and '}' in ai_response:
                json_start = ai_response.find('{')
                json_end = ai_response.rfind('}') + 1
                json_content = ai_response[json_start:json_end]
                ai_analysis = json.loads(json_content)
            else:
                raise ValueError("响应不包含JSON格式")
                
        except (json.JSONDecodeError, ValueError):
            # 如果JSON解析失败，使用文本分割
            lines = ai_response.strip().split('\n')
            # 提取非空行
            non_empty_lines = [line.strip() for line in lines if line.strip()]
            
            if len(non_empty_lines) >= 4:
                # 假设前4行是诊断，后面是建议
                diagnosis = non_empty_lines[:4]
                suggestions = non_empty_lines[4:8]  # 最多取4条建议
            else:
                # 如果行数不够，提供默认诊断
                diagnosis = [
                    "设备整体状态需要详细检查",
                    "运行参数需要进一步分析", 
                    "温度状况需要持续监控",
                    "告警情况需要及时处理"
                ]
                suggestions = non_empty_lines if non_empty_lines else ["建议进行全面检查"]
            
            ai_analysis = {
                'diagnosis': diagnosis,
                'suggestions': suggestions[:4]  # 建议数量限制为4条
            }
        
        # 6. 构建响应数据
        response_data = {
            'turbine_id': turbine_id,
            'analysis_time': datetime.utcnow().isoformat(),
            'data_summary': {
                'health_percentage': turbine_data['device_health']['health_percentage'],
                'problem_count': len(turbine_data['problem_devices']),
                'alert_count': len(turbine_data['recent_alerts']),
                'current_status': turbine_data['current_status']['status']
            },
            'ai_diagnosis': {
                'diagnosis': ai_analysis.get('diagnosis', [
                    "设备状态需要详细检查",
                    "运行参数需要分析", 
                    "温度监控需要加强",
                    "告警处理需要关注"
                ]),
                'suggestions': ai_analysis.get('suggestions', ['建议进行详细检查'])
            },
            'detailed_data': turbine_data,
            'token_usage': result.get('usage', {})
        }
        
        return jsonify(response_data), 200
        
    except Exception as e:
        return jsonify({'error': f'AI诊断失败: {str(e)}'}), 500

@ai_diagnosis_bp.route('/ai-diagnosis/batch', methods=['POST'])
def batch_ai_diagnosis():
    """批量AI诊断"""
    try:
        data = request.get_json()
        turbine_ids = data.get('turbine_ids', [])
        
        if not turbine_ids:
            return jsonify({'error': '请提供风机ID列表'}), 400
        
        results = []
        
        for turbine_id in turbine_ids:
            # 获取单个风机的诊断（简化版）
            turbine_data = get_turbine_data(turbine_id)
            
            if turbine_data and turbine_data['current_status']:
                health_percentage = turbine_data['device_health']['health_percentage']
                problem_count = len(turbine_data['problem_devices'])
                
                # 简单的状态评估
                if health_percentage >= 90:
                    diagnosis = "设备运行正常"
                elif health_percentage >= 70:
                    diagnosis = "部分设备需要关注"
                else:
                    diagnosis = "多个设备存在问题，需要重点维护"
                
                results.append({
                    'turbine_id': turbine_id,
                    'health_percentage': health_percentage,
                    'problem_count': problem_count,
                    'quick_diagnosis': diagnosis,
                    'status': 'success'
                })
            else:
                results.append({
                    'turbine_id': turbine_id,
                    'status': 'no_data',
                    'message': '无可用数据'
                })
        
        return jsonify({
            'batch_results': results,
            'total_count': len(turbine_ids),
            'analysis_time': datetime.utcnow().isoformat()
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'批量诊断失败: {str(e)}'}), 500

@ai_diagnosis_bp.route('/ai-diagnosis/health', methods=['GET'])
def ai_service_health():
    """检查AI诊断服务状态"""
    try:
        client = DeepSeekClient()
        
        # 简单测试请求
        test_messages = [
            {"role": "user", "content": "Hello"}
        ]
        
        result = client.chat_completion(test_messages, max_tokens=10)
        
        if result:
            return jsonify({
                'status': 'healthy',
                'message': 'AI诊断服务正常',
                'api_available': True,
                'timestamp': datetime.utcnow().isoformat()
            }), 200
        else:
            return jsonify({
                'status': 'degraded',
                'message': 'AI服务连接异常',
                'api_available': False,
                'timestamp': datetime.utcnow().isoformat()
            }), 503
            
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': f'AI服务检查失败: {str(e)}',
            'api_available': False,
            'timestamp': datetime.utcnow().isoformat()
        }), 500 