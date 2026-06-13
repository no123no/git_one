import pandas as pd
import numpy as np
from sklearn.linear_model import Ridge
from sklearn.cluster import KMeans
from sklearn.metrics import r2_score, mean_squared_error, silhouette_score


def linear_regression(df, feature_cols, target_col, regularization=0.0):
    """线性回归分析（Ridge 回归），返回回归系数、截距、R²、MSE、RMSE、预测值、有效样本数。

    Args:
        df: pandas DataFrame，已清洗的数据集
        feature_cols: 特征列名列表
        target_col: 目标列名
        regularization: 正则化系数（alpha），默认 0.0

    Returns:
        dict: {
            "coefficients": [float, ...],  # 各特征回归系数
            "intercept": float,            # 截距
            "r_squared": float,            # R²
            "mse": float,                  # 均方误差
            "rmse": float,                 # 均方根误差
            "predictions": [float, ...],   # 样本预测值
            "sample_count": int            # 有效样本数
        }
    """
    cols = feature_cols + [target_col]
    work_df = df[cols].dropna()

    X = work_df[feature_cols].values
    y = work_df[target_col].values

    model = Ridge(alpha=regularization)
    model.fit(X, y)

    y_pred = model.predict(X)

    coefficients = [round(float(c), 4) for c in model.coef_]
    intercept = round(float(model.intercept_), 4)
    r_sq = round(float(r2_score(y, y_pred)), 4)
    mse_val = round(float(mean_squared_error(y, y_pred)), 4)
    rmse_val = round(float(np.sqrt(mse_val)), 4)
    predictions = [round(float(p), 4) for p in y_pred]
    sample_count = int(len(work_df))

    return {
        "coefficients": coefficients,
        "intercept": intercept,
        "r_squared": r_sq,
        "mse": mse_val,
        "rmse": rmse_val,
        "predictions": predictions,
        "sample_count": sample_count
    }


def kmeans_clustering(df, feature_cols, n_clusters, random_state=None):
    """K-Means 聚类分析，返回聚类标签、中心点、轮廓系数、惯性平方和、簇分布。

    Args:
        df: pandas DataFrame，已清洗的数据集
        feature_cols: 特征列名列表
        n_clusters: 聚类数量
        random_state: 随机种子，可选

    Returns:
        dict: {
            "labels": [int, ...],               # 每条数据的聚类标签
            "centroids": [[float, ...], ...],   # 各簇中心点坐标
            "silhouette_score": float | None,   # 轮廓系数
            "inertia": float,                   # 惯性平方和
            "cluster_distribution": {str: int}, # 各簇样本分布
            "sample_count": int                 # 有效样本数
        }
    """
    work_df = df[feature_cols].dropna()
    X = work_df.values

    model = KMeans(n_clusters=n_clusters, random_state=random_state, n_init=10)
    labels = model.fit_predict(X)

    labels_list = [int(l) for l in labels]
    centroids = [[round(float(v), 4) for v in c] for c in model.cluster_centers_]
    inertia = round(float(model.inertia_), 4)

    sil = None
    if n_clusters >= 2 and len(X) > n_clusters:
        unique_labels = set(labels)
        if len(unique_labels) >= 2:
            try:
                sil = round(float(silhouette_score(X, labels)), 4)
            except Exception:
                sil = None

    distribution = {}
    for label in labels_list:
        key = str(label)
        distribution[key] = distribution.get(key, 0) + 1

    return {
        "labels": labels_list,
        "centroids": centroids,
        "silhouette_score": sil,
        "inertia": inertia,
        "cluster_distribution": distribution,
        "sample_count": int(len(work_df))
    }


def get_numeric_columns(df):
    """返回 DataFrame 中所有数值型字段的名称列表。

    Args:
        df: pandas DataFrame

    Returns:
        list[str]: 数值型列名列表
    """
    return [str(col) for col in df.columns if pd.api.types.is_numeric_dtype(df[col])]
