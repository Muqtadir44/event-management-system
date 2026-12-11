import { expect, test } from '../fixtures/test';
import { disconnectE2eDb, resetE2eDatabase, SEED_USER } from '../utils/dbReset';
import { uniqueEmail } from '../utils/testData';

test.describe('Authentication & Session Flows', () => {
  test.beforeEach(async () => {
    await resetE2eDatabase({ seedEvents: false });
  });

  test.afterAll(async () => {
    await disconnectE2eDb();
  });

  test('[TC-001] Register with valid data', async ({ page, registerPage, loginPage }) => {
    const email = uniqueEmail('visitor');
    const password = 'ValidPassword123!';

    await registerPage.goto();

    const registerResponsePromise = page.waitForResponse(
      (res) => res.url().includes('/api/auth/register') && res.request().method() === 'POST',
    );
    await registerPage.register('Alice Tester', email, password);
    const registerRes = await registerResponsePromise;

    expect(registerRes.status()).toBe(201);
    const registerBody = (await registerRes.json()) as { user: Record<string, unknown> };
    expect(registerBody.user.email).toBe(email);
    expect(registerBody.user.role).toBe('USER');
    expect('passwordHash' in registerBody.user).toBe(false);
    expect('password' in registerBody.user).toBe(false);

    await expect(page).toHaveURL(/\/login\?registered=true$/);
    await expect(loginPage.successBanner).toContainText('Account created successfully');

    await loginPage.login(email, password);
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test('[TC-002] Required registration fields', async ({ page, registerPage }) => {
    await registerPage.goto();
    await registerPage.submitButton.click();

    await expect(page).toHaveURL(/\/register$/);
    await expect(page.getByText('Name is required')).toBeVisible();
    await expect(page.getByText('Email is required')).toBeVisible();
    await expect(page.getByText('Password is required')).toBeVisible();
  });

  test('[TC-003] Invalid email format', async ({ page, registerPage }) => {
    await registerPage.goto();
    await registerPage.register('Bad Email', 'not-an-email', 'Password123!');

    await expect(page).toHaveURL(/\/register$/);
    await expect(page.getByText('Please enter a valid email address')).toBeVisible();
  });

  test('[TC-004] Password below minimum', async ({ page, registerPage }) => {
    await registerPage.goto();
    await registerPage.register('Short Pwd', uniqueEmail('shortpwd'), '1234567');

    await expect(page).toHaveURL(/\/register$/);
    await expect(page.getByText('Password must be at least 8 characters')).toBeVisible();
  });

  test('[TC-005] Duplicate email registration is rejected', async ({ page, registerPage }) => {
    await registerPage.goto();
    await registerPage.register('Duplicate User', SEED_USER.email, 'Password123!');

    await expect(page).toHaveURL(/\/register$/);
    await expect(registerPage.errorBanner).toContainText('already exists');
  });

  test('[TC-006] Login with valid credentials', async ({ page, loginPage, dashboardPage }) => {
    await loginPage.goto();
    await loginPage.login(SEED_USER.email, SEED_USER.password);

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(dashboardPage.heading).toBeVisible();
    await expect(dashboardPage.roleBadge).toHaveText('USER');
  });

  test('[TC-007] Login with invalid credentials shows generic error', async ({ page, loginPage }) => {
    await loginPage.goto();
    await loginPage.login(SEED_USER.email, 'WrongPassword999!');

    await expect(page).toHaveURL(/\/login$/);
    await expect(loginPage.errorBanner).toHaveText('Invalid email or password');
  });

  test('[TC-008] Logout invalidates session', async ({ page, loginAs, dashboardPage }) => {
    await loginAs('USER');
    await dashboardPage.logout();

    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login$/);

    const meRes = await page.request.get('/api/auth/me');
    expect(meRes.status()).toBe(401);
  });
});
