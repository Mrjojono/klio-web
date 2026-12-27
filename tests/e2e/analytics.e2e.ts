import { expect, test, type Page } from '@playwright/test';

/** Le calcul est testé dans le backend (sans worker ici, aucun clic n'est enregistré) : on vérifie l'écran. */
const CLICKS = [
	...Array(60).fill({ country: 'France', device: 'mobile', refererHost: 'news.example', utmCampaign: 'winter' }),
	...Array(25).fill({ country: 'France', device: 'desktop', refererHost: 'unknown', utmCampaign: 'unknown' }),
	...Array(15).fill({ country: 'Togo', device: 'mobile', refererHost: 'unknown', utmCampaign: 'unknown' })
] as Record<string, string>[];
const DIMENSIONS = ['country', 'city', 'region', 'browser', 'os', 'device', 'refererHost', 'variant', 'language', 'asOrg', 'network', 'utmSource', 'utmMedium', 'utmCampaign', 'cityRisk'];

const PLACES: Record<string, object> = {
	France: { countryCode: 'FR', country: 'France', city: null, latitude: null, longitude: null },
	Togo: { countryCode: 'TG', country: 'Togo', city: '<b>Lomé</b>', latitude: 6.1, longitude: 1.2 }
};

async function fakeClicks(page: Page) {
	await page.route((u) => u.pathname === '/api/analytics/places', (route) => {
		const only = new URL(route.request().url()).searchParams.get('country');
		const places = Object.entries(PLACES).filter(([c]) => !only || c === only).map(([c, p]) => ({ ...p, clicks: CLICKS.filter((k) => k.country === c).length }));
		return route.fulfill({ json: { places, located: places.reduce((n, p) => n + p.clicks, 0), unlocated: 3, hasMore: false, sources: ['dbip'] } });
	});
	await page.route((u) => u.pathname === '/api/overview', (route) => {
		const q = new URL(route.request().url()).searchParams;
		const kept = CLICKS.filter((c) => DIMENSIONS.every((d) => !q.get(d) || (c[d] ?? 'unknown') === q.get(d)));
		const count = (d: string) => {
			const n = new Map<string, number>();
			for (const c of kept) n.set(c[d] ?? 'unknown', (n.get(c[d] ?? 'unknown') ?? 0) + 1);
			return [...n].map(([value, clicks]) => ({ value, clicks })).sort((a, b) => b.clicks - a.clicks);
		};
		const series = (offset: number, scale: number) =>
			Array.from({ length: 8 }, (_, i) => {
				const clicks = Math.round((kept.length * scale * (i + 1)) / 36);
				return { bucket: new Date(Date.UTC(2026, 0, 10 + offset + i)).toISOString(), clicks, uniqueVisitors: Math.round(clicks * 0.8) };
			});
		return route.fulfill({
			json: {
				range: { from: '2026-01-10T00:00:00.000Z', to: '2026-01-18T00:00:00.000Z', includeBots: false, interval: 'day', timeZone: 'UTC' },
				source: 'events',
				summary: { clicks: kept.length, uniqueVisitors: 80, uniqueVisitorsEstimated: false, botClicks: 20, firstClickAt: null, lastClickAt: null },
				previous: { clicks: kept.length / 2, uniqueVisitors: 100 },
				timeseries: series(0, 1),
				previousTimeseries: series(-8, 0.5),
				links: { total: 1, active: 1, disabled: 0, expired: 0, blocked: 0 },
				topLinks: [{ linkId: '7d0c1c52-6b6e-4b0e-9d0a-0d8f6b1f2a11', code: 'promo', targetUrl: 'https://example.com', clicks: kept.length, uniqueVisitors: 80 }],
				breakdowns: Object.fromEntries(DIMENSIONS.map((d) => [d, count(d)]))
			}
		});
	});
}

