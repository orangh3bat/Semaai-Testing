import { test, expect } from '@playwright/test';

// Nomor HP dan kata sandi akun preprod
const MOBILE_NO = '089677846827';
const PASSWORD = 'Willem123';

test('Login Semaai Store dengan OTP manual dari Grafana', async ({ page }) => {
  // Perpanjang batas waktu test menjadi 3 menit agar cukup waktu isi OTP manual
  test.setTimeout(180_000);

  await page.goto('https://preprod-toko.semaai.com/web');

  // Definisi locator sesuai elemen asli halaman login
  const mobileInput = page.locator('#login');
  const passwordInput = page.locator('#password');
  const otpInput = page.locator('#otp');
  const whatsappOtpBtn = page.locator('#generate_whatsapp_otp');
  const smsOtpBtn = page.locator('#generate_sms_otp');
  const loginBtn = page.locator('button[type="submit"]');

  // 1. Pastikan field Mobile No, Password, dan OTP bisa diisi (editable)
  await test.step('1. Pastikan field Mobile No, Password, dan OTP bisa diisi', async () => {
    await expect(mobileInput).toBeEditable();
    await expect(passwordInput).toBeEditable();
    await expect(otpInput).toBeEditable();
  });

  // 2. Isi nomor HP dan kata sandi
  await test.step('2. Isi Mobile No dan Password', async () => {
    await mobileInput.fill(MOBILE_NO);
    await passwordInput.fill(PASSWORD);

    await expect(mobileInput).toHaveValue(MOBILE_NO);
    await expect(passwordInput).toHaveValue(PASSWORD);
  });

  // 3. Pastikan tombol Generate Whatsapp OTP, Generate SMS OTP, dan Log Masuk clickable
  await test.step('3. Pastikan tombol OTP dan Log Masuk clickable', async () => {
    await expect(whatsappOtpBtn).toBeVisible();
    await expect(whatsappOtpBtn).toBeEnabled();

    await expect(smsOtpBtn).toBeVisible();
    await expect(smsOtpBtn).toBeEnabled();

    await expect(loginBtn).toBeVisible();
    await expect(loginBtn).toBeEnabled();
  });

  // 4. Klik Generate OTP, lalu pastikan pop-up / notifikasi atau field OTP muncul
  await test.step('4. Klik Generate OTP dan cek respons/pop-up muncul', async () => {
    // Ganti ke smsOtpBtn.click() jika ingin pakai SMS OTP
    await whatsappOtpBtn.click();

    // Tunggu salah satu muncul: modal pop-up, alert/toast notifikasi, atau field OTP aktif
    const feedback = page
      .locator('.modal, .alert, .toast, [role="dialog"], [role="alert"]')
      .or(otpInput);
    await expect(feedback.first()).toBeVisible();
  });

  // 5. Waiting: tunggu user mengisi OTP secara manual dari Grafana
  await test.step('5. Menunggu user mengisi OTP secara manual (maks. 2 menit)', async () => {
    // Otomatis lanjut begitu field #otp terisi minimal 4 karakter/angka.
    // (Alternatif: pakai `await page.pause();` jika ingin jeda pakai Playwright Inspector)
    await expect(otpInput).toHaveValue(/.{4,}/, { timeout: 120_000 });
  });

  // 6. Setelah OTP terisi, klik Log Masuk
  await test.step('6. Klik Log Masuk', async () => {
    await loginBtn.click();
  });
});
