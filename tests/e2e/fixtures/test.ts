import { expect, test as base } from '@playwright/test';
import { DashboardPage } from '../pages/DashboardPage';
import { EventDetailPage } from '../pages/EventDetailPage';
import { EventFormPage } from '../pages/EventFormPage';
import { EventsPage } from '../pages/EventsPage';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { SEED_ADMIN, SEED_USER } from '../utils/dbReset';

interface EmsFixtures {
  loginPage: LoginPage;
  registerPage: RegisterPage;
  dashboardPage: DashboardPage;
  eventsPage: EventsPage;
  eventFormPage: EventFormPage;
  eventDetailPage: EventDetailPage;
  loginAs: (role: 'ADMIN' | 'USER') => Promise<void>;
}

export const test = base.extend<EmsFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  registerPage: async ({ page }, use) => {
    await use(new RegisterPage(page));
  },
  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },
  eventsPage: async ({ page }, use) => {
    await use(new EventsPage(page));
  },
  eventFormPage: async ({ page }, use) => {
    await use(new EventFormPage(page));
  },
  eventDetailPage: async ({ page }, use) => {
    await use(new EventDetailPage(page));
  },
  loginAs: async ({ page }, use) => {
    await use(async (role) => {
      const loginPage = new LoginPage(page);
      const creds = role === 'ADMIN' ? SEED_ADMIN : SEED_USER;
      await loginPage.goto();
      await loginPage.login(creds.email, creds.password);
      await expect(page).toHaveURL(/\/dashboard$/);
    });
  },
});

export { expect };
