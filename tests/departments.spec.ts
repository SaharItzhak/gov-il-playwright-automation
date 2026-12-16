import { test, expect } from '../fixtures/test.fixture';
import { DepartmentsPage } from '../pages/departments.page';
import { SPORT_MINISTRY, MISSING_MINISTRY } from '../data/test-data';

test('TC03 @severity:high @priority:high filter the government directory and open the culture ministry', async ({ page, home }) => {
  const departments = new DepartmentsPage(page);
  await home.ministriesLink.click();
  await departments.expectList();
  await test.step('Filter the directory and exclude an unrelated ministry', async () => {
    await expect(departments.healthMinistry).toBeVisible();
    await departments.search.fill(SPORT_MINISTRY);
    await expect(departments.search).toHaveValue(SPORT_MINISTRY);
    await expect(departments.cultureMinistry).toBeVisible();
    await expect(departments.healthMinistry).toHaveCount(0);
  });
  await test.step('Open and verify the selected ministry', async () => {
    await departments.cultureMinistry.click();
    await departments.expectCultureMinistry();
  });
});

test('TC08 @severity:medium @priority:medium directory search with no matches recovers when cleared', async ({ page, home }) => {
  const departments = new DepartmentsPage(page);
  await home.ministriesLink.click();
  await departments.expectList();
  await expect(departments.cultureMinistry).toBeVisible();
  await test.step('Search for a nonexistent government body', async () => {
    await departments.search.fill(MISSING_MINISTRY);
    await expect(departments.search).toHaveValue(MISSING_MINISTRY);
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
