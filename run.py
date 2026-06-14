from flask import Flask
from app.routes import analyse, chart, clean, data_manage, main

app = Flask(__name__)

app.register_blueprint(main.bp)
app.register_blueprint(analyse.bp)
app.register_blueprint(chart.bp)
app.register_blueprint(clean.bp)
app.register_blueprint(data_manage.bp)


if __name__ == "__main__":
   app.run(debug=True)
