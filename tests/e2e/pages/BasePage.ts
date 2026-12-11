import { expect, type Locator, type Page } from '@playwright/test';

export class BasePage {
  readonly page: Page;
  readonly logoutButton: Locator;
  readonly roleBadge: Locator;
  readonly successBanner: Locator;
  readonly errorBanner: Locator;
  readonly emptyState: Locator;
  readonly loadingState: Locator;
  readonly openMobileMenuButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.logoutButton = page.getByRole('button', { name: 'Log out' });
    this.roleBadge = page.getByTestId('user-role-badge');
    this.successBanner = page.getByTestId('success-banner');
    this.errorBanner = page.getByTestId('error-banner');
    this.emptyState = page.getByTestId('empty-state');
    this.loadingState = page.getByTestId('loading-state');
    this.openMobileMenuButton = page.getByRole('button', { name: 'Open navigation menu' });
  }

  async logout(): Promise<void> {
    await this.logoutButton.click();
    await expect(this.page).toHaveURL(/\/login$/);
  }

  async expectPath(pattern: RegExp): Promise<void> {
    await expect(this.page).toHaveURL(pattern);
  }
}
