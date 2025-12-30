from flask import Blueprint, request, jsonify
from models import db, Employee

employee_bp = Blueprint('employee', __name__)

@employee_bp.route('/employees', methods=['POST'])
def create_employee():
    """创建新员工"""
    try:
        data = request.get_json()
        
        # 验证必需字段
        required_fields = ['name', 'phone', 'email', 'position', 'salary']
        # 新增password字段
        required_fields.append('password')
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({'error': f'缺少必需字段: {field}'}), 400
        
        # 验证salary是否为有效数字
        try:
            salary = float(data['salary'])
            if salary < 0:
                return jsonify({'error': 'salary必须为非负数'}), 400
        except (ValueError, TypeError):
            return jsonify({'error': 'salary必须为有效数字'}), 400
        
        # 创建新员工
        employee = Employee(
            name=data['name'],
            phone=data['phone'],
            email=data['email'],
            position=data['position'],
            salary=salary,
            status=data.get('status', True),  # 默认为True
            address=data.get('address', None)  # 可选字段
        )
        
        # 直接设置明文密码
        employee.password_hash = data['password']
        
        db.session.add(employee)
        db.session.commit()
        
        return jsonify({
            'message': '员工创建成功',
            'employee': employee.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'创建员工失败: {str(e)}'}), 500

@employee_bp.route('/employees', methods=['GET'])
def get_employees():
    """获取所有员工"""
    try:
        employees = Employee.query.all()
        return jsonify({
            'employees': [emp.to_dict() for emp in employees],
            'count': len(employees)
        }), 200
    except Exception as e:
        return jsonify({'error': f'获取员工列表失败: {str(e)}'}), 500

@employee_bp.route('/employees/<int:employee_id>', methods=['GET'])
def get_employee(employee_id):
    """根据ID获取员工"""
    try:
        employee = Employee.query.get(employee_id)
        if not employee:
            return jsonify({'error': '员工不存在'}), 404
        
        return jsonify({'employee': employee.to_dict()}), 200
    except Exception as e:
        return jsonify({'error': f'获取员工信息失败: {str(e)}'}), 500

@employee_bp.route('/employees/<int:employee_id>', methods=['PUT'])
def update_employee(employee_id):
    """更新员工信息"""
    try:
        employee = Employee.query.get(employee_id)
        if not employee:
            return jsonify({'error': '员工不存在'}), 404
        
        data = request.get_json()
        
        # 更新字段
        if 'name' in data:
            employee.name = data['name']
        if 'phone' in data:
            employee.phone = data['phone']
        if 'email' in data:
            employee.email = data['email']
        if 'position' in data:
            employee.position = data['position']
        if 'salary' in data:
            try:
                salary = float(data['salary'])
                if salary < 0:
                    return jsonify({'error': 'salary必须为非负数'}), 400
                employee.salary = salary
            except (ValueError, TypeError):
                return jsonify({'error': 'salary必须为有效数字'}), 400
        if 'status' in data:
            employee.status = bool(data['status'])
        if 'address' in data:
            employee.address = data['address']
        # 更新密码（明文）
        if 'password' in data:
            employee.password_hash = data['password']
        
        db.session.commit()
        
        return jsonify({
            'message': '员工信息更新成功',
            'employee': employee.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'更新员工信息失败: {str(e)}'}), 500

@employee_bp.route('/employees/<int:employee_id>', methods=['DELETE'])
def delete_employee(employee_id):
    """删除员工"""
    try:
        employee = Employee.query.get(employee_id)
        if not employee:
            return jsonify({'error': '员工不存在'}), 404
        
        db.session.delete(employee)
        db.session.commit()
        
        return jsonify({'message': '员工删除成功'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'删除员工失败: {str(e)}'}), 500

# ------------------------- 登录接口 -------------------------

@employee_bp.route('/login', methods=['POST'])
def login_employee():
    """员工登录（使用手机号+密码）"""
    try:
        data = request.get_json()

        # 基本校验
        if not data or 'phone' not in data or 'password' not in data:
            return jsonify({'error': '请求体必须包含phone和password'}), 400

        employee = Employee.query.filter_by(phone=data['phone']).first()
        if not employee:
            return jsonify({'error': '手机号不存在'}), 404

        # 直接比对明文密码
        if employee.password_hash != data['password']:
            return jsonify({'error': '密码错误'}), 401

        return jsonify({
            'message': '登录成功',
            'employee': employee.to_dict()
        }), 200

    except Exception as e:
        return jsonify({'error': f'登录失败: {str(e)}'}), 500