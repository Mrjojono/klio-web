import { expect, test } from '@playwright/test';
import { ACCOUNT } from './account.ts';

test('landing page, without waiting for the API', async ({ page }) => {
	await page.route((url) => url.pathname.startsWith('/api/'), () => {}); // l'API ne répond jamais
	await page.goto('/');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Short links you can\s+trust/);
	await page.getByRole('link', { name: 'Open console' }).click();
	await expect(page).toHaveURL('/login?next=/dashboard');
});

test('console pages ask to sign in, then come back', async ({ page }) => {
	await page.goto('/links');
	await expect(page).toHaveURL('/login?next=%2Flinks');
	await page.getByLabel('E-mail').fill(ACCOUNT.email);
	await page.getByLabel('Password').fill('not the password');
	await page.getByRole('button', { name: 'Sign in' }).click();
	await expect(page.getByText('Wrong e-mail or password.')).toBeVisible();
	await page.getByLabel('Password').fill(ACCOUNT.password);
	await page.getByRole('button', { name: 'Sign in' }).click();
	await expect(page).toHaveURL('/links');
	await expect(page.getByRole('heading', { name: 'Your links' })).toBeVisible();
});

test('verification form refuses what is not a link', async ({ page }) => {
	await page.goto('/');
	await page.getByLabel('Verify a link').fill('??');
	await page.getByRole('button', { name: 'Verify' }).click();
	await expect(page.getByText('Enter a short link or its code.')).toBeVisible();
});
