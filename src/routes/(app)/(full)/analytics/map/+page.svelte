<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { liveClicks } from '#lib/features/live/live.svelte.ts';
	import { csvUrl, getOverview, getPlaces } from '#lib/features/overview/api.ts';
	import ActiveFilters from '#lib/features/overview/components/ActiveFilters.svelte';
	import BreakdownPanel from '#lib/features/overview/components/BreakdownPanel.svelte';
	import ClickMap from '#lib/features/overview/components/ClickMap.svelte';
	import PeriodFilter from '#lib/features/overview/components/PeriodFilter.svelte';
	import PlaceList from '#lib/features/overview/components/PlaceList.svelte';
	import ScopeFilter from '#lib/features/overview/components/ScopeFilter.svelte';
	import { isCurrent, NO_FILTERS, parseState, toQuery, toSearch, type AnalyticsState, type Dimension, type ScopeKey } from '#lib/features/overview/filters.ts';
	import { areaKm2, parseArea, type Tool } from '#lib/features/overview/map/area.ts';
	import { rows, type CountryShape, type Place, type Row } from '#lib/features/overview/map/places.ts';
	import { listPlaces } from '#lib/features/places/api.ts';
	import Checkbox from '#lib/ui/Checkbox.svelte';
	import ClickChart from '#lib/ui/ClickChart.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import type { IconName } from '#lib/ui/icons.ts';
	import Notice from '#lib/ui/Notice.svelte';
	import { formatDelta, formatInt, plural } from '#lib/utils/format.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';

	const filters = $derived(parseState(page.url.searchParams));
	const country = $derived(filters.dimensions.country);
	const area = $derived(parseArea(filters.area));
	// La carte garde tous les lieux ; le panneau ne compte que la zone.
	const places = resource(() => getPlaces({ ...toQuery(filters), area: undefined }));
	const inside = resource(async () => (filters.area ? getPlaces(toQuery(filters)) : null));
	const overview = resource(() => getOverview({ ...toQuery(filters), limit: 8 } as never));

	/** Endroits réels des QR codes, à comparer aux positions tirées des adresses IP. */
	const spots = resource(async () => (await listPlaces({ limit: 100 })).items);
	let showSpots = $state(true);

	let map = $state<ClickMap>();
	let shapes = $state.raw<Map<string, CountryShape>>(new Map());
	let focus = $state.raw<Row | null>(null);
	let tool = $state<Tool | null>(null);
	let view = $state<'circles' | 'heat'>('circles');
	let panel = $state(true);
	const list = $derived(rows((filters.area ? inside.data : places.data)?.places ?? [], country, shapes));

	let follow = $state(false);
	const live = liveClicks(() => {
		if (!follow || !isCurrent(filters)) return null;
		const { includeBots, folderId, campaignId, linkId, qrPlaceId, dimensions } = filters;
		return { includeBots: String(includeBots), folderId, campaignId, linkId, qrPlaceId, area: filters.area, ...dimensions };
	});

	function update(patch: Partial<AnalyticsState>) {
		const search = toSearch({ ...filters, ...patch });
		goto(`/analytics/map${search ? `?${search}` : ''}`, { reset: false });
	}
	function toggle(d: Dimension, value: string) {
		const dimensions = { ...filters.dimensions };
		if (dimensions[d] === value) delete dimensions[d];
		else dimensions[d] = value;
		update({ dimensions });
	}
	function selectPlace({ country, city }: Place) {
		if (country) update({ dimensions: { ...filters.dimensions, country, ...(city ? { city } : {}) } });
	}
	function wholeWorld() {
		const { country: _country, region: _region, city: _city, ...dimensions } = filters.dimensions;
		update({ dimensions });
	}
	function remove(key: Dimension | ScopeKey) {
		if (key === 'area' || key === 'linkId' || key === 'qrPlaceId') return update({ [key]: '' });
		toggle(key, filters.dimensions[key]!);
	}
	function select(next: string) {
		tool = null;
		if (next) update({ area: next });
	}

	const TOOLS: { value: Tool | null; label: string; icon: IconName }[] = [
		{ value: null, label: 'Move the map', icon: 'hand' },
		{ value: 'rectangle', label: 'Select a rectangle', icon: 'rectangle' },
		{ value: 'lasso', label: 'Select freehand', icon: 'lasso' },
		{ value: 'circle', label: 'Select a radius', icon: 'circle' }
	];
	const HELP: Record<Tool, string> = {
		rectangle: 'Drag from one corner to the other.',
		lasso: 'Draw around the area, then let go.',
		circle: 'Drag from the center outwards.'
	};
	const PANELS: { title: string; tabs: { key: Dimension; label: string }[] }[] = [
		{ title: 'Sources', tabs: [{ key: 'refererHost', label: 'Referrers' }, { key: 'utmSource', label: 'UTM source' }, { key: 'utmCampaign', label: 'Campaign' }] },
		{ title: 'Devices', tabs: [{ key: 'device', label: 'Devices' }, { key: 'browser', label: 'Browsers' }, { key: 'os', label: 'Systems' }] },
		{ title: 'Audience', tabs: [{ key: 'language', label: 'Languages' }, { key: 'asOrg', label: 'Networks' }, { key: 'region', label: 'Regions' }, { key: 'cityRisk', label: 'City reliability' }] }
	];
