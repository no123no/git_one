from flask import Flask
from app.routes import analyse, chart, clean, data_manage, main, auth, pages

app = Flask(__name__, static_folder='app/statics', static_url_path='/static', template_folder='app/templates')

# 配置 session 密钥
app.secret_key = 'your-secret-key-change-in-production'

app.register_blueprint(main.bp)
app.register_blueprint(analyse.bp)
app.register_blueprint(chart.bp)
app.register_blueprint(clean.bp)
app.register_blueprint(data_manage.bp)
app.register_blueprint(auth.bp)
app.register_blueprint(pages.bp)


if __name__ == "__main__":
   app.run(debug=True)