test('clicking rows filters the whole page, and the address keeps the filters', async ({ page }) => {
	await fakeClicks(page);
	await page.goto('/analytics');
	const clicks = page.getByRole('button', { name: /^Clicks/ });
	await expect(clicks).toContainText('100');
	await expect(clicks).toContainText('+100%');
	await page.screenshot({ path: 'test-results/analytics.png', fullPage: true });

	await page.getByRole('region', { name: 'Locations' }).getByRole('button', { name: /^France/ }).click();
	await expect(clicks).toContainText('85');
	await page.getByRole('button', { name: /^mobile/ }).click();
	await expect(clicks).toContainText('60');
	await expect(page).toHaveURL(/country=France/);
	await expect(page).toHaveURL(/device=mobile/);

	await page.reload();
	await expect(clicks).toContainText('60');
	await page.getByRole('region', { name: 'Sources' }).getByRole('button', { name: 'Campaign' }).click();
	await expect(page.getByRole('button', { name: /^winter/ })).toContainText('100.0%');
	await expect(page.getByRole('region', { name: 'Sources' }).getByRole('link', { name: 'Export CSV' })).toHaveAttribute('href', /dimension=utmCampaign/);

	await page.getByRole('button', { name: 'Filter by /promo' }).click();
	await expect(page.getByRole('button', { name: 'Remove filter Link: /promo' })).toBeVisible();
	await page.goBack();
	await expect(page.getByRole('button', { name: /Remove filter Link/ })).toHaveCount(0);
	await page.getByRole('button', { name: 'Remove filter Country: France' }).click();
	await expect(clicks).toContainText('75');
});

/** La carte est un canevas WebGL : la bulle ouverte depuis la liste donne le point à cliquer. */
async function clickUnderTooltip(page: Page) {
	const tip = page.locator('.maplibregl-popup');
	const box = (await tip.boundingBox())!;
	expect(await tip.getAttribute('class')).toContain('maplibregl-popup-anchor-bottom');
	await page.mouse.click(box.x + box.width / 2, box.y + box.height + 10);
}

test('map: nothing from outside, countries then cities, from the list or the map', async ({ page }) => {
	const external: string[] = [];
	const problems: string[] = [];
	page.on('request', (r) => { if (!['127.0.0.1', ''].includes(new URL(r.url()).hostname)) external.push(r.url()); });
	page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
	await fakeClicks(page);
	await page.goto('/analytics');
	const map = page.getByRole('region', { name: /^Map of clicks/ });
	await expect(map).toHaveAttribute('aria-busy', 'false', { timeout: 15_000 });
	await expect(page.getByText('3 clicks have no known location.')).toBeVisible();
	await expect(page.getByText('15% of these clicks are located to a city.')).toBeVisible();
	const countries = page.getByRole('list', { name: 'Countries by clicks' });
	await expect(countries.getByRole('button')).toHaveText([/France\s*85/, /Togo\s*15/]);
	const tip = page.locator('.maplibregl-popup');
	await map.scrollIntoViewIfNeeded();
	await countries.getByRole('button', { name: /Togo/ }).hover();
	await expect(tip).toContainText('Togo15 clicks');
	await page.screenshot({ path: 'test-results/analytics-map.png' });
	await clickUnderTooltip(page);
	await expect(page).toHaveURL(/country=Togo/);

	const cities = page.getByRole('list', { name: 'Cities by clicks' });
	const lome = cities.getByRole('button', { name: /Lomé/ });
	await page.waitForTimeout(2_500); // fin du déplacement de la carte
	await lome.hover();
	await expect(tip).toContainText('<b>Lomé</b>, Togo');
	await page.screenshot({ path: 'test-results/analytics-map-country.png' });
	await clickUnderTooltip(page);
	await expect(page).toHaveURL(/city=/);
	await page.getByRole('button', { name: 'Whole world' }).click();
	await expect(page).not.toHaveURL(/country=|city=/);
	await expect(countries.getByRole('button')).toHaveCount(2);
	expect(external).toEqual([]);
	expect(problems).toEqual([]);
});

test('unusual clicks are marked on the chart', async ({ page }) => {
	await fakeClicks(page);
	const asked: URLSearchParams[] = [];
	await page.route((u) => u.pathname === '/api/click-spikes', (r) => {
		asked.push(new URL(r.request().url()).searchParams);
		const spike = { id: crypto.randomUUID(), link: { code: 'promo', title: null, targetUrl: 'https://example.com' }, startedAt: '2026-01-17T09:00:00.000Z', lastSeenAt: '2026-01-17T10:00:00.000Z', endedAt: null, peakClicks: 1200, peakBotClicks: 300, usualClicks: 4, topCountry: null, topReferer: null, topNetwork: null, reviewedAt: null };
		return r.fulfill({ json: { items: [spike], nextCursor: null } });
	});
	await page.goto('/analytics');
	const chart = page.getByRole('application');
	await expect(chart.locator('.mark')).toHaveCount(1);
	await expect(page.getByRole('link', { name: 'Unusual clicks' })).toHaveAttribute('href', '/alerts');
	await chart.focus();
	await page.keyboard.press('ArrowLeft');
	await expect(chart).toContainText('/promo: 1,200 clicks in 10 min');
	await expect(chart).toHaveAttribute('aria-label', /Unusual clicks on \/promo/);
	await page.screenshot({ path: 'test-results/analytics-spikes.png' });
	expect(asked[0]!.get('from')).toBeTruthy();
});

