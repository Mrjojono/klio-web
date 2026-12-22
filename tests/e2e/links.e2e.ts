import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { run } from './account.ts';

const row = (page: Page, text: string) => page.getByRole('row').filter({ hasText: text });

async function createLink(page: Page, code: string, url = 'https://example.com/page') {
	await page.goto('/');
	await page.getByLabel('Destination URL').fill(url);
	await page.getByLabel('Custom alias (optional)').fill(code);
	await page.getByRole('button', { name: 'Shorten link' }).click();
}

test('create, edit, history, disable, delete', async ({ page }) => {
	const code = `life-${run}`;
	await createLink(page, code);
	await expect(page.getByText('Your link is ready')).toBeVisible();
	await page.getByRole('link', { name: 'View details' }).click();

	await page.getByLabel('Title').fill('Spring sale');
	await page.getByLabel('Max clicks').fill('5');
	await page.getByRole('button', { name: 'Save changes' }).click();
	await expect(page.getByRole('button', { name: 'Saved' })).toBeVisible();
	await page.reload();
	await expect(page.getByLabel('Title')).toHaveValue('Spring sale');
	await expect(page.getByText('5 clicks left')).toBeVisible();
	await expect(page.getByRole('listitem').filter({ hasText: 'none → Spring sale' }).last()).toBeVisible();

	await page.getByRole('button', { name: 'Disable' }).click();
	await expect(page.getByRole('button', { name: 'Enable' })).toBeVisible();

	page.on('dialog', (d) => d.accept());
	await page.getByRole('button', { name: 'Delete', exact: true }).click();
	await expect(page).toHaveURL('/links');
	await page.goto(`/links/${code}`);
	await expect(page.getByText('Link not found', { exact: true })).toBeVisible();
});

test('a dangerous destination is refused', async ({ page }) => {
	await createLink(page, `bad-${run}`, `http://paypal-secure-login.account-verify-${run}.xyz`);
	await expect(page.getByText('This destination looks dangerous')).toBeVisible();
});

test('folder, CSV import, filters, CSV export', async ({ page }) => {
	const folder = `Folder ${run}`;
	await page.goto('/links/folders');
	await page.getByLabel('New folder').fill(folder);
	await page.getByRole('button', { name: 'Create folder' }).click();
	await expect(page.getByRole('link', { name: folder })).toBeVisible();

	await page.goto('/links/bulk');
	const csv = `url,alias,title,tags\nhttps://example.com/a,csv1-${run},"One, two",tag-${run}|x\nhttps://example.com/b,csv2-${run},,\nnot a url,,,\n`;
	await page.locator('input[type=file]').setInputFiles({ name: 'links.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) });
	await expect(page.getByText('2 links ready')).toBeVisible();
	await page.getByRole('combobox', { name: 'Folder' }).click();
	await page.getByRole('option', { name: folder }).click();
	await page.getByRole('button', { name: 'Create 2 links' }).click();
	await expect(page.getByText('2 of 2 created')).toBeVisible();

	await page.goto('/links/folders');
	await page.getByRole('link', { name: folder }).click();
	await expect(row(page, `csv1-${run}`)).toBeVisible();
	await expect(row(page, `csv2-${run}`)).toBeVisible();
	await page.getByRole('button', { name: `tag-${run}` }).click();
	await expect(row(page, `csv2-${run}`)).toBeHidden();
	await expect(row(page, `csv1-${run}`)).toBeVisible();

	const download = page.waitForEvent('download');
	await page.getByRole('link', { name: 'Export CSV' }).click();
	const exported = await readFile(await (await download).path(), 'utf8');
	expect(exported).toContain(`csv1-${run}`);
	expect(exported).not.toContain(`csv2-${run}`);
});

test('marketing campaign counts the clicks of its links', async ({ page, playwright }) => {
	const code = `camp-${run}`;
	await createLink(page, code);
	const short = await page.getByRole('link', { name: new RegExp(code) }).getAttribute('href');

	await page.goto('/marketing');
	await page.getByLabel('New campaign').fill(`Campaign ${run}`);
	await page.getByRole('button', { name: 'Create', exact: true }).click();
	await expect(page.getByRole('heading', { name: `Campaign ${run}` })).toBeVisible();
	await page.getByLabel('Add links').fill(code);
	await page.getByRole('button', { name: 'Add', exact: true }).click();
	await expect(page.getByText('No clicks on these links in this period.')).toBeVisible();

	const visitor = await playwright.request.newContext({ userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36' });
	expect((await visitor.get(short!, { maxRedirects: 0 })).status()).toBe(302);
	await visitor.dispose();

	await page.reload();
	await expect(row(page, `/${code}`).getByRole('cell', { name: '1', exact: true }).first()).toBeVisible();
});

for (const [path, heading] of [
	['/dashboard', null],
	['/analytics', 'Analytics'],
	['/security/policy', 'Protection policy'],
	['/security/detection', 'Detection rules'],
	['/webhooks', 'Webhooks'],
	['/audit', 'Audit log'],
	['/settings/domains', 'Domains'],
	['/settings/members', 'Members']
] as const) {
	test(`page ${path} loads without error`, async ({ page }) => {
		const errors: string[] = [];
		page.on('pageerror', (e) => errors.push(e.message));
		page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
		await page.goto(path);
		await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading ?? /./);
		await page.waitForLoadState('load');
		await page.waitForTimeout(500);
		expect(errors).toEqual([]);
	});
}
