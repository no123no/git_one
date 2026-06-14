import pandas as pd
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.cluster import KMeans
from sklearn.metrics import r2_score, mean_squared_error, silhouette_score
from sklearn.model_selection import train_test_split


def linear_regression(df, feature_cols, target_col, test_size=0.2):
    """线性回归分析。

    按照 API 文档第 3.2 节实现：
      请求参数: datasetId, target, features, testSize(可选,默认0.2)
      响应字段: r2, mse

    Args:
        df: pandas DataFrame，已清洗的数据集
        feature_cols: 特征列名列表
        target_col: 目标列名
        test_size: 测试集比例，默认 0.2；为 0 时使用全部数据

    Returns:
        dict: {"r2": float, "mse": float, ...}
    """
    cols = feature_cols + [target_col]
    work_df = df[cols].dropna()

    X = work_df[feature_cols].values
    y = work_df[target_col].values

    if test_size > 0 and len(work_df) > 1:
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=test_size, random_state=42
        )
        model = LinearRegression()
        model.fit(X_train, y_train)
        y_pred = model.predict(X_test)
        y_true = y_test
    else:
        model = LinearRegression()
        model.fit(X, y)
        y_pred = model.predict(X)
        y_true = y

    r2 = round(float(r2_score(y_true, y_pred)), 4)
    mse = round(float(mean_squared_error(y_true, y_pred)), 4)
    rmse = round(float(np.sqrt(mse)), 4)
    coefficients = [round(float(c), 4) for c in model.coef_]
    intercept = round(float(model.intercept_), 4)
    predictions = [round(float(p), 4) for p in y_pred]

    return {
        "r2": r2,
        "mse": mse,
        "rmse": rmse,
        "coefficients": coefficients,
        "intercept": intercept,
        "predictions": predictions
    }


def kmeans_clustering(df, feature_cols, n_clusters, max_iter=300):
    """K-Means 聚类分析。

    按照 API 文档第 3.1 节实现：
      请求参数: datasetId, features, k, maxIter(可选,默认300)
      响应字段: inertia, labels

    Args:
        df: pandas DataFrame，已清洗的数据集
        feature_cols: 特征列名列表
        n_clusters: 聚类数量
        max_iter: 最大迭代次数，默认 300

    Returns:
        dict: {"inertia": float, "labels": [int], ...}
    """
    work_df = df[feature_cols].dropna()
    X = work_df.values

    model = KMeans(n_clusters=n_clusters, max_iter=max_iter, random_state=42, n_init=10)
    labels = model.fit_predict(X)

    labels_list = [int(l) for l in labels]
    inertia = round(float(model.inertia_), 4)
    centroids = [[round(float(v), 4) for v in c] for c in model.cluster_centers_]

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
        "inertia": inertia,
        "labels": labels_list,
        "centroids": centroids,
        "silhouette_score": sil,
        "cluster_distribution": distribution
    }

