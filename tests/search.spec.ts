import { test, expect } from '../fixtures/test.fixture';
import { ServicePage } from '../pages/service.page';
import { SEARCH_QUERY } from '../data/test-data';

test('TC01 @smoke @severity:high @priority:high search a public service and open the correct result', async ({ page, home }) => {
  await test.step('Find the exact service in suggestions', async () => {
    await home.searchTaxService();
    await home.taxSuggestion.click();
  });
  await test.step('Verify destination, content and tax service link', async () => {
    await new ServicePage(page).expectTaxService();
  });
});

test('TC06 @severity:medium @priority:medium clear search and search again', async ({ home }) => {
  await home.searchTaxService();
  await expect(home.search).toHaveValue(SEARCH_QUERY);
  await test.step('Clear the query and remove stale suggestions', async () => {
    await home.clearSearch.click();
    await expect(home.search).toHaveValue('');
    // History may legitimately show the same title; only live results must disappear.
    await expect(home.suggestions).toBeHidden();
  });
  await test.step('Search again successfully', () => home.searchTaxService());
});
