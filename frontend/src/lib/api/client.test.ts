import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setStoredToken } from '../auth/storage';
import { ApiError, apiRequest, setUnauthorizedHandler } from './client';

function mockFetch(response: Partial<Response> & { jsonData?: unknown }) {
  const { status = 200, jsonData = {}, ...rest } = response;
  return vi.fn().mockResolvedValue({
    status,
    ok: status >= 200 && status < 300,
    json: async () => jsonData,
    ...rest,
  } as Response);
}

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('apiRequest', () => {
  it('attaches the stored token as a Bearer header', async () => {
    setStoredToken('test-token-123');
    const fetchMock = mockFetch({ status: 200, jsonData: { ok: true } });
    vi.stubGlobal('fetch', fetchMock);

    await apiRequest('/api/auth/me');

    const [, init] = fetchMock.mock.calls[0]!;
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer test-token-123');
  });

  it('omits the Authorization header when no token is stored', async () => {
    const fetchMock = mockFetch({ status: 200, jsonData: {} });
    vi.stubGlobal('fetch', fetchMock);

    await apiRequest('/api/health');

    const [, init] = fetchMock.mock.calls[0]!;
    expect((init.headers as Record<string, string>).Authorization).toBeUndefined();
  });

  it('on 401 clears the token, calls the unauthorized handler, and throws', async () => {
    setStoredToken('expired');
    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);
    vi.stubGlobal('fetch', mockFetch({ status: 401, jsonData: { error: 'nope' } }));

    await expect(apiRequest('/api/transactions')).rejects.toBeInstanceOf(ApiError);
    expect(onUnauthorized).toHaveBeenCalledOnce();
    expect(localStorage.getItem('fintrack.token')).toBeNull();
  });

  it('surfaces field errors from a 400 validation response', async () => {
    vi.stubGlobal(
      'fetch',
      mockFetch({
        status: 400,
        jsonData: { error: 'Validation failed', details: { email: ['Invalid email'] } },
      }),
    );

    try {
      await apiRequest('/api/auth/register', { method: 'POST', body: {} });
      expect.unreachable('should have thrown');
    } catch (err) {
      expect(err).toBeInstanceOf(ApiError);
      expect((err as ApiError).status).toBe(400);
      expect((err as ApiError).fieldErrors?.email?.[0]).toBe('Invalid email');
    }
  });
});
