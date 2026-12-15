import { test as base, expect } from '@playwright/test';
import {
  HomePage, ServicePage, DepartmentsPage, LoginPage,
  SPORT_MINISTRY, SEARCH_QUERY,
} from '../pages/gov-pages';

// Each test receives its own Playwright page/context. The fixture opens a fresh
// home page and logs failed document responses without exposing query strings.
const test = base.extend<{ home: HomePage }>({
  home: async ({ page }, use) => {
    page.on('response', response => {
      if (response.request().isNavigationRequest() &&
          response.request().resourceType() === 'document' && response.status() >= 400) {
        const url = new URL(response.url());
        console.warn(`[navigation] HTTP ${response.status()} ${url.origin}${url.pathname}`);
      }
    });
    const home = new HomePage(page);
    await test.step('Open Gov.il home page', () => home.open());
    await use(home);
  },
});

test('TC01 @smoke @P0 search a public service and open the correct result', async ({ page, home }) => {
  await test.step('Find the ministry-specific service in suggestions', async () => {
    await home.searchSportsService();
    await expect(home.suggestions).toContainText(SPORT_MINISTRY);
    await home.sportsSuggestion.click();
  });
  await test.step('Verify destination, content and renewal link', async () => {
    await new ServicePage(page).expectSportsService();
  });
});

test('TC02 @smoke @P0 personal area redirects to the national identity form', async ({ page, home }) => {
  await test.step('Navigate via MyGov to the identity service', () => home.openLogin());
  await test.step('Verify controls and prevent an empty submission', async () => {
    const login = new LoginPage(page);
    await login.expectForm();
    await expect(login.password).toHaveValue('');
    await expect(login.submit).toBeDisabled();
  });
});

test('TC03 @P1 filter the government directory and open the culture ministry', async ({ page, home }) => {
  const departments = new DepartmentsPage(page);
  await home.ministriesLink.click();
  await departments.expectList();
  await test.step('Filter the directory and exclude an unrelated ministry', async () => {
    await expect(departments.healthMinistry).toBeVisible();
    await departments.search.fill(SPORT_MINISTRY);
    await expect(departments.cultureMinistry).toBeVisible();
    await expect(departments.healthMinistry).toHaveCount(0);
  });
  await test.step('Open and verify the selected ministry', async () => {
    await departments.cultureMinistry.click();
    await departments.expectCultureMinistry();
  });
});

test('TC04 @P1 short national IDs are rejected without submitting credentials', async ({ page, home }) => {
  const login = new LoginPage(page);
  await home.openLogin();
  await login.expectForm();
  // Below-boundary values only: no real 9-digit identity number or password.
  for (const syntheticInput of ['1', '123', '12345678']) {
    await test.step(`Validate an ID with ${syntheticInput.length} digit(s)`, async () => {
      await login.identity.fill(syntheticInput);
      await login.identity.press('Tab');
      await expect(login.shortIdError).toBeVisible();
      await expect(login.submit).toBeDisabled();
    });
  }
  // The error is evidence of client validation; a disabled button alone is not
  // proof of ID validation when the password is also empty.
});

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

test('TC06 @P2 clear search and search again', async ({ home }) => {
  await home.searchSportsService();
  await expect(home.search).toHaveValue(SEARCH_QUERY);
  await test.step('Clear the query and remove stale suggestions', async () => {
    await home.clearSearch.click();
    await expect(home.search).toHaveValue('');
    // A recent-history list may remain; the query suggestion must disappear.
    await expect(home.sportsSuggestion).toBeHidden();
  });
  await test.step('Search again successfully', () => home.searchSportsService());
});

// TC07 (successful authentication) is intentionally NOT an executable test.
// See REASONING.md: authorization/test identity/MFA prerequisites are missing.

test('TC08 @P1 directory search with no matches recovers when cleared', async ({ page, home }) => {
  const departments = new DepartmentsPage(page);
  await home.ministriesLink.click();
  await departments.expectList();
  await expect(departments.cultureMinistry).toBeVisible();
  await test.step('Search for a nonexistent government body', async () => {
    await departments.search.fill('zzqv-test-no-ministry-7219');
    await expect(departments.resultHeadings).toHaveCount(0);
    await expect(departments.cultureMinistry).toHaveCount(0);
  });
  await test.step('Clear the filter and recover the directory', async () => {
    await departments.search.fill('');
    await expect(departments.search).toHaveValue('');
    await expect(departments.cultureMinistry).toBeVisible();
    await expect(departments.healthMinistry).toBeVisible();
  });
});
