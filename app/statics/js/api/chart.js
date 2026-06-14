import {RequestMethod, RequestHeader} from "../utils/method_enum"
import request from "../utils/request"

/**
 * 生成图表（JSON格式）
 * @param {string} datasetId - 数据集ID
 * @param {string} chartType - 图表类型: bar/line/scatter/box
 * @param {string} x - X轴列名
 * @param {string} y - Y轴列名（可选）
 * @param {Object} options - 图表配置（可选）：标题、颜色、聚合等
 * @returns {Promise} 图表数据
 */
export var createChart = function (datasetId, chartType, x, y = null, options = null) {
    requestData = {
        datasetId: datasetId,
        chartType: chartType,
        x: x
    };

    if (y !== null) {
        requestData.y = y;
    }

    if (options !== null) {
        requestData.options = options;
    }

    return request.post("/charts", RequestHeader.JSON, JSON.stringify(requestData));
}