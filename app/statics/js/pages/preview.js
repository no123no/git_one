import { preview, listDatasets } from '../api/data_management.js';

let currentDatasetId = null;

document.addEventListener('DOMContentLoaded', () => {
    loadDatasets();
    
    // 从URL参数获取数据集ID
    const urlParams = new URLSearchParams(window.location.search);
    const datasetId = urlParams.get('id');
    if (datasetId) {
        setTimeout(() => {
            document.getElementById('datasetSelect').value = datasetId;
            loadPreview();
        }, 100);
    }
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

async function loadPreview() {
    const datasetId = document.getElementById('datasetSelect').value;
    const limit = parseInt(document.getElementById('limitInput').value) || 20;
    const container = document.getElementById('previewContainer');
    
    if (!datasetId) {
        container.innerHTML = '<p style="color: rgba(255,255,255,0.7);">请选择数据集进行预览</p>';
        document.getElementById('datasetInfo').style.display = 'none';
        return;
    }
    
    currentDatasetId = datasetId;
    
    try {
        container.innerHTML = '<p style="color: rgba(255,255,255,0.7);">加载中...</p>';
        
        const result = await preview(datasetId, limit);
        const data = result.data;
        
        if (data && data.columns && data.rows) {
            let html = '<table><thead><tr>';
            data.columns.forEach(col => {
                html += `<th>${col}</th>`;
            });
            html += '</tr></thead><tbody>';
            
            data.rows.forEach(row => {
                html += '<tr>';
                row.forEach(cell => {
                    html += `<td>${cell !== null ? cell : ''}</td>`;
                });
                html += '</tr>';
            });
            html += '</tbody></table>';
            
            container.innerHTML = html;
            
            // 更新数据集信息
            document.getElementById('rowCount').textContent = data.totalRows || '-';
            document.getElementById('columnCount').textContent = data.columns.length;
            document.getElementById('fileSize').textContent = data.fileSize || '-';
            document.getElementById('datasetInfo').style.display = 'block';
        } else {
            container.innerHTML = '<p style="color: rgba(255,255,255,0.7);">数据集为空</p>';
        }
    } catch (error) {
        container.innerHTML = `<p style="color: #ff6b6b;">预览失败: ${error.message || '未知错误'}</p>`;
    }
}