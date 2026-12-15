import { test, expect } from '../fixtures/test.fixture';
import { ServicePage } from '../pages/service.page';
import { SPORT_MINISTRY, SEARCH_QUERY } from '../data/test-data';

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