</script>

<svelte:head><title>Click map · Klio</title></svelte:head>
<svelte:window onkeydown={(e) => e.key === 'Escape' && (tool = null)} />

<div class="screen" class:wide={!panel}>
	<header>
		<a class="back" href="/analytics?{toSearch(filters)}"><Icon name="chart" size={16} /> Analytics</a>
		<h1>Click map</h1>
		<PeriodFilter {filters} onchange={update} />
		<ScopeFilter bind:folderId={() => filters.folderId, (v) => update({ folderId: v })} bind:campaignId={() => filters.campaignId, (v) => update({ campaignId: v })} />
		<Checkbox label="Include bots" bind:checked={() => filters.includeBots, (v) => update({ includeBots: v })} />
		{#if isCurrent(filters)}<Checkbox label="Live clicks" bind:checked={follow} />{/if}
		{#if spots.data?.length}<Checkbox label="QR places" bind:checked={showSpots} />{/if}
		<button type="button" class="toggle" aria-expanded={panel} aria-controls="details" onclick={() => (panel = !panel)}>{panel ? 'Hide figures' : 'Show figures'}</button>
	</header>

	<main class="view">
		{#if places.error}
			<Notice title="Could not load the map">{places.error.message}</Notice>
		{:else if places.data}
			<ClickMap bind:this={map} page data={places.data} {country} city={filters.dimensions.city} area={filters.area} {tool} {view} {focus} spots={showSpots ? (spots.data ?? []) : []} onselect={selectPlace} onarea={select} live={follow && isCurrent(filters) ? live.items : null} onshapes={(s) => (shapes = s)} />
		{/if}
		<div class="tools" role="toolbar" aria-label="Map tools" aria-orientation="vertical">
			{#each TOOLS as t (t.label)}
				<button type="button" aria-pressed={tool === t.value} aria-label={t.label} title={t.label} onclick={() => (tool = t.value)}><Icon name={t.icon} size={18} /></button>
			{/each}
			<button type="button" aria-label="Select what is on screen" title="Select what is on screen" onclick={() => select(map?.visibleArea() ?? '')}><Icon name="frame" size={18} /></button>
			{#if filters.area}<button type="button" aria-label="Remove the selection" title="Remove the selection" onclick={() => update({ area: '' })}><Icon name="trash" size={18} /></button>{/if}
		</div>
		{#if tool}<p class="help" role="status">{HELP[tool]} Esc to cancel.</p>{/if}
		<div class="views" role="group" aria-label="Display">
			<button type="button" aria-pressed={view === 'circles'} onclick={() => (view = 'circles')}>Cities</button>
			<button type="button" aria-pressed={view === 'heat'} onclick={() => (view = 'heat')}>Heat map</button>
		</div>
		<div class="legend" aria-hidden="true"><span>Fewer clicks</span><i class:heat={view === 'heat'}></i><span>More</span></div>
	</main>

	{#if panel}
		<aside id="details" aria-label="Figures">
			<ActiveFilters {filters} linkCode={overview.data?.topLinks.find((l) => l.linkId === filters.linkId)?.code} onremove={remove} onclear={() => update(NO_FILTERS)} />
			{#if overview.error}
				<Notice title="Could not load the figures">{overview.error.message}</Notice>
			{:else if overview.data}
				{@const d = overview.data}
				{@const delta = formatDelta(d.summary.clicks, d.previous.clicks)}
				<div class="figures" class:loading={overview.loading} aria-busy={overview.loading}>
					<section aria-label="Totals">
						<h2>{area.length ? 'Selected area' : 'Everywhere'}{#if area.length}{' '}<span class="muted">· about {formatInt(Math.round(areaKm2(area)))} km²</span>{/if}</h2>
						<p class="big">{formatInt(d.summary.clicks)} <span class="muted">{d.summary.clicks === 1 ? 'click' : 'clicks'} · {plural(d.summary.uniqueVisitors, 'visitor')}</span></p>
						<p class="muted">{delta ? `${delta} vs previous period` : 'No earlier clicks to compare'}</p>
						<ClickChart series={d.timeseries} range={d.range} height={110} />
						<div class="files">
							<a href={csvUrl('clicks', toQuery(filters))} download><Icon name="download" size={14} /> Clicks (CSV)</a>
							<a href={csvUrl('places', toQuery(filters))} download><Icon name="download" size={14} /> Places (CSV)</a>
						</div>
						{#if area.length}<p class="muted">Clicks without a known city are left out. Positions come from IP addresses, so keep areas larger than a city.</p>{/if}
					</section>
					<PlaceList rows={list} {country} onselect={selectPlace} onworld={wholeWorld} onfocus={(r) => (focus = r)} searchable />
					{#each PANELS as p (p.title)}
						<BreakdownPanel title={p.title} tabs={p.tabs} data={d} {filters} onfilter={toggle} />
					{/each}
					<section aria-label="Top links">
						<h2>Top links</h2>
						<ul>
							{#each d.topLinks as l (l.linkId)}
								<li><button type="button" title="Show only this link" onclick={() => update({ linkId: filters.linkId === l.linkId ? '' : l.linkId })}><span class="mono">/{l.code}</span><span>{formatInt(l.clicks)}</span></button></li>
							{:else}
								<li class="muted">No clicks here.</li>
							{/each}
						</ul>
					</section>
				</div>
			{/if}
		</aside>
	{/if}
</div>

<style>
	.screen { height: 100dvh; display: grid; grid-template: auto minmax(0, 1fr) / minmax(0, 1fr) 380px; }
	.screen.wide { grid-template-columns: minmax(0, 1fr); }
	header { grid-column: 1 / -1; display: flex; flex-wrap: wrap; align-items: center; gap: 10px 18px; padding: 10px 16px; background: var(--surface); border-bottom: 1px solid var(--border); }
	h1 { margin: 0; font-size: 18px; font-weight: 600; }
	.back { display: inline-flex; align-items: center; gap: 6px; min-height: 32px; font-size: 14px; color: var(--teal); }
	.toggle { margin-left: auto; }
	.toggle, .views button { min-height: 36px; padding: 0 12px; font: inherit; font-size: 13px; color: var(--ink); background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-sm); cursor: pointer; }
	.view { position: relative; min-width: 0; min-height: 0; }
	.tools { position: absolute; z-index: 1; top: 16px; left: 16px; display: flex; flex-direction: column; overflow: hidden; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); }
	.tools button { display: grid; place-items: center; width: 42px; height: 42px; border: 0; background: none; color: var(--ink); cursor: pointer; }
	.tools button + button { border-top: 1px solid var(--border-soft); }
	button:hover { background: var(--hover); }
	.tools button[aria-pressed='true'], .views button[aria-pressed='true'] { background: var(--teal); color: #fff; }
	button:focus-visible { outline: 2px solid var(--teal); outline-offset: -2px; }
	.help { position: absolute; z-index: 1; top: 16px; left: 74px; margin: 0; padding: 11px 14px; font-size: 13px; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); }
	.views { position: absolute; z-index: 1; left: 16px; bottom: 44px; display: flex; }
	.views button:first-child { border-radius: var(--radius-sm) 0 0 var(--radius-sm); }
	.views button:last-child { border-left: 0; border-radius: 0 var(--radius-sm) var(--radius-sm) 0; }
	.legend { position: absolute; z-index: 1; right: 12px; bottom: 36px; display: flex; align-items: center; gap: 8px; padding: 6px 10px; font-size: 12px; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-sm); }
	.legend i { width: 72px; height: 8px; border-radius: 4px; background: linear-gradient(90deg, #c5d6d4, #3f5a5c); }
	.legend i.heat { background: linear-gradient(90deg, #e2be82, #c98a3c, #a4482a, #7a1f18); }
	aside { min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 16px; padding: 16px; background: var(--canvas); border-left: 1px solid var(--border); }
	.figures { display: flex; flex-direction: column; gap: 20px; transition: opacity 0.15s; }
	.loading { opacity: 0.55; }
	h2 { margin: 0; font-size: 14px; font-weight: 600; }
	h2 span { font-weight: 400; }
	section p { margin: 4px 0; font-size: 12px; }
	section .big { font-size: 28px; font-weight: 600; }
	.big span { font-size: 14px; font-weight: 400; }
	.files { display: flex; flex-wrap: wrap; gap: 6px 16px; margin: 10px 0 6px; font-size: 13px; }
	.files a { display: inline-flex; align-items: center; gap: 6px; min-height: 24px; color: var(--teal); }
	ul { list-style: none; margin: 6px 0 0; padding: 0; font-size: 13px; }
	li button { display: flex; justify-content: space-between; gap: 12px; width: 100%; padding: 8px 10px; border: 0; border-radius: var(--radius-sm); background: none; font: inherit; cursor: pointer; }
	@media (max-width: 900px) {
		.screen, .screen.wide { height: auto; min-height: 100dvh; grid-template: auto 70dvh auto / minmax(0, 1fr); }
		aside { overflow: visible; border-left: 0; border-top: 1px solid var(--border); }
		.help { right: 16px; }
	}
</style>
