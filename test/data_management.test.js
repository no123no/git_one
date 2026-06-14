/**
 * data_management.js API 测试
 */
import { RequestHeader } from '../app/statics/js/utils/method_enum';

// Mock fetch
global.fetch = jest.fn();

describe('数据管理 API', () => {
  let dataManagement;

  beforeEach(() => {
    jest.resetModules();
    global.fetch = jest.fn();
    dataManagement = require('../app/statics/js/api/data_management');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('upload - 上传数据集', () => {
    test('应该使用 POST 方法和 formdata 格式上传文件', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ code: 0, data: { datasetId: 'test123' } })
      });

      const mockFile = new Blob(['test content'], { type: 'text/csv' });
      await dataManagement.upload(mockFile, 'test_dataset');

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:5000/datasets',
        expect.objectContaining({ method: 'POST' })
      );
    });
  });

  describe('preview - 数据集预览', () => {
    test('应该发送 GET 请求到正确的预览 URL', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ code: 0, data: { columns: [], rows: [] } })
      });

      await dataManagement.preview('dataset123', 20);

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:5000/datasets/dataset123/preview?limit=20',
        expect.objectContaining({ method: 'GET' })
      );
    });

    test('limit 默认值应该是 20', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ code: 0, data: { columns: [], rows: [] } })
      });

      await dataManagement.preview('dataset123');

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:5000/datasets/dataset123/preview?limit=20',
        expect.objectContaining({ method: 'GET' })
      );
    });
  });

  describe('exportDataset - 导出数据集', () => {
    test('应该发送正确的导出请求，默认格式为 csv', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ code: 0, data: {} })
      });

      await dataManagement.exportDataset('dataset123');

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:5000/datasets/dataset123/export?format=csv',
        expect.objectContaining({ method: 'GET' })
      );
    });

    test('应该支持 xlsx 格式导出', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ code: 0, data: {} })
      });

      await dataManagement.exportDataset('dataset123', 'xlsx');

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:5000/datasets/dataset123/export?format=xlsx',
        expect.objectContaining({ method: 'GET' })
      );
    });
  });
});