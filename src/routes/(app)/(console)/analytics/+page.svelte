<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { listClickSpikes } from '#lib/features/alerts/api.ts';
	import { getOverview } from '#lib/features/overview/api.ts';
	import ActiveFilters from '#lib/features/overview/components/ActiveFilters.svelte';
	import BreakdownPanel from '#lib/features/overview/components/BreakdownPanel.svelte';
	import ConversionsCard from '#lib/features/overview/components/ConversionsCard.svelte';
	import MapCard from '#lib/features/overview/components/MapCard.svelte';
	import PeriodFilter from '#lib/features/overview/components/PeriodFilter.svelte';
	import ScopeFilter from '#lib/features/overview/components/ScopeFilter.svelte';
	import TopLinks from '#lib/features/overview/components/TopLinks.svelte';
	import TrendCard from '#lib/features/overview/components/TrendCard.svelte';
	import { NO_FILTERS, parseState, periodLabel, toQuery, toSearch, type AnalyticsState, type Dimension, type ScopeKey } from '#lib/features/overview/filters.ts';
	import type { Places } from '#lib/features/overview/map/places.ts';
	import Button from '#lib/ui/Button.svelte';
	import Card from '#lib/ui/Card.svelte';
	import Checkbox from '#lib/ui/Checkbox.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import { resource } from '#lib/utils/resource.svelte.ts';

	const filters = $derived(parseState(page.url.searchParams));
	const overview = resource(() => getOverview({ ...toQuery(filters), limit: 8 } as never));
	/** Repères du graphique : les pics des liens affichés. Sans réponse, le graphique reste sans repère. */
	const spikes = resource(() => {
		const { from, to, folderId, campaignId, linkId } = toQuery(filters) as Record<string, string | undefined>;
		return listClickSpikes({ from, to, folderId, campaignId, linkId, limit: 100 });
	});

	function update(patch: Partial<AnalyticsState>) {
		const search = toSearch({ ...filters, ...patch });
		goto(search ? `/analytics?${search}` : '/analytics', { reset: false });
	}
	/** Cliquer sur une valeur la filtre ; recliquer enlève le filtre. */
	function toggle(d: Dimension, value: string) {
		const dimensions = { ...filters.dimensions };
		if (dimensions[d] === value) delete dimensions[d];
		else dimensions[d] = value;
		update({ dimensions });
	}
	/** Depuis la carte : le pays, et la ville quand elle est connue. */
	function selectPlace({ country, city }: Places['places'][number]) {
		if (country) update({ dimensions: { ...filters.dimensions, country, ...(city ? { city } : {}) } });
	}
	function wholeWorld() {
		const { country: _country, region: _region, city: _city, ...dimensions } = filters.dimensions;
		update({ dimensions });
	}
	function remove(key: Dimension | ScopeKey) {
		if (key === 'area' || key === 'linkId' || key === 'qrPlaceId') return update({ [key]: '' });
		const dimensions = { ...filters.dimensions };
		delete dimensions[key];
		update({ dimensions });
	}

	const PANELS: { title: string; tabs: { key: Dimension; label: string }[] }[] = [
		{ title: 'Sources', tabs: [{ key: 'refererHost', label: 'Referrers' }, { key: 'utmSource', label: 'UTM source' }, { key: 'utmMedium', label: 'Medium' }, { key: 'utmCampaign', label: 'Campaign' }] },
		{ title: 'Locations', tabs: [{ key: 'country', label: 'Countries' }, { key: 'region', label: 'Regions' }, { key: 'city', label: 'Cities' }, { key: 'cityRisk', label: 'City reliability' }] },
		{ title: 'Devices', tabs: [{ key: 'device', label: 'Devices' }, { key: 'browser', label: 'Browsers' }, { key: 'os', label: 'Systems' }] },
		{ title: 'Audience', tabs: [{ key: 'language', label: 'Languages' }, { key: 'asOrg', label: 'Networks' }, { key: 'network', label: 'Network types' }, { key: 'variant', label: 'A/B variants' }] }
	];
</script>

<PageHeader title="Analytics" subtitle="Clicks across all your links. Click any row, country or city to filter the whole page.">
	{#snippet actions()}<Button variant="secondary" href="/analytics/report?{toSearch(filters)}">Report</Button>{/snippet}
</PageHeader>

<div class="filters">
	<PeriodFilter {filters} onchange={update} />
	<ScopeFilter bind:folderId={() => filters.folderId, (v) => update({ folderId: v })} bind:campaignId={() => filters.campaignId, (v) => update({ campaignId: v })} />
	<Checkbox label="Include bots" bind:checked={() => filters.includeBots, (v) => update({ includeBots: v })} />
</div>
<ActiveFilters {filters} linkCode={overview.data?.topLinks.find((l) => l.linkId === filters.linkId)?.code} onremove={remove} onclear={() => update(NO_FILTERS)} />

{#if overview.error}
	<Notice title="Could not load analytics">{overview.error.message}</Notice>
{:else if overview.data}
	{@const data = overview.data}
	<!-- Pendant un rechargement, l'écran garde les chiffres précédents, estompés. -->
	<div class="results" class:loading={overview.loading} aria-busy={overview.loading}>
		<TrendCard {data} spikes={spikes.data?.items} />
		{#if data.summary.uniqueVisitorsEstimated}
			<p class="note muted">
				Long period: figures come from daily totals, updated every few minutes. Unique visitors are estimated, usually within about 2%.
			</p>
		{/if}
		<MapCard {filters} onselect={selectPlace} onworld={wholeWorld} />
		<div class="grid">
			{#each PANELS as p (p.title)}
				<BreakdownPanel title={p.title} tabs={p.tabs} {data} {filters} onfilter={toggle} />
			{/each}
		</div>
		<ConversionsCard {filters} />
		<Card title="Top links · {periodLabel(filters)}" padded={false}>
			{#snippet actions()}<a class="all" href="/analytics/links?{toSearch(filters)}">See all</a>{/snippet}
			<TopLinks links={data.topLinks} onfilter={filters.linkId ? undefined : (l) => update({ linkId: l.linkId })} />
		</Card>
	</div>
{/if}

<style>
	.filters { display: flex; align-items: center; gap: 12px 20px; flex-wrap: wrap; }
	.results { display: flex; flex-direction: column; gap: 16px; transition: opacity 0.15s; }
	.results.loading { opacity: 0.55; }
	.note { margin: 0; font-size: 12px; }
	.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 380px), 1fr)); gap: 16px; }
	.all { font-size: 13px; color: var(--teal); }
</style>
