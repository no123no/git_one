import os
import uuid
import pandas as pd
import config
from flask import Blueprint, request, send_file
from datetime import datetime

# 蓝图标识，和项目统一
bp = Blueprint("data_management", __name__)
# 统一返回格式
from app.common.response import success, error
# 从run导入全局db
from run import db

# 允许上传的文件后缀
ALLOW_EXTENSIONS = {"csv", "xls", "xlsx"}

# 文件格式校验
def allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOW_EXTENSIONS

# 数据集数据库模型
class Dataset(db.Model):
    __tablename__ = "dataset"
    id = db.Column(db.String(36), primary_key=True, comment="数据集唯一ID")
    name = db.Column(db.String(100), nullable=True, comment="数据集名称")
    file_path = db.Column(db.String(255), nullable=False, comment="文件完整路径")
    row_count = db.Column(db.Integer, nullable=False, comment="表格行数")
    column_count = db.Column(db.Integer, nullable=False, comment="表格列数")
    create_time = db.Column(db.DateTime, default=datetime.now, comment="上传时间")

# 接口1：上传文件 POST /datasets
@bp.route("/datasets", methods=["POST"])
def upload_dataset():
    # 判断是否携带文件
    if "file" not in request.files:
        return error("未选择上传文件")
    file = request.files["file"]
    dataset_name = request.form.get("name", "")
    filename = file.filename

    # 校验文件类型
    if not allowed_file(filename):
        return error("仅支持 csv / xls / xlsx 格式文件")

    # 生成唯一文件ID
    dataset_id = str(uuid.uuid4())
    ext = filename.rsplit(".", 1)[1].lower()
    save_filename = f"{dataset_id}.{ext}"

    # 读取配置中的存储路径
    save_dir = config.ORIGIN_DATASET_PATH
    full_path = os.path.join(save_dir, save_filename)
    file.save(full_path)

    # 读取表格行列数
    try:
        if ext == "csv":
            df = pd.read_csv(full_path)
        else:
            df = pd.read_excel(full_path)
        rows = df.shape[0]
        cols = df.shape[1]
    except Exception as e:
        return error(f"文件解析失败：{str(e)}")

    # 存入数据库
    new_dataset = Dataset(
        id=dataset_id,
        name=dataset_name if dataset_name else filename,
        file_path=full_path,
        row_count=rows,
        column_count=cols
    )
    db.session.add(new_dataset)
    db.session.commit()

    return success("文件上传成功", {
        "datasetId": dataset_id,
        "rowCount": rows,
        "columnCount": cols
    })

# 数据集序列化
def serialize_dataset(dataset_info):
    return {
        "datasetId": dataset_info.id,
        "name": dataset_info.name,
        "filePath": dataset_info.file_path,
        "rowCount": dataset_info.row_count,
        "columnCount": dataset_info.column_count,
        "createTime": dataset_info.create_time.strftime("%Y-%m-%d %H:%M:%S")
    }

# 接口2：数据集列表 GET /datasets
@bp.route("/datasets", methods=["GET"])
def list_datasets():
    datasets = Dataset.query.order_by(Dataset.create_time.desc()).all()
    return success("数据集列表获取成功", [serialize_dataset(ds) for ds in datasets])

# 接口3：获取数据集详情 GET /datasets/<ds_id>
@bp.route("/datasets/<string:ds_id>", methods=["GET"])
def get_dataset_info(ds_id):
    dataset_info = Dataset.query.get(ds_id)
    if not dataset_info:
        return error("该数据集不存在")
    return success("数据集详情获取成功", serialize_dataset(dataset_info))

# 接口4：删除数据集 DELETE /datasets/<ds_id>
@bp.route("/datasets/<string:ds_id>", methods=["DELETE"])
def delete_dataset(ds_id):
    dataset_info = Dataset.query.get(ds_id)
    if not dataset_info:
        return error("该数据集不存在")

    file_path = dataset_info.file_path
    if os.path.exists(file_path):
        try:
            os.remove(file_path)
        except Exception as e:
            return error(f"删除原始文件失败：{str(e)}")

    db.session.delete(dataset_info)
    db.session.commit()
    return success("数据集已删除")

# 接口5：预览数据 GET /datasets/<ds_id>/preview
@bp.route("/datasets/<string:ds_id>/preview", methods=["GET"])
def preview_dataset(ds_id):
    dataset_info = Dataset.query.get(ds_id)
    if not dataset_info:
        return error("该数据集不存在")

    # 预览行数，默认前20行
    limit = request.args.get("limit", 20, type=int)
    file_path = dataset_info.file_path
    if not os.path.exists(file_path):
        return error("原始文件已丢失")

    try:
        ext = file_path.rsplit(".", 1)[1].lower()
        if ext == "csv":
            df = pd.read_csv(file_path, nrows=limit)
        else:
            df = pd.read_excel(file_path, nrows=limit)
    except Exception as e:
        return error(f"读取文件失败：{str(e)}")

    return success("预览数据读取成功", {
        "columns": df.columns.tolist(),
        "rows": df.to_dict("records")
    })

# 接口3：导出文件 GET /datasets/<ds_id>/export
@bp.route("/datasets/<string:ds_id>/export", methods=["GET"])
def export_dataset(ds_id):
    dataset_info = Dataset.query.get(ds_id)
    if not dataset_info:
        return error("该数据集不存在")

    source_path = dataset_info.file_path
    if not os.path.exists(source_path):
        return error("原始文件已丢失")

    # 获取导出格式，默认csv
    export_format = request.args.get("format", "csv")
    if export_format not in ["csv", "xlsx"]:
        return error("仅支持导出 csv、xlsx 格式")

    # 读取全部原始数据
    ext_source = source_path.rsplit(".", 1)[1].lower()
    if ext_source == "csv":
        df = pd.read_csv(source_path)
    else:
        df = pd.read_excel(source_path)

    # 生成导出文件
    export_dir = config.CLEANED_DATASET_PATH
    export_file_name = f"{dataset_info.name}.{export_format}"
    export_full_path = os.path.join(export_dir, export_file_name)

    if export_format == "csv":
        df.to_csv(export_full_path, index=False, encoding="utf-8-sig")
    else:
        df.to_excel(export_full_path, index=False)

    # 浏览器直接下载
    return send_file(export_full_path, as_attachment=True, download_name=export_file_name)