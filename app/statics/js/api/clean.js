import {RequestMethod, RequestHeader} from "../utils/method_enum"
import request from "../utils/request"

/**
 * 缺失值处理（JSON格式）
 * @param {string} datasetId - 数据集ID
 * @param {Object} params - 处理参数
 * @param {string} params.strategy - 处理策略: drop/mean/median/mode/custom
 * @param {*} params.value - 自定义值（strategy=custom时必填）
 * @param {Array<string>} params.columns - 目标列（可选，默认全部列）
 * @returns {Promise} 处理结果
 */
export var fillMissing = function (datasetId, params) {
    requestData = {
        strategy: params.strategy || 'drop'
    };

    if (params.strategy === 'custom' && params.value !== undefined) {
        requestData.value = params.value;
    }

    if (params.columns !== undefined) {
        requestData.columns = params.columns;
    }

    return request.post(`/datasets/${datasetId}/clean/missing`, RequestHeader.JSON, JSON.stringify(requestData));
}

/**
 * 异常值检测（JSON格式）
 * @param {string} datasetId - 数据集ID
 * @param {Object} params - 检测参数
 * @param {string} params.method - 检测方法: iqr/zscore
 * @param {number} params.threshold - 阈值（zscore时默认3.0）
 * @param {Array<string>} params.columns - 目标列（可选，默认全部数值列）
 * @param {string} params.action - 处理方式: mark/drop（可选）
 * @returns {Promise} 检测结果
 */
export var detectOutliers = function (datasetId, params) {
    requestData = {
        method: params.method || 'iqr'
    };

    if (params.threshold !== undefined) {
        requestData.threshold = params.threshold;
    }

    if (params.columns !== undefined) {
        requestData.columns = params.columns;
    }

    if (params.action !== undefined) {
        requestData.action = params.action;
    }

    return request.post(`/datasets/${datasetId}/clean/outliers`, RequestHeader.JSON, JSON.stringify(requestData));
}