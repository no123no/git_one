from flask import Blueprint

# 只定义蓝图，不要导入自己
bp = Blueprint("main", __name__)

@bp.get("/")
def mainPage():
    return "这里是首页"
