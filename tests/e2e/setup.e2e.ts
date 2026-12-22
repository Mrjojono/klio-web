import { expect, test as setup } from '@playwright/test';
import { ACCOUNT, ADMIN_KEY, run } from './account.ts';

setup('new account, then a stored session', async ({ page }) => {
	// Base vide : premier compte du serveur (clé admin). Sinon : inscription, avec un workspace neuf.
	const { setupRequired } = await (await page.request.get('/api/auth/session')).json();
	await page.goto(setupRequired ? '/login' : '/signup');
	await page.getByLabel('Your name').fill(ACCOUNT.name);
	await page.getByLabel('E-mail').fill(ACCOUNT.email);
	await page.getByLabel('Password').fill(ACCOUNT.password);
	if (setupRequired) await page.getByLabel('Admin API key').fill(ADMIN_KEY);
	else await page.getByLabel('Workspace name').fill(`E2E ${run}`);
	await page.getByRole('button', { name: 'Create account' }).click();
	await expect(page).toHaveURL(setupRequired ? '/' : '/dashboard');
	await page.context().storageState({ path: 'test-results/session.json' });
});
