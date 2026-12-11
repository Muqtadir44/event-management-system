import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class EventsPage extends BasePage {
  readonly heading: Locator;
  readonly searchInput: Locator;
  readonly statusSelect: Locator;
  readonly searchButton: Locator;
  readonly clearFiltersButton: Locator;
  readonly createEventLink: Locator;
  readonly eventRows: Locator;
  readonly confirmDeleteDialog: Locator;
  readonly confirmDeleteButton: Locator;
  readonly cancelDeleteButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Events', exact: true });
    this.searchInput = page.getByLabel('Search events');
    this.statusSelect = page.getByLabel('Filter by status');
    this.searchButton = page.getByRole('button', { name: 'Search', exact: true });
    this.clearFiltersButton = page.getByRole('button', { name: 'Clear filters', exact: true });
    this.createEventLink = page.getByRole('link', { name: 'Create Event' }).first();
    this.eventRows = page.getByTestId('event-row');
    this.confirmDeleteDialog = page.getByTestId('confirm-delete-dialog');
    this.confirmDeleteButton = page.getByTestId('confirm-delete-btn');
    this.cancelDeleteButton = page.getByTestId('cancel-delete-btn');
  }

  async goto(): Promise<void> {
    await this.page.goto('/events');
    await expect(this.heading).toBeVisible();
  }

  rowByTitle(title: string): Locator {
    return this.eventRows.filter({ hasText: title });
  }

  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.searchButton.click();
  }

  async openEvent(title: string): Promise<void> {
    await this.rowByTitle(title).getByRole('link', { name: title }).click();
  }

  async clickEdit(title: string): Promise<void> {
    await this.rowByTitle(title).getByRole('link', { name: 'Edit' }).click();
  }

  async clickDelete(title: string): Promise<void> {
    await this.rowByTitle(title).getByRole('button', { name: 'Delete' }).click();
    await expect(this.confirmDeleteDialog).toBeVisible();
  }
}
