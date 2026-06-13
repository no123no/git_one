function getUploadedDataset() {
    const raw = localStorage.getItem('uploadedDataset');

    if (!raw) {
        return null;
    }

    try {
        return JSON.parse(raw);
    } catch (error) {
        console.error('读取上传数据失败', error);
        return null;
    }
}

function getNumericColumns(dataset) {
    if (!dataset || !dataset.headers || !dataset.rows) {
        return [];
    }

    return dataset.headers.filter((name) => {
        return dataset.rows.every((row) => row[name] !== '' && row[name] !== 'NULL' && row[name] !== 'null' && !Number.isNaN(Number(row[name])));
    });
}

function createEmptyOption(title) {
    return {
        title: {
            text: title
        },
        xAxis: {
            type: 'category',
            data: []
        },
        yAxis: {},
        series: []
    };
}

function drawScatterPlot(dataset) {
    const chart = echarts.init(document.getElementById('scatterChart'));
    dataset = dataset || getUploadedDataset();
    const numericColumns = getNumericColumns(dataset);

    if (!dataset || numericColumns.length < 2) {
        chart.setOption(createEmptyOption('散点图'));
        return;
    }

    const xKey = numericColumns[0];
    const yKey = numericColumns[1];
    const data = dataset.rows.map((row) => [Number(row[xKey]), Number(row[yKey])]);

    chart.setOption({
        title: {
            text: `${xKey} vs ${yKey}`
        },
        xAxis: {
            type: 'value',
            name: xKey
        },
        yAxis: {
            type: 'value',
            name: yKey
        },
        series: [{
            type: 'scatter',
            data: data
        }]
    });
}

function drawLineChart(dataset) {
    const chart = echarts.init(document.getElementById('lineChart'));
    dataset = dataset || getUploadedDataset();
    const numericColumns = getNumericColumns(dataset);

    if (!dataset || numericColumns.length < 2) {
        chart.setOption(createEmptyOption('回归拟合曲线'));
        return;
    }

    const xKey = numericColumns[0];
    const yKey = numericColumns[1];
    const xData = dataset.rows.map((row) => row[xKey]);
    const yData = dataset.rows.map((row) => Number(row[yKey]));

    chart.setOption({
        title: {
            text: `${xKey} 与 ${yKey} 的趋势线`
        },
        xAxis: {
            type: 'category',
            data: xData
        },
        yAxis: {},
        series: [{
            type: 'line',
            data: yData
        }]
    });
}

function drawBarChart(dataset) {
    const chart = echarts.init(document.getElementById('barChart'));
    dataset = dataset || getUploadedDataset();
    const numericColumns = getNumericColumns(dataset);

    if (!dataset || numericColumns.length < 1) {
        chart.setOption(createEmptyOption('数据分布图'));
        return;
    }

    const yKey = numericColumns[0];
    const xData = dataset.rows.map((row, index) => `${row[yKey]} (${index + 1})`);
    const yData = dataset.rows.map((row) => Number(row[yKey]));

    chart.setOption({
        title: {
            text: `${yKey} 分布`
        },
        xAxis: {
            type: 'category',
            data: xData
        },
        yAxis: {},
        series: [{
            type: 'bar',
            data: yData
        }]
    });
}

function loadRegressionInfo() {

    const result =
        JSON.parse(
            localStorage.getItem("regressionResult")
        );

    const r2Value =
        document.getElementById("r2Value");

    const coefValue =
        document.getElementById("coefValue");

    if (!result) {

        if (r2Value)
            r2Value.innerHTML = "R²值: 暂无数据";

        if (coefValue)
            coefValue.innerHTML = "回归系数: 暂无数据";

        return;
    }

    if (r2Value)
        r2Value.innerHTML =
            `R²值: ${result.r2.toFixed(4)}`;

    if (coefValue)
        coefValue.innerHTML =
            `回归系数: ${result.coef.toFixed(4)}`;
}

function renderCharts() {
    const dataset = getUploadedDataset();
    drawScatterPlot(dataset);
    drawLineChart(dataset);
    drawBarChart(dataset);
    loadRegressionInfo();
}

window.onload = function () {
    renderCharts();
};

function exportData() {

    const dataset =
        JSON.parse(
            localStorage.getItem(
                "uploadedDataset"
            )
        );

    if (!dataset) {

        alert("没有数据可导出");

        return;
    }

    const csv =

        dataset.headers.join(",")
        + "\n" +

        dataset.rows.map(row =>

            dataset.headers
            .map(h => row[h])
            .join(",")

        ).join("\n");

    const blob =

        new Blob(
            [csv],
            {
                type:
                "text/csv;charset=utf-8;"
            }
        );

    const link =
        document.createElement("a");

    link.href =
        URL.createObjectURL(blob);

    link.download =
        "cleaned_dataset.csv";

    link.click();
}