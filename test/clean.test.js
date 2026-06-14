/**
 * clean.js API 测试
 */
import { RequestHeader } from '../app/statics/js/utils/method_enum';

// Mock fetch
global.fetch = jest.fn();

describe('数据清洗 API', () => {
  let clean;

  beforeEach(() => {
    jest.resetModules();
    global.fetch = jest.fn();
    clean = require('../app/statics/js/api/clean');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('fillMissing - 缺失值处理', () => {
    test('应该发送 POST 请求到正确的 URL', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ code: 0, data: {} })
      });

      await clean.fillMissing('dataset123', { strategy: 'drop' });

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:5000/datasets/dataset123/clean/missing',
        expect.objectContaining({ method: 'POST' })
      );
    });

    test('应该包含正确的 strategy 参数', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ code: 0, data: {} })
      });

      await clean.fillMissing('dataset123', { strategy: 'mean' });

      const callArgs = global.fetch.mock.calls[0];
      const body = JSON.parse(callArgs[1].body);
      expect(body.strategy).toBe('mean');
    });

    test('strategy=custom 时应该包含 value 参数', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ code: 0, data: {} })
      });

      await clean.fillMissing('dataset123', { strategy: 'custom', value: 0 });

      const callArgs = global.fetch.mock.calls[0];
      const body = JSON.parse(callArgs[1].body);
      expect(body.value).toBe(0);
    });
  });

  describe('detectOutliers - 异常值检测', () => {
    test('应该发送 POST 请求到正确的 URL', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ code: 0, data: {} })
      });

      await clean.detectOutliers('dataset123', { method: 'iqr' });

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:5000/datasets/dataset123/clean/outliers',
        expect.objectContaining({ method: 'POST' })
      );
    });

    test('应该包含正确的 method 参数', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ code: 0, data: {} })
      });

      await clean.detectOutliers('dataset123', { method: 'zscore' });

      const callArgs = global.fetch.mock.calls[0];
      const body = JSON.parse(callArgs[1].body);
      expect(body.method).toBe('zscore');
    });

    test('应该支持 threshold 参数', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ code: 0, data: {} })
      });

      await clean.detectOutliers('dataset123', { method: 'zscore', threshold: 2.5 });

      const callArgs = global.fetch.mock.calls[0];
      const body = JSON.parse(callArgs[1].body);
      expect(body.threshold).toBe(2.5);
    });
  });
});