from flask import Blueprint, render_template

bp = Blueprint("main", __name__)

@bp.get("/")
def mainPage():
    return render_template("index.html")
