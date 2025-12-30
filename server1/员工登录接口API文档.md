# 🔐 员工登录接口API文档

> **版本**: v1.0  
> **更新时间**: 2025年1月19日  
> **API基础路径**: `http://127.0.0.1:5000/api`

## 📋 功能概览

员工登录系统提供基于手机号和密码的用户认证功能，支持：

- ✅ **手机号登录** - 使用手机号作为用户名进行登录
- ✅ **密码验证** - 明文密码对比验证
- ✅ **用户信息返回** - 登录成功后返回完整用户信息
- ✅ **状态检查** - 自动检查用户账户状态
- ✅ **错误处理** - 完善的错误提示和状态码

## 🗄️ 数据库表结构

### employees 表

| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| `id` | INT | 员工ID | 主键，自增 |
| `name` | VARCHAR(100) | 员工姓名 | NOT NULL |
| `phone` | VARCHAR(20) | 手机号码 | NOT NULL, 登录用户名 |
| `email` | VARCHAR(100) | 邮箱地址 | NOT NULL |
| `position` | VARCHAR(100) | 职位 | NOT NULL |
| `salary` | DECIMAL(10,2) | 薪资 | NOT NULL |
| `status` | BOOLEAN | 账户状态 | 默认TRUE（启用） |
| `address` | TEXT | 地址 | 可选 |
| `password` | VARCHAR(255) | 密码 | NOT NULL, 明文存储 |

## 🔄 API接口详情

### 1. 👤 员工登录接口

**用户身份验证**

```http
POST /api/login
Content-Type: application/json
```

**请求参数：**
```json
{
    "phone": "13812345678",     // 手机号码（必需）
    "password": "123456"        // 登录密码（必需）
}
```

**参数说明：**

| 参数 | 类型 | 必需 | 说明 |
|------|------|------|------|
| `phone` | string | ✅ | 员工注册的手机号码，用作登录用户名 |
| `password` | string | ✅ | 员工登录密码，明文传输 |

**成功响应（200）：**
```json
{
    "message": "登录成功",
    "employee": {
        "id": 1,
        "name": "张三",
        "phone": "13812345678",
        "email": "zhangsan@example.com",
        "position": "风机维护工程师",
        "salary": 8000.00,
        "status": true,
        "address": "北京市朝阳区某某路123号"
    }
}
```

**错误响应：**

#### 400 - 请求参数错误
```json
{
    "error": "请求体必须包含phone和password"
}
```

#### 404 - 手机号不存在
```json
{
    "error": "手机号不存在"
}
```

#### 401 - 密码错误
```json
{
    "error": "密码错误"
}
```

#### 500 - 服务器内部错误
```json
{
    "error": "登录失败: 具体错误信息"
}
```

## 🔧 使用示例

### Python示例

```python
import requests
import json

def employee_login(phone, password):
    """员工登录函数"""
    url = "http://127.0.0.1:5000/api/login"
    
    login_data = {
        "phone": phone,
        "password": password
    }
    
    try:
        response = requests.post(
            url,
            json=login_data,
            headers={'Content-Type': 'application/json'}
        )
        
        if response.status_code == 200:
            result = response.json()
            print(f"✅ 登录成功！欢迎 {result['employee']['name']}")
            return result['employee']
        elif response.status_code == 404:
            print("❌ 手机号不存在，请检查输入")
        elif response.status_code == 401:
            print("❌ 密码错误，请重新输入")
        else:
            error = response.json()
            print(f"❌ 登录失败: {error.get('error', '未知错误')}")
        
        return None
        
    except requests.exceptions.RequestException as e:
        print(f"❌ 网络请求失败: {e}")
        return None

# 使用示例
if __name__ == "__main__":
    # 登录测试
    employee = employee_login("13812345678", "123456")
    
    if employee:
        print(f"用户信息: {json.dumps(employee, ensure_ascii=False, indent=2)}")
```

### JavaScript/前端示例

