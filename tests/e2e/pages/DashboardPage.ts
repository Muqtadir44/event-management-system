import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class DashboardPage extends BasePage {
  readonly heading: Locator;
  readonly statTotalValue: Locator;
  readonly statUpcomingValue: Locator;
  readonly statPastValue: Locator;
  readonly createEventLink: Locator;
  readonly eventList: Locator;
  readonly viewAllEventsLink: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Dashboard' });
    this.statTotalValue = page.getByTestId('stat-total-value');
    this.statUpcomingValue = page.getByTestId('stat-upcoming-value');
    this.statPastValue = page.getByTestId('stat-past-value');
    this.createEventLink = page.getByRole('link', { name: 'Create Event' }).first();
    this.eventList = page.getByTestId('dashboard-event-list');
    this.viewAllEventsLink = page.getByRole('link', { name: 'View all events' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/dashboard');
    await expect(this.heading).toBeVisible();
  }

  async getCounts(): Promise<{ total: number; upcoming: number; past: number }> {
    const [totalText, upcomingText, pastText] = await Promise.all([
      this.statTotalValue.innerText(),
      this.statUpcomingValue.innerText(),
      this.statPastValue.innerText(),
    ]);

    return {
      total: Number(totalText.trim()),
      upcoming: Number(upcomingText.trim()),
      past: Number(pastText.trim()),
    };
  }
}
