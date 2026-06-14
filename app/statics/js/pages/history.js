let currentFilter = 'all';
let historyData = [];

document.addEventListener('DOMContentLoaded', () => {
    loadHistory();
});

async function loadHistory() {
    const container = document.getElementById('historyContainer');
    
    try {
        // 模拟历史数据（实际项目中调用后端API）
        historyData = generateMockHistory();
        renderHistory();
    } catch (error) {
        container.innerHTML = '<p style="color: #ff6b6b;">加载失败: ' + (error.message || '未知错误') + '</p>';
    }
}

function filterHistory(filter) {
    currentFilter = filter;
    
    // 更新按钮样式
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    renderHistory();
}

function renderHistory() {
    const container = document.getElementById('historyContainer');
    let filtered = historyData;
    
    if (currentFilter !== 'all') {
        filtered = historyData.filter(item => item.type === currentFilter);
    }
    
    if (filtered.length === 0) {
        container.innerHTML = '<p style="color: rgba(255,255,255,0.7);">暂无记录</p>';
        return;
    }
    
    let html = '<table><tr><th>时间</th><th>类型</th><th>数据集</th><th>操作</th><th>状态</th></tr>';
    
    filtered.forEach(item => {
        const typeLabel = getTypeLabel(item.type);
        const statusIcon = item.status === 'success' ? '✓' : '✗';
        const statusColor = item.status === 'success' ? '#4CAF50' : '#ff6b6b';
        
        html += `
            <tr>
                <td>${item.time}</td>
                <td>${typeLabel}</td>
                <td>${item.datasetName}</td>
                <td>${item.action}</td>
                <td style="color: ${statusColor};">${statusIcon} ${item.status === 'success' ? '成功' : '失败'}</td>
            </tr>
        `;
    });
    
    html += '</table>';
    container.innerHTML = html;
}

function getTypeLabel(type) {
    const labels = {
        'upload': '数据上传',
        'clean': '数据清洗',
        'analysis': '算法分析',
        'visualize': '可视化'
    };
    return labels[type] || type;
}

function generateMockHistory() {
    return [
        { id: 1, type: 'upload', datasetName: 'sales_data.csv', action: '上传数据集', status: 'success', time: '2024-01-15 14:30:00' },
        { id: 2, type: 'clean', datasetName: 'sales_data.csv', action: '缺失值处理 - 均值填充', status: 'success', time: '2024-01-15 14:35:00' },
        { id: 3, type: 'analysis', datasetName: 'sales_data.csv', action: 'K-Means聚类分析', status: 'success', time: '2024-01-15 14:40:00' },
        { id: 4, type: 'visualize', datasetName: 'sales_data.csv', action: '生成柱状图', status: 'success', time: '2024-01-15 14:45:00' },
        { id: 5, type: 'upload', datasetName: 'user_behavior.xlsx', action: '上传数据集', status: 'success', time: '2024-01-14 10:20:00' },
        { id: 6, type: 'clean', datasetName: 'user_behavior.xlsx', action: '异常值检测 - IQR方法', status: 'success', time: '2024-01-14 10:25:00' },
        { id: 7, type: 'analysis', datasetName: 'user_behavior.xlsx', action: '线性回归预测', status: 'success', time: '2024-01-14 10:30:00' },
        { id: 8, type: 'upload', datasetName: 'sensor_data.csv', action: '上传数据集', status: 'success', time: '2024-01-13 09:15:00' },
        { id: 9, type: 'clean', datasetName: 'sensor_data.csv', action: '缺失值处理 - 删除', status: 'success', time: '2024-01-13 09:20:00' },
        { id: 10, type: 'visualize', datasetName: 'sensor_data.csv', action: '生成散点图', status: 'success', time: '2024-01-13 09:25:00' },
    ];
}