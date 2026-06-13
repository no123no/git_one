# 数据可视化模块接口说明文档

## 1. 模块说明

模块名称：数据可视化模块（Visualization Module）
主要功能：

* 展示回归分析结果
* 展示散点图
* 展示回归拟合图
* 展示数据分布柱状图
* 显示R²值和回归系数
* 支持导出分析后的数据集
* 预留后端接口联调能力
---

## 2. 前端页面

页面地址：
```text
/visualization
```

页面文件位置：

```text
templates/visualization.html
```

对应脚本：

```text
static/js/draw.js
static/js/visualization.js
```

---

## 3. 回归分析结果接口

### 接口地址

```text
GET /api/regression
```

### 功能

获取回归分析结果以及图表绘制数据。

### 返回格式

```json
{
    "r2": 0.9568,
    "coef": 223.15,
    "intercept": -156.37,
    "xField": "Age",
    "yField": "Salary",
    "scatter": [
        [20, 4000],
        [25, 5200],
        [30, 7000],
        [35, 8800]
    ],
    "predict": [
        4100,
        5300,
        6900,
        9000
    ]
}
```

### 字段说明

| 字段名       | 类型     | 说明       |
| --------- | ------ | -------- |
| r2        | Number | 决定系数(R²) |
| coef      | Number | 回归系数     |
| intercept | Number | 截距       |
| xField    | String | 自变量名称    |
| yField    | String | 因变量名称    |
| scatter   | Array  | 原始散点数据   |
| predict   | Array  | 回归预测结果   |

---

## 4. 图表数据要求

### 散点图

对应容器：

```html
<div id="scatterChart"></div>
```

数据格式：

```json
[
    [20,4000],
    [25,5000],
    [30,7000]
]
```

---

### 回归拟合图

对应容器：

```html
<div id="lineChart"></div>
```

数据格式：

```json
[
    4100,
    5200,
    6900
]
```

---

### 柱状图

对应容器：

```html
<div id="barChart"></div>
```

数据格式：

```json
[
    4000,
    5000,
    7000
]
```

---

## 5. 前端调用方式

预留代码：

```javascript
fetch('/api/regression')
.then(response => response.json())
.then(data => {

    console.log(data);

});
```

后端完成接口后替换当前本地模拟数据即可。

---

## 6. 导出功能

导出按钮：

```html
<button onclick="exportData()">
    导出清洗后数据
</button>
```

导出文件格式：

```text
CSV
```

默认文件名：

```text
cleaned_dataset.csv
```

---

## 7. 模块依赖

前端框架：

```text
HTML5
JavaScript
```

图表库：

```text
Apache ECharts
```

浏览器存储：

```text
localStorage
```

---

## 8. 联调说明

当前版本支持：

* 本地CSV数据读取
* localStorage数据共享
* 图表自动渲染

后续由回归分析模块提供：

```text
GET /api/regression
```

接口即可完成系统联调。

---

## 9. 交付文件

```text
templates/
├── layout.html
└── visualization.html

static/js/
├── draw.js
└── visualization.js

docs/
└── visualization_api.md
```

以上文件构成数据可视化模块(D模块)完整交付内容。
