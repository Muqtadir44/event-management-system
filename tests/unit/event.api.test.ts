import 'dotenv/config';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const testDbUrl = process.env.TEST_DATABASE_URL;
if (!testDbUrl || !testDbUrl.includes('schema=e2e_test')) {
  throw new Error('TEST_DATABASE_URL targeting schema=e2e_test is required for event.api.test.ts');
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
  for (const cookie of extractSetCookies(res)) {
    const firstPart = cookie.split(';')[0]?.trim();
    if (firstPart && firstPart.startsWith(`${name}=`)) {
      return firstPart;
    }
  }
  return null;
}

describe('Event CRUD & Dashboard API Integration (Isolated e2e_test Schema)', () => {
  let server: http.Server;
  let prisma: PrismaSingleton;
  let baseUrl = '';

  const seedAdmin = {
    email: 'event-admin@ems.local',
    password: 'AdminPass123!',
  };
  const seedUser = {
    email: 'event-user@ems.local',
    password: 'UserPass123!',
  };

  let adminCookie = '';
  let userCookie = '';
  let upcomingEventId = '';

  const now = Date.now();
  const hourMs = 60 * 60 * 1000;
  const dayMs = 24 * hourMs;

  const futureStart = new Date(now + 7 * dayMs).toISOString();
  const futureEnd = new Date(now + 7 * dayMs + 2 * hourMs).toISOString();
  const pastStart = new Date(now - 5 * dayMs).toISOString();
  const pastEnd = new Date(now - 5 * dayMs + 2 * hourMs).toISOString();
  const cancelledStart = new Date(now + 10 * dayMs).toISOString();
  const cancelledEnd = new Date(now + 10 * dayMs + 2 * hourMs).toISOString();

  beforeAll(async () => {
    const [{ createApp }, prismaMod] = await Promise.all([
      import('../../server/src/app.js'),
      import('../../server/src/lib/prisma.js'),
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
          name: 'Event Test Admin',
          email: seedAdmin.email,
          passwordHash: adminHash,
          role: Role.ADMIN,
        },
        {
          name: 'Event Test User',
          email: seedUser.email,
          passwordHash: userHash,
          role: Role.USER,
        },
      ],
    });

    const app = createApp();
    server = http.createServer(app);
    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => resolve());
    });
    const addr = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${addr.port}`;

    const [adminLoginRes, userLoginRes] = await Promise.all([
      fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(seedAdmin),
      }),
      fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(seedUser),
      }),
    ]);

    adminCookie = extractCookiePair(adminLoginRes, 'ems_token') ?? '';
    userCookie = extractCookiePair(userLoginRes, 'ems_token') ?? '';
    expect(adminCookie.startsWith('ems_token=')).toBe(true);
    expect(userCookie.startsWith('ems_token=')).toBe(true);
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
    await prisma.$disconnect();
  });

  it('rejects unauthenticated requests to events and dashboard endpoints with 401 (FR-007, TC-011)', async () => {
    const [listRes, dashRes, createRes, deleteRes] = await Promise.all([
      fetch(`${baseUrl}/api/events`),
      fetch(`${baseUrl}/api/dashboard/summary`),
      fetch(`${baseUrl}/api/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      }),
      fetch(`${baseUrl}/api/events/00000000-0000-4000-8000-000000000999`, {
        method: 'DELETE',
      }),
    ]);

    expect(listRes.status).toBe(401);
    expect(dashRes.status).toBe(401);
    expect(createRes.status).toBe(401);
    expect(deleteRes.status).toBe(401);
  });

  it('returns zero counts and empty arrays on empty database dashboard summary (TC-028, FR-016)', async () => {
    const res = await fetch(`${baseUrl}/api/dashboard/summary`, {
      headers: { Cookie: userCookie },
    });
    const body = (await res.json()) as {
      counts: { total: number; upcoming: number; past: number; ongoing: number; cancelled: number };
      upcomingEvents: unknown[];
      recentEvents: unknown[];
    };

    expect(res.status).toBe(200);
    expect(body.counts).toEqual({
      total: 0,
      upcoming: 0,
      past: 0,
      ongoing: 0,
      cancelled: 0,
    });
    expect(body.upcomingEvents).toEqual([]);
    expect(body.recentEvents).toEqual([]);
  });

  it('allows Admin to create events and derives status cleanly (FR-012, TC-017)', async () => {
    const createUpcoming = await fetch(`${baseUrl}/api/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        title: 'AI Automation Summit',
        description: 'Deep dive into Playwright POM and API testing.',
        startDateTime: futureStart,
        endDateTime: futureEnd,
        venue: 'Hall A',
        capacity: 100,
      }),
    });
    const upcomingBody = (await createUpcoming.json()) as {
      event: { id: string; title: string; status: string; capacity: number };
    };
    expect(createUpcoming.status).toBe(201);
    expect(upcomingBody.event.status).toBe('UPCOMING');
    expect(upcomingBody.event.capacity).toBe(100);
    upcomingEventId = upcomingBody.event.id;

    const createPast = await fetch(`${baseUrl}/api/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        title: 'Past Requirements Workshop',
        startDateTime: pastStart,
        endDateTime: pastEnd,
        venue: 'Lab 1',
        capacity: 30,
      }),
    });
    const pastBody = (await createPast.json()) as { event: { status: string } };
    expect(createPast.status).toBe(201);
    expect(pastBody.event.status).toBe('COMPLETED');

    const createCancelled = await fetch(`${baseUrl}/api/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        title: 'Cancelled Legacy Session',
        startDateTime: cancelledStart,
        endDateTime: cancelledEnd,
        venue: 'Room 2',
        capacity: 20,
        isCancelled: true,
      }),
    });
    const cancelledBody = (await createCancelled.json()) as { event: { status: string } };
    expect(createCancelled.status).toBe(201);
    expect(cancelledBody.event.status).toBe('CANCELLED');
  });

  it('rejects invalid event payloads on the server with 400 VALIDATION_ERROR (FR-015, TC-018..TC-020)', async () => {
    const missingTitle = await fetch(`${baseUrl}/api/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        startDateTime: futureStart,
        endDateTime: futureEnd,
        venue: 'Hall A',
        capacity: 25,
      }),
    });
    expect(missingTitle.status).toBe(400);

    const endBeforeStart = await fetch(`${baseUrl}/api/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        title: 'Invalid Date Order',
        startDateTime: futureEnd,
        endDateTime: futureStart,
        venue: 'Hall A',
        capacity: 25,
      }),
    });
    const endBeforeStartBody = (await endBeforeStart.json()) as {
      error: { code: string; fieldErrors?: Record<string, string[]> };
    };
    expect(endBeforeStart.status).toBe(400);
    expect(endBeforeStartBody.error.code).toBe('VALIDATION_ERROR');
    expect(endBeforeStartBody.error.fieldErrors?.endDateTime?.length).toBeGreaterThan(0);

    const zeroCapacity = await fetch(`${baseUrl}/api/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        title: 'Zero Capacity Event',
        startDateTime: futureStart,
        endDateTime: futureEnd,
        venue: 'Hall A',
        capacity: 0,
      }),
    });
    expect(zeroCapacity.status).toBe(400);
  });

  it('blocks standard USER mutations with 403 FORBIDDEN (FR-008, BR-008, TC-010, TC-022, TC-025)', async () => {
    const payload = {
      title: 'Unauthorized Mutation',
      startDateTime: futureStart,
      endDateTime: futureEnd,
      venue: 'Blocked Venue',
      capacity: 15,
    };

    const postRes = await fetch(`${baseUrl}/api/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: userCookie },
      body: JSON.stringify(payload),
    });
    expect(postRes.status).toBe(403);

    const putRes = await fetch(`${baseUrl}/api/events/${upcomingEventId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: userCookie },
      body: JSON.stringify(payload),
    });
    expect(putRes.status).toBe(403);

    const patchRes = await fetch(`${baseUrl}/api/events/${upcomingEventId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: userCookie },
      body: JSON.stringify(payload),
    });
    expect(patchRes.status).toBe(403);

    const deleteRes = await fetch(`${baseUrl}/api/events/${upcomingEventId}`, {
      method: 'DELETE',
      headers: { Cookie: userCookie },
    });
    expect(deleteRes.status).toBe(403);

    const stillExists = await fetch(`${baseUrl}/api/events/${upcomingEventId}`, {
      headers: { Cookie: userCookie },
    });
    expect(stillExists.status).toBe(200);
  });

  it('supports listing, title search, status filter, detail retrieval, and 404 (FR-009..FR-011, TC-012..TC-016)', async () => {
    const listRes = await fetch(`${baseUrl}/api/events`, {
      headers: { Cookie: userCookie },
    });
    const listBody = (await listRes.json()) as {
      events: Array<{ id: string; title: string }>;
      pagination: { total: number; page: number; pageSize: number };
    };
    expect(listRes.status).toBe(200);
    expect(listBody.pagination.total).toBe(3);

    const searchRes = await fetch(`${baseUrl}/api/events?search=automation`, {
      headers: { Cookie: userCookie },
    });
    const searchBody = (await searchRes.json()) as { events: Array<{ title: string }> };
    expect(searchRes.status).toBe(200);
    expect(searchBody.events).toHaveLength(1);
    expect(searchBody.events[0]?.title).toBe('AI Automation Summit');

    const emptySearchRes = await fetch(`${baseUrl}/api/events?search=no-such-event-xyz`, {
      headers: { Cookie: userCookie },
    });
    const emptySearchBody = (await emptySearchRes.json()) as { events: unknown[] };
    expect(emptySearchRes.status).toBe(200);
    expect(emptySearchBody.events).toEqual([]);

    const completedRes = await fetch(`${baseUrl}/api/events?status=COMPLETED`, {
      headers: { Cookie: userCookie },
    });
    const completedBody = (await completedRes.json()) as {
      events: Array<{ status: string }>;
    };
    expect(completedRes.status).toBe(200);
    expect(completedBody.events).toHaveLength(1);
    expect(completedBody.events[0]?.status).toBe('COMPLETED');

    const detailRes = await fetch(`${baseUrl}/api/events/${upcomingEventId}`, {
      headers: { Cookie: userCookie },
    });
    const detailBody = (await detailRes.json()) as { event: { id: string; venue: string } };
    expect(detailRes.status).toBe(200);
    expect(detailBody.event.id).toBe(upcomingEventId);
    expect(detailBody.event.venue).toBe('Hall A');

    const notFoundRes = await fetch(
      `${baseUrl}/api/events/00000000-0000-4000-8000-000000000999`,
      { headers: { Cookie: userCookie } },
    );
    expect(notFoundRes.status).toBe(404);
  });

  it('allows Admin update and updates dashboard summary counts accurately (FR-013, FR-016, FR-017, TC-021, TC-026, TC-027)', async () => {
    const updateRes = await fetch(`${baseUrl}/api/events/${upcomingEventId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        title: 'AI Automation Summit Updated',
        description: 'Updated agenda.',
        startDateTime: futureStart,
        endDateTime: futureEnd,
        venue: 'Main Auditorium B',
        capacity: 150,
      }),
    });
    const updateBody = (await updateRes.json()) as {
      event: { title: string; venue: string; capacity: number };
    };
    expect(updateRes.status).toBe(200);
    expect(updateBody.event.title).toBe('AI Automation Summit Updated');
    expect(updateBody.event.venue).toBe('Main Auditorium B');
    expect(updateBody.event.capacity).toBe(150);

    const dashRes = await fetch(`${baseUrl}/api/dashboard/summary`, {
      headers: { Cookie: userCookie },
    });
    const dashBody = (await dashRes.json()) as {
      counts: { total: number; upcoming: number; past: number; ongoing: number; cancelled: number };
      upcomingEvents: Array<{ id: string; title: string }>;
    };
    expect(dashRes.status).toBe(200);
    expect(dashBody.counts).toEqual({
      total: 3,
      upcoming: 1,
      past: 1,
      ongoing: 0,
      cancelled: 1,
    });
    expect(dashBody.upcomingEvents.some((e) => e.id === upcomingEventId)).toBe(true);
  });

  it('allows Admin delete and decrements dashboard counts (FR-014, AC-010.3, TC-024)', async () => {
    const deleteRes = await fetch(`${baseUrl}/api/events/${upcomingEventId}`, {
      method: 'DELETE',
      headers: { Cookie: adminCookie },
    });
    expect(deleteRes.status).toBe(200);

    const afterDeleteGet = await fetch(`${baseUrl}/api/events/${upcomingEventId}`, {
      headers: { Cookie: adminCookie },
    });
    expect(afterDeleteGet.status).toBe(404);

    const dashAfterDelete = await fetch(`${baseUrl}/api/dashboard/summary`, {
      headers: { Cookie: userCookie },
    });
    const dashBody = (await dashAfterDelete.json()) as {
      counts: { total: number; upcoming: number; past: number };
    };
    expect(dashAfterDelete.status).toBe(200);
    expect(dashBody.counts.total).toBe(2);
    expect(dashBody.counts.upcoming).toBe(0);
    expect(dashBody.counts.past).toBe(1);
  });
});
