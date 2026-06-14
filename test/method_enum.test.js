/**
 * method_enum.js 单元测试
 */
import { RequestMethod, RequestHeader } from '../app/statics/js/utils/method_enum';

describe('RequestMethod 枚举', () => {
  test('GET 应该是 "GET"', () => {
    expect(RequestMethod.GET).toBe('GET');
  });

  test('POST 应该是 "POST"', () => {
    expect(RequestMethod.POST).toBe('POST');
  });
});

describe('RequestHeader 枚举', () => {
  test('JSON 头部应该包含 Content-Type 和 Accept', () => {
    expect(RequestHeader.JSON).toHaveProperty('Content-Type', 'application/json');
    expect(RequestHeader.JSON).toHaveProperty('Accept', 'application/json');
  });

  test('URL_ENCODED 头部应该包含正确的 Content-Type', () => {
    expect(RequestHeader.URL_ENCODED).toHaveProperty('Content-Type', 'application/x-www-form-urlencoded;charset=UTF-8');
  });
});