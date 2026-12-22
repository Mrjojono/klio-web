import { expect, test, type APIRequestContext, type Page } from '@playwright/test';
import { ACCOUNT, run } from './account.ts';

/** Ce que le backend refuse à un VIEWER ne doit pas lui être proposé. */
const WRITE = /^(Create|New campaign|Bulk create|Re-?scan|Disable|Enable|Delete|Rename|Edit|Mark as|Add|Remove|Save|Launch|End|Retry|Dismiss|Block link|Send test|Invite|Revoke)/;
const code = `read-${run}`;

async function post(api: APIRequestContext, url: string, data: object, method = 'POST') {
	const res = await api.fetch(url, { method, data, headers: { 'x-requested-with': 'klio-web' } });
	expect(res.ok(), `${method} ${url}: ${res.status()} ${await res.text()}`).toBe(true);
	return res.json();
}

/** Pages remplies par le propriétaire du workspace. */
async function seed(api: APIRequestContext) {
	const link = await post(api, '/api/links', { targetUrl: 'https://example.com/read', alias: code, title: 'Read me' });
	await post(api, `/api/links/${code}`, { routing: { rules: [{ url: 'https://example.com/fr', countries: ['FR'] }], variants: [{ url: 'https://example.com/a', weight: 50 }, { url: 'https://example.com/b', weight: 50 }] } }, 'PATCH');
	await post(api, '/api/folders', { name: `Shared ${run}` });
	const campaign = await post(api, '/api/marketing-campaigns', { name: `Season ${run}` });
	await post(api, `/api/marketing-campaigns/${campaign.id}/links`, { add: [link.code] });
	return campaign.id as string;
}

async function joinAsViewer(owner: APIRequestContext, page: Page) {
	const email = `viewer-${run}@e2e.example`;
	const { token } = await post(owner, '/api/workspace/invitations', { email, role: 'VIEWER' });
	await post(page.request, '/api/auth/invitations/accept', { token, name: 'E2E Viewer', password: ACCOUNT.password });
}

test('a viewer reads everything and is offered no write action', async ({ browser, request }) => {
	const campaign = await seed(request);
	const context = await browser.newContext({ storageState: { cookies: [], origins: [] } });
	const page = await context.newPage();
	await joinAsViewer(request, page);
	const refused: string[] = [];
	page.on('response', (r) => { if (r.status() === 403) refused.push(r.url()); });

	const pages: [path: string, shown: string][] = [
		['/dashboard', 'Top links'],
		['/links', code],
		[`/links/${code}`, 'Read-only: your role in this workspace is Viewer.'],
		['/links/folders', `Shared ${run}`],
		['/marketing', `Season ${run}`],
		[`/marketing/${campaign}`, `Season ${run}`],
		['/campaigns', 'No campaign yet'],
		['/webhooks', 'Success rate'],
		['/alerts', 'Only admins change these settings.'],
		['/security/reports', 'No open reports']
	];
	for (const [path, shown] of pages) {
		await page.goto(path);
		await expect(page.getByText(shown).first(), path).toBeVisible();
		await page.waitForLoadState('networkidle');
		await expect(page.locator('main').getByRole('button', { name: WRITE }), path).toHaveCount(0);
		await expect(page.getByRole('link', { name: WRITE }), path).toHaveCount(0);
	}

	await page.goto(`/links/${code}`);
	await expect(page.getByLabel('Title')).toBeDisabled();
	await expect(page.getByLabel('Title')).toHaveValue('Read me');
	for (const box of await page.locator('main form').getByRole('combobox').all()) await expect(box).toBeDisabled();

	for (const path of ['/', '/links/bulk', '/campaigns/new', '/security/check']) {
		await page.goto(path);
		await expect(page.getByText('Read-only access'), path).toBeVisible();
		await expect(page.locator('form'), path).toHaveCount(0);
	}
	expect(refused).toEqual([]);
	await page.goto(`/links/${code}`);
	await expect(page.getByLabel('Title')).toBeVisible();
	await page.waitForLoadState('networkidle');
	await page.screenshot({ path: 'test-results/viewer-link.png', fullPage: true });
	await context.close();
});
