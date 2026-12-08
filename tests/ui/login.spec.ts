import { test, expect } from '../../fixtures/test-fixtures';
import { USERS, PASSWORD } from '../../test-data/users';
import { ERRORS } from '../../test-data/messages';

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test('TC-LOGIN-01 standard user can log in', { tag: ['@smoke', '@regression'] }, async ({ loginPage, inventoryPage }) => {
    await loginPage.login(USERS.standard.username, USERS.standard.password);
    await inventoryPage.expectLoaded();
  });

  test('TC-LOGIN-02 log in by pressing Enter', { tag: '@regression' }, async ({ loginPage, inventoryPage }) => {
    await loginPage.username.fill(USERS.standard.username);
    await loginPage.password.fill(USERS.standard.password);
    await loginPage.password.press('Enter');
    await inventoryPage.expectLoaded();
  });

  // ---------- Data-driven negative tests ----------
  const invalidLogins = [
    { title: 'wrong password', username: USERS.standard.username, password: 'wrong_pass', error: ERRORS.login.mismatch },
    { title: 'unknown username', username: 'unknown_user', password: PASSWORD, error: ERRORS.login.mismatch },
    { title: 'empty username', username: '', password: PASSWORD, error: ERRORS.login.usernameRequired },
    { title: 'empty password', username: USERS.standard.username, password: '', error: ERRORS.login.passwordRequired },
    { title: 'both fields empty', username: '', password: '', error: ERRORS.login.usernameRequired },
    { title: 'locked out user', username: USERS.locked.username, password: PASSWORD, error: ERRORS.login.lockedOut },
    { title: 'SQL injection attempt', username: "' OR '1'='1", password: "' OR '1'='1", error: ERRORS.login.mismatch },
    { title: 'uppercase username (case sensitive)', username: 'STANDARD_USER', password: PASSWORD, error: ERRORS.login.mismatch },
  ];

  for (const data of invalidLogins) {
    test(`TC-LOGIN-NEG shows error for ${data.title}`, { tag: '@regression' }, async ({ loginPage, page }) => {
      await loginPage.login(data.username, data.password);
      await loginPage.expectError(data.error);
      await expect(page).not.toHaveURL(/inventory\.html/);
    });
  }

  test('TC-LOGIN-03 error message can be dismissed', { tag: '@regression' }, async ({ loginPage }) => {
    await loginPage.login('', '');
    await loginPage.expectError(ERRORS.login.usernameRequired);
    await loginPage.errorClose.click();
    await expect(loginPage.error).toBeHidden();
  });

  test('TC-LOGIN-04 password field is masked', { tag: '@regression' }, async ({ loginPage }) => {
    await expect(loginPage.password).toHaveAttribute('type', 'password');
  });

  test('TC-LOGIN-05 login page UI elements are visible', { tag: '@smoke' }, async ({ loginPage, page }) => {
    await expect(page).toHaveTitle('Swag Labs');
    await expect(loginPage.logo).toBeVisible();
    await expect(loginPage.username).toHaveAttribute('placeholder', 'Username');
    await expect(loginPage.password).toHaveAttribute('placeholder', 'Password');
    await expect(loginPage.loginButton).toBeEnabled();
  });

  test('TC-LOGIN-06 user can log out', { tag: ['@smoke', '@regression'] }, async ({ loginPage, inventoryPage, header, page }) => {
    await loginPage.login(USERS.standard.username, USERS.standard.password);
    await inventoryPage.expectLoaded();
    await header.logout();
    await expect(loginPage.loginButton).toBeVisible();
    await expect(page).not.toHaveURL(/inventory\.html/);
  });

  test('TC-LOGIN-07 protected page cannot be opened without login', { tag: '@regression' }, async ({ loginPage, page }) => {
    await page.goto('/inventory.html');
    await loginPage.expectError(ERRORS.login.notLoggedIn('/inventory.html'));
  });

  test('TC-LOGIN-08 back button after logout does not reopen the store', { tag: '@regression' }, async ({ loginPage, inventoryPage, header, page }) => {
    await loginPage.login(USERS.standard.username, USERS.standard.password);
    await inventoryPage.expectLoaded();
    await header.logout();
    await page.goBack();
    await page.reload();
    await expect(loginPage.loginButton).toBeVisible();
  });
});