test('live clicks light up on the map, only when asked, with the page filters', async ({ page }) => {
	await fakeClicks(page);
	const asked: URLSearchParams[] = [];
	const click = (id: string, city: string | null, position: object | null) =>
		`event: click\ndata: ${JSON.stringify({ type: 'click', linkId: 'l', code: 'promo', position, click: { id, country: 'Togo', countryCode: 'TG', city } })}\n\n`;
	await page.route((u) => u.pathname === '/api/events', (r) => {
		asked.push(new URL(r.request().url()).searchParams);
		return r.fulfill({ contentType: 'text/event-stream', body: `retry: 60000\n\n${click('a', null, null)}${click('b', 'Lomé', { latitude: 6.1, longitude: 1.2 })}` });
	});
	await page.goto('/analytics?country=Togo');
	const map = page.getByRole('region', { name: /^Map of clicks/ });
	await expect(map).toHaveAttribute('aria-busy', 'false', { timeout: 15_000 });
	expect(asked).toHaveLength(0);
	await page.getByRole('checkbox', { name: 'Live clicks' }).click();
	await expect(map.locator('.pulse')).toHaveCount(2);
	await expect(page.getByText('2 new clicks, not yet in the figures. Latest: Lomé, Togo on /promo')).toBeVisible();
	await map.scrollIntoViewIfNeeded();
	await page.screenshot({ path: 'test-results/analytics-live.png' });
	expect(asked[0]!.get('country')).toBe('Togo');
	expect(asked[0]!.get('includeBots')).toBe('false');
	await expect(map.locator('.pulse')).toHaveCount(0, { timeout: 8_000 });

	// Une période passée ne reçoit plus de clics.
	await page.goto('/analytics?from=2026-01-10&to=2026-01-12');
	await expect(map).toBeVisible();
	await expect(page.getByRole('checkbox', { name: 'Live clicks' })).toHaveCount(0);
});

test('the live stream answers with the page filters on the real server', async ({ page }) => {
	await page.goto('/analytics?country=Togo');
	const answer = page.waitForResponse((r) => r.url().includes('/api/events?'));
	await page.getByRole('checkbox', { name: 'Live clicks' }).click();
	expect((await answer).status()).toBe(200);
	await expect(page.getByText('Live: new clicks light up on the map as they happen.')).toBeVisible();
});

test('conversions: sources that sell, a click filters, every value on its own page', async ({ page }) => {
	await page.goto('/analytics');
	await expect(page.getByText('No conversions in this period.')).toBeVisible();

	const none = { leads: 0, sales: 0, custom: 0, revenue: [] };
	const items = [
		{ value: 'news.example', clicks: 60, leads: 4, sales: 3, custom: 0, revenue: [{ currency: 'EUR', amount: 14970 }, { currency: 'USD', amount: 500 }] },
		{ ...none, value: 'unknown', clicks: 1, sales: 2 }
	];
	await page.route((u) => u.pathname === '/api/analytics/conversions', (route) => {
		const dimension = new URL(route.request().url()).searchParams.get('dimension');
		return route.fulfill({ json: { dimension, totals: { leads: 4, sales: 5, custom: 0, revenue: items[0]!.revenue }, items, hasMore: false } });
	});
	await fakeClicks(page);
	await page.reload();
	const news = page.getByRole('row').filter({ hasText: 'news.example' });
	await expect(news).toContainText('5.0%');
	await expect(news).toContainText('€149.70 · $5.00');
	// Plus de ventes que de clics dans la période : pas de taux trompeur.
	await expect(page.getByRole('row').filter({ hasText: 'Unknown' })).toContainText('—');
	await page.screenshot({ path: 'test-results/analytics-conversions.png', fullPage: true });

	await page.getByRole('group', { name: 'Conversions by' }).getByRole('button', { name: 'Campaign' }).click();
	const card = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Conversions' }) });
	await expect(card.getByRole('link', { name: 'See all' })).toHaveAttribute('href', /conversions\/utmCampaign/);
	await card.getByRole('link', { name: 'See all' }).click();
	await expect(page.getByRole('heading', { name: 'Conversions · UTM campaigns' })).toBeVisible();
	await page.getByRole('link', { name: 'news.example' }).click();
	await expect(page).toHaveURL(/\/analytics\?utmCampaign=news.example/);
});

