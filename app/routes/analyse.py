import pandas as pd
from flask import Blueprint, request, jsonify

from app.common.response import success, error
from app.utils.dataset_util import get_dataset
from app.service.analyse import linear_regression, kmeans_clustering, get_numeric_columns

bp = Blueprint("analyse", __name__)


@bp.post("/api/analysis/linear_regression")
def linear_regression_route():
    """线性回归分析接口。

    请求体 JSON:
        datasetId: str      数据集 ID（必填）
        featureCols: [str]  特征列名列表（必填，非空）
        targetCol: str      目标列名（必填）
        regularization: float 正则化系数（可选，默认 0.0）
    """
    params = request.get_json(silent=True) or {}

    dataset_id = params.get("datasetId")
    feature_cols = params.get("featureCols")
    target_col = params.get("targetCol")
    regularization = float(params.get("regularization", 0.0))

    # --- 参数判空与合法性校验 ---
    if not dataset_id:
        return jsonify(error("datasetId 不能为空").__dict__)

    if not feature_cols or not isinstance(feature_cols, list) or len(feature_cols) == 0:
        return jsonify(error("featureCols 不能为空，且必须是非空数组").__dict__)

    if not target_col:
        return jsonify(error("targetCol 不能为空").__dict__)

    if regularization < 0:
        return jsonify(error("regularization 不能为负数").__dict__)

    # --- 数据集存在性与清洗状态校验 ---
    df, info = get_dataset(dataset_id)
    if df is None:
        return jsonify(error("数据集不存在").__dict__)

    if not info.get("pathClean"):
        return jsonify(error("数据集尚未清洗，请先完成数据清洗").__dict__)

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
        result = linear_regression(df, feature_cols, target_col, regularization)
    except Exception as e:
        return jsonify(error(f"线性回归分析失败: {str(e)}").__dict__)

    result["datasetId"] = dataset_id
    return jsonify(success("线性回归分析完成", result).__dict__)


@bp.post("/api/analysis/kmeans")
def kmeans_route():
    """K-Means 聚类分析接口。

    请求体 JSON:
        datasetId: str     数据集 ID（必填）
        featureCols: [str] 特征列名列表（必填，非空）
        nClusters: int     聚类数量（必填，>=2）
        randomState: int   随机种子（可选）
    """
    params = request.get_json(silent=True) or {}

    dataset_id = params.get("datasetId")
    feature_cols = params.get("featureCols")
    n_clusters = params.get("nClusters")
    random_state = params.get("randomState")

    # --- 参数判空与合法性校验 ---
    if not dataset_id:
        return jsonify(error("datasetId 不能为空").__dict__)

    if not feature_cols or not isinstance(feature_cols, list) or len(feature_cols) == 0:
        return jsonify(error("featureCols 不能为空，且必须是非空数组").__dict__)

    if n_clusters is None:
        return jsonify(error("nClusters 不能为空").__dict__)

    try:
        n_clusters = int(n_clusters)
    except (ValueError, TypeError):
        return jsonify(error("nClusters 必须为整数").__dict__)

    if n_clusters < 2:
        return jsonify(error("nClusters 必须大于等于 2").__dict__)

    if random_state is not None:
        try:
            random_state = int(random_state)
        except (ValueError, TypeError):
            return jsonify(error("randomState 必须为整数").__dict__)

    # --- 数据集存在性与清洗状态校验 ---
    df, info = get_dataset(dataset_id)
    if df is None:
        return jsonify(error("数据集不存在").__dict__)

    if not info.get("pathClean"):
        return jsonify(error("数据集尚未清洗，请先完成数据清洗").__dict__)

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
        result = kmeans_clustering(df, feature_cols, n_clusters, random_state)
    except Exception as e:
        return jsonify(error(f"K-Means聚类分析失败: {str(e)}").__dict__)

    result["datasetId"] = dataset_id
    return jsonify(success("K-Means聚类分析完成", result).__dict__)


@bp.get("/api/analysis/get_numeric_cols")
def numeric_cols_route():
    """获取数据集所有数值型字段接口。

    查询参数:
        datasetId: str  数据集 ID（必填）
    """
    dataset_id = request.args.get("datasetId")

    # --- 参数判空 ---
    if not dataset_id:
        return jsonify(error("datasetId 不能为空").__dict__)

    # --- 数据集存在性与清洗状态校验 ---
    df, info = get_dataset(dataset_id)
    if df is None:
        return jsonify(error("数据集不存在").__dict__)

    if not info.get("pathClean"):
        return jsonify(error("数据集尚未清洗，请先完成数据清洗").__dict__)

    # --- 调用服务 ---
    try:
        columns = get_numeric_columns(df)
    except Exception as e:
        return jsonify(error(f"获取数值字段失败: {str(e)}").__dict__)

    return jsonify(success("获取数值字段成功", {
        "datasetId": dataset_id,
        "columns": columns
    }).__dict__)
