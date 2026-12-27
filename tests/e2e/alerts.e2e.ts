import { expect, test } from '@playwright/test';

test('click alert settings are saved', async ({ page }) => {
	await page.goto('/alerts');
	await expect(page.getByText('Nothing to review')).toBeVisible();
	await page.getByLabel('Minimum clicks in 10 minutes').fill('250');
	await page.getByRole('button', { name: 'Save alerts' }).click();
	await expect(page.getByText('Saved.')).toBeVisible();
	await page.reload();
	await expect(page.getByLabel('Minimum clicks in 10 minutes')).toHaveValue('250');
	await expect(page.getByLabel('Times the usual traffic')).toHaveValue('10');
});

/** La détection est testée dans le backend : ici, seulement l'affichage et la revue. */
test('a spike shows on the dashboard, then is reviewed', async ({ page }) => {
	const id = crypto.randomUUID();
	let reviewedAt: string | null = null;
	const spike = () => ({
		id, reviewedAt, link: { code: 'promo', title: 'Winter promo', targetUrl: 'https://example.com' },
		startedAt: new Date().toISOString(), lastSeenAt: new Date().toISOString(), endedAt: null,
		peakClicks: 1200, peakBotClicks: 300, usualClicks: 4.2, topCountry: 'France', topReferer: 'news.example', topNetwork: null
	});
	await page.route((u) => u.pathname === '/api/click-spikes', (r) => r.fulfill({ json: { items: reviewedAt ? [] : [spike()], nextCursor: null } }));
	await page.route(`**/api/click-spikes/${id}/review`, (r) => {
		reviewedAt = new Date().toISOString();
		return r.fulfill({ json: spike() });
	});

	await page.goto('/dashboard');
	await expect(page.getByText('Unusual clicks on /promo')).toBeVisible();
	await page.getByRole('link', { name: 'Review click alerts' }).click();
	const row = page.getByRole('row').filter({ hasText: '/promo' });
	await expect(row).toContainText('1,200 clicks');
	await expect(row).toContainText('25%');
	await expect(row).toContainText('France · news.example');
	await page.screenshot({ path: 'test-results/alerts.png', fullPage: true });
	await row.getByRole('button', { name: 'Mark as reviewed' }).click();
	await expect(page.getByText('Nothing to review')).toBeVisible();
});

test('webhooks: failing ones are listed, and the alert threshold is saved', async ({ page }) => {
	// La détection est testée dans le backend (pas de worker ici) : on vérifie l'écran.
	await page.route((u) => u.pathname === '/api/webhooks/outages', (route) =>
		route.fulfill({ json: { items: [{ id: 'o1', linkId: 'l1', code: 'promo', startedAt: '2026-01-10T10:00:00.000Z', failedCount: 7, lastStatusCode: 500, lastError: 'HTTP 500' }] } })
	);
	await page.goto('/webhooks');
	await expect(page.getByText('A webhook is failing')).toBeVisible();
	await expect(page.getByText(/7 failures in a row/)).toContainText('HTTP 500');

	const threshold = page.getByLabel('Failures in a row');
	await expect(threshold).toHaveValue('5');
	await threshold.fill('3');
	await page.getByRole('button', { name: 'Save alerts' }).click();
	await expect(page.getByText('Saved.')).toBeVisible();
	await page.reload();
	await expect(threshold).toHaveValue('3');
});

test('workspace webhooks: add, show the secret once, turn off, delete', async ({ page }) => {
	await page.goto('/webhooks');
	// Adresse IP : pas de résolution DNS, donc aucun appel vers l'extérieur.
	await page.getByLabel('Endpoint URL').fill('https://93.184.215.14/hooks/klio-e2e');
	await page.getByRole('button', { name: 'Add webhook' }).click();
	await expect(page.getByText('Signing secret, shown only once')).toBeVisible();
	const row = page.getByRole('listitem').filter({ hasText: 'hooks/klio-e2e' });
	await expect(row).toContainText('Conversion');
	await row.getByRole('button', { name: 'Turn off' }).click();
	await expect(row.getByRole('button', { name: 'Turn on' })).toBeVisible();
	await page.reload();
	await expect(page.getByText('Signing secret, shown only once')).toHaveCount(0);
	page.on('dialog', (d) => d.accept());
	await row.getByRole('button', { name: 'Delete' }).click();
	await expect(row).toHaveCount(0);
});
