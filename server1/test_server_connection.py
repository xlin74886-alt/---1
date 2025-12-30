#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import paramiko
import time

# 服务器配置
ECS_CONFIG = {
    'hostname': '117.72.82.85',
    'port': 22,
    'username': 'root',
    'password': '9#x!L8@vQa3m',
    'remote_path': '/var/www/hy/wd'
}

def test_server_connection():
    """测试服务器连接和目录结构"""
    ssh_client = None
    
    try:
        print("🔗 正在连接到ECS服务器...")
        ssh_client = paramiko.SSHClient()
        ssh_client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
        
        ssh_client.connect(
            hostname=ECS_CONFIG['hostname'],
            port=ECS_CONFIG['port'],
            username=ECS_CONFIG['username'],
            password=ECS_CONFIG['password'],
            timeout=30
        )
        
        print("✅ 连接成功!")
        
        # 测试连接
        print("\n🔧 测试连接...")
        stdin, stdout, stderr = ssh_client.exec_command('echo "连接测试成功"')
        result = stdout.read().decode().strip()
        print(f"测试结果: {result}")
        
        # 检查当前目录
        print("\n📂 检查当前工作目录...")
        stdin, stdout, stderr = ssh_client.exec_command('pwd')
        current_dir = stdout.read().decode().strip()
        print(f"当前目录: {current_dir}")
        
        # 检查 /var/www/hy 目录
        print("\n📁 检查 /var/www/hy 目录...")
        stdin, stdout, stderr = ssh_client.exec_command('ls -la /var/www/hy')
        output = stdout.read().decode()
        error = stderr.read().decode()
        
        if output:
            print("目录内容:")
            print(output)
        if error:
            print(f"错误信息: {error}")
        
        # 检查 /var/www/hy/wd 目录
        print(f"\n📄 检查目标目录 {ECS_CONFIG['remote_path']}...")
        stdin, stdout, stderr = ssh_client.exec_command(f"ls -la {ECS_CONFIG['remote_path']}")
        output = stdout.read().decode()
        error = stderr.read().decode()
        
        if output:
            print("目标目录内容:")
            print(output)
        elif error:
            print(f"目标目录不存在或无权限: {error}")
            
            # 尝试创建目录
            print(f"\n🔨 尝试创建目录 {ECS_CONFIG['remote_path']}...")
            stdin, stdout, stderr = ssh_client.exec_command(f"mkdir -p {ECS_CONFIG['remote_path']}")
            create_error = stderr.read().decode()
            
            if create_error:
                print(f"创建目录失败: {create_error}")
            else:
                print("✅ 目录创建成功!")
                
                # 设置权限
                print("🔒 设置目录权限...")
                commands = [
                    f"chown -R apache:apache {ECS_CONFIG['remote_path']}",
                    f"chmod -R 755 {ECS_CONFIG['remote_path']}"
                ]
                
                for cmd in commands:
                    print(f"执行: {cmd}")
                    stdin, stdout, stderr = ssh_client.exec_command(cmd)
                    cmd_error = stderr.read().decode()
                    if cmd_error:
                        print(f"警告: {cmd_error}")
                    else:
                        print("✅ 权限设置成功")
                
                # 再次检查目录
                print(f"\n🔍 再次检查目录 {ECS_CONFIG['remote_path']}...")
                stdin, stdout, stderr = ssh_client.exec_command(f"ls -la {ECS_CONFIG['remote_path']}")
                output = stdout.read().decode()
                print("目录内容:")
                print(output)
        
        # 检查Apache用户是否存在
        print("\n👤 检查Apache用户...")
        stdin, stdout, stderr = ssh_client.exec_command('id apache')
        user_info = stdout.read().decode().strip()
        user_error = stderr.read().decode().strip()
        
        if user_info:
            print(f"Apache用户信息: {user_info}")
        elif user_error:
            print(f"Apache用户不存在: {user_error}")
            # 检查其他可能的Web服务器用户
            for web_user in ['www-data', 'httpd', 'nginx']:
                stdin, stdout, stderr = ssh_client.exec_command(f'id {web_user}')
                alt_user_info = stdout.read().decode().strip()
                if alt_user_info:
                    print(f"找到Web服务器用户 {web_user}: {alt_user_info}")
                    break
        
        # 检查磁盘空间
        print("\n💾 检查磁盘空间...")
        stdin, stdout, stderr = ssh_client.exec_command('df -h /var/www')
        disk_info = stdout.read().decode()
        print("磁盘使用情况:")
        print(disk_info)
        
        return True
        
    except Exception as e:
        print(f"❌ 连接失败: {e}")
        return False
        
    finally:
        if ssh_client:
            ssh_client.close()
            print("\n🔐 连接已关闭")

if __name__ == "__main__":
    print("🚀 开始ECS服务器连接测试")
    print("="*50)
    
    success = test_server_connection()
    
    print("\n" + "="*50)
    if success:
        print("✅ 服务器连接测试完成!")
    else:
        print("❌ 服务器连接测试失败!") 