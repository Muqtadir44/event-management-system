import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export interface EventFormInput {
  title?: string;
  description?: string;
  startLocal?: string;
  endLocal?: string;
  venue?: string;
  capacity?: string | number;
  isCancelled?: boolean;
}

export class EventFormPage extends BasePage {
  readonly titleInput: Locator;
  readonly descriptionInput: Locator;
  readonly startInput: Locator;
  readonly endInput: Locator;
  readonly venueInput: Locator;
  readonly capacityInput: Locator;
  readonly cancelledCheckbox: Locator;
  readonly submitButton: Locator;
  readonly cancelLink: Locator;

  constructor(page: Page) {
    super(page);
    this.titleInput = page.getByLabel('Title');
    this.descriptionInput = page.getByLabel('Description');
    this.startInput = page.getByLabel(/start date/i);
    this.endInput = page.getByLabel(/end date/i);
    this.venueInput = page.getByLabel('Venue');
    this.capacityInput = page.getByLabel('Capacity');
    this.cancelledCheckbox = page.getByLabel('Mark event as cancelled');
    this.submitButton = page.getByRole('button', { name: /create event|save changes/i });
    this.cancelLink = page.getByRole('link', { name: 'Cancel' });
  }

  async gotoCreate(): Promise<void> {
    await this.page.goto('/events/new');
    await expect(this.page.getByRole('heading', { name: 'Create Event' })).toBeVisible();
  }

  async gotoEdit(id: string): Promise<void> {
    await this.page.goto(`/events/${id}/edit`);
    await expect(this.page.getByRole('heading', { name: 'Edit Event' })).toBeVisible();
  }

  async fillForm(data: EventFormInput): Promise<void> {
    if (data.title !== undefined) {
      await this.titleInput.fill(data.title);
    }
    if (data.description !== undefined) {
      await this.descriptionInput.fill(data.description);
    }
    if (data.startLocal !== undefined) {
      await this.startInput.fill(data.startLocal);
    }
    if (data.endLocal !== undefined) {
      await this.endInput.fill(data.endLocal);
    }
    if (data.venue !== undefined) {
      await this.venueInput.fill(data.venue);
    }
    if (data.capacity !== undefined) {
      await this.capacityInput.fill(String(data.capacity));
    }
    if (data.isCancelled !== undefined) {
      await this.cancelledCheckbox.setChecked(data.isCancelled);
    }
  }

  async submit(): Promise<void> {
    await this.submitButton.click();
  }
}
