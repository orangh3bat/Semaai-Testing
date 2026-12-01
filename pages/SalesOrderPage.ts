import { Locator, Page, TestInfo, expect } from '@playwright/test';

/** Page Object untuk fitur Sales & Form Create Order (Cart) di Odoo. */
export class SalesOrderPage {
  readonly page: Page;
  readonly appSwitcherBtn: Locator;
  readonly salesMenuBtn: Locator;
  readonly menuBrand: Locator;
  readonly contentArea: Locator;
  readonly createBtn: Locator;
  readonly formView: Locator;
  readonly activeStatusBtn: Locator;

  // Field Header Form
  readonly customerInput: Locator;
  readonly invoiceAddressInput: Locator;
  readonly deliveryAddressInput: Locator;
  readonly pricelistInput: Locator;
  readonly expirationInput: Locator;
  readonly deliveryMethodInput: Locator;

  // Order Lines (Produk)
  readonly addProductLink: Locator;
  readonly activeProductRow: Locator;
  readonly productInput: Locator;
  readonly descriptionInput: Locator;
  readonly quantityInput: Locator;
  readonly unitPriceInput: Locator;

  constructor(page: Page) {
    this.page = page;
    this.appSwitcherBtn = page.locator('.o_menu_apps a.full');
    this.salesMenuBtn = page.locator('.o_menu_apps a.o_app', { hasText: 'Sales' });
    this.menuBrand = page.locator('.o_menu_brand');
    this.contentArea = page.locator('.o_content');
    this.createBtn = page.locator('button.o_list_button_add');
    this.formView = page.locator('.o_form_view');
    this.activeStatusBtn = page.locator('.o_statusbar_status button[aria-checked="true"]');

    // Field Header
    this.customerInput = this.formView.locator('[name="partner_id"] input');
    this.invoiceAddressInput = this.formView.locator('[name="partner_invoice_id"] input');
    this.deliveryAddressInput = this.formView.locator('[name="partner_shipping_id"] input');
    this.pricelistInput = this.formView.locator('[name="pricelist_id"] input');
    this.expirationInput = this.formView.locator('[name="validity_date"] input');
    this.deliveryMethodInput = this.formView.locator('[name="carrier_id"] input');

    // Order Lines
    this.addProductLink = page.locator('.o_field_x2many_list_row_add a', { hasText: /add a product/i }).first();
    this.activeProductRow = page.locator('.o_data_row.o_selected_row');
    this.productInput = this.activeProductRow.locator('[name="product_id"] input');
    this.descriptionInput = this.activeProductRow.locator('textarea[name="name"]');
    this.quantityInput = this.activeProductRow.locator('input[name="product_uom_qty"]');
    this.unitPriceInput = this.activeProductRow.locator('input[name="price_unit"]');
  }

  /** Membuka modul Sales dari App Switcher dan memvalidasi tulisan "Sales". */
  async open() {
    await this.page.goto('https://preprod-toko.semaai.com/web', { waitUntil: 'domcontentloaded' });
    await this.appSwitcherBtn.click();
    await this.salesMenuBtn.click();
    await expect(this.menuBrand).toHaveText('Sales');
    await this.contentArea.waitFor({ state: 'visible' });
  }

  /** Memastikan tombol Create bisa diklik. */
  async verifyCreateButtonClickable() {
    await expect(this.createBtn).toBeVisible();
    await expect(this.createBtn).toBeEnabled();
  }

  /** Klik tombol Create dan tunggu form muncul. */
  async clickCreate() {
    await this.createBtn.click();
    await expect(this.formView).toBeVisible({ timeout: 15_000 });
  }

  /** Memastikan statusbar sedang aktif di tahap tertentu (default: Cart). */
  async verifyStatus(expectedStatus = 'Cart') {
    await expect(this.activeStatusBtn).toHaveText(expectedStatus);
  }

  /** Memastikan 6 field header form bisa diisi. */
  async verifyHeaderFieldsEditable() {
    await expect(this.customerInput).toBeEditable();
    await expect(this.invoiceAddressInput).toBeEditable();
    await expect(this.deliveryAddressInput).toBeEditable();
    await expect(this.pricelistInput).toBeEditable();
    await expect(this.expirationInput).toBeEditable();
    await expect(this.deliveryMethodInput).toBeEditable();
  }

  /** Klik tombol "Add a product" pada Order Lines. */
  async clickAddProduct() {
    await expect(this.addProductLink).toBeVisible();
    await this.addProductLink.click();
  }

  /** Memastikan 4 field baris produk bisa diisi. */
  async verifyProductLineFieldsEditable() {
    await expect(this.activeProductRow).toBeVisible();
    await expect(this.productInput).toBeEditable();
    await expect(this.descriptionInput).toBeEditable();
    await expect(this.quantityInput).toBeEditable();
    await expect(this.unitPriceInput).toBeEditable();
  }

  /** Mengisi Customer dari autocomplete dan memvalidasi alamat & pricelist ikut terisi. */
  async selectCustomerAndVerifyAutoFill(customerName: string, expectedPricelist = /public pricelist/i) {
    await this.customerInput.fill(customerName);
    await this.page
      .locator('ul.ui-autocomplete li.ui-menu-item a', { hasText: new RegExp(customerName, 'i') })
      .first()
      .waitFor({ state: 'visible' });
    await this.customerInput.press('Enter');

    const nameRegex = new RegExp(customerName, 'i');
    await expect(this.customerInput).toHaveValue(nameRegex);
    await expect(this.invoiceAddressInput).toHaveValue(nameRegex);
    await expect(this.deliveryAddressInput).toHaveValue(nameRegex);
    await expect(this.pricelistInput).toHaveValue(expectedPricelist);
  }

  /** Mengambil screenshot halaman dan melampirkannya ke HTML Report. */
  async takeScreenshot(testInfo: TestInfo, filePath: string, attachTitle: string) {
    const screenshot = await this.page.screenshot({ path: filePath, fullPage: true });
    await testInfo.attach(attachTitle, {
      body: screenshot,
      contentType: 'image/png',
    });
  }
}
