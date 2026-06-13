from flask import Flask, render_template

# 初始化Flask应用
app = Flask(__name__)

# 配置模板文件夹路径（默认就是 templates，这里写出来更保险）
app.template_folder = "templates"
# 配置静态文件路径（默认就是 static）
app.static_folder = "static"

# 首页路由：访问 / 时，渲染 templates/index.html
@app.route('/')
def index():
    return render_template("index.html")

if __name__ == '__main__':
    # 启动服务，端口5000，开启调试模式
    app.run(host="127.0.0.1", port=5000, debug=True)