test('chart: metric switch, tooltip by mouse and keyboard', async ({ page }) => {
	await fakeClicks(page);
	await page.goto('/analytics');
	await page.getByRole('button', { name: /^Visitors/ }).click();
	const chart = page.getByRole('application');
	await chart.hover();
	await expect(chart).toContainText('visitors');
	await page.screenshot({ path: 'test-results/analytics-tooltip.png' });
	await page.mouse.move(0, 0);
	await chart.focus();
	await page.keyboard.press('ArrowLeft');
	await expect(chart).toHaveAttribute('aria-label', /^Sat, Jan 17: 18 visitors, previous period 9$/);
});

test('custom dates are sent to the real server', async ({ page }) => {
	await page.goto('/analytics');
	await page.getByRole('combobox', { name: 'Period' }).click();
	await page.getByRole('option', { name: 'Custom dates' }).click();
	await page.getByLabel('From', { exact: true }).fill('2026-01-10');
	await page.getByLabel('To', { exact: true }).fill('2026-01-12');
	const answer = page.waitForResponse((r) => r.url().includes('/api/overview?') && r.url().includes('to='));
	await page.getByRole('button', { name: 'Apply' }).click();
	expect((await answer).status()).toBe(200);
	await expect(page).toHaveURL(/from=2026-01-10&to=2026-01-12/);
	await expect(page.getByText('Top links · Jan 10, 2026 – Jan 12, 2026')).toBeVisible();
	await expect(page.getByText('No clicks in this period.').first()).toBeVisible();
	await page.getByRole('region', { name: 'Locations' }).getByRole('button', { name: 'Cities' }).click();
	await expect(page.getByText('No cities known for these clicks.')).toBeVisible();
});

