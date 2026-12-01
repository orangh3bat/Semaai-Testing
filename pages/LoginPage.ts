import { Locator, Page, expect } from '@playwright/test';

/** Page Object untuk halaman Login Semaai Store. */
export class LoginPage {
  readonly page: Page;
  readonly mobileInput: Locator;
  readonly passwordInput: Locator;
  readonly otpInput: Locator;
  readonly whatsappOtpBtn: Locator;
  readonly loginBtn: Locator;

  constructor(page: Page) {
    this.page = page;
    this.mobileInput = page.locator('#login');
    this.passwordInput = page.locator('#password');
    this.otpInput = page.locator('#otp');
    this.whatsappOtpBtn = page.locator('#generate_whatsapp_otp');
    this.loginBtn = page.locator('button[type="submit"]');
  }

  /** Membuka halaman login dan menunggu seluruh asset JS Odoo siap. */
  async goto() {
    await this.page.goto('https://preprod-toko.semaai.com/web', { waitUntil: 'networkidle' });
  }

  /** Mengisi Mobile No dan Password. */
  async fillCredentials(mobile: string, password: string) {
    await this.mobileInput.fill(mobile);
    await this.passwordInput.fill(password);
  }

  /** Klik Generate Whatsapp OTP dan otomatis klik OK pada pop-up alert. */
  async generateWhatsappOtp() {
    this.page.once('dialog', async (dialog) => {
      await dialog.accept();
    });
    await this.whatsappOtpBtn.click();
  }

  /** Menunggu pengisian OTP manual lalu klik Log Masuk dan verifikasi masuk. */
  async waitAndSubmitLogin(waitMs = 20_000) {
    await this.page.waitForTimeout(waitMs);
    await this.loginBtn.click();
    await expect(this.page).not.toHaveURL(/\/login/, { timeout: 30_000 });
  }

  /** Menyimpan session browser ke file JSON agar bisa dipakai ulang. */
  async saveSession(path = 'playwright/.auth/user.json') {
    await this.page.context().storageState({ path });
    const cookies = await this.page.context().cookies();
    return cookies.find((c) => c.name === 'session_id')?.value;
  }
}
