import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class EventDetailPage extends BasePage {
  readonly titleHeading: Locator;
  readonly venueText: Locator;
  readonly descriptionText: Locator;
  readonly capacityText: Locator;
  readonly notFoundState: Locator;
  readonly backLink: Locator;
  readonly editLink: Locator;
  readonly deleteButton: Locator;
  readonly confirmDeleteDialog: Locator;
  readonly confirmDeleteButton: Locator;
  readonly cancelDeleteButton: Locator;

  constructor(page: Page) {
    super(page);
    this.titleHeading = page.getByTestId('event-detail-title');
    this.venueText = page.getByTestId('event-detail-venue');
    this.descriptionText = page.getByTestId('event-detail-description');
    this.capacityText = page.getByTestId('event-detail-capacity');
    this.notFoundState = page.getByTestId('not-found-state');
    this.backLink = page.getByRole('link', { name: 'Back to Events' });
    this.editLink = page.getByRole('link', { name: 'Edit Event' });
    this.deleteButton = page.getByRole('button', { name: 'Delete Event' });
    this.confirmDeleteDialog = page.getByTestId('confirm-delete-dialog');
    this.confirmDeleteButton = page.getByTestId('confirm-delete-btn');
    this.cancelDeleteButton = page.getByTestId('cancel-delete-btn');
  }

  async goto(id: string): Promise<void> {
    await this.page.goto(`/events/${id}`);
  }

  async expectLoadedTitle(title: string): Promise<void> {
    await expect(this.titleHeading).toHaveText(title);
  }
}
