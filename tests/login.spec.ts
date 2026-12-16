import { test, expect } from '../fixtures/test.fixture';
import { LoginPage } from '../pages/login.page';
import { SHORT_IDS, INVALID_CHECKSUM_ID } from '../data/test-data';

test('TC02 @smoke @severity:critical @priority:high personal area redirects to the national identity form', async ({ page, home }) => {
  await test.step('Navigate via MyGov to the identity service', () => home.openLogin());
  await test.step('Verify controls and prevent an empty submission', async () => {
    const login = new LoginPage(page);
    await login.expectForm();
    await expect(login.password).toHaveValue('');
    await expect(login.submit).toBeDisabled();
  });
});

test('TC04 @severity:medium @priority:medium short and checksum-invalid national IDs are rejected without submitting credentials', async ({ page, home }) => {
  const login = new LoginPage(page);
  await home.openLogin();
  await login.expectForm();
  // Reuse the isolated form for below-boundary inputs and a checksum-invalid value.
  for (const syntheticInput of SHORT_IDS) {
    await test.step(`Validate an ID with ${syntheticInput.length} digit(s)`, async () => {
      await login.identity.fill(syntheticInput);
      await expect(login.identity).toHaveValue(syntheticInput);
      await login.identity.press('Tab');
      await expect(login.shortIdError).toBeVisible();
      await expect(login.submit).toBeDisabled();
    });
  }
  await test.step('Reject a nine-digit ID with an invalid checksum', async () => {
    await login.identity.fill(INVALID_CHECKSUM_ID);
    await expect(login.identity).toHaveValue(INVALID_CHECKSUM_ID);
    await login.identity.press('Tab');
    await expect(login.shortIdError).toBeHidden();
    await expect(login.invalidIdError).toBeVisible();
    await expect(login.submit).toBeDisabled();
  });
  // The error is evidence of client validation; a disabled button alone is not
  // proof of ID validation when the password is also empty.
});

// Explicit planned scenario: no account, no approved MFA or test environment.
test.skip('TC07 @blocked @severity:critical @priority:high successful identity authentication', {
  annotation: {
    type: 'blocked',
    description: 'Requires an authorized test identity, a designated environment and approved MFA. See REASONING.md.',
  },
}, async () => {
  // Planned steps: authenticate with the dedicated identity, complete approved MFA,
  // then assert the correct authenticated account and personal area.
  // Never submit credentials in this public production suite.
});
