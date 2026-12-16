import { test as base } from '@playwright/test';
import { HomePage } from '../pages/home.page';
import { observeNavigation } from '../utils/network';

// Per-test BrowserContext; monitor every page/popup, without shared mutable state.
export const test = base.extend<{ home: HomePage; navigationDiagnostics: void }>({
  navigationDiagnostics: [async ({ context }, use, testInfo) => {
    const dispose = observeNavigation(context, testInfo);
    try {
      await use();
    } finally {
      await dispose();
    }
  }, { auto: true }],
  home: async ({ page }, use) => {
    const home = new HomePage(page);
    await test.step('Open Gov.il home page', () => home.open());
    await use(home);
  },
});

export { expect } from '@playwright/test';
