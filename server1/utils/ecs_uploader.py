#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import paramiko
import os
import sys
from scp import SCPClient
import time
from pathlib import Path

class ECSFileTransfer:
    """阿里云ECS文件传输类"""
    
    def __init__(self, hostname, port=22, username='root', password=None):
        """
        初始化ECS连接参数
        
        Args:
            hostname (str): 服务器IP地址
            port (int): SSH端口，默认22
            username (str): 用户名，默认root
            password (str): 密码
        """
        self.hostname = hostname
        self.port = port
        self.username = username
        self.password = password
        self.ssh_client = None
        self.scp_client = None
    
    def connect(self):
        """建立SSH连接"""
        try:
            self.ssh_client = paramiko.SSHClient()
            # 自动添加主机密钥
            self.ssh_client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
            
            print(f"正在连接到 {self.hostname}:{self.port}...")
            self.ssh_client.connect(
                hostname=self.hostname,
                port=self.port,
                username=self.username,
                password=self.password,
                timeout=30
            )
            
            # 创建SCP客户端
            self.scp_client = SCPClient(self.ssh_client.get_transport())
            print("✅ 连接成功！")
            return True
            
        except paramiko.AuthenticationException:
            print("❌ 认证失败，请检查用户名和密码")
            return False
        except paramiko.SSHException as e:
            print(f"❌ SSH连接错误: {e}")
            return False
        except Exception as e:
            print(f"❌ 连接失败: {e}")
            return False
    
    def disconnect(self):
        """关闭连接"""
        if self.scp_client:
            self.scp_client.close()
        if self.ssh_client:
            self.ssh_client.close()
        print("🔐 连接已关闭")
    
    def upload_file(self, local_path, remote_path, progress=True):
        """
        上传文件到服务器
        
        Args:
            local_path (str): 本地文件路径
            remote_path (str): 远程文件路径
            progress (bool): 是否显示进度
        
        Returns:
            bool: 上传是否成功
        """
        if not self.ssh_client:
            print("❌ 请先建立连接")
            return False
        
        try:
            # 检查本地文件是否存在
            if not os.path.exists(local_path):
                print(f"❌ 本地文件不存在: {local_path}")
                return False
            
            file_size = os.path.getsize(local_path)
            print(f"📤 开始上传文件: {local_path} -> {remote_path}")
            print(f"📊 文件大小: {self._format_size(file_size)}")
            
            # 确保远程目录存在
            remote_dir = os.path.dirname(remote_path)
            if remote_dir:
                self.ssh_client.exec_command(f"mkdir -p '{remote_dir}'")
            
            # 定义进度回调函数
            def progress_callback(filename, size, sent):
                if progress and size > 0:
                    percent = (sent / size) * 100
                    print(f"\r上传进度: {percent:.1f}% ({self._format_size(sent)}/{self._format_size(size)})", end='')
            
            start_time = time.time()
            
            # 创建 SCPClient 对象时传递 progress_callback
            with SCPClient(self.ssh_client.get_transport(), progress=progress_callback) as scp:
                scp.put(local_path, remote_path)
            
            end_time = time.time()
            duration = end_time - start_time
            
            if progress:
                print()  # 换行
            print(f"✅ 上传完成！耗时: {duration:.2f}秒")
            if file_size > 0 and duration > 0:
                print(f"📈 平均速度: {self._format_size(file_size / duration)}/s")
            
            # 设置文件权限
            self._set_file_permissions(remote_path)
            
            return True
            
        except Exception as e:
            print(f"\n❌ 上传失败: {e}")
            return False
    
    def list_remote_files(self, remote_path='.'):
        """
        列出远程目录内容
        
        Args:
            remote_path (str): 远程路径，默认当前目录
        
        Returns:
            list: 文件列表
        """
        if not self.ssh_client:
            print("❌ 请先建立连接")
            return []
        
        try:
            stdin, stdout, stderr = self.ssh_client.exec_command(f"ls -la '{remote_path}'")
            output = stdout.read().decode('utf-8')
            error = stderr.read().decode('utf-8')
            
            if error:
                print(f"❌ 错误: {error}")
                return []
            
            print(f"📂 远程目录 {remote_path} 内容:")
            print(output)
            return output.split('\n')
            
        except Exception as e:
            print(f"❌ 列出文件失败: {e}")
            return []
    
    def delete_file(self, remote_path):
        """
        删除服务器上的文件
        
        Args:
            remote_path (str): 远程文件路径
        
        Returns:
            bool: 删除是否成功
        """
        if not self.ssh_client:
            print("❌ 请先建立连接")
            return False
        
        try:
            # 执行删除命令
            stdin, stdout, stderr = self.ssh_client.exec_command(f"rm -f '{remote_path}'")
            exit_code = stdout.channel.recv_exit_status()
            
            if exit_code == 0:
                print(f"✅ 文件删除成功: {remote_path}")
                return True
            else:
                error_msg = stderr.read().decode('utf-8')
                print(f"❌ 文件删除失败: {error_msg}")
                return False
            
        except Exception as e:
            print(f"❌ 删除文件失败: {e}")
            return False
    
    def _set_file_permissions(self, remote_path):
        """设置文件权限和所有权"""
        try:
            commands = [
                f"chown apache:apache '{remote_path}'",  # 设置文件所有权为apache
                f"chmod 644 '{remote_path}'"             # 设置文件权限为644
            ]
            
            for cmd in commands:
                stdin, stdout, stderr = self.ssh_client.exec_command(cmd)
                exit_code = stdout.channel.recv_exit_status()
                if exit_code != 0:
                    error_msg = stderr.read().decode('utf-8')
                    print(f"⚠️ 权限设置警告 ({cmd}): {error_msg}")
                    
        except Exception as e:
            print(f"⚠️ 设置文件权限时出错: {e}")
    
    def _format_size(self, bytes_size):
        """格式化文件大小"""
        for unit in ['B', 'KB', 'MB', 'GB', 'TB']:
            if bytes_size < 1024.0:
                return f"{bytes_size:.2f}{unit}"
            bytes_size /= 1024.0
        return f"{bytes_size:.2f}PB"


