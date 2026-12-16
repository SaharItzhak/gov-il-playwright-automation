import { expect, type Page } from '@playwright/test';

export class LoginPage {
  constructor(readonly page: Page) {}
  get heading() { return this.page.getByRole('heading', { name: 'הזדהות וכניסה לשירות מבוקש', level: 1 }); }
  get identity() { return this.page.getByRole('textbox', { name: 'מספר זהות בן 9 ספרות (כולל ספרת ביקורת)' }); }
  get password() { return this.page.getByLabel('סיסמה', { exact: true }); }
  get submit() { return this.page.getByRole('button', { name: 'כניסה', exact: true }); }
  get shortIdError() { return this.page.getByText('המספר קצר מדי, בתעודת זהות יש 9 ספרות', { exact: true }); }
  get invalidIdError() { return this.page.getByText('מספר הזהות לא תקין, כדאי לנסות שוב', { exact: true }); }
  async expectForm() {
    await expect(this.heading).toBeVisible();
    await expect(this.identity).toBeEditable();
    await expect(this.password).toBeEditable();
    await expect(this.submit).toBeVisible();
  }
}
