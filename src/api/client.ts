import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/** Where the backend is. Without it, the app runs on sample data. */
const API_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, '');
export const live = !!API_URL;

const TIMEOUT = 30_000;

/** The message is written for the driver. */
export class ApiError extends Error {
  constructor(
    message: string,
    /** The HTTP status, or 0 when the backend couldn't be reached. */
    readonly status: number,
  ) {
    super(message);
  }
}

const offline = () => new ApiError('We can’t reach PickApp. Check your internet connection, then try again.', 0);

/** The phone's secure storage. Browsers don't have one, and are only used for development. */
const storage = {
  get: async (key: string) => (Platform.OS === 'web' ? localStorage.getItem(key) : SecureStore.getItemAsync(key)),
  set: async (key: string, value: string) =>
    Platform.OS === 'web' ? localStorage.setItem(key, value) : SecureStore.setItemAsync(key, value),
  remove: async (key: string) => (Platform.OS === 'web' ? localStorage.removeItem(key) : SecureStore.deleteItemAsync(key)),
};
const REFRESH_TOKEN = 'pickapp.refreshToken';
const INSTALL_ID = 'pickapp.installId';

/** Made once for each phone, so the backend can tell the driver's phones apart. */
export async function getInstallId() {
  const saved = await storage.get(INSTALL_ID);
  if (saved) return saved;
  const id = Crypto.randomUUID();
  await storage.set(INSTALL_ID, id);
  return id;
}

type Tokens = { accessToken: string; refreshToken: string };
let accessToken: string | undefined;

export async function saveSession(tokens: Tokens) {
  accessToken = tokens.accessToken;
  // Each refresh token works once, so the new one is saved before anything else happens.
  await storage.set(REFRESH_TOKEN, tokens.refreshToken);
}

export async function clearSession() {
  accessToken = undefined;
  await storage.remove(REFRESH_TOKEN);
}

export const hasSession = async () => !!(await storage.get(REFRESH_TOKEN));

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

async function send<T>(method: Method, path: string, body?: object, token?: string): Promise<T> {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), TIMEOUT);
  let status: number;
  let reply: { data: T; error: { message: string } | null };
  try {
    const response = await fetch(`${API_URL}/v1${path}`, {
      method,
      headers: { ...(body && { 'Content-Type': 'application/json' }), ...(token && { Authorization: `Bearer ${token}` }) },
      body: body && JSON.stringify(body),
      signal: stop.signal,
    });
    status = response.status;
    reply = await response.json();
  } catch {
    throw offline();
  } finally {
    clearTimeout(timer);
  }
  if (reply.error) throw new ApiError(reply.error.message, status);
  return reply.data;
}

let refreshing: Promise<string> | undefined;

/** Two refreshes at once would use the same token twice, so everyone waits for the same one. */
function refresh() {
  refreshing ??= (async () => {
    const refreshToken = await storage.get(REFRESH_TOKEN);
    if (!refreshToken) throw new ApiError('Please log in again.', 401);
    const tokens = await send<Tokens>('POST', '/auth/refresh', { refreshToken });
    await saveSession(tokens);
    return tokens.accessToken;
  })().finally(() => {
    refreshing = undefined;
  });
  return refreshing;
}

/** For the few addresses that work before logging in. */
export const openApi = <T>(method: Method, path: string, body?: object) => send<T>(method, path, body);

/** Throws an ApiError with status 401 when the driver has to log in again. */
export async function api<T = unknown>(method: Method, path: string, body?: object): Promise<T> {
  const token = accessToken ?? (await refresh());
  try {
    return await send<T>(method, path, body, token);
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401) throw error;
    // Another request may have refreshed it in the meantime.
    const next = accessToken && accessToken !== token ? accessToken : await refresh();
    return send<T>(method, path, body, next);
  }
}

type UploadLink = { id: string; url: string; method: 'PUT'; headers: Record<string, string> };

/** Asks for a link, then sends the file to it. Returns the upload's id. */
export async function sendFile(address: string, file: { uri: string; mimeType: string }, about: object = {}) {
  const { bytes, put } = await openFile(file.uri);
  const link = await api<UploadLink>('POST', address, { ...about, mimeType: file.mimeType, bytes });
  let ok: boolean;
  try {
    ok = await put(link);
  } catch {
    throw offline();
  }
  if (!ok) throw new ApiError('That file didn’t arrive. Please try again.', 0);
  return link.id;
}

async function openFile(uri: string) {
  if (Platform.OS === 'web') {
    const body = await (await fetch(uri)).blob();
    const put = async ({ url, method, headers }: UploadLink) => (await fetch(url, { method, headers, body })).ok;
    return { bytes: body.size, put };
  }
  const { File, UploadType } = await import('expo-file-system');
  const file = new File(uri);
  const put = async ({ url, method, headers }: UploadLink) => {
    const { status } = await file.upload(url, { httpMethod: method, headers, uploadType: UploadType.BINARY_CONTENT });
    return status >= 200 && status < 300;
  };
  return { bytes: file.size, put };
}