# 全局配置 - 固定的ECS配置
ECS_CONFIG = {
    'hostname': '117.72.82.85',
    'port': 22,
    'username': 'root',
    'password': '9#x!L8@vQa3m',
    'remote_base_path': '/var/www/hy/wd',  # 固定的远程路径
    'web_port': 8000,  # Web访问端口
    'web_path': '/wd'  # Web访问路径前缀，修正为/wd
}

def upload_file_to_ecs(file, filename, upload_type='documents', subfolder=None):
    """
    上传文件到ECS服务器的便捷函数
    
    Args:
        file: 文件对象或本地文件路径
        filename (str): 远程文件名
        upload_type (str): 上传类型，支持 'documents', 'maintenance_images'
        subfolder (str, optional): 远程子目录. Defaults to None.
    
    Returns:
        dict: {'success': bool, 'file_url': str, 'error': str}
    """
    print(f"🚀 开始上传文件到ECS: {filename}")
    
    # 根据upload_type确定文件夹路径
    type_folder_mapping = {
        'documents': '/var/www/hy/wd',          # 文档系统使用的文件夹
        'maintenance_images': '/var/www/hy/tp'  # 维修图片使用的文件夹
    }
    
    # 确定基础路径
    if upload_type in type_folder_mapping:
        base_path = type_folder_mapping[upload_type]
    else:
        base_path = ECS_CONFIG['remote_base_path']  # 默认路径
    
    # 创建传输对象
    transfer = ECSFileTransfer(
        hostname=ECS_CONFIG['hostname'],
        port=ECS_CONFIG['port'],
        username=ECS_CONFIG['username'],
        password=ECS_CONFIG['password']
    )
    
    try:
        # 建立连接
        if not transfer.connect():
            return {'success': False, 'file_url': None, 'error': "无法连接到ECS服务器"}
        
        # 构建完整的远程路径
        if subfolder:
            remote_path = f"{base_path}/{subfolder}/{filename}"
        else:
            remote_path = f"{base_path}/{filename}"
        
        # 处理文件输入类型
        if isinstance(file, str):
            # 如果是文件路径
            if not os.path.exists(file):
                return {'success': False, 'file_url': None, 'error': f"本地文件不存在: {file}"}
            success = transfer.upload_file(file, remote_path, progress=True)
        else:
            # 如果是文件对象，先保存到临时文件
            import tempfile
            with tempfile.NamedTemporaryFile(delete=False) as temp_file:
                # 读取上传文件内容
                file.seek(0)
                temp_file.write(file.read())
                temp_file_path = temp_file.name
            
            try:
                success = transfer.upload_file(temp_file_path, remote_path, progress=True)
            finally:
                # 删除临时文件
                if os.path.exists(temp_file_path):
                    os.unlink(temp_file_path)
        
        if success:
            # 构建访问URL
            if upload_type == 'maintenance_images':
                # 维修图片的访问路径
                if subfolder:
                    file_url = f"http://{ECS_CONFIG['hostname']}:{ECS_CONFIG['web_port']}/tp/{subfolder}/{filename}"
                else:
                    file_url = f"http://{ECS_CONFIG['hostname']}:{ECS_CONFIG['web_port']}/tp/{filename}"
            else:
                # 文档系统的访问路径
                web_path = ECS_CONFIG['web_path'].lstrip('/')
                if subfolder:
                    file_url = f"http://{ECS_CONFIG['hostname']}:{ECS_CONFIG['web_port']}/{web_path}/{subfolder}/{filename}"
                else:
                    file_url = f"http://{ECS_CONFIG['hostname']}:{ECS_CONFIG['web_port']}/{web_path}/{filename}"
            
            print(f"✅ 文件上传成功! URL: {file_url}")
            return {'success': True, 'file_url': file_url, 'error': None}
        else:
            return {'success': False, 'file_url': None, 'error': "文件上传失败"}
            
    except Exception as e:
        error_msg = f"上传过程中发生错误: {e}"
        print(f"❌ {error_msg}")
        return {'success': False, 'file_url': None, 'error': error_msg}
    
    finally:
        transfer.disconnect()

