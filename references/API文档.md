# 交互式数据分析系统 API 文档

## 1. 数据管理接口

### 1.1 上传数据集

#### 1.1.1 基本信息

> 接口名: uploadDataset
> 
> 请求路径: /datasets
> 
> 请求方式: POST

#### 1.1.2 请求参数

| 参数名称 | 说明    | 类型     | 是否必须 | 备注                            |
| ---- | ----- | ------ | ---- | ----------------------------- |
| file | 数据文件  | File   | 是    | multipart/form-data，CSV/Excel |
| name | 数据集名称 | String | 否    | 默认使用文件名                       |

#### 1.1.3 响应数据

| 名称            | 类型      | 是否必须 | 默认值 | 备注             | 其他信息 |
| ------------- | ------- | ---- | --- | -------------- | ---- |
| code          | number  | 是    |     | 响应码, 0-成功,1-失败 |      |
| message       | String  | 否    |     | 提示信息           |      |
| data          | Object  | 否    |     | 返回值            |      |
| - datasetId   | String  | 是    |     | 数据集ID          |      |
| - rowCount    | Integer | 是    |     | 行数             |      |
| - columnCount | Integer | 是    |     | 列数             |      |

### 1.2 数据集预览

#### 1.2.1 基本信息

> 接口名: previewDataset
> 
> 请求路径: /datasets/{id}/preview
> 
> 请求方式: GET

#### 1.2.2 请求参数

| 参数名称  | 说明    | 类型      | 是否必须 | 备注    |
| ----- | ----- | ------- | ---- | ----- |
| id    | 数据集ID | String  | 是    |       |
| limit | 预览行数  | Integer | 否    | 默认 20 |

#### 1.2.3 响应数据

| 名称        | 类型     | 是否必须 | 默认值 | 备注             | 其他信息 |
| --------- | ------ | ---- | --- | -------------- | ---- |
| code      | number | 是    |     | 响应码, 0-成功,1-失败 |      |
| message   | String | 否    |     | 提示信息           |      |
| data      | Object | 是    |     | 返回值            |      |
| - columns | Array  | 是    |     | 列名列表           |      |
| - rows    | Array  | 是    |     | 预览行数据          |      |

### 1.3 导出数据集

#### 1.3.1 基本信息

> 接口名: exportDataset
> 
> 请求路径: /datasets/{id}/export
> 
> 请求方式: GET

#### 1.3.2 请求参数

| 参数名称   | 说明    | 类型     | 是否必须 | 备注         |
| ------ | ----- | ------ | ---- | ---------- |
| id     | 数据集ID | String | 是    |            |
| format | 导出格式  | String | 否    | csv 或 xlsx |

#### 1.3.3 响应数据

| 名称      | 类型     | 是否必须 | 默认值 | 备注             | 其他信息     |
| ------- | ------ | ---- | --- | -------------- | -------- |
| code    | number | 是    |     | 响应码, 0-成功,1-失败 |          |
| message | String | 否    |     | 提示信息           |          |
| data    | Object | 否    |     | 返回值            | 下载链接或文件流 |

---

## 2. 数据清洗接口

### 2.1 统一清洗与高亮

#### 2.1.1 基本信息

> 接口名: cleanDataset
> 
> 请求路径: /datasets/{id}/clean
> 
> 请求方式: POST

#### 2.1.2 请求参数

| 参数名称             | 说明      | 类型     | 是否必须 | 备注                           |
| ---------------- | ------- | ------ | ---- | ---------------------------- |
| id               | 数据集ID   | String | 是    |                              |
| missingStrategy  | 缺失值处理策略 | String | 否    | drop/mean/median/mode/custom |
| missingValue     | 缺失值自定义值 | String | 否    | missingStrategy=custom 时必填   |
| outlierMethod    | 异常值检测方法 | String | 否    | iqr 或 zscore                 |
| outlierThreshold | 异常值阈值   | Float  | 否    | zscore 时默认 3.0               |
| columns          | 目标列     | Array  | 否    | 默认全部列，用户可选                   |
| highlight        | 高亮策略    | String | 否    | missing/outlier/both，默认 both |

#### 2.1.3 响应数据

| 名称               | 类型     | 是否必须 | 默认值 | 备注                | 其他信息                         |
| ---------------- | ------ | ---- | --- | ----------------- | ---------------------------- |
| code             | number | 是    |     | 响应码, 0-成功,1-失败    |                              |
| message          | String | 否    |     | 提示信息              |                              |
| data             | Object | 是    |     | 返回值               | 清洗结果摘要与高亮信息                  |
| - datasetId      | String | 是    |     | 清洗的数据集id          |                              |
| - rowCount       | number | 是    |     | 清洗后数据行计数          |                              |
| - columnCount    | number | 是    |     | 清洗后数据列计数          |  |
| - missingHandled | Object | 是    |     | 处理方法及受影响的数据量的对象集合 |                              |
| - outlierHandled | Object | 是    |     | 处理方法及受影响的数据量的对象集合 |                              |
| - highlights     | Object | 是    |     | 返回高亮的数据项的位置信息     |                              |
| - cleanedData    | Object | 是    |     | 清洗后的数据集           |                              |

