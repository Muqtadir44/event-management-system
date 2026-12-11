import { expect, test } from '../fixtures/test';
import {
  BASELINE_EVENT_TITLES,
  disconnectE2eDb,
  resetE2eDatabase,
} from '../utils/dbReset';

test.describe('Dashboard Summary & States', () => {
  test.afterAll(async () => {
    await disconnectE2eDb();
  });

  test('[TC-026] Dashboard summary counts match API and seeded data', async ({
    page,
    loginAs,
    dashboardPage,
  }) => {
    await resetE2eDatabase({ seedEvents: true });
    await loginAs('USER');
    await dashboardPage.goto();

    const apiRes = await page.request.get('/api/dashboard/summary');
    expect(apiRes.status()).toBe(200);
    const apiBody = (await apiRes.json()) as {
      counts: { total: number; upcoming: number; past: number };
    };

    const uiCounts = await dashboardPage.getCounts();
    expect(uiCounts).toEqual({
      total: apiBody.counts.total,
      upcoming: apiBody.counts.upcoming,
      past: apiBody.counts.past,
    });
    expect(uiCounts).toEqual({ total: 4, upcoming: 2, past: 1 });
  });

  test('[TC-027] Dashboard displays upcoming events and navigates to detail', async ({
    page,
    loginAs,
    dashboardPage,
    eventDetailPage,
  }) => {
    await resetE2eDatabase({ seedEvents: true });
    await loginAs('USER');
    await dashboardPage.goto();

    await expect(dashboardPage.eventList).toContainText(BASELINE_EVENT_TITLES.upcomingPrimary);
    await expect(dashboardPage.eventList).toContainText(BASELINE_EVENT_TITLES.upcomingSecondary);

    await dashboardPage.eventList
      .getByRole('link', { name: BASELINE_EVENT_TITLES.upcomingPrimary })
      .click();
    await expect(page).toHaveURL(/\/events\/00000000-0000-4000-8000-000000000201$/);
    await eventDetailPage.expectLoadedTitle(BASELINE_EVENT_TITLES.upcomingPrimary);
  });

  test('[TC-028] Dashboard empty state shows zero counts on empty database', async ({
    loginAs,
    dashboardPage,
  }) => {
    await resetE2eDatabase({ seedEvents: false });
    await loginAs('USER');
    await dashboardPage.goto();

    const uiCounts = await dashboardPage.getCounts();
    expect(uiCounts).toEqual({ total: 0, upcoming: 0, past: 0 });
    await expect(dashboardPage.emptyState).toBeVisible();
    await expect(dashboardPage.emptyState).toContainText('No events scheduled yet');
  });
});
