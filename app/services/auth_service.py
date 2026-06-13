import os
import json
import hashlib
from functools import wraps
from flask import session, redirect, url_for

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
USERS_FILE = os.path.join(BASE_DIR, 'app', 'data', 'users.json')


def _ensure_dir():
    """确保数据目录存在"""
    data_dir = os.path.dirname(USERS_FILE)
    if not os.path.exists(data_dir):
        os.makedirs(data_dir)


def _load_users():
    """加载用户数据"""
    _ensure_dir()
    if not os.path.exists(USERS_FILE):
        return {}
    with open(USERS_FILE, 'r', encoding='utf-8') as f:
        return json.load(f)


def _save_users(users):
    """保存用户数据"""
    _ensure_dir()
    with open(USERS_FILE, 'w', encoding='utf-8') as f:
        json.dump(users, f, ensure_ascii=False, indent=2)


def _hash_password(password):
    """密码哈希"""
    return hashlib.sha256(password.encode('utf-8')).hexdigest()


def register_user(username, password):
    """
    注册新用户
    返回: (success: bool, message: str)
    """
    users = _load_users()
    
    if username in users:
        return False, "用户名已存在"
    
    users[username] = {
        'username': username,
        'password': _hash_password(password)
    }
    
    _save_users(users)
    return True, "注册成功"


def verify_user(username, password):
    """
    验证用户登录
    返回: (success: bool, message: str)
    """
    users = _load_users()
    
    if username not in users:
        return False, "用户名不存在"
    
    if users[username]['password'] != _hash_password(password):
        return False, "密码错误"
    
    return True, "登录成功"


def login_user(username):
    """将用户信息存入session"""
    session['username'] = username
    session.permanent = True


def logout_user():
    """清除session中的用户信息"""
    session.pop('username', None)


def get_current_user():
    """获取当前登录用户"""
    return session.get('username')


def is_logged_in():
    """检查用户是否已登录"""
    return 'username' in session


def login_required(f):
    """登录验证装饰器"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if not is_logged_in():
            return redirect(url_for('auth.login_page'))
        return f(*args, **kwargs)
    return decorated_function