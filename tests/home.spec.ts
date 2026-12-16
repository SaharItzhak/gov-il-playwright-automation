import { test, expect } from '../fixtures/test.fixture';

test('TC05 @smoke @severity:high @priority:high essential home page controls are usable', async ({ page, home }) => {
  await test.step('Verify core controls and link destinations', async () => {
    await expect(home.search).toBeEditable();
    await expect(home.servicesMenu).toBeVisible();
    await expect(home.servicesMenu).toBeEnabled();
    const language = home.languageMenu;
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

test('TC09 @severity:high @priority:medium switch the homepage to English', async ({ page, home }) => {
  await test.step('Select English from the language menu', async () => {
    await home.languageMenu.click();
    await expect(home.englishOption).toBeVisible();
    await home.englishOption.click();
  });
  await test.step('Verify translated navigation and usable search', async () => {
    await expect(page).toHaveURL(/\/en\/?(?:[?#].*)?$/);
    await expect(page.getByRole('combobox', { name: 'Search field', exact: true })).toBeEditable();
    await expect(page.getByRole('button', { name: 'Services', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Personal Government area', exact: true })).toBeVisible();
  });
});
