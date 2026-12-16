import { test, expect } from '../fixtures/test.fixture';
import { ServicePage } from '../pages/service.page';
import { PassportPage } from '../pages/passport.page';
import { attachNavigationDiagnostics } from '../utils/network';

test('TC10 @severity:high @priority:high direct entry to urgent lost-passport guidance', async ({ page }) => {
  attachNavigationDiagnostics(page);
  const passport = new PassportPage(page);
  await test.step('Open the public service directly and show loss instructions', async () => {
    await passport.open();
    await passport.expandLossInstructions();
  });
  await test.step('Verify consular contact and declaration links are usable', async () => {
    const href = await passport.consularLink.getAttribute('href');
    expect(href, 'Consular directory link must have a destination').toBeTruthy();
    const url = new URL(href!, page.url());
    expect(url.origin).toBe('https://www.gov.il');
    expect(url.pathname.toLowerCase()).toBe('/he/departments/dynamiccollectors/israeli-consular-services');
    // Observed on 2026-12-16: the href contains a repeated absolute URL.
    // Keep this a failing assertion until corrected; do not hide a suspected defect.
    expect(href, 'Consular directory link must not contain a duplicated URL').not.toMatch(/https?:\/\/.*https?:\/\//i);
    await expect(passport.declaration).toHaveAttribute('href', /\.pdf(?:[?#]|$)/i);
  });
});

test('TC11 @smoke @severity:high @priority:high tax service opens its own identity form', async ({ page }) => {
  attachNavigationDiagnostics(page);
  const service = new ServicePage(page);
  await test.step('Open the public tax service directly', () => service.openTaxService());
  await test.step('Follow the primary CTA and verify the new tab', async () => {
    const popup = await service.openTaxIdentity();
    try {
      await expect(popup).toHaveURL(/^https:\/\/secapp\.taxes\.gov\.il\/taxes-login\/login\/general(?:[?#]|$)/i);
      await expect(popup.getByRole('heading', { name: 'כניסה לשירותי הדיגיטל של רשות המסים', exact: true })).toBeVisible();
      await expect(popup.getByRole('textbox', { name: 'מספר זהות', exact: true })).toBeEditable();
      await expect(popup.getByRole('textbox', { name: 'קוד משתמש קבוע', exact: true })).toBeEditable();
      await expect(popup.getByRole('button', { name: 'המשך', exact: true })).toBeVisible();
    } finally {
      await popup.close();
    }
  });
  // No credentials, registration, tax information or submission.
});
