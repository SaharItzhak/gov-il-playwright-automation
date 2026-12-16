import { test, expect } from '../fixtures/test.fixture';
import { LoginPage } from '../pages/login.page';
import { SHORT_IDS, INVALID_CHECKSUM_ID } from '../data/test-data';

test('TC02 @smoke @P0 personal area redirects to the national identity form', async ({ page, home }) => {
  await test.step('Navigate via MyGov to the identity service', () => home.openLogin());
  await test.step('Verify controls and prevent an empty submission', async () => {
    const login = new LoginPage(page);
    await login.expectForm();
    await expect(login.password).toHaveValue('');
    await expect(login.submit).toBeDisabled();
  });
});

test('TC04 @P1 short and checksum-invalid national IDs are rejected without submitting credentials', async ({ page, home }) => {
  const login = new LoginPage(page);
  await home.openLogin();
  await login.expectForm();
  // Reuse the isolated form for below-boundary inputs and a checksum-invalid value.
  for (const syntheticInput of SHORT_IDS) {
    await test.step(`Validate an ID with ${syntheticInput.length} digit(s)`, async () => {
      await login.identity.fill(syntheticInput);
      await login.identity.press('Tab');
      await expect(login.shortIdError).toBeVisible();
      await expect(login.submit).toBeDisabled();
    });
  }
  await test.step('Reject a nine-digit ID with an invalid checksum', async () => {
    await login.identity.fill(INVALID_CHECKSUM_ID);
    await login.identity.press('Tab');
    await expect(login.shortIdError).toBeHidden();
    await expect(login.invalidIdError).toBeVisible();
    await expect(login.submit).toBeDisabled();
  });
  // The error is evidence of client validation; a disabled button alone is not
  // proof of ID validation when the password is also empty.
});

// TC07: successful authentication is a documented blocked scenario (REASONING.md).
