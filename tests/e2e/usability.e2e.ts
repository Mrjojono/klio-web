import { expect, test, type Page } from '@playwright/test';
import { ACCOUNT } from './account.ts';

/** Erreurs de la politique de sécurité (CSP) vues par le navigateur. */
function cspViolations(page: Page) {
	const seen: string[] = [];
	page.on('console', (m) => m.text().includes('Content Security Policy') && seen.push(m.text()));
	return seen;
}

test('tabs are named after the page, and the menu can be skipped', async ({ page }) => {
	const violations = cspViolations(page);
	await page.goto('/links');
	await expect(page).toHaveTitle('Your links · Klio');
	await page.keyboard.press('Tab');
	await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page.locator('main')).toBeFocused();
	expect(violations).toEqual([]);
});

test('link filters survive a reload', async ({ page }) => {
	await page.goto('/links');
	await page.getByLabel('Search links').fill('spring');
	await expect(page).toHaveURL(/\?q=spring$/);
	await page.reload();
	await expect(page.getByLabel('Search links')).toHaveValue('spring');
});

test('an address typed without https:// is completed, and a long link fits a phone', async ({ page }) => {
	const violations = cspViolations(page);
	await page.goto('/');
	await page.getByLabel('Destination URL').fill(`example.com/${'very-long-path-'.repeat(12)}`);
	await page.getByLabel('Destination URL').press('Enter');
	await expect(page.getByRole('img', { name: /QR/i }).first()).toBeVisible();

	await page.goto('/links');
	await page.setViewportSize({ width: 375, height: 800 });
	await page.getByRole('link', { name: /^\// }).first().click();
	await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
	expect(violations).toEqual([]);
});

test('a forgotten password says what to do when e-mail is off', async ({ page }) => {
	await page.goto('/forgot');
	await expect(page.getByText('This server cannot send e-mails.')).toBeVisible();
});

test('an easy password is refused with the reason, and the list of common words is shown', async ({ page }) => {
	await page.goto('/settings/account');
	await page.getByLabel('Current password').fill(ACCOUNT.password);
	await page.getByLabel('New password').fill('password123456');
	await page.getByRole('button', { name: 'Change password' }).click();
	await expect(page.getByText('This password is too easy to guess')).toBeVisible();
	await page.screenshot({ path: 'test-results/weak-password.png' });

	await page.goto('/security/detection');
	await page.locator('summary', { hasText: 'Common passwords' }).click();
	await expect(page.getByLabel('Common passwords')).toHaveValue(/motdepasse/);
	await page.getByLabel('Common passwords').scrollIntoViewIfNeeded();
	await page.screenshot({ path: 'test-results/common-passwords.png' });
});
