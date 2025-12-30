#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
单个风机AI诊断交互式测试脚本
用户可以输入风机编号进行AI诊断测试
"""

import requests
import json
import sys
from datetime import datetime

# 服务器配置
BASE_URL = 'http://127.0.0.1:5000/api'
TIMEOUT = 120  # 增加到120秒，让AI分析有更多时间

def check_service():
    """检查服务状态"""
    try:
        print("🔍 检查服务状态...")
        
        # 检查基础服务
        response = requests.get(f'{BASE_URL}/health', timeout=5)
        if response.status_code != 200:
            print("❌ Flask服务不可用")
            return False
        
        # 检查AI诊断服务
        response = requests.get(f'{BASE_URL}/ai-diagnosis/health', timeout=10)
        if response.status_code != 200:
            print("❌ AI诊断服务不可用")
            return False
        
        result = response.json()
        if result.get('status') != 'healthy':
            print(f"❌ AI服务状态异常: {result.get('message', '未知错误')}")
            return False
        
        print("✅ 所有服务正常运行")
        return True
        
    except requests.exceptions.ConnectionError:
        print("❌ 无法连接到服务器，请确保Flask应用正在运行 (python app.py)")
        return False
    except Exception as e:
        print(f"❌ 服务检查失败: {e}")
        return False

def get_available_turbines():
    """获取可用的风机列表"""
    try:
        response = requests.get(f'{BASE_URL}/turbine-list', timeout=10)
        if response.status_code == 200:
            result = response.json()
            return result.get('turbine_list', [])
        else:
            return []
    except:
        return []

def diagnose_turbine(turbine_id):
    """诊断指定风机"""
    print(f"\n🔄 正在诊断风机 {turbine_id}...")
    print("-" * 50)
    
    try:
        # 发送诊断请求
        response = requests.get(f'{BASE_URL}/ai-diagnosis/{turbine_id}', timeout=TIMEOUT)
        
        if response.status_code == 200:
            result = response.json()
            display_diagnosis_result(result)
            return True
            
        elif response.status_code == 404:
            print(f"❌ 风机 {turbine_id} 不存在或无数据")
            print("💡 请检查风机编号是否正确")
            return False
            
        elif response.status_code == 503:
            print("❌ AI诊断服务暂时不可用")
            print("💡 请稍后重试或检查DeepSeek API配置")
            return False
            
        else:
            print(f"❌ 请求失败: HTTP {response.status_code}")
            try:
                error_data = response.json()
                print(f"错误信息: {error_data.get('error', '未知错误')}")
            except:
                print(f"响应内容: {response.text}")
            return False
            
    except requests.exceptions.Timeout:
        print(f"⏰ 诊断请求超时 (超过{TIMEOUT}秒)")
        print("💡 AI分析可能需要更长时间，请稍后重试")
        return False
        
    except requests.exceptions.ConnectionError:
        print("❌ 连接失败，服务器可能已停止")
        return False
        
    except Exception as e:
        print(f"❌ 请求异常: {e}")
        return False

def display_diagnosis_result(result):
    """显示诊断结果"""
    try:
        turbine_id = result.get('turbine_id', '未知')
        data_summary = result.get('data_summary', {})
        ai_diagnosis = result.get('ai_diagnosis', {})
        analysis_time = result.get('analysis_time', '')
        
        print(f"✅ 风机 {turbine_id} AI诊断完成")
        print(f"📅 分析时间: {analysis_time}")
        
        # 数据摘要
        print(f"\n📊 设备状态摘要:")
        print(f"   健康度: {data_summary.get('health_percentage', 0)}%")
        print(f"   问题设备: {data_summary.get('problem_count', 0)}个")
        print(f"   近期告警: {data_summary.get('alert_count', 0)}条")
        print(f"   当前状态: {data_summary.get('current_status', '未知')}")
        
        # AI诊断结论
        diagnosis = ai_diagnosis.get('diagnosis', [])
        print(f"\n🧠 AI诊断结论 (共{len(diagnosis)}条):")
        if isinstance(diagnosis, list):
            for i, diag in enumerate(diagnosis, 1):
                diagnosis_length = len(diag)
                print(f"   {i}. {diag} ({diagnosis_length}字)")
        else:
            # 兼容旧格式（单个字符串）
            diagnosis_length = len(diagnosis)
            print(f"   {diagnosis} ({diagnosis_length}字)")
        
        # 维护建议
        suggestions = ai_diagnosis.get('suggestions', [])
        print(f"\n💡 维护建议 (共{len(suggestions)}条):")
        if suggestions:
            for i, suggestion in enumerate(suggestions, 1):
                suggestion_length = len(suggestion)
                print(f"   {i}. {suggestion} ({suggestion_length}字)")
        else:
            print("   暂无具体建议")
        
        # Token使用情况
        token_usage = result.get('token_usage', {})
        if token_usage:
            total_tokens = token_usage.get('total_tokens', 0)
            prompt_tokens = token_usage.get('prompt_tokens', 0)
            completion_tokens = token_usage.get('completion_tokens', 0)
            print(f"\n📈 Token使用统计:")
            print(f"   输入Token: {prompt_tokens}")
            print(f"   输出Token: {completion_tokens}")
            print(f"   总计Token: {total_tokens}")
        
        # 长度分析
        print(f"\n📏 响应质量分析:")
        if isinstance(diagnosis, list):
            suitable_diagnosis = 0
            total_diagnosis_length = 0
            for diag in diagnosis:
                diag_length = len(diag)
                total_diagnosis_length += diag_length
                if 25 <= diag_length <= 45:
                    suitable_diagnosis += 1
            
            avg_diagnosis_length = total_diagnosis_length / len(diagnosis) if diagnosis else 0
            print(f"   ✅ 诊断条数: {len(diagnosis)}条")
            print(f"   ✅ 平均长度: {avg_diagnosis_length:.1f}字")
            print(f"   ✅ 合适长度诊断: {suitable_diagnosis}/{len(diagnosis)}条")
        else:
            # 兼容旧格式
            diagnosis_length = len(diagnosis)
            if 60 <= diagnosis_length <= 100:
                print(f"   ✅ 诊断长度合适: {diagnosis_length}字")
            else:
                print(f"   ⚠️  诊断长度: {diagnosis_length}字")
        
        suitable_suggestions = sum(1 for s in suggestions if 15 <= len(s) <= 40)
        print(f"   ✅ 合适长度建议: {suitable_suggestions}/{len(suggestions)}条")
        
    except Exception as e:
        print(f"❌ 显示结果时出错: {e}")
        print("原始响应:")
        print(json.dumps(result, ensure_ascii=False, indent=2))

def show_available_turbines():
    """显示可用的风机列表"""
    print("\n📋 获取可用风机列表...")
    turbines = get_available_turbines()
    
    if turbines:
        print(f"✅ 找到 {len(turbines)} 台风机:")
        for turbine in turbines[:10]:  # 显示前10台
            turbine_id = turbine.get('turbine_id', '')
            health = turbine.get('health_percentage', 0)
            status = turbine.get('status', '未知')
            print(f"   {turbine_id}: 健康度{health}% | 状态: {status}")
        
        if len(turbines) > 10:
            print(f"   ... 还有 {len(turbines) - 10} 台风机")
        
        print("\n💡 您可以输入以上任意风机编号进行诊断")
    else:
        print("⚠️  无法获取风机列表，但您仍可以手动输入风机编号")
        print("💡 常见风机编号: F01, F02, F03, ..., F20")

def main():
    """主函数"""
    print("🚀 风机AI诊断交互式测试工具")
    print("=" * 60)
    print(f"⏰ 启动时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("=" * 60)
    
    # 检查服务状态
    if not check_service():
        print("\n❌ 服务检查失败，无法继续测试")
        print("\n💡 解决方案:")
        print("   1. 确保Flask应用正在运行: python app.py")
        print("   2. 检查DeepSeek API密钥配置")
        print("   3. 确认服务器地址: http://127.0.0.1:5000")
        return
    
    # 显示可用风机
    show_available_turbines()
    
    print("\n" + "=" * 60)
    print("🎯 开始交互式测试")
    print("💡 输入 'list' 查看风机列表")
    print("💡 输入 'quit' 或 'exit' 退出程序")
    print("=" * 60)
    
    # 交互式测试循环
    while True:
        try:
            # 获取用户输入
            user_input = input("\n🔍 请输入风机编号 (如 F01): ").strip()
            
            # 处理退出命令
            if user_input.lower() in ['quit', 'exit', 'q']:
                print("\n👋 感谢使用AI诊断测试工具，再见！")
                break
            
            # 处理查看列表命令
            if user_input.lower() in ['list', 'ls']:
                show_available_turbines()
                continue
            
            # 验证输入
            if not user_input:
                print("⚠️  请输入有效的风机编号")
                continue
            
            # 转换为大写（统一格式）
            turbine_id = user_input.upper()
            
            # 执行诊断
            success = diagnose_turbine(turbine_id)
            
            if success:
                print(f"\n✅ 风机 {turbine_id} 诊断完成")
            else:
                print(f"\n❌ 风机 {turbine_id} 诊断失败")
            
            print("\n" + "-" * 50)
            
        except KeyboardInterrupt:
            print("\n\n👋 用户中断，程序退出")
            break
        except EOFError:
            print("\n\n👋 输入结束，程序退出")
            break
        except Exception as e:
            print(f"\n❌ 程序异常: {e}")
            print("💡 请重新输入或退出程序")

if __name__ == "__main__":
    main() 