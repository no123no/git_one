from flask import Blueprint, render_template, request, redirect, url_for, flash
from app.services.auth_service import (
    register_user, verify_user, login_user, logout_user, is_logged_in
)

bp = Blueprint("auth", __name__)


# ========== 登录页面 ==========
@bp.get("/auth/login")
def login_page():
    """登录页面"""
    if is_logged_in():
        return redirect(url_for('main.mainPage'))
    return render_template("login.html")


@bp.post("/auth/login")
def login_submit():
    """提交登录"""
    username = request.form.get('username', '').strip()
    password = request.form.get('password', '').strip()
    
    if not username or not password:
        flash("用户名和密码不能为空", "error")
        return redirect(url_for('auth.login_page'))
    
    success, message = verify_user(username, password)
    
    if success:
        login_user(username)
        return redirect(url_for('main.mainPage'))
    else:
        flash(message, "error")
        return redirect(url_for('auth.login_page'))


# ========== 注册页面 ==========
@bp.get("/auth/register")
def register_page():
    """注册页面"""
    if is_logged_in():
        return redirect(url_for('main.mainPage'))
    return render_template("register.html")


@bp.post("/auth/register")
def register_submit():
    """提交注册"""
    username = request.form.get('username', '').strip()
    password = request.form.get('password', '').strip()
    confirm = request.form.get('confirm', '').strip()
    
    if not username or not password or not confirm:
        flash("所有字段都不能为空", "error")
        return redirect(url_for('auth.register_page'))
    
    if password != confirm:
        flash("两次密码输入不一致", "error")
        return redirect(url_for('auth.register_page'))
    
    if len(password) < 6:
        flash("密码长度至少6位", "error")
        return redirect(url_for('auth.register_page'))
    
    success, message = register_user(username, password)
    
    if success:
        flash("注册成功，请登录", "success")
        return redirect(url_for('auth.login_page'))
    else:
        flash(message, "error")
        return redirect(url_for('auth.register_page'))


# ========== 登出 ==========
@bp.get("/auth/logout")
def logout():
    """登出"""
    logout_user()
    return redirect(url_for('main.mainPage'))