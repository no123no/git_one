import {RequestMethod, RequestHeader} from "../utils/method_enum"
import request from "../utils/request"

/**
 * K-Means 聚类分析
 * @param {string} datasetId - 数据集ID
 * @param {Array<string>} features - 特征列名列表
 * @param {number} k - 聚类数量
 * @param {number} maxIter - 最大迭代次数（默认300）
 * @returns {Promise} 聚类结果
 */
export var kmeans = function (datasetId, features, k, maxIter = 300) {
    requestData = {
        "datasetId": datasetId,
        "features": features,
        "k": k,
        "maxIter": maxIter
    }

    return request.post("/analysis/kmeans", RequestHeader.JSON, JSON.stringify(requestData));
}

/**
 * 线性回归预测
 * @param {string} datasetId - 数据集ID
 * @param {string} target - 目标列名
 * @param {Array<string>} features - 特征列名列表
 * @param {number} testSize - 测试集比例（默认0.2）
 * @returns {Promise} 回归结果
 */
export var linearRegression = function (datasetId, target, features, testSize = 0.2) {
    requestData = {
        "datasetId": datasetId,
        "target": target,
        "features": features,
        "testSize": testSize
    }

    return request.post("/analysis/linear-regression", RequestHeader.JSON, JSON.stringify(requestData));
}