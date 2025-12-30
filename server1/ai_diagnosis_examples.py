#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
AI诊断接口调用示例
演示如何在不同场景下调用风机AI诊断功能
"""

import requests
import json
from datetime import datetime

# 服务器配置
BASE_URL = 'http://127.0.0.1:5000/api'
HEADERS = {'Content-Type': 'application/json'}

class WindTurbineAIDiagnosis:
    """风机AI诊断客户端"""
    
    def __init__(self, base_url=BASE_URL):
        self.base_url = base_url
        self.headers = HEADERS
    
    def check_ai_service(self):
        """检查AI服务状态"""
        try:
            response = requests.get(f'{self.base_url}/ai-diagnosis/health', timeout=10)
            return response.status_code == 200, response.json()
        except Exception as e:
            return False, {'error': str(e)}
    
    def diagnose_single_turbine(self, turbine_id):
        """单个风机AI诊断"""
        try:
            response = requests.get(
                f'{self.base_url}/ai-diagnosis/{turbine_id}',
                timeout=30
            )
            
            if response.status_code == 200:
                return True, response.json()
            else:
                return False, {'error': response.text, 'status_code': response.status_code}
                
        except Exception as e:
            return False, {'error': str(e)}
    
    def diagnose_batch_turbines(self, turbine_ids):
        """批量风机AI诊断"""
        try:
            payload = {'turbine_ids': turbine_ids}
            response = requests.post(
                f'{self.base_url}/ai-diagnosis/batch',
                headers=self.headers,
                json=payload,
                timeout=60
            )
            
            if response.status_code == 200:
                return True, response.json()
            else:
                return False, {'error': response.text, 'status_code': response.status_code}
                
        except Exception as e:
            return False, {'error': str(e)}

def example_single_diagnosis():
    """示例：单个风机诊断"""
    print("🔍 单个风机AI诊断示例")
    print("-" * 40)
    
    client = WindTurbineAIDiagnosis()
    
    # 1. 检查AI服务状态
    is_healthy, health_data = client.check_ai_service()
    if not is_healthy:
        print("❌ AI服务不可用:", health_data)
        return
    
    print("✅ AI服务正常")
    
    # 2. 诊断指定风机
    turbine_id = 'F01'
    success, result = client.diagnose_single_turbine(turbine_id)
    
    if success:
        # 解析诊断结果
        data_summary = result['data_summary']
        ai_diagnosis = result['ai_diagnosis']
        
        print(f"\n📊 风机 {turbine_id} 诊断结果:")
        print(f"   健康度: {data_summary['health_percentage']}%")
        print(f"   问题设备: {data_summary['problem_count']}个")
        print(f"   近期告警: {data_summary['alert_count']}条")
        
        # 显示多条AI诊断
        diagnosis = ai_diagnosis['diagnosis']
        print(f"\n🧠 AI诊断 (共{len(diagnosis)}条):")
        if isinstance(diagnosis, list):
            for i, diag in enumerate(diagnosis, 1):
                print(f"   {i}. {diag}")
        else:
            # 兼容旧格式
            print(f"   {diagnosis}")
        
        print(f"\n💡 维护建议:")
        for i, suggestion in enumerate(ai_diagnosis['suggestions'], 1):
            print(f"   {i}. {suggestion}")
            
        # Token使用情况
        if 'token_usage' in result:
            tokens = result['token_usage']
            print(f"\n📈 Token使用: {tokens.get('total_tokens', 0)}个")
            
    else:
        print(f"❌ 诊断失败: {result}")

def example_batch_diagnosis():
    """示例：批量风机诊断"""
    print("\n🔄 批量风机AI诊断示例")
    print("-" * 40)
    
    client = WindTurbineAIDiagnosis()
    
    # 批量诊断多台风机
    turbine_ids = ['F01', 'F02', 'F03', 'F04', 'F05']
    success, result = client.diagnose_batch_turbines(turbine_ids)
    
    if success:
        batch_results = result['batch_results']
        total_count = result['total_count']
        
        print(f"📊 批量诊断完成，共处理 {total_count} 台风机:")
        
        for item in batch_results:
            turbine_id = item['turbine_id']
            status = item['status']
            
            if status == 'success':
                health = item['health_percentage']
                problems = item['problem_count']
                diagnosis = item['quick_diagnosis']
                
                # 状态图标
                if health >= 90:
                    icon = "✅"
                elif health >= 70:
                    icon = "⚠️"
                else:
                    icon = "❌"
                
                print(f"   {icon} {turbine_id}: {health}% | {problems}个问题 | {diagnosis}")
            else:
                print(f"   ❌ {turbine_id}: 无数据")
    else:
        print(f"❌ 批量诊断失败: {result}")

def example_integration_with_frontend():
    """示例：前端集成方案"""
    print("\n🌐 前端集成示例")
    print("-" * 40)
    
    # JavaScript调用示例
    js_example = """
    // JavaScript前端调用示例（适配多条诊断格式）
    
    // 1. 单个风机诊断
    async function diagnoseSingleTurbine(turbineId) {
        try {
            const response = await fetch(`/api/ai-diagnosis/${turbineId}`);
            const result = await response.json();
            
            if (response.ok) {
                // 显示基础信息
                document.getElementById('health-percentage').textContent = 
                    `${result.data_summary.health_percentage}%`;
                
                // 显示多条AI诊断
                const diagnosisList = document.getElementById('diagnosis-list');
                const diagnosis = result.ai_diagnosis.diagnosis;
                
                if (Array.isArray(diagnosis)) {
                    diagnosisList.innerHTML = diagnosis
                        .map((diag, index) => `<li><strong>诊断${index+1}:</strong> ${diag}</li>`)
                        .join('');
                } else {
                    // 兼容旧格式
                    diagnosisList.innerHTML = `<li>${diagnosis}</li>`;
                }
                
                // 显示维护建议
                const suggestionsList = document.getElementById('suggestions-list');
                suggestionsList.innerHTML = result.ai_diagnosis.suggestions
                    .map((suggestion, index) => `<li><strong>建议${index+1}:</strong> ${suggestion}</li>`)
                    .join('');
                    
            } else {
                console.error('诊断失败:', result.error);
            }
        } catch (error) {
            console.error('请求异常:', error);
        }
    }
    
    // 2. 批量诊断
    async function diagnoseBatchTurbines(turbineIds) {
        try {
            const response = await fetch('/api/ai-diagnosis/batch', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({turbine_ids: turbineIds})
            });
            
            const result = await response.json();
            if (response.ok) {
                // 更新批量诊断结果
                updateBatchResultsUI(result.batch_results);
            }
        } catch (error) {
            console.error('批量诊断异常:', error);
        }
    }
    
    // 3. 检查AI服务状态
    async function checkAIService() {
        try {
            const response = await fetch('/api/ai-diagnosis/health');
            const result = await response.json();
            
            // 更新服务状态指示器
            updateServiceStatusUI(result.status === 'healthy');
        } catch (error) {
            updateServiceStatusUI(false);
        }
    }
    
    // 4. HTML结构示例
    /*
    <div class="diagnosis-panel">
        <h3>健康度: <span id="health-percentage">--</span></h3>
        
        <div class="diagnosis-section">
            <h4>🧠 AI诊断结论</h4>
            <ul id="diagnosis-list">
                <!-- 多条诊断将在这里显示 -->
            </ul>
        </div>
        
        <div class="suggestions-section">
            <h4>💡 维护建议</h4>
            <ul id="suggestions-list">
                <!-- 建议列表将在这里显示 -->
            </ul>
        </div>
    </div>
    */
    """
    
    print(js_example)

def example_curl_commands():
    """示例：curl命令调用"""
    print("\n💻 curl命令调用示例")
    print("-" * 40)
    
    curl_examples = [
        "# 1. 检查AI服务健康状态",
        "curl -X GET http://127.0.0.1:5000/api/ai-diagnosis/health",
        "",
        "# 2. 单个风机AI诊断",
        "curl -X GET http://127.0.0.1:5000/api/ai-diagnosis/F01",
        "",
        "# 3. 批量风机诊断",
        "curl -X POST http://127.0.0.1:5000/api/ai-diagnosis/batch \\",
        "     -H 'Content-Type: application/json' \\",
        "     -d '{\"turbine_ids\": [\"F01\", \"F02\", \"F03\"]}'",
        "",
        "# 4. 获取风机列表（用于选择框）",
        "curl -X GET http://127.0.0.1:5000/api/turbine-list",
        "",
        "# 5. 获取风机完整信息",
        "curl -X GET http://127.0.0.1:5000/api/turbine-complete-info/F01"
    ]
    
    for line in curl_examples:
        print(line)

def main():
    """主函数 - 运行所有示例"""
    print("🚀 风机AI诊断接口调用示例")
    print(f"⏰ 时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("=" * 60)
    
    try:
        # 运行各种示例
        example_single_diagnosis()
        example_batch_diagnosis()
        example_integration_with_frontend()
        example_curl_commands()
        
    except KeyboardInterrupt:
        print("\n⏹️  示例被用户中断")
    except Exception as e:
        print(f"\n❌ 示例运行错误: {e}")
    
    print("\n" + "=" * 60)
    print("📚 更多API信息请查看:")
    print("   - API文档: API调用指南.md")
    print("   - 测试脚本: test_ai_diagnosis.py")
    print("   - 路由实现: routes/ai_diagnosis_routes.py")
    print("=" * 60)

if __name__ == "__main__":
    main() 