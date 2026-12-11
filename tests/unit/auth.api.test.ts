import 'dotenv/config';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const testDbUrl = process.env.TEST_DATABASE_URL;
if (!testDbUrl || !testDbUrl.includes('schema=e2e_test')) {
  throw new Error('TEST_DATABASE_URL targeting schema=e2e_test is required for auth.api.test.ts');
}
process.env.DATABASE_URL = testDbUrl;

type PrismaSingleton = typeof import('../../server/src/lib/prisma.js').prisma;

function extractSetCookies(res: Response): string[] {
  const headersWithGetSetCookie = res.headers as Headers & { getSetCookie?: () => string[] };
  if (typeof headersWithGetSetCookie.getSetCookie === 'function') {
    return headersWithGetSetCookie.getSetCookie();
  }
  const raw = res.headers.get('set-cookie');
  return raw ? [raw] : [];
}

function extractCookiePair(res: Response, name: string): string | null {
  const cookies = extractSetCookies(res);
  for (const cookie of cookies) {
    const firstPart = cookie.split(';')[0]?.trim();
    if (firstPart && firstPart.startsWith(`${name}=`)) {
      return firstPart;
    }
  }
  return null;
}

describe('Auth & RBAC API Integration (Isolated e2e_test Schema)', () => {
  let server: http.Server;
  let prisma: PrismaSingleton;
  let baseUrl = '';

  const seedAdmin = {
    email: 'auth-test-admin@ems.local',
    password: 'AdminPass123!',
  };
  const seedUser = {
    email: 'auth-test-user@ems.local',
    password: 'UserPass123!',
  };

  let userCookie = '';
  let adminCookie = '';

  beforeAll(async () => {
    const [{ createApp }, prismaMod, { requireAdmin, requireAuth }] = await Promise.all([
      import('../../server/src/app.js'),
      import('../../server/src/lib/prisma.js'),
      import('../../server/src/middleware/auth.js'),
    ]);
    prisma = prismaMod.prisma;

    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    const [adminHash, userHash] = await Promise.all([
      bcrypt.hash(seedAdmin.password, 12),
      bcrypt.hash(seedUser.password, 12),
    ]);

    await prisma.user.createMany({
      data: [
        {
          name: 'Auth Test Admin',
          email: seedAdmin.email,
          passwordHash: adminHash,
          role: Role.ADMIN,
        },
        {
          name: 'Auth Test User',
          email: seedUser.email,
          passwordHash: userHash,
          role: Role.USER,
        },
      ],
    });

    const app = createApp((expressApp) => {
      expressApp.get('/api/__test__/admin-only', requireAuth, requireAdmin, (req, res) => {
        res.status(200).json({ ok: true, role: req.user?.role });
      });
    });

    server = http.createServer(app);
    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => resolve());
    });
    const addr = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
    await prisma.$disconnect();
  });

  it('registers a visitor, strips role=ADMIN, hashes password, and hides passwordHash (FR-001, AC-001.5)', async () => {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'New Visitor',
        email: '  Visitor@EMS.Local ',
        password: 'Password123!',
        role: 'ADMIN',
      }),
    });

    const body = (await res.json()) as { user: Record<string, unknown> };
    expect(res.status).toBe(201);
    expect(body.user.email).toBe('visitor@ems.local');
    expect(body.user.role).toBe('USER');
    expect('passwordHash' in body.user).toBe(false);
    expect('password' in body.user).toBe(false);

    const dbUser = await prisma.user.findUnique({ where: { email: 'visitor@ems.local' } });
    expect(dbUser).not.toBeNull();
    expect(dbUser?.passwordHash.startsWith('$2b$12$')).toBe(true);
    expect(dbUser?.role).toBe(Role.USER);
  });

  it('rejects duplicate email across case variants with 409 (FR-003, BR-001, TC-005)', async () => {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Duplicate Visitor',
        email: 'VISITOR@ems.local',
        password: 'Password123!',
      }),
    });

    const body = (await res.json()) as { error: { code: string } };
    expect(res.status).toBe(409);
    expect(body.error.code).toBe('EMAIL_ALREADY_IN_USE');
  });

  it('rejects empty body, malformed email, and short password with 400 (FR-002, TC-002..TC-004)', async () => {
    const emptyRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    expect(emptyRes.status).toBe(400);

    const badEmailRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Bad Email',
        email: 'bad-email',
        password: 'Password123!',
      }),
    });
    expect(badEmailRes.status).toBe(400);

    const shortPwdRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Short Pwd',
        email: 'short@ems.local',
        password: '1234567',
      }),
    });
    expect(shortPwdRes.status).toBe(400);
  });

  it('logs in standard user and sets HTTP-only SameSite=Lax cookie (FR-004, TC-006)', async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(seedUser),
    });

    const body = (await res.json()) as { user: Record<string, unknown> };
    expect(res.status).toBe(200);
    expect(body.user.email).toBe(seedUser.email);
    expect(body.user.role).toBe('USER');
    expect('passwordHash' in body.user).toBe(false);

    const setCookies = extractSetCookies(res).join('; ');
    expect(setCookies).toContain('ems_token=');
    expect(setCookies).toContain('HttpOnly');
    expect(setCookies).toContain('SameSite=Lax');

    userCookie = extractCookiePair(res, 'ems_token') ?? '';
    expect(userCookie.startsWith('ems_token=')).toBe(true);
  });

  it('rejects wrong password and unknown email with identical generic 401 message (FR-005, TC-007)', async () => {
    const wrongPwdRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: seedUser.email, password: 'WrongPassword!' }),
    });
    const wrongPwdBody = (await wrongPwdRes.json()) as { error: { code: string; message: string } };

    const unknownEmailRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'nobody@ems.local', password: 'WrongPassword!' }),
    });
    const unknownEmailBody = (await unknownEmailRes.json()) as {
      error: { code: string; message: string };
    };

    expect(wrongPwdRes.status).toBe(401);
    expect(unknownEmailRes.status).toBe(401);
    expect(wrongPwdBody.error).toEqual({
      code: 'INVALID_CREDENTIALS',
      message: 'Invalid email or password',
    });
    expect(unknownEmailBody.error).toEqual(wrongPwdBody.error);
    expect(extractCookiePair(wrongPwdRes, 'ems_token')).toBeNull();
  });

  it('enforces requireAuth on /api/auth/me (401 unauthenticated/forged, 200 valid)', async () => {
    const noCookieRes = await fetch(`${baseUrl}/api/auth/me`);
    expect(noCookieRes.status).toBe(401);

    const forgedCookieRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: 'ems_token=invalid.jwt.token' },
    });
    expect(forgedCookieRes.status).toBe(401);

    const validRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: userCookie },
    });
    const validBody = (await validRes.json()) as { user: { email: string; role: string } };
    expect(validRes.status).toBe(200);
    expect(validBody.user.email).toBe(seedUser.email);
    expect(validBody.user.role).toBe('USER');
  });

  it('enforces requireAdmin (401 guest, 403 USER, 200 ADMIN) (FR-008, BR-008, US-004)', async () => {
    const guestRes = await fetch(`${baseUrl}/api/__test__/admin-only`);
    expect(guestRes.status).toBe(401);

    const userRes = await fetch(`${baseUrl}/api/__test__/admin-only`, {
      headers: { Cookie: userCookie },
    });
    expect(userRes.status).toBe(403);

    const adminLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(seedAdmin),
    });
    expect(adminLoginRes.status).toBe(200);
    adminCookie = extractCookiePair(adminLoginRes, 'ems_token') ?? '';

    const adminRes = await fetch(`${baseUrl}/api/__test__/admin-only`, {
      headers: { Cookie: adminCookie },
    });
    const adminBody = (await adminRes.json()) as { ok: boolean; role: string };
    expect(adminRes.status).toBe(200);
    expect(adminBody).toEqual({ ok: true, role: 'ADMIN' });
  });

  it('clears cookie on logout and blocks subsequent /api/auth/me (FR-006, TC-008)', async () => {
    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: { Cookie: userCookie },
    });
    expect(logoutRes.status).toBe(200);

    const clearedCookie = extractCookiePair(logoutRes, 'ems_token');
    expect(clearedCookie).toBe('ems_token=');

    const meAfterLogout = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: clearedCookie ?? '' },
    });
    expect(meAfterLogout.status).toBe(401);
  });
});
