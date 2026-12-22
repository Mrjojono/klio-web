import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { run } from './account.ts';

/** Les preuves sont testées dans le backend (sans worker ici, rien n'est ancré) : on vérifie l'écran. */
test('evidence report of a real link, downloaded and printable', async ({ page }) => {
	const code = `proof-${run}`;
	await page.goto('/');
	await page.getByLabel('Destination URL').fill('https://example.com/evidence');
	await page.getByLabel('Custom alias (optional)').fill(code);
	await page.getByRole('button', { name: 'Shorten link' }).click();
	await page.getByRole('link', { name: 'View details' }).click();
	await page.getByRole('link', { name: 'Evidence report' }).click();

	await expect(page.getByRole('heading', { name: 'Evidence report' })).toBeVisible();
	await expect(page.getByText('Nothing is sealed yet')).toBeVisible();
	await expect(page.getByRole('row').filter({ hasText: 'Created' })).toContainText('Not sealed yet');
	await page.screenshot({ path: 'test-results/evidence.png', fullPage: true });

	const download = page.waitForEvent('download');
	await page.getByRole('button', { name: 'Download report file' }).click();
	const file = await download;
	expect(file.suggestedFilename()).toMatch(new RegExp(`^klio-evidence-${code}-\\d{4}-\\d\\d-\\d\\d\\.json$`));
	const report = JSON.parse(await readFile(await file.path(), 'utf8'));
	expect(report).toMatchObject({ format: 'klio-evidence/v1', link: { code } });

	await page.emulateMedia({ media: 'print' });
	await expect(page.getByRole('button', { name: 'Print or save as PDF' })).toBeHidden();
	await expect(page.getByRole('link', { name: 'Dashboard' })).toBeHidden();
	await page.screenshot({ path: 'test-results/evidence-print.png', fullPage: true });
});

test('an altered record is said so, a published batch is linked', async ({ page }) => {
	const click = (clickId: string, verdict: string) => ({ clickId, linkCode: 'promo', clickedAtMs: Date.UTC(2026, 0, 10), ipHash: null, countryCode: 'TG', destinationUrl: 'https://example.com/a', isBot: false, verdict, inclusion: { anchorId: 'a', leaf: `0x${'ab'.repeat(32)}`, leafIndex: 0, proof: [] } });
	let altered = 1;
	await page.route((u) => u.pathname.endsWith('/evidence') && u.pathname.startsWith('/api/'), (route) =>
		route.fulfill({
			json: {
				format: 'klio-evidence/v1', generatedAt: '2026-01-11T00:00:00.000Z',
				link: { code: 'promo', title: null, targetUrl: 'https://example.com/a', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
				period: { from: '2026-01-01T00:00:00.000Z', to: '2026-01-11T00:00:00.000Z' }, registry: { chainId: 8453, contractAddress: '0x1' },
				summary: { clicks: 2, truncated: false, history: 0, intact: 2 - altered, altered, pending: 0, batches: 1, batchesOnChain: 1 },
				anchors: [{ id: 'a', merkleRoot: `0x${'cd'.repeat(32)}`, leafCount: 2, createdAt: '2026-01-10T01:00:00.000Z', explorerUrl: 'https://explorer.example/tx/1', batchIntact: true, onChain: true }],
				clicks: [click('one', 'intact'), click('two', altered ? 'altered' : 'intact')], history: []
			}
		})
	);
	await page.goto('/links/promo/evidence');
	await expect(page.getByRole('alert').filter({ hasText: 'Some records do not match their proof' })).toBeVisible();
	await expect(page.getByRole('row').filter({ hasText: 'Altered' })).toHaveCount(1);
	await expect(page.getByRole('link', { name: 'Published' })).toHaveAttribute('href', 'https://explorer.example/tx/1');
	await page.screenshot({ path: 'test-results/evidence-altered.png', fullPage: true });
	altered = 0;
	await page.reload();
	await expect(page.getByText('Every sealed record is intact and published on a blockchain')).toBeVisible();
	await page.setViewportSize({ width: 390, height: 844 });
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