def delete_file_from_ecs(remote_filename, subfolder=None):
    """
    从ECS服务器删除文件的便捷函数
    
    Args:
        remote_filename (str): 远程文件名
        subfolder (str, optional): 远程子目录. Defaults to None.
    
    Returns:
        tuple: (success, error_message)
    """
    print(f"🗑️ 开始从ECS删除文件: {remote_filename}")
    
    # 创建传输对象
    transfer = ECSFileTransfer(
        hostname=ECS_CONFIG['hostname'],
        port=ECS_CONFIG['port'],
        username=ECS_CONFIG['username'],
        password=ECS_CONFIG['password']
    )
    
    try:
        # 建立连接
        if not transfer.connect():
            return False, "无法连接到ECS服务器"
        
        # 构建完整的远程路径
        base_path = ECS_CONFIG['remote_base_path']
        if subfolder:
            remote_path = f"{base_path}/{subfolder}/{remote_filename}"
        else:
            remote_path = f"{base_path}/{remote_filename}"
        
        # 删除文件
        success = transfer.delete_file(remote_path)
        
        if success:
            return True, None
        else:
            return False, "文件删除失败"
            
    except Exception as e:
        error_msg = f"删除过程中发生错误: {e}"
        print(f"❌ {error_msg}")
        return False, error_msg
    
    finally:
        transfer.disconnect()

def list_ecs_files():
    """
    列出ECS服务器文件的便捷函数
    
    Returns:
        tuple: (success, files_list, error_message)
    """
    print(f"📂 开始列出ECS文件: {ECS_CONFIG['remote_base_path']}")
    
    # 创建传输对象
    transfer = ECSFileTransfer(
        hostname=ECS_CONFIG['hostname'],
        port=ECS_CONFIG['port'],
        username=ECS_CONFIG['username'],
        password=ECS_CONFIG['password']
    )
    
    try:
        # 建立连接
        if not transfer.connect():
            return False, [], "无法连接到ECS服务器"
        
        # 列出文件
        stdin, stdout, stderr = transfer.ssh_client.exec_command(f"ls -la '{ECS_CONFIG['remote_base_path']}'")
        output = stdout.read().decode('utf-8')
        error = stderr.read().decode('utf-8')
        
        if error:
            return False, [], error
        
        files = []
        for line in output.split('\n')[1:]:  # 跳过第一行总计信息
            if line.strip() and not line.startswith('total'):
                parts = line.split()
                if len(parts) >= 9 and parts[0][0] != 'd':  # 不是目录
                    filename = ' '.join(parts[8:])
                    if filename not in ['.', '..']:
                        files.append({
                            'name': filename,
                            'size': parts[4],
                            'modified': ' '.join(parts[5:8])
                        })
        
        print(f"✅ 找到 {len(files)} 个文件")
        return True, files, None
            
    except Exception as e:
        error_msg = f"列出文件过程中发生错误: {e}"
        print(f"❌ {error_msg}")
        return False, [], error_msg
    
    finally:
        transfer.disconnect()


if __name__ == "__main__":
    # 测试功能
    import tempfile
    
    print("🧪 测试ECS上传功能...")
    
    # 创建测试文件
    with tempfile.NamedTemporaryFile(mode='w', suffix='.txt', delete=False) as f:
        f.write("这是一个测试文件，用于验证ECS上传功能\n")
        f.write(f"创建时间: {time.strftime('%Y-%m-%d %H:%M:%S')}\n")
        f.write("测试内容: Hello ECS!")
        test_file = f.name
    
    try:
        # 测试上传
        remote_filename = f"test_{int(time.time())}.txt"
        success, remote_url, error = upload_file_to_ecs(test_file, remote_filename)
        
        if success:
            print(f"✅ 上传成功！文件URL: {remote_url}")
            
            # 测试列出文件
            print("\n📂 列出服务器文件...")
            success, files, error = list_ecs_files()
            if success:
                print(f"找到 {len(files)} 个文件:")
                for file_info in files[-5:]:  # 显示最后5个文件
                    print(f"  - {file_info['name']} ({file_info['size']}) - {file_info['modified']}")
            else:
                print(f"❌ 列出文件失败: {error}")
                
        else:
            print(f"❌ 上传失败: {error}")
    
    finally:
        # 清理测试文件
        if os.path.exists(test_file):
            os.unlink(test_file)
            print(f"🧹 清理测试文件: {test_file}") 