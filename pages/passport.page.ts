import { expect, type Page } from '@playwright/test';
import { LOST_PASSPORT_PATH } from '../data/test-data';
import { requireSuccessfulDocument } from '../utils/network';

const SECTION = 'הנפקת מסמכי נסיעה בעקבות אובדן, גניבה או השחתה';

export class PassportPage {
  constructor(readonly page: Page) {}
  get heading() { return this.page.getByRole('heading', { name: 'הנפקה והארכה של מסמכי נסיעה ישראליים בנציגויות ישראל בחוץ לארץ', exact: true, level: 1 }); }
  get lossSection() { return this.page.getByRole('link', { name: SECTION, exact: true }); }
  get panel() { return this.page.getByRole('tabpanel', { name: SECTION, exact: true }); }
  get consularLink() { return this.panel.getByRole('link', { name: 'לנציגות ישראל הקרובה', exact: true }); }
  get declaration() { return this.panel.getByRole('link', { name: 'הצהרה על אבדן, גנבה או השחתה של דרכון', exact: true }); }
  async open() {
    const response = await this.page.goto(LOST_PASSPORT_PATH, { waitUntil: 'domcontentloaded' });
    await requireSuccessfulDocument(this.page, response);
    await expect(this.page).toHaveURL(/\/service\/issuing_and_extending_travel_documents\/?(?:[?#]|$)/);
    await expect(this.heading).toBeVisible();
    await expect(this.lossSection).toBeVisible();
  }
  async expandLossInstructions() {
    await this.lossSection.click();
    await expect(this.panel).toBeVisible();
    await expect(this.panel.getByRole('heading', { name: 'מסמכים נדרשים', exact: true })).toBeVisible();
    await expect(this.consularLink).toBeVisible();
    await expect(this.declaration).toBeVisible();
  }
}
