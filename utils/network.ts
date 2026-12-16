import type { BrowserContext, Page, Response, TestInfo } from '@playwright/test';

function safeUrl(raw: string): string {
  try {
    const url = new URL(raw);
    return url.origin + url.pathname; // no query, fragment or credentials
  } catch {
    return '[non-URL]';
  }
}

// Diagnostic only. Never retries, bypasses or turns a blocked request into a pass.
export function observeNavigation(context: BrowserContext, testInfo: TestInfo): () => Promise<void> {
  const events: string[] = [];
  const onResponse = (response: Response) => {
    const request = response.request();
    if (request.isNavigationRequest() && request.resourceType() === 'document') {
      events.push(`HTTP ${response.status()} ${safeUrl(response.url())}`);
      if (response.status() >= 400) console.warn(`[navigation] ${events.at(-1)}`);
    }
  };
  const onFailure = (request: import('@playwright/test').Request) => {
    if (request.isNavigationRequest() && request.resourceType() === 'document') {
      events.push(`Navigation failed: ${request.failure()?.errorText ?? 'unknown'} ${safeUrl(request.url())}`);
    }
  };
  context.on('response', onResponse);
  context.on('requestfailed', onFailure);
  return async () => {
    context.off('response', onResponse);
    context.off('requestfailed', onFailure);
    if (events.length && testInfo.status !== testInfo.expectedStatus) {
      await testInfo.attach('document-navigation', { body: events.join('\n'), contentType: 'text/plain' });
    }
  };
}

// Explicit access/HTTP diagnostic for direct page navigation.
export async function requireSuccessfulDocument(page: Page, response: Response | null): Promise<void> {
  const status = response?.status();
  if (status === 403 || status === 429 ||
      await page.getByText(/sorry, you have been blocked/i).first().isVisible()) {
    throw new Error(`ACCESS_BLOCKED: HTTP ${status ?? 'unknown'} at ${safeUrl(page.url())}. Obtain approved automation access; do not bypass.`);
  }
  if (!response?.ok()) {
    throw new Error(`DOCUMENT_FAILED: HTTP ${status ?? 'no response'} at ${safeUrl(page.url())}`);
  }
}
