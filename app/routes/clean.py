from flask import Blueprint, request, jsonify

from app.common.response import success, error
from app.utils.dataset_util import get_dataset, save_clean_dataset
from app.service.clean import clean_dataset

bp = Blueprint("clean", __name__)


@bp.post("/datasets/<id>/clean")
def clean_dataset_route(id):
    df, info = get_dataset(id)
    if df is None:
        return jsonify(error("数据集不存在").__dict__)

    params = request.get_json(silent=True) or {}

    missing_strategy = params.get('missingStrategy')
    outlier_method = params.get('outlierMethod')

    valid_strategies = [None, 'drop', 'mean', 'median', 'mode', 'custom']
    if missing_strategy not in valid_strategies:
        return jsonify(error("missingStrategy 不合法，可选值: drop/mean/median/mode/custom").__dict__)

    valid_methods = [None, 'iqr', 'zscore']
    if outlier_method not in valid_methods:
        return jsonify(error("outlierMethod 不合法，可选值: iqr/zscore").__dict__)

    if missing_strategy == 'custom' and params.get('missingValue') is None:
        return jsonify(error("missingStrategy=custom 时必须提供 missingValue").__dict__)

    try:
        cleaned_df, report = clean_dataset(df, params)
    except Exception as e:
        return jsonify(error(f"清洗失败: {str(e)}").__dict__)

    save_clean_dataset(id, cleaned_df)

    result_data = {
        "datasetId": id,
        "rowCount": len(cleaned_df),
        "columnCount": len(cleaned_df.columns),
        "missingHandled": report.get("missingHandled"),
        "outlierHandled": report.get("outlierHandled"),
        "highlights": report.get("highlights"),
        "cleanedData": cleaned_df.to_dict(orient='records')
    }

    return jsonify(success("清洗完成", result_data).__dict__)
