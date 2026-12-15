import { test, expect } from '../fixtures/test.fixture';

test('TC05 @smoke @P1 essential home page controls are usable', async ({ page, home }) => {
  await test.step('Verify core controls and link destinations', async () => {
    await expect(home.search).toBeEditable();
    await expect(home.servicesMenu).toBeVisible();
    await expect(home.servicesMenu).toBeEnabled();
    const language = page.getByRole('button', { name: 'בחירת שפה', exact: true });
    await expect(language).toBeVisible();
    await expect(language).toBeEnabled();
    await expect(home.ministriesLink).toBeVisible();
    await expect(home.ministriesLink).toHaveAttribute('href', /\/departments\/govil-landing-page/);
    await expect(home.loginLink).toBeVisible();
    await expect(home.loginLink).toHaveAttribute('href', 'https://my.gov.il/');
    await expect(page.getByRole('link', { name: 'קבלת קהל', exact: true })).toBeVisible();
  });
  await test.step('Open the services menu and verify a meaningful option', async () => {
    await home.servicesMenu.click();
    await expect(home.allServicesLink).toBeVisible();
    await expect(home.allServicesLink).toHaveAttribute('href', /\/he\/services/);
  });
});
