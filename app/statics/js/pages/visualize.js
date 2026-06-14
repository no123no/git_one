import { listDatasets, preview } from '../api/data_management.js';
import { createChart } from '../api/chart.js';

let currentDatasetId = null;
let columns = [];

document.addEventListener('DOMContentLoaded', () => {
    loadDatasets();
    
    // 监听图表类型变化
    document.getElementById('chartType').addEventListener('change', (e) => {
        // 饼图不需要Y轴
        document.getElementById('yColumnDiv').style.display = 
            e.target.value === 'pie' ? 'none' : 'block';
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

async function loadColumns() {
    const datasetId = document.getElementById('datasetSelect').value;
    
    if (!datasetId) {
        document.getElementById('chartOptions').style.display = 'none';
        return;
    }
    
    currentDatasetId = datasetId;
    
    try {
        const result = await preview(datasetId, 1);
        columns = result.data.columns || [];
        
        const xSelect = document.getElementById('xColumn');
        const ySelect = document.getElementById('yColumn');
        
        let options = '<option value="">请选择</option>';
        columns.forEach(col => {
            options += `<option value="${col}">${col}</option>`;
        });
        
        xSelect.innerHTML = options;
        ySelect.innerHTML = options;
        document.getElementById('chartOptions').style.display = 'block';
    } catch (error) {
        showTip('加载列信息失败', 'error');
    }
}

async function generateChart() {
    if (!currentDatasetId) {
        showTip('请先选择数据集', 'error');
        return;
    }
    
    const chartType = document.getElementById('chartType').value;
    const x = document.getElementById('xColumn').value;
    const y = chartType !== 'pie' ? document.getElementById('yColumn').value : null;
    
    if (!x) {
        showTip('请选择X轴字段', 'error');
        return;
    }
    
    if (chartType !== 'pie' && !y) {
        showTip('请选择Y轴字段', 'error');
        return;
    }
    
    try {
        const result = await createChart(currentDatasetId, chartType, x, y);
        renderChart(result.data);
        showTip('图表生成成功', 'success');
    } catch (error) {
        showTip('生成失败: ' + (error.message || '未知错误'), 'error');
    }
}

function renderChart(chartData) {
    const placeholder = document.getElementById('chartPlaceholder');
    
    if (!chartData) {
        placeholder.innerHTML = '<p style="color: rgba(255,255,255,0.7);">无法生成图表</p>';
        return;
    }
    
    // 简单的图表渲染（实际项目中可以使用ECharts等库）
    let html = '';
    
    if (chartData.type === 'bar' || chartData.type === 'line') {
        // 柱状图/折线图
        const maxValue = Math.max(...chartData.data.values);
        html = '<div style="display: flex; justify-content: space-around; align-items: flex-end; height: 300px; padding: 20px;">';
        chartData.data.labels.forEach((label, index) => {
            const height = (chartData.data.values[index] / maxValue) * 250;
            html += `
                <div style="display: flex; flex-direction: column; align-items: center; width: 80px;">
                    <div style="width: 50px; background: linear-gradient(180deg, #4CAF50, #8BC34A); border-radius: 4px 4px 0 0; margin-bottom: 5px; transition: height 0.3s ease;" 
                         style="height: ${height}px;">${chartData.data.values[index]}</div>
                    <span style="font-size: 0.8rem;">${label}</span>
                </div>
            `;
        });
        html += '</div>';
    } else if (chartData.type === 'pie') {
        // 饼图（简单版本）
        html = '<div style="display: flex; justify-content: center; align-items: center;">';
        html += '<div style="width: 200px; height: 200px; border-radius: 50%; background: conic-gradient(';
        let colors = ['#FF6384', '#36A2EB', '#FFCE56', '#4CAF50', '#9C27B0'];
        let currentAngle = 0;
        chartData.data.values.forEach((value, index) => {
            const total = chartData.data.values.reduce((a, b) => a + b, 0);
            const angle = (value / total) * 360;
            html += `${colors[index % colors.length]} ${currentAngle}deg ${currentAngle + angle}deg`;
            if (index < chartData.data.values.length - 1) html += ', ';
            currentAngle += angle;
        });
        html += ');"></div>';
        html += '</div>';
        // 图例
        html += '<div style="display: flex; justify-content: center; gap: 1rem; margin-top: 1rem;">';
        chartData.data.labels.forEach((label, index) => {
            html += `<div style="display: flex; align-items: center; gap: 5px;">
                <div style="width: 15px; height: 15px; background: ${colors[index % colors.length]}; border-radius: 3px;"></div>
                <span>${label}</span>
            </div>`;
        });
        html += '</div>';
    } else if (chartData.type === 'scatter') {
        // 散点图
        html = '<div style="position: relative; width: 100%; height: 300px; border: 1px solid rgba(255,255,255,0.2);">';
        chartData.data.points.forEach(point => {
            const x = (point[0] / 100) * 100;
            const y = 100 - (point[1] / 100) * 100;
            html += `<div style="position: absolute; left: ${x}%; top: ${y}%; width: 8px; height: 8px; background: #4CAF50; border-radius: 50%; transform: translate(-50%, -50%);"></div>`;
        });
        html += '</div>';
    }
    
    placeholder.innerHTML = html;
}