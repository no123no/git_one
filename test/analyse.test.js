/**
 * analyse.js API 测试
 */
import { RequestHeader } from '../app/statics/js/utils/method_enum';

// Mock fetch
global.fetch = jest.fn();

describe('分析功能 API', () => {
  let analyse;

  beforeEach(() => {
    jest.resetModules();
    global.fetch = jest.fn();
    analyse = require('../app/statics/js/api/analyse');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('kmeans - K-Means 聚类', () => {
    test('应该发送 POST 请求到 /analysis/kmeans', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ code: 0, data: { labels: [] } })
      });

      await analyse.kmeans('dataset123', ['feature1', 'feature2'], 3);

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:5000/analysis/kmeans',
        expect.objectContaining({ method: 'POST' })
      );
    });

    test('应该包含正确的参数', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ code: 0, data: { labels: [] } })
      });

      await analyse.kmeans('dataset123', ['feature1', 'feature2'], 3, 100);

      const callArgs = global.fetch.mock.calls[0];
      const body = JSON.parse(callArgs[1].body);
      expect(body.datasetId).toBe('dataset123');
      expect(body.features).toEqual(['feature1', 'feature2']);
      expect(body.k).toBe(3);
      expect(body.maxIter).toBe(100);
    });

    test('maxIter 默认值应该是 300', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ code: 0, data: { labels: [] } })
      });

      await analyse.kmeans('dataset123', ['feature1'], 3);

      const callArgs = global.fetch.mock.calls[0];
      const body = JSON.parse(callArgs[1].body);
      expect(body.maxIter).toBe(300);
    });
  });

  describe('linearRegression - 线性回归', () => {
    test('应该发送 POST 请求到 /analysis/linear-regression', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ code: 0, data: { r2: 0.95 } })
      });

      await analyse.linearRegression('dataset123', 'target', ['feature1', 'feature2']);

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:5000/analysis/linear-regression',
        expect.objectContaining({ method: 'POST' })
      );
    });

    test('应该包含正确的参数', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ code: 0, data: { r2: 0.95 } })
      });

      await analyse.linearRegression('dataset123', 'target', ['feature1', 'feature2'], 0.3);

      const callArgs = global.fetch.mock.calls[0];
      const body = JSON.parse(callArgs[1].body);
      expect(body.datasetId).toBe('dataset123');
      expect(body.target).toBe('target');
      expect(body.features).toEqual(['feature1', 'feature2']);
      expect(body.testSize).toBe(0.3);
    });

    test('testSize 默认值应该是 0.2', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ code: 0, data: { r2: 0.95 } })
      });

      await analyse.linearRegression('dataset123', 'target', ['feature1']);

      const callArgs = global.fetch.mock.calls[0];
      const body = JSON.parse(callArgs[1].body);
      expect(body.testSize).toBe(0.2);
    });
  });
});