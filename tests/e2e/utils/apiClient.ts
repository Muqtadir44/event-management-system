import { expect, request, type APIRequestContext } from '@playwright/test';

const e2eApiPort = process.env.E2E_API_PORT || '4100';
export const E2E_API_URL = process.env.PLAYWRIGHT_API_URL || `http://127.0.0.1:${e2eApiPort}`;

export async function createGuestApiContext(): Promise<APIRequestContext> {
  return request.newContext({
    baseURL: E2E_API_URL,
  });
}

export async function createAuthedApiContext(
  email: string,
  password: string,
): Promise<APIRequestContext> {
  const api = await request.newContext({
    baseURL: E2E_API_URL,
  });

  const res = await api.post('/api/auth/login', {
    data: { email, password },
  });
  expect(res.status()).toBe(200);

  return api;
}
