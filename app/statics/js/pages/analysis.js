import { listDatasets, preview } from '../api/data_management.js';
import { kmeans, linearRegression } from '../api/analyse.js';

let currentDatasetId = null;
let columns = [];

document.addEventListener('DOMContentLoaded', () => {
    loadDatasets();
});

async function loadDatasets() {
    const select = document.getElementById('datasetSelect');
    
    try {
        const result = await listDatasets();
        const datasets = result.data || [];
        
        select.innerHTML = '<option value="">请选择数据集</option>';
        datasets.forEach(ds => {
            const option = document.createElement('option');
            option.value = ds.id;
            option.textContent = ds.name;
            select.appendChild(option);
        });
    } catch (error) {
        showTip('加载数据集列表失败', 'error');
    }
}

async function loadColumns() {
    const datasetId = document.getElementById('datasetSelect').value;
    
    if (!datasetId) {
        document.getElementById('analysisOptions').style.display = 'none';
        return;
    }
    
    currentDatasetId = datasetId;
    
    try {
        const result = await preview(datasetId, 1);
        columns = result.data.columns || [];
        
        const kmeansFeatures = document.getElementById('kmeansFeatures');
        const regressionTarget = document.getElementById('regressionTarget');
        const regressionFeatures = document.getElementById('regressionFeatures');
        
        let options = '';
        columns.forEach(col => {
            options += `<option value="${col}">${col}</option>`;
        });
        
        kmeansFeatures.innerHTML = options;
        regressionTarget.innerHTML = '<option value="">请选择</option>' + options;
        regressionFeatures.innerHTML = options;
        
        document.getElementById('analysisOptions').style.display = 'block';
    } catch (error) {
        showTip('加载列信息失败', 'error');
    }
}

async function runKmeans() {
    if (!currentDatasetId) {
        showTip('请先选择数据集', 'error');
        return;
    }
    
    const featuresSelect = document.getElementById('kmeansFeatures');
    const features = Array.from(featuresSelect.selectedOptions).map(opt => opt.value);
    const k = parseInt(document.getElementById('kmeansK').value);
    
    if (features.length === 0) {
        showTip('请选择至少一个特征列', 'error');
        return;
    }
    
    try {
        const result = await kmeans(currentDatasetId, features, k);
        showResult('K-Means 聚类结果', result.data);
        showTip('聚类分析完成', 'success');
    } catch (error) {
        showTip('分析失败: ' + (error.message || '未知错误'), 'error');
    }
}

async function runRegression() {
    if (!currentDatasetId) {
        showTip('请先选择数据集', 'error');
        return;
    }
    
    const target = document.getElementById('regressionTarget').value;
    const featuresSelect = document.getElementById('regressionFeatures');
    const features = Array.from(featuresSelect.selectedOptions).map(opt => opt.value);
    const testSize = parseFloat(document.getElementById('regressionTestSize').value);
    
    if (!target) {
        showTip('请选择目标列', 'error');
        return;
    }
    
    if (features.length === 0) {
        showTip('请选择至少一个特征列', 'error');
        return;
    }
    
    try {
        const result = await linearRegression(currentDatasetId, target, features, testSize);
        showResult('线性回归结果', result.data);
        showTip('回归分析完成', 'success');
    } catch (error) {
        showTip('分析失败: ' + (error.message || '未知错误'), 'error');
    }
}

function showResult(title, data) {
    const container = document.getElementById('resultContent');
    
    if (!data) {
        container.innerHTML = '<p style="color: rgba(255,255,255,0.7);">暂无结果</p>';
        return;
    }
    
    let html = `<h4>${title}</h4>`;
    
    if (data.clusters !== undefined) {
        // K-Means 结果
        html += `<p>聚类数量: ${data.clusters.length}</p>`;
        html += `<p>迭代次数: ${data.iterations}</p>`;
        
        if (data.clusters.length > 0) {
            html += '<h5>聚类中心:</h5>';
            html += '<table>';
            html += '<tr><th>聚类</th>';
            Object.keys(data.clusters[0]).forEach(key => {
                if (key !== 'count') html += `<th>${key}</th>`;
            });
            html += '<th>数量</th></tr>';
            
            data.clusters.forEach((cluster, index) => {
                html += `<tr><td>Cluster ${index + 1}</td>`;
                Object.keys(cluster).forEach(key => {
                    if (key !== 'count') {
                        html += `<td>${cluster[key]}</td>`;
                    }
                });
                html += `<td>${cluster.count}</td></tr>`;
            });
            html += '</table>';
        }
    } else if (data.r2 !== undefined) {
        // 线性回归结果
        html += `<p>R² 分数: ${data.r2.toFixed(4)}</p>`;
        html += `<p>均方误差: ${data.mse.toFixed(4)}</p>`;
        html += `<p>训练集得分: ${data.trainScore.toFixed(4)}</p>`;
        html += `<p>测试集得分: ${data.testScore.toFixed(4)}</p>`;
        
        if (data.coefficients) {
            html += '<h5>回归系数:</h5>';
            html += '<table>';
            html += '<tr><th>特征</th><th>系数</th></tr>';
            Object.entries(data.coefficients).forEach(([feature, coef]) => {
                html += `<tr><td>${feature}</td><td>${coef.toFixed(4)}</td></tr>`;
            });
            html += '</table>';
        }
    } else {
        html += '<pre>' + JSON.stringify(data, null, 2) + '</pre>';
    }
    
    container.innerHTML = html;
}