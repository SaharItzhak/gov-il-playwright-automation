import type { Page } from '@playwright/test';

// Report failed document navigations without logging URL query strings.
export function attachNavigationDiagnostics(page: Page): void {
  page.on('response', response => {
    if (response.request().isNavigationRequest() &&
        response.request().resourceType() === 'document' && response.status() >= 400) {
      const url = new URL(response.url());
      console.warn(`[navigation] HTTP ${response.status()} ${url.origin}${url.pathname}`);
    }
  });
}