test('phone width: nothing overflows', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await fakeClicks(page);
	await page.goto('/analytics?country=France');
	await expect(page.getByRole('button', { name: 'Remove filter Country: France' })).toBeVisible();
	await expect(page.getByRole('region', { name: /^Map of clicks/ })).toHaveAttribute('aria-busy', 'false', { timeout: 15_000 });
	await page.screenshot({ path: 'test-results/analytics-phone.png', fullPage: true });
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test.describe('far from UTC', () => {
	test.use({ timezoneId: 'Asia/Tokyo' });

	test('the browser zone is sent, and UTC days are announced', async ({ page }) => {
		await fakeClicks(page);
		const asked = page.waitForRequest((r) => new URL(r.url()).pathname === '/api/overview');
		await page.goto('/analytics');
		expect(new URL((await asked).url()).searchParams.get('tz')).toBe('Asia/Tokyo');
		await expect(page.getByText('Long periods are grouped by UTC day, not your local time.')).toBeVisible();
	});
});

test('report: figures to print, and a weekly e-mail to members', async ({ page }) => {
	await fakeClicks(page);
	await page.goto('/analytics?country=Togo');
	await page.getByRole('link', { name: 'Report', exact: true }).click();
	await expect(page).toHaveURL(/\/analytics\/report\?country=Togo/);
	await expect(page.getByRole('heading', { name: 'Report', level: 1 })).toBeVisible();
	await expect(page.getByText('All links · Last 7 days · Country: Togo')).toBeVisible();
	await expect(page.getByRole('row', { name: /\/promo/ })).toContainText('15');
	await expect(page.getByRole('button', { name: 'Print or save as PDF' })).toBeEnabled();

	// Le serveur de test n'a pas de SMTP : la planification s'enregistre et le dit.
	await expect(page.getByText('E-mail sending is not set up')).toBeVisible();
	const schedule = page.getByRole('button', { name: 'Schedule this report' });
	await expect(schedule).toBeDisabled();
	await page.getByRole('checkbox').first().check();
	await schedule.click();
	await expect(page.getByText(/All links, weekly to/)).toBeVisible();

	await page.emulateMedia({ media: 'print' });
	await expect(schedule).toBeHidden();
	await page.screenshot({ path: 'test-results/report-print.png', fullPage: true });
	await page.emulateMedia({ media: 'screen' });

	page.once('dialog', (d) => d.accept());
	await page.getByRole('button', { name: 'Stop' }).click();
	await expect(page.getByText('No scheduled report yet.')).toBeVisible();
});

test('full-page map: draw an area, read and export only its figures', async ({ page }) => {
	await fakeClicks(page);
	const problems: string[] = [];
	page.on('pageerror', (e) => problems.push(e.message));
	const areas: string[] = [];
	page.on('request', (r) => {
		const u = new URL(r.url());
		if (u.pathname === '/api/overview' && u.searchParams.has('area')) areas.push(u.searchParams.get('area')!);
	});
	await page.goto('/analytics?device=mobile');
	await page.getByRole('link', { name: 'Full-page map and tools' }).click();
	await expect(page).toHaveURL(/\/analytics\/map\?device=mobile/);
	const map = page.getByRole('region', { name: /^Map of clicks/ });
	await expect(map).toHaveAttribute('aria-busy', 'false', { timeout: 15_000 });
	await expect(page.getByText('Everywhere')).toBeVisible();
	const box = (await map.boundingBox())!;
	expect(box.height).toBeGreaterThan(500);
	await page.waitForTimeout(1_000);
	await page.screenshot({ path: 'test-results/map-page.png' });

	const drag = async (points: [number, number][]) => {
		const at = ([x, y]: [number, number]) => [box.x + box.width * x, box.y + box.height * y] as const;
		await page.mouse.move(...at(points[0]!));
		await page.mouse.down();
		for (const p of points.slice(1)) await page.mouse.move(...at(p), { steps: 6 });
		await page.mouse.up();
	};
	const inUrl = () => new URL(page.url()).searchParams.get('area') ?? '';

	await page.getByRole('button', { name: 'Select a rectangle' }).click();
	await expect(page.getByText('Drag from one corner to the other.')).toBeVisible();
	await drag([[0.3, 0.3], [0.7, 0.7]]);
	await expect.poll(inUrl).not.toBe('');
	expect(inUrl().split(';')).toHaveLength(4);
	await expect(page.getByText('Selected area')).toBeVisible();
	await expect.poll(() => areas.at(-1)).toBe(inUrl());
	expect(new URL(page.url()).searchParams.get('device')).toBe('mobile');
	expect(page.url()).not.toContain('country=');
	const file = new URL((await page.getByRole('link', { name: 'Clicks (CSV)' }).getAttribute('href'))!, page.url());
	expect(file.pathname).toBe('/api/analytics/clicks.csv');
	expect(file.searchParams.get('area')).toBe(inUrl());
	// Le vrai serveur accepte la zone et l'export.
	expect((await page.request.get(file.href)).status()).toBe(200);
	await page.screenshot({ path: 'test-results/map-area.png' });

	const rectangle = inUrl();
	await page.getByRole('button', { name: 'Select a radius' }).click();
	await drag([[0.5, 0.5], [0.6, 0.6]]);
	await expect.poll(inUrl).not.toBe(rectangle);
	expect(inUrl().split(';').length).toBeGreaterThan(20);
	const radius = inUrl();
	await page.getByRole('button', { name: 'Select freehand' }).click();
	await drag([[0.3, 0.4], [0.5, 0.2], [0.7, 0.5], [0.4, 0.7]]);
	await expect.poll(inUrl).not.toBe(radius);
	expect(inUrl().split(';').length).toBeLessThanOrEqual(64);

	const freehand = inUrl();
	await page.getByRole('button', { name: 'Select a rectangle' }).click();
	await page.keyboard.press('Escape');
	await expect(page.getByRole('button', { name: 'Move the map' })).toHaveAttribute('aria-pressed', 'true');
	await drag([[0.5, 0.5], [0.55, 0.55]]);
	expect(inUrl()).toBe(freehand);

	await page.getByRole('button', { name: 'Heat map' }).click();
	await page.waitForTimeout(500);
	await page.screenshot({ path: 'test-results/map-heat.png' });
	await page.getByRole('button', { name: 'Remove the selection' }).click();
	await expect.poll(inUrl).toBe('');
	// Sans souris : la partie visible de la carte devient la zone.
	await page.getByRole('button', { name: 'Select what is on screen' }).press('Enter');
	await expect.poll(inUrl).not.toBe('');
	await page.getByRole('button', { name: 'Hide figures' }).click();
	await expect(page.getByRole('complementary', { name: 'Figures' })).toHaveCount(0);

	await page.setViewportSize({ width: 390, height: 800 });
	await page.getByRole('button', { name: 'Show figures' }).click();
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
	await page.screenshot({ path: 'test-results/map-phone.png' });
	expect(problems).toEqual([]);
});
