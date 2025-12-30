import paramiko
import time

# ECS服务器配置
ECS_CONFIG = {
    'hostname': '117.72.82.85',
    'port': 22,
    'username': 'root',
    'password': '9#x!L8@vQa3m',
    'remote_path': '/var/www/hy/wd'
}

def test_ecs_connection():
    """测试ECS服务器连接"""
    print("🔗 测试ECS服务器连接...")
    print(f"服务器: {ECS_CONFIG['hostname']}:{ECS_CONFIG['port']}")
    print(f"用户: {ECS_CONFIG['username']}")
    
    ssh_client = None
    sftp_client = None
    
    try:
        print("正在连接SSH...")
        ssh_client = paramiko.SSHClient()
        ssh_client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
        
        start_time = time.time()
        ssh_client.connect(
            hostname=ECS_CONFIG['hostname'],
            port=ECS_CONFIG['port'],
            username=ECS_CONFIG['username'],
            password=ECS_CONFIG['password'],
            timeout=30
        )
        connect_time = time.time() - start_time
        print(f"✅ SSH连接成功! 耗时: {connect_time:.2f}秒")
        
        # 测试SFTP
        print("正在建立SFTP连接...")
        sftp_client = ssh_client.open_sftp()
        print("✅ SFTP连接成功!")
        
        # 测试目录访问
        print(f"检查远程目录: {ECS_CONFIG['remote_path']}")
        try:
            files = sftp_client.listdir(ECS_CONFIG['remote_path'])
            print(f"✅ 目录访问成功! 发现 {len(files)} 个文件/文件夹")
            for i, file in enumerate(files[:5]):  # 只显示前5个
                print(f"  - {file}")
            if len(files) > 5:
                print(f"  ... 还有 {len(files) - 5} 个文件")
        except Exception as e:
            print(f"❌ 目录访问失败: {e}")
        
        # 测试创建测试目录
        test_dir = f"{ECS_CONFIG['remote_path']}/test_upload"
        print(f"测试创建目录: {test_dir}")
        try:
            try:
                sftp_client.listdir(test_dir)
                print("✅ 测试目录已存在")
            except FileNotFoundError:
                sftp_client.mkdir(test_dir)
                print("✅ 测试目录创建成功")
        except Exception as e:
            print(f"❌ 目录创建失败: {e}")
        
        return True
        
    except paramiko.AuthenticationException:
        print("❌ SSH认证失败，请检查用户名和密码")
        return False
    except paramiko.SSHException as e:
        print(f"❌ SSH连接错误: {e}")
        return False
    except Exception as e:
        print(f"❌ 连接失败: {e}")
        return False
    finally:
        if sftp_client:
            sftp_client.close()
        if ssh_client:
            ssh_client.close()
        print("连接已关闭")

def test_network_connectivity():
    """测试网络连通性"""
    import socket
    print("🌐 测试网络连通性...")
    
    try:
        # 测试TCP连接
        sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        sock.settimeout(10)
        
        start_time = time.time()
        result = sock.connect_ex((ECS_CONFIG['hostname'], ECS_CONFIG['port']))
        connect_time = time.time() - start_time
        
        if result == 0:
            print(f"✅ TCP连接成功! 耗时: {connect_time:.2f}秒")
            return True
        else:
            print(f"❌ TCP连接失败，错误代码: {result}")
            return False
    except Exception as e:
        print(f"❌ 网络连接测试失败: {e}")
        return False
    finally:
        sock.close()

if __name__ == "__main__":
    print("🚀 开始ECS服务器连接测试...")
    
    # 先测试网络连通性
    if test_network_connectivity():
        # 再测试SSH连接
        test_ecs_connection()
    else:
        print("❌ 网络不通，无法继续测试SSH连接")
    
    print("\n测试完成!") 