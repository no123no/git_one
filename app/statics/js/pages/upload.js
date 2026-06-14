import { upload, listDatasets } from '../api/data_management.js';

document.addEventListener('DOMContentLoaded', () => {
    loadDatasetList();
    
    const form = document.getElementById('uploadForm');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const fileInput = document.getElementById('fileInput');
        const nameInput = document.getElementById('datasetName');
        const uploadBtn = document.getElementById('uploadBtn');
        const progressDiv = document.getElementById('uploadProgress');
        const progressBar = document.getElementById('progressBar');
        
        if (!fileInput.files[0]) {
            showTip('请选择文件', 'error');
            return;
        }
        
        setBtnLoading(uploadBtn);
        progressDiv.style.display = 'block';
        progressBar.style.width = '30%';
        
        try {
            const result = await upload(fileInput.files[0], nameInput.value);
            progressBar.style.width = '100%';
            
            showTip('上传成功！', 'success');
            loadDatasetList();
            
            form.reset();
        } catch (error) {
            showTip('上传失败: ' + (error.message || '未知错误'), 'error');
        } finally {
            resetBtn(uploadBtn, '上传文件');
            setTimeout(() => {
                progressDiv.style.display = 'none';
                progressBar.style.width = '0%';
            }, 500);
        }
    });
});

async function loadDatasetList() {
    const datasetList = document.getElementById('datasetList');
    
    try {
        const result = await listDatasets();
        const datasets = result.data;
        
        if (datasets && datasets.length > 0) {
            let html = '<table><tr><th>名称</th><th>大小</th><th>上传时间</th><th>操作</th></tr>';
            datasets.forEach(ds => {
                html += `
                    <tr>
                        <td>${ds.name}</td>
                        <td>${ds.size || '-'}</td>
                        <td>${ds.createdAt || '-'}</td>
                        <td>
                            <a href="/preview?id=${ds.id}"><button style="padding: 0.3rem 0.8rem; font-size: 0.8rem;">预览</button></a>
                        </td>
                    </tr>
                `;
            });
            html += '</table>';
            datasetList.innerHTML = html;
        } else {
            datasetList.innerHTML = '<p style="color: rgba(255,255,255,0.7);">暂无数据集，请先上传</p>';
        }
    } catch (error) {
        datasetList.innerHTML = '<p style="color: #ff6b6b;">加载失败，请刷新重试</p>';
    }
}