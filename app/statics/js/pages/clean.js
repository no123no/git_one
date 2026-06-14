import { listDatasets } from '../api/data_management.js';
import { fillMissing, detectOutliers } from '../api/clean.js';

let currentDatasetId = null;

document.addEventListener('DOMContentLoaded', () => {
    loadDatasets();
    
    // 监听策略变化
    document.getElementById('missingStrategy').addEventListener('change', (e) => {
        document.getElementById('customValueDiv').style.display = 
            e.target.value === 'custom' ? 'block' : 'none';
    });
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

function loadDatasetInfo() {
    const datasetId = document.getElementById('datasetSelect').value;
    
    if (datasetId) {
        currentDatasetId = datasetId;
        document.getElementById('datasetInfo').style.display = 'block';
        document.getElementById('resultContent').innerHTML = '<p style="color: rgba(255,255,255,0.7);">请选择清洗操作</p>';
    } else {
        document.getElementById('datasetInfo').style.display = 'none';
    }
}

async function handleMissing() {
    if (!currentDatasetId) {
        showTip('请先选择数据集', 'error');
        return;
    }
    
    const strategy = document.getElementById('missingStrategy').value;
    const customValue = document.getElementById('customValue').value;
    
    const params = { strategy };
    if (strategy === 'custom') {
        if (!customValue) {
            showTip('请输入自定义填充值', 'error');
            return;
        }
        params.value = customValue;
    }
    
    try {
        const result = await fillMissing(currentDatasetId, params);
        showResult('缺失值处理结果', result.data);
        showTip('缺失值处理成功', 'success');
    } catch (error) {
        showTip('处理失败: ' + (error.message || '未知错误'), 'error');
    }
}

async function detectOutliers() {
    if (!currentDatasetId) {
        showTip('请先选择数据集', 'error');
        return;
    }
    
    const method = document.getElementById('outlierMethod').value;
    const threshold = parseFloat(document.getElementById('outlierThreshold').value);
    const action = document.getElementById('outlierAction').value;
    
    const params = { method, threshold, action };
    
    try {
        const result = await detectOutliers(currentDatasetId, params);
        showResult('异常值检测结果', result.data);
        showTip('异常值检测完成', 'success');
    } catch (error) {
        showTip('检测失败: ' + (error.message || '未知错误'), 'error');
    }
}

function showResult(title, data) {
    const container = document.getElementById('resultContent');
    
    if (!data) {
        container.innerHTML = '<p style="color: rgba(255,255,255,0.7);">暂无结果</p>';
        return;
    }
    
    let html = `<h4>${title}</h4>`;
    
    if (typeof data === 'object') {
        if (data.affectedRows !== undefined) {
            html += `<p>处理行数: ${data.affectedRows}</p>`;
        }
        if (data.outlierCount !== undefined) {
            html += `<p>检测到异常值: ${data.outlierCount} 个</p>`;
        }
        if (data.message) {
            html += `<p>${data.message}</p>`;
        }
        if (data.cleanedData) {
            html += `<div style="margin-top: 1rem;"><strong>清洗后数据预览:</strong></div>`;
            html += formatTable(data.cleanedData);
        }
    } else {
        html += `<p>${data}</p>`;
    }
    
    container.innerHTML = html;
}

function formatTable(data) {
    if (!data.columns || !data.rows) return '';
    
    let html = '<table><thead><tr>';
    data.columns.forEach(col => {
        html += `<th>${col}</th>`;
    });
    html += '</tr></thead><tbody>';
    
    const rowsToShow = Math.min(data.rows.length, 10);
    for (let i = 0; i < rowsToShow; i++) {
        html += '<tr>';
        data.rows[i].forEach(cell => {
            html += `<td>${cell !== null ? cell : ''}</td>`;
        });
        html += '</tr>';
    }
    
    if (data.rows.length > 10) {
        html += `<tr><td colspan="${data.columns.length}" style="text-align: center;">... 还有 ${data.rows.length - 10} 行</td></tr>`;
    }
    
    html += '</tbody></table>';
    return html;
}