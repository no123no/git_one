import os
from flask import Flask
from flask_sqlalchemy import SQLAlchemy
import config

db = SQLAlchemy()

def create_app():
    app = Flask(__name__)
    app.config["SECRET_KEY"] = config.SECRET_KEY
    app.config["SQLALCHEMY_DATABASE_URI"] = config.SQLALCHEMY_DATABASE_URI
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = config.SQLALCHEMY_DATABASE_TRACK_MODIFICATIONS
    app.config["MAX_CONTENT_LENGTH"] = config.MAX_CONTENT_LENGTH

    if not os.path.exists(config.ORIGIN_DATASET_PATH):
        os.makedirs(config.ORIGIN_DATASET_PATH)
    if not os.path.exists(config.CLEANED_DATASET_PATH):
        os.makedirs(config.CLEANED_DATASET_PATH)

    db.init_app(app)

    from app.routes.main import bp as main_bp
    from app.routes.analyse import bp as analyse_bp
    from app.routes.chart import bp as chart_bp
    from app.routes.clean import bp as clean_bp
    from app.routes.data_manage import bp as data_manage_bp

    app.register_blueprint(main_bp)
    app.register_blueprint(analyse_bp)
    app.register_blueprint(chart_bp)
    app.register_blueprint(clean_bp)
    app.register_blueprint(data_manage_bp)

    with app.app_context():
        db.create_all()
    return app

if __name__ == "__main__":
<<<<<<< HEAD
    print("========项目启动中========")
    app = create_app()
    print("服务启动成功，访问：http://127.0.0.1:5000")
    app.run(debug=True)
=======
   app.run(debug=True)
>>>>>>> 8ac4aff3885db61bd2718c2b34219e68bd712d57
