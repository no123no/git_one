import {RequestMethod, RequestHeader} from "../utils/method_enum"
import request from "../utils/request"

/**
 * 上传数据集（formdata格式）
 * @param {File} file - 上传的文件
 * @param {string} name - 数据集名称
 * @returns {Promise} 上传结果
 */
export var upload = function (file, name) {
    const form_data = new FormData();
    form_data.append("file", file);
    form_data.append("name", name);

    return request.post("/datasets", {}, form_data);
}

/**
 * 预览数据集（URL encoded格式）
 * @param {string} datasetId - 数据集ID
 * @param {number} limit - 预览行数限制（默认20）
 * @returns {Promise} 预览结果
 */
export var preview = function (datasetId, limit = 20) {
    const params = new URLSearchParams();
    params.append("limit", limit);

    return request.get(`/datasets/${datasetId}/preview?${params.toString()}`);
}

/**
 * 获取数据集详情
 * @param {string} datasetId - 数据集ID
 * @returns {Promise} 数据集信息
 */
export var getDataset = function (datasetId) {
    return request.get(`/datasets/${datasetId}`);
}

/**
 * 获取数据集列表
 * @returns {Promise} 数据集列表
 */
export var listDatasets = function () {
    return request.get("/datasets");
}

/**
 * 删除数据集
 * @param {string} datasetId - 数据集ID
 * @returns {Promise} 删除结果
 */
export var deleteDataset = function (datasetId) {
    return request.delete(`/datasets/${datasetId}`);
}

/**
 * 导出数据集
 * @param {string} datasetId - 数据集ID
 * @param {string} format - 导出格式（csv/xlsx，默认csv）
 * @returns {Promise} 导出结果
 */
export var exportDataset = function (datasetId, format = 'csv') {
    const params = new URLSearchParams();
    params.append("format", format);

    return request.get(`/datasets/${datasetId}/export?${params.toString()}`);
}