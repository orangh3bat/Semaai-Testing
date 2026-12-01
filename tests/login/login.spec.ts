import { test } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';

test('Login Semaai Store dan simpan session', async ({ page }) => {
  test.setTimeout(180_000);

  const mobile = process.env.SEMAAI_MOBILE;
  const password = process.env.SEMAAI_PASSWORD;
  if (!mobile || !password) {
    throw new Error('SEMAAI_MOBILE dan SEMAAI_PASSWORD wajib diisi di file .env');
  }

  const loginPage = new LoginPage(page);

  await loginPage.goto();
  await loginPage.fillCredentials(mobile, password);
  await loginPage.generateWhatsappOtp();
  await loginPage.waitAndSubmitLogin(20_000);

  const sessionId = await loginPage.saveSession('playwright/.auth/user.json');
  console.log('session_id:', sessionId);
});
