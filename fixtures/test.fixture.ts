import { test as base } from '@playwright/test';
import { HomePage } from '../pages/home.page';
import { attachNavigationDiagnostics } from '../utils/network';

// Built-in page/context fixtures isolate browser state for each test.
export const test = base.extend<{ home: HomePage }>({
  home: async ({ page }, use) => {
    attachNavigationDiagnostics(page);
    const home = new HomePage(page);
    await test.step('Open Gov.il home page', () => home.open());
    await use(home);
  },
});

export { expect } from '@playwright/test';
