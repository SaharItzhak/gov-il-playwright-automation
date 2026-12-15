import { expect, type Page } from '@playwright/test';
import { SPORT_SERVICE } from '../data/test-data';

export class ServicePage {
  constructor(readonly page: Page) {}
  get heading() { return this.page.getByRole('heading', { name: SPORT_SERVICE, exact: true, level: 1 }); }
  get description() { return this.page.getByRole('heading', { name: /שירות זה מאפשר לבעלי רישיון לנהיגה ספורטיבית/ }); }
  get renewalLink() { return this.page.getByRole('link', { name: 'לחידוש הרישיון', exact: true }); }
  async expectSportsService() {
    await expect(this.page).toHaveURL(/\/service\/sport_driving_license_renewal_application(?:[?#]|$)/);
    await expect(this.heading).toBeVisible();
    await expect(this.description).toBeVisible();
    await expect(this.renewalLink).toBeVisible();
    await expect(this.renewalLink).toHaveAttribute('href', /^https:\/\/dxforms\.most\.gov\.il\//);
  }
}
