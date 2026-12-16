import { expect, type Page } from '@playwright/test';
import { SPORT_SERVICE, SEARCH_QUERY } from '../data/test-data';

export class HomePage {
  constructor(readonly page: Page) {}
  get languageMenu() { return this.page.getByRole('button', { name: 'בחירת שפה', exact: true }); }
  get englishOption() { return this.page.getByRole('link', { name: 'English', exact: true }); }
  get search() { return this.page.getByRole('combobox', { name: 'שדה חיפוש' }); }
  get suggestions() { return this.page.getByRole('listbox').filter({ hasText: SPORT_SERVICE }); }
  get sportsSuggestion() { return this.suggestions.getByText(SPORT_SERVICE, { exact: true }); }
  get servicesMenu() { return this.page.getByRole('button', { name: 'שירותים', exact: true }); }
  get allServicesLink() { return this.page.getByRole('link', { name: 'לכל השירותים', exact: true }); }
  get clearSearch() { return this.page.getByRole('button', { name: 'יש לנקות שדה חיפוש' }); }
  get ministriesLink() { return this.page.getByRole('link', { name: 'משרדים וגופי ממשל', exact: true }); }
  get loginLink() { return this.page.getByRole('link', { name: 'כניסה לאזור האישי הממשלתי' }); }
  async open() {
    const response = await this.page.goto('/he', { waitUntil: 'domcontentloaded' });
    expect(response?.ok(), `Gov.il home document failed: HTTP ${response?.status() ?? 'no response'} at ${this.page.url()}`).toBeTruthy();
    await expect(this.search).toBeVisible();
  }
  async searchSportsService() {
    await this.search.fill(SEARCH_QUERY);
    await expect(this.sportsSuggestion).toBeVisible();
  }
  async openLogin() {
    await this.loginLink.click();
    // A clean session may show the my.gov.il landing page before identity.
    // Previously visited sessions can redirect directly to login.gov.il.
    const landing = this.page.getByRole('button', { name: /להזדהות וכניסה/ });
    const identityHeading = this.page.getByRole('heading', { name: 'הזדהות וכניסה לשירות מבוקש', level: 1 });
    await expect(landing.or(identityHeading)).toBeVisible({ timeout: 45_000 });
    if (await landing.isVisible()) {
      await landing.click();
    }
    await expect(this.page).toHaveURL(/^https:\/\/login\.gov\.il\//, { timeout: 45_000 });
  }
}
