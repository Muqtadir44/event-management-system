import { expect, test } from '../fixtures/test';
import { createAuthedApiContext, createGuestApiContext } from '../utils/apiClient';
import {
  BASELINE_EVENT_TITLES,
  disconnectE2eDb,
  resetE2eDatabase,
  SEED_ADMIN,
  SEED_USER,
} from '../utils/dbReset';
import { buildEventFormData } from '../utils/testData';

test.describe('Role-Based Authorization (UI & API)', () => {
  const existingEventId = '00000000-0000-4000-8000-000000000201';

  test.beforeEach(async () => {
    await resetE2eDatabase({ seedEvents: true });
  });

  test.afterAll(async () => {
    await disconnectE2eDb();
  });

  test('[TC-009] Guest opens protected routes and is redirected to login', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login$/);

    await page.goto('/events');
    await expect(page).toHaveURL(/\/login$/);
  });

  test('[TC-010] Standard user cannot create via API (403) or invoke admin UI controls', async ({
    page,
    loginAs,
    eventsPage,
  }) => {
    await loginAs('USER');
    await eventsPage.goto();

    await expect(eventsPage.createEventLink).toHaveCount(0);
    const firstRow = eventsPage.rowByTitle(BASELINE_EVENT_TITLES.upcomingPrimary);
    await expect(firstRow.getByRole('link', { name: 'Edit' })).toHaveCount(0);
    await expect(firstRow.getByRole('button', { name: 'Delete' })).toHaveCount(0);

    await page.goto('/events/new');
    await expect(page).toHaveURL(/\/events$/);

    const userApi = await createAuthedApiContext(SEED_USER.email, SEED_USER.password);
    try {
      const payload = buildEventFormData();
      const createRes = await userApi.post('/api/events', {
        data: {
          title: payload.title,
          description: payload.description,
          startDateTime: payload.startIso,
          endDateTime: payload.endIso,
          venue: payload.venue,
          capacity: payload.capacity,
        },
      });
      expect(createRes.status()).toBe(403);
    } finally {
      await userApi.dispose();
    }
  });

  test('[TC-011] Guest attempts delete API and receives 401', async () => {
    const guestApi = await createGuestApiContext();
    const adminApi = await createAuthedApiContext(SEED_ADMIN.email, SEED_ADMIN.password);

    try {
      const deleteRes = await guestApi.delete(`/api/events/${existingEventId}`);
      expect(deleteRes.status()).toBe(401);

      const getRes = await adminApi.get(`/api/events/${existingEventId}`);
      expect(getRes.status()).toBe(200);
    } finally {
      await guestApi.dispose();
      await adminApi.dispose();
    }
  });

  test('[TC-022] Standard user attempts update API and receives 403', async () => {
    const userApi = await createAuthedApiContext(SEED_USER.email, SEED_USER.password);
    const adminApi = await createAuthedApiContext(SEED_ADMIN.email, SEED_ADMIN.password);

    try {
      const payload = buildEventFormData({ title: 'Blocked Update Title' });
      const putRes = await userApi.put(`/api/events/${existingEventId}`, {
        data: {
          title: payload.title,
          description: payload.description,
          startDateTime: payload.startIso,
          endDateTime: payload.endIso,
          venue: payload.venue,
          capacity: payload.capacity,
        },
      });
      expect(putRes.status()).toBe(403);

      const patchRes = await userApi.patch(`/api/events/${existingEventId}`, {
        data: {
          title: payload.title,
          description: payload.description,
          startDateTime: payload.startIso,
          endDateTime: payload.endIso,
          venue: payload.venue,
          capacity: payload.capacity,
        },
      });
      expect(patchRes.status()).toBe(403);

      const checkRes = await adminApi.get(`/api/events/${existingEventId}`);
      const checkBody = (await checkRes.json()) as { event: { title: string } };
      expect(checkBody.event.title).toBe(BASELINE_EVENT_TITLES.upcomingPrimary);
    } finally {
      await userApi.dispose();
      await adminApi.dispose();
    }
  });

  test('[TC-025] Standard user attempts delete API and receives 403', async () => {
    const userApi = await createAuthedApiContext(SEED_USER.email, SEED_USER.password);

    try {
      const deleteRes = await userApi.delete(`/api/events/${existingEventId}`);
      expect(deleteRes.status()).toBe(403);

      const checkRes = await userApi.get(`/api/events/${existingEventId}`);
      expect(checkRes.status()).toBe(200);
    } finally {
      await userApi.dispose();
    }
  });
});
