# 交互式数据分析系统

这是一个基于 Flask + Jinja2 的交互式数据分析系统，支持数据上传、预览、清洗、分析、可视化和导出，适合课程设计、演示和基础数据分析场景。

## 项目特性

- 支持 CSV / Excel 数据集上传
- 支持数据集预览与导出
- 支持统一清洗流程，包含缺失值处理与异常值检测
- 支持 K-Means 聚类分析
- 支持线性回归预测分析
- 支持图表配置与可视化渲染
- 支持历史任务记录查询
- 提供 Web 页面交互，便于教学演示

## 项目目标

系统提供从数据上传到清洗、分析、可视化、导出的完整流程。  
前端以 HTML / CSS / JavaScript 实现交互，后端以 Python Web 框架实现接口与业务逻辑。

## 技术栈

- 后端：Python、Flask
- 页面模板：Jinja2
- 数据处理：Pandas、NumPy
- 机器学习：scikit-learn
- 文件解析：openpyxl
- 前端：HTML、CSS、JavaScript
- 数据存储：文件系统为主，可选 SQLite / MySQL

## 项目结构

```text
config.py
Readme.md
requirements.txt
run.py
app/
  common/
    response.py
  config/
    file_config.py
  models/
    chart_options.py
  routes/
    analyse.py
    chart.py
    clean.py
    data_manage.py
    main.py
  service/
    analyse.py
    chart.py
    clean.py
    data_manage.py
  statics/
    css/
    js/
      utils/
        request.js
  templates/
    main.html
  utils/
    dataset_util.py
datasets/
  metadata.json
  cleaned_dataset/
  origin_dataset/
references/
  人员分工文档.md
  需求设计文档.md
  API文档.md