# Postman 测试用例

本目录提供根据 [references/API文档.md](../references/API文档.md) 编写的 Postman 测试集合。

## 文件说明

- [InteractiveDataResponseSystem.postman_collection.json](InteractiveDataResponseSystem.postman_collection.json)
- [InteractiveDataResponseSystem.postman_environment.json](InteractiveDataResponseSystem.postman_environment.json)
- [data/sample_dataset.csv](data/sample_dataset.csv)
- [data/dirty_dataset.csv](data/dirty_dataset.csv)
- [data/empty.csv](data/empty.csv)
- [data/invalid_file.txt](data/invalid_file.txt)

## 使用方式

1. 先导入环境文件 [InteractiveDataResponseSystem.postman_environment.json](InteractiveDataResponseSystem.postman_environment.json)，把 `baseUrl` 改成实际服务地址。
2. 再导入集合文件 [InteractiveDataResponseSystem.postman_collection.json](InteractiveDataResponseSystem.postman_collection.json)。
3. 先运行“上传标准数据集 - 成功”和“上传脏数据集 - 成功”，它们会把返回的 `datasetId` 和 `dirtyDatasetId` 写入环境变量。
4. 然后依次执行预览、导出、清洗、分析、图表和任务记录用例。

## 覆盖说明

每个接口都包含成功用例和多个异常用例，异常场景覆盖了：

- 必填参数缺失
- 参数类型错误
- 参数取值越界
- 参数值非法
- 文件为空或文件类型不符合要求
