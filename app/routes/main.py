from flask import Flask

app = Flask(__name__)

@app.get("/")
def mainPage():
    return "这里是首页"