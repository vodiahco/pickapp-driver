import type * as Client from '@/api/client';

const mockSaved = new Map<string, string>();
jest.mock('expo-secure-store', () => ({
  getItemAsync: async (key: string) => mockSaved.get(key) ?? null,
  setItemAsync: async (key: string, value: string) => void mockSaved.set(key, value),
  deleteItemAsync: async (key: string) => void mockSaved.delete(key),
}));

type Request = { path: string; token?: string; body?: { refreshToken?: string } };
let requests: Request[];
let answer: (request: Request) => { status: number; data?: unknown; message?: string };
let client: typeof Client;

beforeEach(() => {
  mockSaved.clear();
  requests = [];
  // Loaded before `fetch` is replaced, because Expo puts its own there.
  jest.resetModules();
  client = jest.requireActual('@/api/client');
  globalThis.fetch = jest.fn(async (url: string, init: { headers: Record<string, string>; body?: string }) => {
    const request = {
      path: url.replace(/^.*\/v1/, ''),
      token: init.headers.Authorization?.replace('Bearer ', ''),
      body: init.body && JSON.parse(init.body),
    };
    requests.push(request);
    const { status, data = null, message } = answer(request);
    return { status, ok: status < 400, json: async () => ({ data, error: message ? { code: status, message } : null }) };
  }) as unknown as typeof fetch;
});

const refreshes = () => requests.filter(({ path }) => path === '/auth/refresh');

test('an expired session is refreshed once, however many requests need it', async () => {
  answer = ({ path, token, body }) => {
    if (path === '/auth/refresh') {
      return body?.refreshToken === 'first' ? { status: 200, data: { accessToken: 'new', refreshToken: 'second' } } : { status: 401, message: 'Used' };
    }
    return token === 'new' ? { status: 200, data: path } : { status: 401, message: 'Expired' };
  };
  await client.saveSession({ accessToken: 'old', refreshToken: 'first' });
  await expect(Promise.all([client.api('GET', '/a'), client.api('GET', '/b'), client.api('GET', '/c')])).resolves.toEqual(['/a', '/b', '/c']);
  expect(refreshes()).toHaveLength(1);
  expect([...mockSaved.values()]).toEqual(['second']);
});

test('the backend’s own message is passed on', async () => {
  answer = () => ({ status: 409, message: 'You have already added this vehicle' });
  await client.saveSession({ accessToken: 'ok', refreshToken: 'first' });
  await expect(client.api('POST', '/driver/vehicles', {})).rejects.toMatchObject({ status: 409, message: 'You have already added this vehicle' });
  expect(refreshes()).toHaveLength(0);
});

test('losing the connection keeps the driver logged in', async () => {
  globalThis.fetch = jest.fn().mockRejectedValue(new TypeError('Network request failed'));
  await client.saveSession({ accessToken: 'ok', refreshToken: 'first' });
  await expect(client.api('GET', '/driver')).rejects.toMatchObject({ status: 0 });
  await expect(client.hasSession()).resolves.toBe(true);
});
