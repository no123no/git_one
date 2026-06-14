import io
import uuid
from pathlib import Path

import pandas as pd
from flask import Blueprint, request, send_file, jsonify
from werkzeug.utils import secure_filename

from app.common.response import success, error
from app.utils.dataset_util import get_dataset, save_origin_dataset, 


# 蓝图标识，和项目统一
bp = Blueprint("data_management", __name__)

ALLOWED_EXTENSIONS = {".csv", ".xls", ".xlsx"}


def _allowed_file(filename: str) -> bool:
    return Path(filename).suffix.lower() in ALLOWED_EXTENSIONS


def _read_dataframe(file_path: Path, nrows=None):
    if file_path.suffix.lower() == ".csv":
        return pd.read_csv(file_path, nrows=nrows)
    return pd.read_excel(file_path, nrows=nrows)


# 接口1：上传文件 POST /datasets
@bp.route("/datasets", methods=["POST"])
def upload_dataset():
    if "file" not in request.files:
        return jsonify(error("未选择上传文件").__dict__)

    file = request.files["file"]
    filename = file.filename
    dataset_name = request.form.get("name", "")

    if not filename or not _allowed_file(filename):
        return jsonify(error("仅支持 csv / xls / xlsx 格式文件").__dict__)

    ext = Path(filename).suffix.lower()
    
    try:
        file_bytes = file.read()
        if ext == ".csv":
            df = pd.read_csv(io.BytesIO(file_bytes))
        else:
            df = pd.read_excel(io.BytesIO(file_bytes))
        rows, cols = df.shape
    except Exception as e:
        return jsonify(error(f"文件解析失败：{str(e)}").__dict__)

    save_origin_dataset(df)
    return jsonify(success("文件上传成功").__dict__)


# 接口2：数据集列表 GET /datasets
@bp.route("/datasets", methods=["GET"])
def list_datasets():
    datasets = get_dataset()
    return jsonify(success("数据集列表获取成功", datasets).__dict__)


# 接口3：获取数据集详情 GET /datasets/<ds_id>
@bp.route("/datasets/<string:ds_id>", methods=["GET"])
def get_dataset_route(ds_id):
    info = get_dataset(ds_id)
    if not info:
        return jsonify(error("该数据集不存在").__dict__)
    return jsonify(success("数据集详情获取成功", info).__dict__)


# 接口4：删除数据集 DELETE /datasets/<ds_id>
@bp.route("/datasets/<string:ds_id>", methods=["DELETE"])
def delete_dataset_route(ds_id):
    if not get_dataset(ds_id):
        return jsonify(error("该数据集不存在").__dict__)
    return jsonify(success("数据集已删除").__dict__)


# 接口5：预览数据 GET /datasets/<ds_id>/preview
@bp.route("/datasets/<string:ds_id>/preview", methods=["GET"])
def preview_dataset(ds_id):
    df, info = get_dataset(ds_id)
    if not info:
        return jsonify(error("该数据集不存在").__dict__)

    file_path = Path(info.get("pathClean") or info.get("pathRaw"))
    if not file_path.exists():
        return jsonify(error("数据集文件不存在").__dict__)

    limit = request.args.get("limit", 20, type=int)

    
    return jsonify(success("预览数据读取成功", {
        "columns": df.columns.tolist(),
        "rows": df.to_dict("records")
    }).__dict__)


# 接口6：导出文件 GET /datasets/<ds_id>/export
@bp.route("/datasets/<string:ds_id>/export", methods=["GET"])
def export_dataset(ds_id):
    info = get_dataset(ds_id)
    if not info:
        return jsonify(error("该数据集不存在").__dict__)

    source_path = Path(info.get("pathClean") or info.get("pathRaw"))
    if not source_path.exists():
        return jsonify(error("数据集文件不存在").__dict__)

    export_format = request.args.get("format", "csv")
    if export_format not in ["csv", "xlsx"]:
        return jsonify(error("仅支持导出 csv、xlsx 格式").__dict__)

    try:
        if source_path.suffix.lower() == ".csv":
            df = pd.read_csv(source_path)
        else:
            df = pd.read_excel(source_path)
    except Exception as e:
        return jsonify(error(f"读取文件失败：{str(e)}").__dict__)

    export_file_name = f"{ds_id}.{export_format}"
    export_full_path = CLEANED_DATASET_DIR / export_file_name
    try:
        if export_format == "csv":
            df.to_csv(export_full_path, index=False, encoding="utf-8-sig")
        else:
            df.to_excel(export_full_path, index=False)
    except Exception as e:
        return jsonify(error(f"导出文件失败：{str(e)}").__dict__)

    return send_file(str(export_full_path), as_attachment=True, download_name=export_file_name)