```javascript
// 员工登录函数
async function employeeLogin(phone, password) {
    const loginData = {
        phone: phone,
        password: password
    };
    
    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(loginData)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            // 登录成功
            console.log('✅ 登录成功！', result.employee);
            
            // 保存用户信息到 localStorage
            localStorage.setItem('employee', JSON.stringify(result.employee));
            localStorage.setItem('isLoggedIn', 'true');
            
            return {
                success: true,
                employee: result.employee
            };
        } else {
            // 登录失败
            console.error('❌ 登录失败:', result.error);
            return {
                success: false,
                error: result.error
            };
        }
        
    } catch (error) {
        console.error('❌ 网络请求失败:', error);
        return {
            success: false,
            error: '网络连接失败，请检查网络设置'
        };
    }
}

// 登录表单处理示例
document.getElementById('loginForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const phone = document.getElementById('phone').value;
    const password = document.getElementById('password').value;
    
    // 表单验证
    if (!phone || !password) {
        alert('请填写手机号和密码');
        return;
    }
    
    // 显示加载状态
    const submitBtn = document.getElementById('submitBtn');
    submitBtn.disabled = true;
    submitBtn.textContent = '登录中...';
    
    try {
        const result = await employeeLogin(phone, password);
        
        if (result.success) {
            // 登录成功，跳转到主页
            alert(`欢迎 ${result.employee.name}！`);
            window.location.href = '/dashboard';
        } else {
            // 显示错误信息
            alert(result.error);
        }
    } finally {
        // 恢复按钮状态
        submitBtn.disabled = false;
        submitBtn.textContent = '登录';
    }
});

// 检查登录状态
function checkLoginStatus() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const employee = localStorage.getItem('employee');
    
    if (isLoggedIn === 'true' && employee) {
        const employeeData = JSON.parse(employee);
        console.log('用户已登录:', employeeData.name);
        return employeeData;
    }
    
    return null;
}

// 登出函数
function logout() {
    localStorage.removeItem('employee');
    localStorage.removeItem('isLoggedIn');
    console.log('用户已登出');
    window.location.href = '/login';
}
```

### HTML登录表单示例

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>员工登录 - 风机管理系统</title>
    <style>
        .login-container {
            max-width: 400px;
            margin: 100px auto;
            padding: 30px;
            border: 1px solid #ddd;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        
        .form-group {
            margin-bottom: 20px;
        }
        
        label {
            display: block;
            margin-bottom: 5px;
            font-weight: bold;
        }
        
        input[type="tel"],
        input[type="password"] {
            width: 100%;
            padding: 10px;
            border: 1px solid #ddd;
            border-radius: 4px;
            font-size: 16px;
        }
        
        .login-btn {
            width: 100%;
            padding: 12px;
            background-color: #007bff;
            color: white;
            border: none;
            border-radius: 4px;
            font-size: 16px;
            cursor: pointer;
        }
        
        .login-btn:hover {
            background-color: #0056b3;
        }
        
        .login-btn:disabled {
            background-color: #ccc;
            cursor: not-allowed;
        }
    </style>
</head>
<body>
    <div class="login-container">
        <h2>员工登录</h2>
        <form id="loginForm">
            <div class="form-group">
                <label for="phone">手机号:</label>
                <input 
                    type="tel" 
                    id="phone" 
                    name="phone" 
                    placeholder="请输入手机号" 
                    required
                >
            </div>
            
            <div class="form-group">
                <label for="password">密码:</label>
                <input 
                    type="password" 
                    id="password" 
                    name="password" 
                    placeholder="请输入密码" 
                    required
                >
            </div>
            
            <button type="submit" id="submitBtn" class="login-btn">
                登录
            </button>
        </form>
    </div>

    <script>
        // 这里插入上面的JavaScript代码
    </script>
</body>
</html>
```

## 🚨 错误码说明

| 状态码 | 错误类型 | 说明 | 解决方案 |
|--------|----------|------|----------|
| 200 | Success | 登录成功 | - |
| 400 | Bad Request | 请求参数缺失或格式错误 | 检查phone和password参数 |
| 401 | Unauthorized | 密码错误 | 检查密码是否正确 |
| 404 | Not Found | 手机号不存在 | 检查手机号是否注册 |
| 500 | Internal Server Error | 服务器内部错误 | 联系系统管理员 |

## 🔒 安全说明

### 当前实现
- **密码存储**: 明文存储（用于开发测试）
- **传输安全**: HTTP传输（开发环境）
- **会话管理**: 无状态，依赖前端存储

### 生产环境建议
1. **密码加密**: 使用bcrypt等哈希算法加密存储
2. **HTTPS**: 启用SSL/TLS加密传输
3. **JWT Token**: 实现基于Token的会话管理
4. **限流保护**: 添加登录尝试次数限制
5. **输入验证**: 加强手机号格式验证

## 📋 注意事项

1. **手机号格式**: 系统暂未验证手机号格式，建议前端进行格式检查
2. **密码安全**: 当前为明文密码，请在生产环境中改为加密存储
3. **账户状态**: 系统会检查`status`字段，但当前未在API中实现锁定功能
4. **并发处理**: 当前实现为无状态，支持多用户同时登录
5. **错误信息**: 为防止用户枚举攻击，建议优化错误消息提示

## 🧪 测试接口

### 手动测试

```bash
# 使用curl测试登录接口
curl -X POST http://127.0.0.1:5000/api/login \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "13812345678",
    "password": "123456"
  }'
```

### 测试账户

如果数据库中有以下测试账户：

| 手机号 | 密码 | 姓名 | 职位 |
|--------|------|------|------|
| 13812345678 | 123456 | 张三 | 风机维护工程师 |
| 13987654321 | password | 李四 | 系统管理员 |

---

**API版本**: v1.0  
**技术支持**: 联系开发团队  
**文档更新**: 2025年1月19日 