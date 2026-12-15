import { expect, type Page } from '@playwright/test';
import { SPORT_MINISTRY } from '../data/test-data';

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