---

## 3. 分析功能接口

### 3.1 K-Means 聚类

#### 3.1.1 基本信息

> 接口名: runKMeans
> 
> 请求路径: /analysis/kmeans
> 
> 请求方式: POST

#### 3.1.2 请求参数

| 参数名称      | 说明    | 类型      | 是否必须 | 备注     |
| --------- | ----- | ------- | ---- | ------ |
| datasetId | 数据集ID | String  | 是    |        |
| features  | 特征列   | Array   | 是    | 用户选择   |
| k         | 聚类数   | Integer | 是    |        |
| maxIter   | 最大迭代  | Integer | 否    | 默认 300 |

#### 3.1.3 响应数据

| 名称        | 类型     | 是否必须 | 默认值 | 备注             | 其他信息 |
| --------- | ------ | ---- | --- | -------------- | ---- |
| code      | number | 是    |     | 响应码, 0-成功,1-失败 |      |
| message   | String | 否    |     | 提示信息           |      |
| data      | Object | 是    |     | 返回值            | 结果摘要 |
| - inertia | Float  | 是    |     | SSE            |      |
| - labels  | Array  | 是    |     | 聚类标签           |      |

### 3.2 线性回归预测

#### 3.2.1 基本信息

> 接口名: runLinearRegression
> 
> 请求路径: /analysis/linear-regression
> 
> 请求方式: POST

#### 3.2.2 请求参数

| 参数名称      | 说明    | 类型     | 是否必须 | 备注     |
| --------- | ----- | ------ | ---- | ------ |
| datasetId | 数据集ID | String | 是    |        |
| target    | 目标列   | String | 是    | 用户选择   |
| features  | 特征列   | Array  | 是    | 用户选择   |
| testSize  | 测试集比例 | Float  | 否    | 默认 0.2 |

#### 3.2.3 响应数据

| 名称      | 类型     | 是否必须 | 默认值 | 备注             | 其他信息 |
| ------- | ------ | ---- | --- | -------------- | ---- |
| code    | number | 是    |     | 响应码, 0-成功,1-失败 |      |
| message | String | 否    |     | 提示信息           |      |
| data    | Object | 是    |     | 返回值            | 预测结果 |
| - r2    | Float  | 是    |     | R2 指标          |      |
| - mse   | Float  | 是    |     | 均方误差           |      |

---

## 4. 可视化接口

### 4.1 生成图表

#### 4.1.1 基本信息

> 接口名: createChart
> 
> 请求路径: /charts
> 
> 请求方式: POST

#### 4.1.2 请求参数

| 参数名称      | 说明    | 类型     | 是否必须 | 备注                   |
| --------- | ----- | ------ | ---- | -------------------- |
| datasetId | 数据集ID | String | 是    |                      |
| chartType | 图表类型  | String | 是    | bar/line/scatter/box |
| x         | X轴列   | String | 是    | 用户选择                 |
| y         | Y轴列   | String | 否    | 视图表类型而定，用户选择         |
| options   | 图表配置  | Object | 否    | 标题、颜色、聚合等            |

#### 4.1.3 响应数据

| 名称      | 类型     | 是否必须 | 默认值 | 备注             | 其他信息    |
| ------- | ------ | ---- | --- | -------------- | ------- |
| code    | number | 是    |     | 响应码, 0-成功,1-失败 |         |
| message | String | 否    |     | 提示信息           |         |
| data    | Object | 是    |     | 返回值            | 图表配置与数据 |

---

## 5. 任务记录接口（扩展）

### 5.1 历史记录查询

#### 5.1.1 基本信息

> 接口名: listJobs
> 
> 请求路径: /jobs
> 
> 请求方式: GET

#### 5.1.2 请求参数

| 参数名称 | 说明   | 类型      | 是否必须 | 备注    |
| ---- | ---- | ------- | ---- | ----- |
| page | 页码   | Integer | 否    | 默认 1  |
| size | 每页数量 | Integer | 否    | 默认 10 |

#### 5.1.3 响应数据

| 名称      | 类型      | 是否必须 | 默认值 | 备注             | 其他信息   |
| ------- | ------- | ---- | --- | -------------- | ------ |
| code    | number  | 是    |     | 响应码, 0-成功,1-失败 |        |
| message | String  | 否    |     | 提示信息           |        |
| data    | Object  | 是    |     | 返回值            | 任务记录列表 |
| - total | Integer | 是    |     | 总数             |        |
| - list  | Array   | 是    |     | 记录条目           |        |
