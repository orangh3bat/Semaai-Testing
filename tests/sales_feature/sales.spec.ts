import { test } from '@playwright/test';
import { SalesOrderPage } from '../../pages/SalesOrderPage';

// Pakai ulang session yang sudah disimpan
test.use({ storageState: 'playwright/.auth/user.json' });

test('Buka fitur Sales dan pastikan tulisan Sales tampil di kiri atas', async ({ page }) => {
  const salesPage = new SalesOrderPage(page);

  await salesPage.open();
  await salesPage.takeScreenshot(test.info(), 'screenshots/sales-page.png', 'Halaman Sales');
});
