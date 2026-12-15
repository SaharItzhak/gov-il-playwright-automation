import { expect, type Page } from '@playwright/test';

export const SPORT_SERVICE = 'חידוש רישיון נהיגה ספורטיבית';
export const SPORT_MINISTRY = 'משרד התרבות והספורט';
export const SEARCH_QUERY = 'חידוש רישיון נהיגה';

export class HomePage {
  constructor(readonly page: Page) {}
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

export class DepartmentsPage {
  constructor(readonly page: Page) {}
  get search() { return this.page.getByRole('searchbox', { name: 'חיפוש גופי ממשל' }); }
  get cultureMinistry() { return this.page.getByRole('link', { name: SPORT_MINISTRY, exact: true }); }
  get resultHeadings() { return this.page.getByRole('article').getByRole('heading', { level: 3 }); }
  get healthMinistry() { return this.page.getByRole('link', { name: 'משרד הבריאות', exact: true }); }
  async expectList() {
    await expect(this.page).toHaveURL(/\/departments\/govil-landing-page(?:[?#]|$)/);
    await expect(this.page.getByRole('heading', { name: 'משרדים וגופי ממשל', level: 1 })).toBeVisible();
    await expect(this.search).toBeVisible();
  }
  async expectCultureMinistry() {
    await expect(this.page).toHaveURL(/\/departments\/ministry_of_culture_and_sport(?:[?#]|$)/);
    await expect(this.page.getByRole('heading', { name: SPORT_MINISTRY, level: 1, exact: true })).toBeVisible();
  }
}

export class LoginPage {
  constructor(readonly page: Page) {}
  get heading() { return this.page.getByRole('heading', { name: 'הזדהות וכניסה לשירות מבוקש', level: 1 }); }
  get identity() { return this.page.getByRole('textbox', { name: 'מספר זהות בן 9 ספרות (כולל ספרת ביקורת)' }); }
  get password() { return this.page.getByLabel('סיסמה', { exact: true }); }
  get submit() { return this.page.getByRole('button', { name: 'כניסה', exact: true }); }
  get shortIdError() { return this.page.getByText('המספר קצר מדי, בתעודת זהות יש 9 ספרות', { exact: true }); }
  async expectForm() {
    await expect(this.heading).toBeVisible();
    await expect(this.identity).toBeEditable();
    await expect(this.password).toBeEditable();
    await expect(this.submit).toBeVisible();
  }
}
