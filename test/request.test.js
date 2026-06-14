/**
 * request.js 单元测试
 */
import { RequestHeader } from '../app/statics/js/utils/method_enum';

// Mock fetch before importing request
global.fetch = jest.fn();

describe('Request 工具类', () => {
  let request;

  beforeEach(() => {
    jest.resetModules();
    global.fetch = jest.fn();
    // 重新导入 request 模块
    request = require('../app/statics/js/utils/request').default;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('get 方法', () => {
    test('应该发送 GET 请求到正确的 URL', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ code: 0, message: 'success', data: {} })
      });

      await request.get('/test');

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:5000/test',
        expect.objectContaining({ method: 'GET' })
      );
    });
  });

  describe('post 方法', () => {
    test('应该发送 POST 请求到正确的 URL', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ code: 0, message: 'success', data: {} })
      });

      const testData = JSON.stringify({ key: 'value' });
      await request.post('/test', RequestHeader.JSON, testData);

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:5000/test',
        expect.objectContaining({
          method: 'POST',
          headers: RequestHeader.JSON,
          body: testData
        })
      );
    });
  });

  describe('请求成功处理', () => {
    test('code 为 0 时应该返回 data', async () => {
      const mockData = { datasetId: '123' };
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ code: 0, message: 'success', data: mockData })
      });

      const result = await request.get('/test');
      expect(result.data).toEqual(mockData);
    });
  });

  describe('请求失败处理', () => {
    test('code 不为 0 时应该返回 rejected', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ code: 1, message: 'error message' })
      });

      await expect(request.get('/test')).rejects.toEqual({ code: 1, message: 'error message' });
    });
  });
});