import pandas as pd
from flask import Blueprint, request, jsonify

from app.common.response import success, error
from app.utils.dataset_util import get_dataset
from app.service.analyse import linear_regression, kmeans_clustering

bp = Blueprint("analyse", __name__)


def _load_and_validate_dataset(dataset_id):
    """加载数据集并校验存在性与清洗状态，返回 (df, error_response)。"""
    df, info = get_dataset(dataset_id)
    if df is None:
        return None, jsonify(error("数据集不存在").__dict__)
    if not info.get("pathClean"):
        return None, jsonify(error("数据集尚未清洗，请先完成数据清洗").__dict__)
    return df, None


# ========== 3.1 K-Means 聚类 ==========

@bp.post("/analysis/kmeans")
def kmeans_route():
    """K-Means 聚类分析接口。

    请求体 JSON（按 API 文档 3.1.2）:
        datasetId: str   数据集 ID（必填）
        features: [str]  特征列名列表（必填）
        k: int           聚类数量（必填）
        maxIter: int     最大迭代次数（可选，默认 300）
    """
    params = request.get_json(silent=True) or {}

    dataset_id = params.get("datasetId")
    feature_cols = params.get("features")
    n_clusters = params.get("k")
    max_iter = params.get("maxIter")

    # --- 参数判空 ---
    if not dataset_id:
        return jsonify(error("datasetId 不能为空").__dict__)
    if not feature_cols or not isinstance(feature_cols, list) or len(feature_cols) == 0:
        return jsonify(error("features 不能为空，且必须是非空数组").__dict__)
    if n_clusters is None:
        return jsonify(error("k 不能为空").__dict__)

    # --- 类型校验 ---
    try:
        n_clusters = int(n_clusters)
    except (ValueError, TypeError):
        return jsonify(error("k 必须为整数").__dict__)
    if n_clusters < 2:
        return jsonify(error("k 必须大于等于 2").__dict__)

    if max_iter is None:
        max_iter = 300
    else:
        try:
            max_iter = int(max_iter)
        except (ValueError, TypeError):
            return jsonify(error("maxIter 必须为整数").__dict__)
        if max_iter < 1:
            return jsonify(error("maxIter 必须大于 0").__dict__)

    # --- 数据集校验 ---
    df, err = _load_and_validate_dataset(dataset_id)
    if err:
        return err

    # --- 字段存在性校验 ---
    for col in feature_cols:
        if col not in df.columns:
            return jsonify(error(f"特征列 '{col}' 不存在于数据集中").__dict__)

    # --- 数值类型校验 ---
    for col in feature_cols:
        if not pd.api.types.is_numeric_dtype(df[col]):
            return jsonify(error(f"特征列 '{col}' 不是数值型字段，无法参与计算").__dict__)

    # --- 样本数校验 ---
    work_df = df[feature_cols].dropna()
    if len(work_df) < n_clusters:
        return jsonify(error(f"有效样本数（{len(work_df)}）小于聚类数量（{n_clusters}），无法聚类").__dict__)

    # --- 调用服务 ---
    try:
        result = kmeans_clustering(df, feature_cols, n_clusters, max_iter=max_iter)
    except Exception as e:
        return jsonify(error(f"K-Means聚类分析失败: {str(e)}").__dict__)

    result["datasetId"] = dataset_id
    return jsonify(success("K-Means聚类分析完成", result).__dict__)


# ========== 3.2 线性回归 ==========

@bp.post("/analysis/linear-regression")
def linear_regression_route():
    """线性回归分析接口。

    请求体 JSON（按 API 文档 3.2.2）:
        datasetId: str    数据集 ID（必填）
        target: str       目标列名（必填）
        features: [str]   特征列名列表（必填）
        testSize: float   测试集比例（可选，默认 0.2）
    """
    params = request.get_json(silent=True) or {}

    dataset_id = params.get("datasetId")
    target_col = params.get("target")
    feature_cols = params.get("features")
    test_size = float(params.get("testSize", 0.2))

    # --- 参数判空 ---
    if not dataset_id:
        return jsonify(error("datasetId 不能为空").__dict__)
    if not feature_cols or not isinstance(feature_cols, list) or len(feature_cols) == 0:
        return jsonify(error("features 不能为空，且必须是非空数组").__dict__)
    if not target_col:
        return jsonify(error("target 不能为空").__dict__)
    if not (0 <= test_size < 1):
        return jsonify(error("testSize 必须在 [0, 1) 区间内").__dict__)

    # --- 数据集校验 ---
    df, err = _load_and_validate_dataset(dataset_id)
    if err:
        return err

    # --- 字段存在性校验 ---
    for col in feature_cols:
        if col not in df.columns:
            return jsonify(error(f"特征列 '{col}' 不存在于数据集中").__dict__)
    if target_col not in df.columns:
        return jsonify(error(f"目标列 '{target_col}' 不存在于数据集中").__dict__)

    # --- 数值类型校验 ---
    for col in feature_cols:
        if not pd.api.types.is_numeric_dtype(df[col]):
            return jsonify(error(f"特征列 '{col}' 不是数值型字段，无法参与计算").__dict__)
    if not pd.api.types.is_numeric_dtype(df[target_col]):
        return jsonify(error(f"目标列 '{target_col}' 不是数值型字段，无法参与计算").__dict__)

    # --- 调用服务 ---
    try:
        result = linear_regression(df, feature_cols, target_col, test_size=test_size)
    except Exception as e:
        return jsonify(error(f"线性回归分析失败: {str(e)}").__dict__)

    result["datasetId"] = dataset_id
    return jsonify(success("线性回归分析完成", result).__dict__)


