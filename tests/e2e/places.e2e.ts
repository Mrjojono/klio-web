import { expect, test } from '@playwright/test';

const run = process.env.E2E_RUN;

test('QR places: add, correct, one QR code per place, print sheet', async ({ page, context }) => {
	const [market, shop] = [`Kara market ${run}`, `Lomé shop ${run}`];
	await context.grantPermissions(['geolocation']);
	await context.setGeolocation({ latitude: 6.1375, longitude: 1.2123, accuracy: 12 });
	await page.goto('/places');
	await expect(page.getByText('Nothing to compare yet.')).toBeVisible();

	const add = page.getByRole('button', { name: 'Add place' });
	await page.getByLabel('Place', { exact: true }).fill(market);
	await page.getByLabel('Position').fill('Kara');
	await expect(page.getByText('Write it as latitude, longitude')).toBeVisible();
	await expect(add).toBeDisabled();
	await page.getByLabel('Position').fill('9.5511, 1.1861');
	await add.click();
	await expect(page.getByRole('row', { name: new RegExp(market) })).toContainText('9.5511, 1.1861');

	await page.getByLabel('Place', { exact: true }).fill(shop);
	await page.getByRole('button', { name: 'Use my position' }).click();
	await expect(page.getByText('within about 12 m')).toBeVisible();
	await expect(page.getByLabel('Position')).toHaveValue('6.1375, 1.2123');
	await add.click();
	const row = page.getByRole('row', { name: new RegExp(shop) });
	await expect(row).toBeVisible();

	// Un nom déjà pris se dit.
	await page.getByLabel('Place', { exact: true }).fill(shop);
	await page.getByLabel('Position').fill('1, 1');
	await add.click();
	await expect(page.getByText(/already/i)).toBeVisible();

	await row.getByRole('button', { name: 'Edit' }).click();
	const form = page.locator('table form');
	await form.getByLabel('Position').fill('6.14, 1.22');
	await form.getByRole('button', { name: 'Save' }).click();
	await expect(row).toContainText('6.14, 1.22');

	const create = page.getByRole('button', { name: /^Create .* QR code|^Select places/ });
	await expect(create).toBeDisabled();
	await page.getByRole('checkbox', { name: `Select ${market}` }).check();
	await page.getByRole('checkbox', { name: `Select ${shop}` }).check();
	await page.getByLabel('Destination of the QR codes').fill('example.com/offer');
	await page.screenshot({ path: 'test-results/places.png', fullPage: true });
	await create.click();

	await expect(page).toHaveURL(/\/places\/sheet\?codes=/);
	const cards = page.getByRole('main').getByRole('listitem');
	await expect(cards).toHaveCount(2);
	await expect(cards.first()).toContainText(market);
	const images = cards.getByRole('img');
	await expect.poll(() => images.evaluateAll((all) => all.every((i) => (i as HTMLImageElement).naturalWidth > 100))).toBe(true);
	expect(new Set(await images.evaluateAll((all) => all.map((i) => (i as HTMLImageElement).src))).size).toBe(2);
	await page.emulateMedia({ media: 'print' });
	await expect(page.getByRole('button', { name: 'Print or save as PDF' })).toBeHidden();
	await page.screenshot({ path: 'test-results/places-sheet.png', fullPage: true });
	await page.emulateMedia({ media: 'screen' });
	await page.getByRole('checkbox', { name: 'Show place names' }).click();
	await expect(page.getByText(market)).toHaveCount(0);

	await page.goto('/places');
	await row.getByRole('link').first().click();
	await expect(page).toHaveURL(/\/links\?qrPlaceId=/);
	await expect(page.getByText(`QR place: ${shop}`)).toBeVisible();
	await page.goto('/places');
	await row.getByRole('link').last().click();
	await expect(page.getByRole('button', { name: `Remove filter QR place: ${shop}` })).toBeVisible();

	await page.goto('/analytics/map');
	await expect(page.getByRole('checkbox', { name: 'QR places' })).toBeChecked();
	await expect(page.getByRole('region', { name: /^Map of clicks/ })).toHaveAttribute('aria-busy', 'false', { timeout: 15_000 });
	await page.waitForTimeout(800);
	await page.screenshot({ path: 'test-results/places-map.png' });

	await page.goto('/places');
	page.on('dialog', (d) => d.accept());
	await row.getByRole('button', { name: 'Delete' }).click();
	await expect(row).toHaveCount(0);
});

test('accuracy of each database, with a warning when few scans', async ({ page }) => {
	const of = (source: string, network: string, clicks: number, medianKm: number) => ({ source, network, clicks, medianKm, p90Km: medianKm * 2, within50Km: 0.42 });
	await page.route((u) => u.pathname === '/api/qr-places/accuracy', (r) =>
		r.fulfill({ json: { sources: ['dbip', 'geolite2'], items: [of('dbip', 'all', 120, 178), of('geolite2', 'all', 118, 6.4), of('combined', 'all', 120, 40), of('dbip', 'mobile', 4, 312)] } })
	);
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/places');
	const table = page.getByRole('table', { name: 'Accuracy by database' });
	await expect(table.getByRole('row', { name: /GeoLite2/ })).toContainText('6.4 km');
	await expect(table.getByRole('row', { name: /combined/ })).toContainText('42');
	await expect(page.getByText('Fewer than 30 scans')).toHaveCount(0);
	await expect(page.getByRole('link', { name: 'maxmind.com' })).toBeVisible();
	await page.screenshot({ path: 'test-results/places-accuracy.png', fullPage: true });
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
	await page.getByRole('combobox', { name: 'Network' }).click();
	await page.getByRole('option', { name: 'Mobile networks' }).click();
	await expect(page.getByText('Fewer than 30 scans')).toBeVisible();
	await expect(table.getByRole('row')).toHaveCount(2);
});
