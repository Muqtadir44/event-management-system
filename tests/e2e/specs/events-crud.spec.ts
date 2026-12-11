import { expect, test } from '../fixtures/test';
import { createAuthedApiContext } from '../utils/apiClient';
import {
  BASELINE_EVENT_TITLES,
  disconnectE2eDb,
  resetE2eDatabase,
  SEED_ADMIN,
} from '../utils/dbReset';
import { buildEventFormData, toLocalDateTimeInput } from '../utils/testData';

test.describe('Event Discovery, CRUD & Validation', () => {
  const existingEventId = '00000000-0000-4000-8000-000000000201';

  test.beforeEach(async () => {
    await resetE2eDatabase({ seedEvents: true });
  });

  test.afterAll(async () => {
    await disconnectE2eDb();
  });

  test('[TC-012] View event list displays seeded events and core fields', async ({
    loginAs,
    eventsPage,
  }) => {
    await loginAs('USER');
    await eventsPage.goto();

    await expect(eventsPage.eventRows).toHaveCount(4);
    const primaryRow = eventsPage.rowByTitle(BASELINE_EVENT_TITLES.upcomingPrimary);
    await expect(primaryRow).toContainText('Main Auditorium');
    await expect(primaryRow).toContainText('150');
    await expect(primaryRow).toContainText('Upcoming');
  });

  test('[TC-013] Search events by title filters matching rows', async ({
    loginAs,
    eventsPage,
  }) => {
    await loginAs('USER');
    await eventsPage.goto();

    await eventsPage.search('Playwright');
    await expect(eventsPage.eventRows).toHaveCount(1);
    await expect(eventsPage.rowByTitle(BASELINE_EVENT_TITLES.upcomingSecondary)).toBeVisible();
  });

  test('[TC-014] Search with no matches shows empty state and allows clearing', async ({
    loginAs,
    eventsPage,
  }) => {
    await loginAs('USER');
    await eventsPage.goto();

    await eventsPage.search('NonExistentEventTitleXYZ999');
    await expect(eventsPage.emptyState).toBeVisible();
    await expect(eventsPage.emptyState).toContainText('No events match your search');

    await eventsPage.clearFiltersButton.click();
    await expect(eventsPage.eventRows).toHaveCount(4);
  });

  test('[TC-015] View event detail shows all saved fields', async ({
    loginAs,
    eventsPage,
    eventDetailPage,
  }) => {
    await loginAs('USER');
    await eventsPage.goto();
    await eventsPage.openEvent(BASELINE_EVENT_TITLES.upcomingPrimary);

    await expect(eventDetailPage.titleHeading).toHaveText(BASELINE_EVENT_TITLES.upcomingPrimary);
    await expect(eventDetailPage.venueText).toHaveText('Main Auditorium');
    await expect(eventDetailPage.capacityText).toHaveText('150');
    await expect(eventDetailPage.descriptionText).toContainText('Primary upcoming conference');
  });

  test('[TC-016] Open unknown event ID renders not-found state without crashing', async ({
    loginAs,
    eventDetailPage,
  }) => {
    await loginAs('USER');
    await eventDetailPage.goto('00000000-0000-4000-8000-000000000999');

    await expect(eventDetailPage.notFoundState).toBeVisible();
    await expect(eventDetailPage.notFoundState).toContainText('Event not found');
  });

  test('[TC-017] Admin creates valid event and it persists in list', async ({
    page,
    loginAs,
    eventsPage,
    eventFormPage,
  }) => {
    const newEvent = buildEventFormData({ venue: 'Innovation Theatre', capacity: 125 });

    await loginAs('ADMIN');
    await eventFormPage.gotoCreate();
    await eventFormPage.fillForm(newEvent);
    await eventFormPage.submit();

    await expect(page).toHaveURL(/\/events$/);
    await expect(eventsPage.successBanner).toContainText(newEvent.title);
    await expect(eventsPage.rowByTitle(newEvent.title)).toBeVisible();

    await page.reload();
    await expect(eventsPage.rowByTitle(newEvent.title)).toContainText('Innovation Theatre');
  });

  test('[TC-018] Create event with missing title is rejected', async ({
    page,
    loginAs,
    eventFormPage,
  }) => {
    const data = buildEventFormData();

    await loginAs('ADMIN');
    await eventFormPage.gotoCreate();
    await eventFormPage.fillForm({
      startLocal: data.startLocal,
      endLocal: data.endLocal,
      venue: data.venue,
      capacity: data.capacity,
    });
    await eventFormPage.submit();

    await expect(page).toHaveURL(/\/events\/new$/);
    await expect(page.getByText('Title is required')).toBeVisible();
  });

  test('[TC-019] End date/time earlier than start date/time is rejected', async ({
    page,
    loginAs,
    eventFormPage,
  }) => {
    const start = new Date(Date.now() + 8 * 24 * 60 * 60 * 1000);
    const earlierEnd = new Date(start.getTime() - 2 * 60 * 60 * 1000);

    await loginAs('ADMIN');
    await eventFormPage.gotoCreate();
    await eventFormPage.fillForm({
      title: 'Invalid Date Ordering Test',
      startLocal: toLocalDateTimeInput(start),
      endLocal: toLocalDateTimeInput(earlierEnd),
      venue: 'Room 101',
      capacity: 40,
    });
    await eventFormPage.submit();

    await expect(page).toHaveURL(/\/events\/new$/);
    await expect(page.getByText('End date/time must be later than start date/time')).toBeVisible();
  });

  test('[TC-020] Capacity equal to zero is rejected', async ({
    page,
    loginAs,
    eventFormPage,
  }) => {
    const data = buildEventFormData({ capacity: 0 });

    await loginAs('ADMIN');
    await eventFormPage.gotoCreate();
    await eventFormPage.fillForm(data);
    await eventFormPage.submit();

    await expect(page).toHaveURL(/\/events\/new$/);
    await expect(page.getByText('Capacity must be a positive integer')).toBeVisible();
  });

  test('[TC-021] Admin updates existing event and changes persist after reload', async ({
    page,
    loginAs,
    eventsPage,
    eventFormPage,
    eventDetailPage,
  }) => {
    const updatedTitle = 'E2E Upcoming Symposium Updated';
    const updatedVenue = 'Grand Conference Hall';

    await loginAs('ADMIN');
    await eventsPage.goto();
    await eventsPage.clickEdit(BASELINE_EVENT_TITLES.upcomingPrimary);

    await expect(eventFormPage.titleInput).toHaveValue(BASELINE_EVENT_TITLES.upcomingPrimary);
    await eventFormPage.fillForm({
      title: updatedTitle,
      venue: updatedVenue,
    });
    await eventFormPage.submit();

    await expect(page).toHaveURL(new RegExp(`/events/${existingEventId}$`));
    await expect(eventDetailPage.titleHeading).toHaveText(updatedTitle);
    await expect(eventDetailPage.venueText).toHaveText(updatedVenue);

    await page.reload();
    await expect(eventDetailPage.titleHeading).toHaveText(updatedTitle);
    await expect(eventDetailPage.venueText).toHaveText(updatedVenue);
  });

  test('[TC-023] Admin cancels delete confirmation and event remains', async ({
    loginAs,
    eventsPage,
  }) => {
    await loginAs('ADMIN');
    await eventsPage.goto();

    await eventsPage.clickDelete(BASELINE_EVENT_TITLES.cancelled);
    await eventsPage.cancelDeleteButton.click();

    await expect(eventsPage.confirmDeleteDialog).toBeHidden();
    await expect(eventsPage.rowByTitle(BASELINE_EVENT_TITLES.cancelled)).toBeVisible();
  });

  test('[TC-024] Admin confirms delete and event is removed from list and API', async ({
    loginAs,
    eventsPage,
  }) => {
    await loginAs('ADMIN');
    await eventsPage.goto();

    await eventsPage.clickDelete(BASELINE_EVENT_TITLES.cancelled);
    await eventsPage.confirmDeleteButton.click();

    await expect(eventsPage.confirmDeleteDialog).toBeHidden();
    await expect(eventsPage.successBanner).toContainText(BASELINE_EVENT_TITLES.cancelled);
    await expect(eventsPage.rowByTitle(BASELINE_EVENT_TITLES.cancelled)).toHaveCount(0);

    const adminApi = await createAuthedApiContext(SEED_ADMIN.email, SEED_ADMIN.password);
    try {
      const deletedRes = await adminApi.get('/api/events/00000000-0000-4000-8000-000000000204');
      expect(deletedRes.status()).toBe(404);
    } finally {
      await adminApi.dispose();
    }
  });
});
