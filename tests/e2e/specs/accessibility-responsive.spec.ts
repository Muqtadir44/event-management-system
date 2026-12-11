import { expect, test } from '../fixtures/test';
import { disconnectE2eDb, resetE2eDatabase, SEED_USER } from '../utils/dbReset';
import { buildEventFormData } from '../utils/testData';

test.describe('Responsive Layout & Keyboard Accessibility', () => {
  test.beforeEach(async () => {
    await resetE2eDatabase({ seedEvents: true });
  });

  test.afterAll(async () => {
    await disconnectE2eDb();
  });

  test('[TC-029] Responsive layout works at desktop and mobile viewports without overflow', async ({
    page,
    loginAs,
    dashboardPage,
    eventsPage,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await loginAs('ADMIN');
    await dashboardPage.goto();

    await expect(page.getByRole('navigation', { name: 'Primary navigation' })).toBeVisible();
    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 2,
    );
    expect(desktopOverflow).toBe(false);

    await page.setViewportSize({ width: 375, height: 667 });
    await expect(dashboardPage.openMobileMenuButton).toBeVisible();
    await dashboardPage.openMobileMenuButton.click();

    const mobileEventsLink = page
      .getByRole('navigation', { name: 'Primary navigation' })
      .getByRole('link', { name: 'Events' });
    await expect(mobileEventsLink).toBeVisible();
    await mobileEventsLink.click();

    await expect(page).toHaveURL(/\/events$/);
    await expect(eventsPage.heading).toBeVisible();

    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 2,
    );
    expect(mobileOverflow).toBe(false);
  });

  test('[TC-030] Keyboard Tab/Enter navigation works on login and event form', async ({
    page,
    loginPage,
    loginAs,
    eventFormPage,
    eventsPage,
  }) => {
    await loginPage.goto();
    await loginPage.emailInput.focus();
    await expect(loginPage.emailInput).toBeFocused();
    await page.keyboard.type(SEED_USER.email);
    await page.keyboard.press('Tab');
    await expect(loginPage.passwordInput).toBeFocused();
    await page.keyboard.type(SEED_USER.password);
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL(/\/dashboard$/);

    await page.context().clearCookies();
    await loginAs('ADMIN');
    await eventFormPage.gotoCreate();

    const eventData = buildEventFormData();
    await eventFormPage.titleInput.focus();
    await expect(eventFormPage.titleInput).toBeFocused();
    await page.keyboard.type(eventData.title);

    await page.keyboard.press('Tab');
    await expect(eventFormPage.descriptionInput).toBeFocused();
    await page.keyboard.type(eventData.description);

    await eventFormPage.fillForm({
      startLocal: eventData.startLocal,
      endLocal: eventData.endLocal,
      venue: eventData.venue,
      capacity: eventData.capacity,
    });

    await eventFormPage.submitButton.focus();
    await expect(eventFormPage.submitButton).toBeFocused();
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL(/\/events$/);
    await expect(eventsPage.rowByTitle(eventData.title)).toBeVisible();
  });
});
