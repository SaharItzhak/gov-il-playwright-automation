import { test, expect } from '@playwright/test';
import { HomePage, ServicePage, DepartmentsPage, LoginPage, SPORT_MINISTRY, SEARCH_QUERY, SPORT_SERVICE } from '../pages/gov-pages';

test('TC01 @smoke @P0 search a public service and open the correct result', async ({ page }) => {
  const home = new HomePage(page);
  await home.open();
  await home.searchSportsService();
  await expect(home.suggestions).toContainText(SPORT_MINISTRY);
  await home.sportsSuggestion.click();
  await new ServicePage(page).expectSportsService();
});

test('TC02 @smoke @P0 personal area redirects to the national identity form', async ({ page }) => {
  const home = new HomePage(page);
  await home.open();
  await home.openLogin();
  await new LoginPage(page).expectForm();
});

test('TC03 @P1 filter the government directory and open the culture ministry', async ({ page }) => {
  const home = new HomePage(page);
  const departments = new DepartmentsPage(page);
  await home.open();
  await home.ministriesLink.click();
  await departments.expectList();
  // Verify the excluded item actually exists before applying the filter.
  await expect(departments.healthMinistry).toBeVisible();
  await departments.search.fill(SPORT_MINISTRY);
  await expect(departments.cultureMinistry).toBeVisible();
  await expect(departments.healthMinistry).toHaveCount(0);
  await departments.cultureMinistry.click();
  await departments.expectCultureMinistry();
});

test('TC04 @P1 short national ID is rejected without submitting credentials', async ({ page }) => {
  const home = new HomePage(page);
  const login = new LoginPage(page);
  await home.open();
  await home.openLogin();
  await login.expectForm();
  await login.identity.fill('123');
  await login.identity.press('Tab');
  await expect(login.shortIdError).toBeVisible();
  await expect(login.submit).toBeDisabled();
});

test('TC05 @smoke @P1 essential home page controls are usable', async ({ page }) => {
  const home = new HomePage(page);
  await home.open();
  await expect(home.search).toBeEditable();
  for (const name of ['שירותים', 'בחירת שפה']) {
    const button = page.getByRole('button', { name, exact: true });
    await expect(button).toBeVisible();
    await expect(button).toBeEnabled();
  }
  await expect(home.ministriesLink).toBeVisible();
  await expect(home.ministriesLink).toHaveAttribute('href', /\/departments\/govil-landing-page/);
  await expect(home.loginLink).toBeVisible();
  await expect(home.loginLink).toHaveAttribute('href', 'https://my.gov.il/');
  await expect(page.getByRole('link', { name: 'קבלת קהל', exact: true })).toBeVisible();
});

test('TC06 @P2 clear search and search again', async ({ page }) => {
  const home = new HomePage(page);
  await home.open();
  await home.searchSportsService();
  await expect(home.search).toHaveValue(SEARCH_QUERY);
  await home.clearSearch.click();
  await expect(home.search).toHaveValue('');
  // A recent-history list may remain; only the query suggestions must disappear.
  await expect(home.suggestions.getByText(SPORT_SERVICE, { exact: true })).toBeHidden();
  await home.searchSportsService();
  await expect(home.sportsSuggestion).toBeVisible();
});
