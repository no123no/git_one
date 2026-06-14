/**
 * chart.js API 测试
 */
import { RequestHeader } from '../app/statics/js/utils/method_enum';

// Mock fetch
global.fetch = jest.fn();

describe('图表生成 API', () => {
  let chart;

  beforeEach(() => {
    jest.resetModules();
    global.fetch = jest.fn();
    chart = require('../app/statics/js/api/chart');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createChart - 生成图表', () => {
    test('应该发送 POST 请求到 /charts', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ code: 0, data: {} })
      });

      await chart.createChart('dataset123', 'bar', 'xColumn');

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:5000/charts',
        expect.objectContaining({ method: 'POST' })
      );
    });

    test('应该包含正确的 chartType 参数', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ code: 0, data: {} })
      });

      await chart.createChart('dataset123', 'line', 'xColumn');

      const callArgs = global.fetch.mock.calls[0];
      const body = JSON.parse(callArgs[1].body);
      expect(body.chartType).toBe('line');
    });

    test('应该包含 x 参数', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ code: 0, data: {} })
      });

      await chart.createChart('dataset123', 'bar', 'xColumn');

      const callArgs = global.fetch.mock.calls[0];
      const body = JSON.parse(callArgs[1].body);
      expect(body.x).toBe('xColumn');
    });

    test('应该支持 y 参数（可选）', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ code: 0, data: {} })
      });

      await chart.createChart('dataset123', 'scatter', 'xColumn', 'yColumn');

      const callArgs = global.fetch.mock.calls[0];
      const body = JSON.parse(callArgs[1].body);
      expect(body.y).toBe('yColumn');
    });

    test('应该支持 options 参数', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ code: 0, data: {} })
      });

      const options = { title: 'Test Chart', color: 'blue' };
      await chart.createChart('dataset123', 'bar', 'xColumn', null, options);

      const callArgs = global.fetch.mock.calls[0];
      const body = JSON.parse(callArgs[1].body);
      expect(body.options).toEqual(options);
    });

    test('支持的图表类型：bar/line/scatter/box', async () => {
      global.fetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ code: 0, data: {} })
      });

      const chartTypes = ['bar', 'line', 'scatter', 'box'];

      for (const chartType of chartTypes) {
        await chart.createChart('dataset123', chartType, 'xColumn');
        const callArgs = global.fetch.mock.calls[global.fetch.mock.calls.length - 1];
        const body = JSON.parse(callArgs[1].body);
        expect(body.chartType).toBe(chartType);
      }
    });
  });
});