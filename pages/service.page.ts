import { expect, type Page } from '@playwright/test';
import { TAX_PATH, TAX_SERVICE } from '../data/test-data';
import { requireSuccessfulDocument } from '../utils/network';

export class ServicePage {
  constructor(readonly page: Page) {}
  get heading() { return this.page.getByRole('heading', { name: TAX_SERVICE, exact: true, level: 1 }); }
  get description() { return this.page.getByRole('heading', { name: /שירות זה מאפשר לשכירים או לבעלי עסק זעיר לבצע תיאום מס/ }); }
  // The service page contains duplicate CTAs; the first is the primary action.
  get taxLink() { return this.page.getByRole('link', { name: 'לעריכת תיאום מס', exact: true }).first(); }
  async openTaxService() {
    const response = await this.page.goto(TAX_PATH, { waitUntil: 'domcontentloaded' });
    await requireSuccessfulDocument(this.page, response);
    await this.expectTaxService();
  }
  async expectTaxService() {
    await expect(this.page).toHaveURL(/\/service\/tax-coordination-online\/?(?:[?#]|$)/);
    await expect(this.heading).toBeVisible();
    await expect(this.description).toBeVisible();
    await expect(this.page.getByRole('heading', { name: 'רשות המסים בישראל', exact: true })).toBeVisible();
    await expect(this.taxLink).toBeVisible();
    await expect(this.taxLink).toHaveAttribute('href', /^https:\/\/secapp\.taxes\.gov\.il\/shTeumMas\/?$/i);
  }
  async openTaxIdentity(): Promise<Page> {
    const [popup] = await Promise.all([this.page.waitForEvent('popup'), this.taxLink.click()]);
    return popup;
  }
}
