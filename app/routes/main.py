from flask import Blueprint

bp = Blueprint("main", __name__)

@bp.get("/")
def mainPage():
    return "这里是首页"