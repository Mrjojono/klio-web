import { expect, test } from '@playwright/test';
import { ACCOUNT, run } from './account.ts';

const email = `guest-${run}@e2e.example`;

test('invite, send again, join with the new link only', async ({ page, browser }) => {
	await page.goto('/settings/members');
	await page.getByLabel('E-mail').fill(email);
	await page.getByRole('button', { name: 'Send invitation' }).click();
	// Aucun serveur d'envoi pendant les tests : la console le dit et donne le lien.
	await expect(page.getByText('No e-mail was sent')).toBeVisible();
	const link = page.locator('code');
	const first = (await link.textContent())!;

	const row = page.getByRole('row').filter({ hasText: email });
	await row.getByRole('button', { name: 'Send again' }).click();
	await expect(link).not.toHaveText(first);
	const second = (await link.textContent())!;
	await expect(row).toHaveCount(1);

	const guest = await (await browser.newContext({ storageState: { cookies: [], origins: [] } })).newPage();
	const join = async (url: string) => {
		await guest.goto(url);
		await guest.getByLabel('Your name').fill('E2E Guest');
		await guest.getByLabel('Password').fill(ACCOUNT.password);
		await guest.getByRole('button', { name: 'Join' }).click();
	};
	await join(first);
	await expect(guest.getByText('This invitation has expired or was already used.')).toBeVisible();
	await join(second);
	await expect(guest).not.toHaveURL(/invite/);
	await guest.context().close();

	await page.reload();
	await expect(page.getByText('E2E Guest')).toBeVisible();
	await expect(page.getByText('Pending invitations')).toHaveCount(0);
});

test('an invitation sent by e-mail says so', async ({ page }) => {
	await page.route('**/api/workspace/invitations', async (route) => {
		if (route.request().method() !== 'POST') return route.continue();
		const res = await route.fetch();
		await route.fulfill({ response: res, json: { ...(await res.json()), emailed: true } });
	});
	await page.goto('/settings/members');
	await page.getByLabel('E-mail').fill(`mailed-${run}@e2e.example`);
	await page.getByRole('button', { name: 'Send invitation' }).click();
	await expect(page.getByText('Invitation sent')).toBeVisible();
	await page.screenshot({ path: 'test-results/invitation.png', fullPage: true });
	await page.getByRole('button', { name: 'Revoke' }).click();
	await expect(page.getByText('Pending invitations')).toHaveCount(0);
});
