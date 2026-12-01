import { test } from '@playwright/test';
import { SalesOrderPage } from '../../pages/SalesOrderPage';

// Pakai ulang session yang sudah disimpan
test.use({ storageState: 'playwright/.auth/user.json' });

test('Checking form Create Order di Sales', async ({ page }) => {
  const salesPage = new SalesOrderPage(page);

  await test.step('1. Buka halaman Sales', async () => {
    await salesPage.open();
  });

  await test.step('2. Pastikan tombol Create clickable', async () => {
    await salesPage.verifyCreateButtonClickable();
  });

  await test.step('3. Klik tombol Create', async () => {
    await salesPage.clickCreate();
  });

  await test.step('4. Pastikan status di Cart lalu screenshot halaman form Create', async () => {
    await salesPage.verifyStatus('Cart');
    await salesPage.takeScreenshot(test.info(), 'screenshots/sales-create-page.png', 'Halaman Create Sales');
  });

  await test.step('5. Cek field header form bisa diisi', async () => {
    await salesPage.verifyHeaderFieldsEditable();
  });

  await test.step('6. Klik tombol Add a product', async () => {
    await salesPage.clickAddProduct();
  });

  await test.step('7. Cek field baris produk bisa diisi', async () => {
    await salesPage.verifyProductLineFieldsEditable();
  });

  await test.step('8. Isi Customer willem dan cek auto-fill alamat & pricelist', async () => {
    await salesPage.selectCustomerAndVerifyAutoFill('willem', /public pricelist/i);
    await salesPage.takeScreenshot(test.info(), 'screenshots/sales-create-filled.png', 'Form Create Sales Terisi');
  });

  // Uncomment baris di bawah jika ingin menahan browser tetap terbuka saat debugging (--headed):
  // await page.pause();
});
